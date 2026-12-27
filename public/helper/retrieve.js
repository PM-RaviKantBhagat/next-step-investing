import { LIBRARY } from './library.js';

const STOP = new Set('a an and are as at be been by can could did do does for from get give had has have how i if in into is it its just like me mean means meant meaning my no not of on or our please should so tell that the their them then there these they this to up us was we what whats when where which who why will with would you your about any some much many happens happen explain definition define between vs versus am let want know need actually exactly really simple word one n nd pe se don dont doesn doesnt isn isnt cant im ve ll wht wat wats whats hw plz pls kya hai hota ka ki ke'.split(' '));

/* Everyday words that people use for the same thing. */
const SAME = Object.entries({
  redeem: 'redemption withdraw withdrawal withdrawing encash redeemed', sell: 'selling sold', fee: 'charge charges fees penalty fine fined penalised', cost: 'costs price expensive expense expenses',
  instalment: 'installment installments instalments payment payments emi', minimum: 'min smallest lowest least', start: 'begin beginning starting open', stop: 'cancel cancellation end close quit discontinue stopping cancelled',
  miss: 'missed skip skipped fail failed bounce bounced bounces missing', nominee: 'nomination nominate nominees', tax: 'taxed taxes taxation taxable', safe: 'safety secure', risk: 'risky risks',
  adviser: 'advisor advisors advisers', complaint: 'complain complaints grievance', fake: 'scam fraud scams fraudulent cheat', type: 'types kind kinds category categories', difference: 'diff differ different differences compare comparison',
  lumpsum: 'onetime', increase: 'raise', change: 'modify edit update', day: 'days', time: 'long duration', money: 'cash paisa', company: 'companies house amc', share: 'shares stock stocks equity equities',
  loss: 'lose losing losses lost', pause: 'break hold', guarantee: 'guaranteed assured assure', calculate: 'calculated calculation computed', invest: 'investing investment investments invested put', receive: 'come received credited reach', debit: 'deducted debited', elss: 'taxsaver', child: 'children kid son daughter minor', die: 'death dies dead died'
}).reduce((m, [k, v]) => { for (const w of v.split(' ')) m.set(w, k); return m; }, new Map());

const plain = t => t.toLowerCase().replace(/[’']s\b/g, '').replace(/[’']/g, '').replace(/risk[\s-]?o[\s-]?meter/g, 'riskometer').replace(/lock(?:ed)?[\s-]?in\b|\block(?:ed)?\b/g, 'lockin').replace(/lump[\s-]sum/g, 'lumpsum')
  .replace(/one[\s-]time\s+(?=invest|payment)/g, 'lumpsum ').replace(/tax[\s-]sav(?:ing|er)/g, 'elss').replace(/top[\s-]up/g, 'topup').replace(/step[\s-]up/g, 'stepup').replace(/cut[\s-]?off/g, 'cutoff')
  .replace(/\b(flexi|multi|large|mid|small)[\s-]?cap\b/g, '$1cap').replace(/\bmfs?\b/g, 'mutual fund').replace(/know your customer/g, 'kyc').replace(/net asset value/g, 'nav').replace(/systematic investment plan/g, 'sip');
const stem = w => SAME.get(w) || (x => SAME.get(x) || x)(w.length > 4 ? w.replace(/(?:ments?|ing|ed|(?<=s)es|(?<!s)s)$/, '') : w.replace(/(?<!s)s$/, ''));
const split = t => plain(t).match(/[a-z0-9]+/g) || [];
const words = t => [...new Set(split(t).filter(w => !STOP.has(w)).map(stem))];

const docs = LIBRARY.map(entry => ({ entry, asks: entry.asks.map(words), all: new Set(words(entry.asks.join(' ') + ' ' + entry.answer)) }));
const seen = new Map();
for (const d of docs) for (const w of d.all) seen.set(w, (seen.get(w) || 0) + 1);
/* Rare words count for more. "Mutual fund" is in almost every question, so it counts for little. */
const weight = w => (w === 'mutual' || w === 'fund' ? 0.35 : 1) * Math.log(1 + docs.length / (seen.get(w) || 0.5));

/* One wrong, missing, extra or swapped letter. */
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
/* Fixes small typos such as "waht" and "expnse". Real words that look like typos of ours are left alone. */
const LEAVE = new Set('groww gift gifts sale loan bank gold bond plan pay per cap'.split(' '));
const known = new Set([...STOP, ...SAME.keys(), ...LIBRARY.flatMap(e => split(e.asks.join(' ') + ' ' + e.answer))]);
const targets = [...known].filter(w => w.length > 3);
const spell = w => {
  if (known.has(w) || LEAVE.has(w) || w.length < 4 || /\d/.test(w)) return w;
  const sorted = [...w].sort().join('');
  return targets.find(v => [...v].sort().join('') === sorted && near(v, w)) || (w.length > 5 && targets.find(v => v[0] === w[0] && near(v, w))) || w;
};

/* Best matches first. `score` runs from 0 to 1: 1 means the same words as a stored question. */
export function search(question, limit = 6) {
  const q = words(split(question).map(spell).join(' '));
  const total = q.reduce((n, w) => n + weight(w), 0);
  if (!total) return [];
  return docs.map(({ entry, asks, all }) => {
    let best = 0, ask = entry.question;
    for (let i = 0; i < asks.length; i++) {
      const a = asks[i], both = a.filter(w => q.includes(w)).reduce((n, w) => n + weight(w), 0);
      const f = 2 * both / (total + a.reduce((n, w) => n + weight(w), 0));
      if (f > best + 1e-9) { best = f; ask = entry.asks[i]; }
    }
    const cover = q.filter(w => all.has(w)).reduce((n, w) => n + weight(w), 0) / total;
    return { entry, ask, score: best > 0.999 ? 1 : 0.75 * best + 0.25 * cover };
  }).filter(r => r.score > 0.2).sort((a, b) => b.score - a.score).slice(0, limit);
}
