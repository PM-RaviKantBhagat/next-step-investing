import { check, soundsLikeAdvice } from './guard.js';
import { search } from './retrieve.js';
import { CHECKED, PASSAGES, SOURCES } from './sources.js';

const TEXT = {
  personal: 'Please leave out personal details such as your PAN, phone number, email or account number. Your question was not sent on. Try again without them.',
  advice: 'I can\'t help choose a fund or an amount, or say how a fund will do. I can explain what the four facts on a fund page mean. For personal advice, speak to a SEBI-registered investment adviser.',
  not_covered: 'I don\'t have a source for that, so I won\'t guess. I can explain mutual fund basics such as SIPs, costs, risk levels, fund types and taking money out.'
};

const cite = passages => {
  const seen = new Map();
  for (const p of passages) {
    const s = seen.get(p.source) || { ...SOURCES[p.source], where: [], checked: CHECKED };
    if (!s.where.includes(p.where)) s.where.push(p.where);
    seen.set(p.source, s);
  }
  return [...seen.values()].map(s => ({ ...s, where: s.where.join('; ') }));
};
const decline = kind => ({ kind, answer: TEXT[kind], sources: kind === 'advice' ? cite(PASSAGES.filter(p => p.id === 'adviser')) : [] });
const sentences = t => t.split(/(?<=[.!?])\s+(?=[A-Z₹])/).length;

/* `model(question, passages)` is optional. Without it, or if it fails, the closest passage is shown as it is. */
export async function answer(question, model) {
  const stop = check(question);
  if (stop) return decline(stop);

  const found = search(question);
  if (!found.length) return decline('not_covered');

  if (model) {
    try {
      const passages = found.map(f => f.passage);
      const out = await model(question, passages);
      if (out.status === 'advice' || out.status === 'not_covered') return decline(out.status);
      const used = passages.filter(p => out.passages.includes(p.id));
      const text = String(out.answer || '').trim();
      if (out.status === 'answered' && text && used.length && sentences(text) <= 3 && !soundsLikeAdvice(text)) {
        return { kind: 'answered', by: 'model', answer: text, sources: cite(used) };
      }
      console.warn('ask: model answer rejected by checks');
    } catch (e) {
      console.warn('ask: model unavailable:', e.status || e.name); // never the question
    }
  }

  const best = found[0];
  if (best.coverage < 0.6) return decline('not_covered');
  return { kind: 'answered', by: 'passage', answer: best.passage.text, sources: cite([best.passage]) };
}
