import { check, soundsLikeAdvice, soundsTooSafe } from './guard.js';
import { search } from './retrieve.js';
import { LIBRARY } from './library.js';
import { CHECKED, SOURCES } from './sources.js';

/* At or above SAME, a stored answer is treated as the answer to the question.
   Between CLOSE and SAME, live AI is asked first, and the stored answer is shown as the closest one if it cannot reply. */
export const SAME = 0.8, CLOSE = 0.55;

const TEXT = {
  personal: 'Please leave out personal details such as your PAN, phone number, email or account number. Your question was not sent on. Try again without them.',
  advice: 'I can\'t help choose a fund or an amount, or say how a fund will do. I can explain what the four facts on a fund page mean. For personal advice, speak to a SEBI-registered investment adviser.',
  not_covered: 'I don\'t have a source for that, so I won\'t guess. I can explain mutual fund and SIP basics such as costs, risk levels, fund types, tax and taking money out.'
};

const cite = entries => {
  const seen = new Map();
  for (const e of entries) {
    const s = seen.get(e.source) || { ...SOURCES[e.source], where: [], checked: CHECKED };
    if (!s.where.includes(e.where)) s.where.push(e.where);
    seen.set(e.source, s);
  }
  return [...seen.values()].map(s => ({ ...s, where: s.where.join('; ') }));
};
const decline = (kind, found = []) => ({
  kind, answer: TEXT[kind],
  sources: kind === 'advice' ? cite(LIBRARY.filter(e => e.id === 'adviser')) : [],
  ...(kind === 'not_covered' && { related: found.filter(f => f.score > 0.3).slice(0, 3).map(f => f.entry.question) })
});
const stored = (f, by) => ({ kind: 'answered', by, question: f.entry.question, answer: f.entry.answer, sources: cite([f.entry]) });
/* Every saved phrasing, so that typing or tapping one always gives its own answer. */
const letters = t => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const exact = new Map(LIBRARY.flatMap(entry => entry.asks.map(ask => [letters(ask), entry])));
const sentences = t => t.split(/(?<=[.!?])\s+(?=[A-Z₹])/).length;

/* Runs in the browser. Returns { reply } when nothing needs to leave the phone,
   or { fallback }, which is shown if live AI is off, busy or out of credit. */
export function local(question) {
  const stop = check(question);
  const same = stop !== 'personal' && exact.get(letters(question));
  if (same) return { reply: stored({ entry: same }, 'stored') };
  if (stop) return { reply: decline(stop) };
  const found = search(question);
  if (found[0]?.score >= SAME) return { reply: stored(found[0], 'stored') };
  return { found, fallback: found[0]?.score >= CLOSE ? stored(found[0], 'closest') : decline('not_covered', found) };
}

/* Runs on the server. `model(question, passages)` is optional and is tried once. */
export async function answer(question, model) {
  const { reply, found, fallback } = local(question);
  if (reply) return reply;
  if (!model || !found.length) return fallback;
  try {
    const passages = found.map(f => ({ id: f.entry.id, text: `${f.entry.question} ${f.entry.answer}` }));
    const out = await model(question, passages);
    if (out.status === 'advice') return decline('advice');
    if (out.status === 'not_covered') return fallback; // the closest saved answer, if there is one
    const used = found.map(f => f.entry).filter(e => out.passages.includes(e.id));
    const text = String(out.answer || '').trim();
    if (out.status === 'answered' && text && used.length && sentences(text) <= 4 && text.length < 700 && !soundsLikeAdvice(text) && !soundsTooSafe(text)) {
      return { kind: 'answered', by: 'live', answer: text, sources: cite(used) };
    }
    console.warn('ask: live answer rejected by checks');
  } catch (e) {
    console.warn('ask: live AI unavailable:', e.status || e.name); // never the question
  }
  return fallback;
}
