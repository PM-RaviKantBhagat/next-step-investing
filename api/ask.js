import { answer } from '../lib/answer.js';
import { askModel } from '../lib/model.js';

/* Soft limit per visitor, held in memory by each server instance. The hard limit on spend is
   the Vercel AI Gateway credit balance. */
const LIMIT = 60, WINDOW = 60_000, hits = new Map();
const tooMany = who => {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(who) || []).filter(t => now - t < WINDOW);
  recent.push(now);
  hits.set(who, recent);
  return recent.length > LIMIT;
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST.' });
  }
  let question;
  try { question = req.body?.question; } catch { /* body was not valid JSON */ }
  if (typeof question !== 'string' || !question.trim()) return res.status(400).json({ error: 'Type a question first.' });
  question = question.trim();
  if (question.length > 300) return res.status(400).json({ error: 'Please keep your question under 300 characters.' });
  if (tooMany(String(req.headers['x-forwarded-for'] || '').split(',')[0])) return res.status(429).json({ error: 'That is a lot of questions. Please wait a minute and try again.' });

  const token = req.headers['x-vercel-oidc-token'] || process.env.AI_GATEWAY_API_KEY;
  return res.status(200).json(await answer(question, token && ((q, p) => askModel(q, p, token))));
}
