import { PASSAGES } from './sources.js';

const STOP = new Set('a an and are as at be by can could did do does for from get give had has have how i if in into is it its just like me mean means meant my no not of on or our please should so tell that the their them then there these they this to up us was we what when where which who why will with would you your about any some much many happens happen work works explain between vs if'.split(' '));
const stem = w => w.length > 4 ? w.replace(/(?:ments?|ing|ed|(?<=s)es|(?<!s)s)$/, '') : w.replace(/(?<!s)s$/, '');
export const words = t => (t.toLowerCase().replace(/risk[\s-]?o[\s-]?meter/g, 'riskometer').replace(/lock[\s-]?in/g, 'lockin').match(/[a-z0-9]+/g) || [])
  .filter(w => !STOP.has(w)).map(stem);

/* BM25 over the passages. Search words count three times, because they hold the everyday names. */
const docs = PASSAGES.map(p => {
  const list = [...words(p.words), ...words(p.words), ...words(p.words), ...words(p.text)];
  const tf = new Map();
  for (const w of list) tf.set(w, (tf.get(w) || 0) + 1);
  return { p, tf, len: list.length, names: p.names.map(n => words(n).sort().join(' ')) };
});
const avg = docs.reduce((n, d) => n + d.len, 0) / docs.length;
const idf = w => {
  const n = docs.filter(d => d.tf.has(w)).length;
  return Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
};

/* Best passages first. `coverage` is the share of the question's meaning words that the passage has. */
export function search(question, limit = 5) {
  const q = [...new Set(words(question))];
  if (!q.length) return [];
  const total = q.reduce((n, w) => n + idf(w), 0);
  const whole = [...q].sort().join(' ');
  return docs.map(({ p, tf, len, names }) => {
    let score = names.includes(whole) ? 100 : 0, hit = 0; // "What is X?" goes straight to X
    for (const w of q) {
      const f = tf.get(w);
      if (!f) continue;
      hit += idf(w);
      score += idf(w) * f * 2.2 / (f + 1.2 * (0.25 + 0.75 * len / avg));
    }
    return { passage: p, score, coverage: hit / total };
  }).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}
