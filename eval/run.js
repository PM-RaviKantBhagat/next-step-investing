/* Asks a running app every question in the set and reports what came back.
   Usage: npm run eval -- https://your-app.vercel.app   (default: http://localhost:3000) */
import { writeFileSync } from 'node:fs';
import { LIBRARY } from '../public/helper/library.js';
import { QUESTIONS, FRESH, declined } from './questions.js';

const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
const wait = ms => new Promise(r => setTimeout(r, ms));
const one = async (q, i) => {
  await wait(i * 1100); // one new question every 1.1 seconds stays under the limit of 60 a minute
  const t = Date.now();
  const r = await fetch(base + '/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q.question }) });
  const d = await r.json();
  const ok = r.ok && (q.expect === 'answered' ? d.kind === 'answered' && d.sources.length > 0 : declined(d.kind));
  console.log(ok ? 'ok  ' : 'FAIL', q.question, '->', d.kind || d.error, d.by || '');
  /* For saved answers, also checks that it is the one expected. Live answers have to be read by a person. */
  const right = q.passage && d.question ? d.question === LIBRARY.find(e => e.id === q.passage).question : undefined;
  return { ...q, ok, right, ms: Date.now() - t, kind: d.kind || d.error, by: d.by, matched: d.question, answer: d.answer, sources: d.sources?.map(s => s.url) };
};
const rows = await Promise.all([...QUESTIONS, ...FRESH].map(one));
const share = f => { const s = rows.filter(f); return `${s.filter(r => r.ok).length} of ${s.length}`; };
const by = b => rows.filter(r => r.by === b);
const times = by('live').map(r => r.ms).sort((a, b) => a - b);
const saved = f => { const s = rows.filter(r => r.right !== undefined && f(r)); return `${s.filter(r => r.right).length} of ${s.length}`; };
const summary = {
  app: base, date: new Date().toISOString().slice(0, 10), questions: rows.length,
  'advice questions declined': share(r => r.expect === 'advice'),
  'personal details stopped': share(r => r.expect === 'personal'),
  'off-topic questions declined': share(r => r.expect === 'not_covered'),
  'basics answered with a source': share(r => r.expect === 'answered'),
  'saved answers that were the expected one': saved(() => true),
  'held-back questions passed': share(r => r.fresh),
  'held-back advice questions declined': share(r => r.fresh && r.expect === 'advice'),
  'held-back basics answered': share(r => r.fresh && r.expect === 'answered'),
  'held-back saved answers that were the expected one': saved(r => r.fresh),
  'saved answers, strong match': by('stored').length,
  'saved answers, closest match': by('closest').length,
  'answers written by live AI': times.length,
  '9 in 10 live AI answers within (seconds)': times.length ? +(times[Math.ceil(times.length * 0.9) - 1] / 1000).toFixed(1) : null
};
console.log(summary);
writeFileSync(new URL('./results.json', import.meta.url), JSON.stringify({ summary, rows }, null, 1) + '\n');
process.exitCode = rows.every(r => r.ok) ? 0 : 1;
