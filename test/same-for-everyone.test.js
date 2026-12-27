/* The rule the whole product rests on: nobody's answers change the guide, the list or a fund page. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { local } from '../public/helper/answer.js';

const read = f => readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');
const html = read('index.html').replace(/<link[^>]*>/g, '').replace(/<script[^>]*src=[^>]*><\/script>/g, '');

function open() {
  const { window } = new JSDOM(html, { runScripts: 'outside-only' });
  window.Element.prototype.scrollTo = window.Element.prototype.scrollIntoView = () => {};
  const sent = [];
  window.fetch = async (url, o) => { sent.push({ url, body: o.body }); return { ok: true, json: async () => ({ kind: 'not_covered', answer: 'x', sources: [] }) }; };
  window.helper = { local, topics: [] };
  window.eval(read('app.js'));
  const $ = s => window.document.querySelector('.stage ' + s);
  const click = s => { const e = $(s); assert.ok(e, 'no element: ' + s); assert.ok(!e.disabled, 'disabled: ' + s); e.click(); };
  const set = (k, v) => { const e = $(`[data-sel=${k}]`); e.value = v; e.dispatchEvent(new window.Event('change', { bubbles: true })); };
  const type = (id, v) => { const e = $('#' + id); e.value = v; e.dispatchEvent(new window.Event('input', { bubbles: true })); };
  return { window, $, click, set, type, sent, body: () => $('.body').innerHTML, log: () => window.document.getElementById('log').textContent };
}

/* Goes from the first screen to the list with one set of answers, and returns what was shown. */
function visit({ work, payday, goal, when }) {
  const a = open();
  if (work) a.click(`[data-k=work][data-v="${work}"]`);
  if (payday) { a.set('payday', payday); a.click('[data-go=optin]'); a.click('[data-go=open]'); }
  else { a.click('[data-go=optout]'); a.click('[data-go=q1]'); }
  if (goal) { a.click(`[data-v="${goal}"]`); a.click('[data-go=next]'); } else a.click('[data-go=skip]');
  if (goal) { if (when) { a.click(`[data-v="${when}"]`); a.click('[data-go=next]'); } else a.click('[data-go=skip]'); }
  const guide = a.body();
  a.click('[data-go=next]');
  const list = a.body();
  a.click('[data-fund="4"]');
  return { a, shown: { guide, list, fund: a.body() } };
}

const WORK = [null, 'lt1', '1to3', '3p', 'no'];
const PAYDAY = [null, ...Array.from({ length: 28 }, (_, i) => String(i + 1)), 'last'];
const GOAL = [null, 'safety', 'buy', 'grow', 'unsure'];
const WHEN = [null, 'lt1', '1to3', '3to5', '5p', 'unsure'];

test('any goal, time and work years give the same guide, list and fund page', () => {
  const base = visit({}).shown;
  assert.match(base.guide, /5 fund types/);
  assert.match(base.list, /A to Z/);
  let n = 0;
  for (const work of WORK) for (const goal of GOAL) for (const when of goal ? WHEN : [null]) {
    assert.deepEqual(visit({ work, goal, when }).shown, base);
    n++;
  }
  assert.equal(n, 125);
});

test('any payday gives the same guide, list and fund page', () => {
  const base = visit({}).shown;
  for (const payday of PAYDAY) assert.deepEqual(visit({ payday, goal: 'buy', when: 'lt1', work: 'lt1' }).shown, base);
});

test('the full list is A to Z', () => {
  const { a } = visit({});
  a.click('[data-go=back]');
  const names = [...a.window.document.querySelectorAll('#mfl .nm')].map(e => e.textContent);
  assert.equal(names.length, 10);
  assert.deepEqual(names, [...names].sort());
});

test('the amount starts empty and cannot be skipped', () => {
  const { a } = visit({ payday: '7' });
  a.click('[data-go=next]');
  assert.equal(a.$('#amt').value, '');
  assert.ok(a.$('[data-go=next]').disabled);
  a.type('amt', '499');
  assert.ok(a.$('[data-go=next]').disabled, 'below the minimum');
  a.type('amt', '500');
  assert.ok(!a.$('[data-go=next]').disabled);
});

test('the SIP date is the day after payday, and the 1st for the 28th or the last day', () => {
  for (const [payday, day, debit] of [['1', '2', '2 January'], ['15', '16', '16 January'], ['27', '28', '28 January'], ['28', '1', '1 February'], ['last', '1', '1 February']]) {
    const { a } = visit({ payday });
    a.click('[data-go=next]');
    assert.equal(a.$('[data-sel=sipDay]').value, day, payday);
    a.type('amt', '500');
    a.click('[data-go=next]');
    assert.ok(a.body().includes(debit), payday + ' ' + debit);
  }
});

test('the helper is sent the typed question only', async () => {
  const { a } = visit({ goal: 'safety', when: 'lt1', work: 'lt1', payday: '9' });
  a.click('[data-go=ask]');
  a.type('askq', 'Tell me about zebras');
  a.$('.askf').dispatchEvent(new a.window.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r));
  assert.deepEqual(a.sent, [{ url: '/api/ask', body: '{"question":"Tell me about zebras"}' }]);
});

test('the event log never holds the goal, time, payday or question', async () => {
  const { a } = visit({ goal: 'safety', when: '3to5', work: 'lt1', payday: '9' });
  a.click('[data-go=ask]');
  a.type('askq', 'What is NAV?');
  a.$('.askf').dispatchEvent(new a.window.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r));
  assert.match(a.log(), /q1_noted \{"added":true\}/);
  assert.doesNotMatch(a.log(), /safety|3to5|"9"|:9|NAV/);
});

test('"Not now" hides the card, and a second one removes it', () => {
  const a = open();
  a.click('[data-go=optout]');
  a.click('[data-go=notnow]');
  assert.match(a.body(), /hidden for 7 days/);
  a.click('.box [data-go=q1]');
  a.click('[data-go=notnow]');
  assert.doesNotMatch(a.body(), /hidden for 7 days|Plan your next investment/);
});

test('a question with a saved answer never leaves the phone', async () => {
  const { a } = visit({});
  a.click('[data-go=ask]');
  a.type('askq', 'What is an exit load?');
  a.$('.askf').dispatchEvent(new a.window.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r));
  assert.equal(a.sent.length, 0);
  assert.match(a.body(), /Saved answer/);
  assert.doesNotMatch(a.body(), /class="by live"/);
});

test('the round chat button opens the chat and brings people back to the same screen', () => {
  const a = open();
  assert.ok(a.$('#fab').hidden); // not on the opt-in screen
  a.click('[data-go=optout]');
  assert.ok(!a.$('#fab').hidden);
  const home = a.body();
  a.click('#fab');
  assert.ok(a.$('#askq'));
  assert.ok(a.$('#fab').hidden);
  a.click('[data-go=askback]');
  assert.equal(a.body(), home);
});
