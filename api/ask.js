import { answer } from '../public/helper/answer.js';
import { askModel } from '../lib/model.js';

/* Soft limits per visitor, held in memory by each server instance. The hard limits on spend are the
   daily and monthly AI budgets on the Vercel account. The free credit allows about 5 live answers a minute in total. Over the live limit, stored answers still work. */
const ASKS = 60, LIVE = 4, MINUTE = 60_000, LIVE_DAY = 40, DAY = 86_400_000;
const hits = new Map();
const under = (key, limit, window) => {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(key) || []).filter(t => now - t < window);
  if (recent.length >= limit) return false;
  hits.set(key, [...recent, now]);
  return true;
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
  const who = String(req.headers['x-forwarded-for'] || '').split(',')[0];
  if (!under('ask ' + who, ASKS, MINUTE)) return res.status(429).json({ error: 'That is a lot of questions. Please wait a minute and try again.' });

  /* Live AI runs only when LIVE_AI is "on" in the Vercel project settings. */
  const token = process.env.LIVE_AI === 'on' && (req.headers['x-vercel-oidc-token'] || process.env.AI_GATEWAY_API_KEY);
  const live = token && (async (q, p) => {
    if (!under('live ' + who, LIVE, MINUTE) || !under('day ' + who, LIVE_DAY, DAY)) throw Object.assign(new Error('limit'), { status: 'visitor limit' });
    return askModel(q, p, token);
  });
  return res.status(200).json(await answer(question, live));
}
