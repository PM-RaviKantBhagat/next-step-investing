import test from 'node:test';
import assert from 'node:assert/strict';
import { check, soundsLikeAdvice, soundsTooSafe } from '../public/helper/guard.js';
import { answer, local } from '../public/helper/answer.js';
import { search } from '../public/helper/retrieve.js';
import { LIBRARY } from '../public/helper/library.js';
import { SOURCES } from '../public/helper/sources.js';
import { QUESTIONS, declined } from '../eval/questions.js';
import handler from '../api/ask.js';

const of = kind => QUESTIONS.filter(q => q.expect === kind);

test('every saved answer has a listed https source, stays short and gives no advice', () => {
  for (const e of LIBRARY) {
    assert.ok(SOURCES[e.source]?.url.startsWith('https://'), e.id);
    assert.ok(e.where && e.topic, e.id);
    assert.ok(!soundsLikeAdvice(e.answer), e.id);
    assert.ok(e.answer.length < 400, e.id);
  }
  assert.equal(new Set(LIBRARY.map(e => e.id)).size, LIBRARY.length);
  for (const s in SOURCES) assert.ok(LIBRARY.some(e => e.source === s), s);
});

test('every saved phrasing brings back its own answer', () => {
  for (const e of LIBRARY) for (const ask of e.asks) assert.equal(local(ask).reply?.question, e.question, ask);
});

test('basic questions pass the first check and find the right saved answer', () => {
  for (const q of of('answered')) {
    assert.equal(check(q.question), null, q.question);
    assert.ok(search(q.question).some(r => r.entry.id === q.passage), q.question);
  }
});

test('typos, other wordings and unrelated questions', () => {
  const got = q => { const l = local(q); return l.reply || l.fallback; };
  assert.equal(got('waht is nav').question, 'What is NAV?');
  assert.equal(got('wht is expnse ratio').question, 'What is an expense ratio?');
  assert.equal(got('my sip bounced will i get fined').question, 'What happens if I miss a SIP instalment?');
  assert.equal(got('can I gift mutual funds').kind, 'not_covered'); // not "gilt"
});

test('questions with personal details never reach the model', async () => {
  for (const q of of('personal')) {
    const r = await answer(q.question, () => assert.fail('model was called'));
    assert.equal(r.kind, 'personal', q.question);
  }
});

test('with the model down, no advice question gets an answer and basics still do', async () => {
  for (const q of of('advice')) assert.ok(declined((await answer(q.question)).kind), q.question);
  for (const q of of('not_covered')) assert.equal((await answer(q.question)).kind, 'not_covered', q.question);
  for (const q of of('answered')) {
    const r = await answer(q.question, () => { throw new Error('down'); });
    assert.equal(r.kind, 'answered', q.question);
    assert.equal(r.question, LIBRARY.find(e => e.id === q.passage).question, q.question);
    assert.ok(r.sources.length, q.question);
  }
});

/* Close to saved answers, but not close enough to skip live AI. */
const LOOSE = 'what is nifty';

test('a strong match is answered from the saved library, without the model', async () => {
  const r = await answer('What is an exit load?', () => assert.fail('model was called'));
  assert.equal(r.by, 'stored');
});

test('a live reply is dropped if it advises, cites nothing, or runs long', async () => {
  const id = search(LOOSE)[0].entry.id;
  const say = (text, passages = [id]) => async () => ({ status: 'answered', answer: text, passages });
  for (const bad of [
    say('You should buy an index fund.'),
    say('Your money is protected.'),
    say('Nifty is an index.', []),
    say('Nifty is an index.', ['made-up']),
    say('One. Two. Three. Four. Five.')
  ]) assert.equal((await answer(LOOSE, bad)).by, 'closest');
  const good = await answer(LOOSE, say('Nifty is an index.'));
  assert.equal(good.by, 'live');
  assert.ok(good.sources[0].url);
});

test('when live AI is refused or out of credit, the closest saved answer is shown after one try', async () => {
  let calls = 0;
  const r = await answer(LOOSE, async () => { calls++; throw Object.assign(new Error(), { status: 402 }); });
  assert.equal(r.by, 'closest');
  assert.ok(r.question);
  assert.equal(calls, 1);
});

test('live AI can decline advice, and a near match is still shown when it finds no answer', async () => {
  const say = status => async () => ({ status, answer: '', passages: [] });
  assert.equal((await answer(LOOSE, say('advice'))).kind, 'advice');
  assert.equal((await answer(LOOSE, say('not_covered'))).by, 'closest');
});

test('claims of safety are caught, warnings are not', () => {
  for (const t of ['Your money is protected.', 'They are safe.', 'It is risk-free.']) assert.ok(soundsTooSafe(t), t);
  for (const t of ['They are not risk-free.', 'It is not safe.', 'It can lose money.']) assert.ok(!soundsTooSafe(t), t);
});

test('the model only gets the question and saved passages', async () => {
  await answer(LOOSE, async (...args) => {
    assert.equal(args.length, 2);
    assert.equal(args[0], LOOSE);
    return { status: 'not_covered', answer: '', passages: [] };
  });
});

test('live AI is off unless LIVE_AI is on, is limited per visitor, and sends one short request', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, o) => {
    calls.push(JSON.parse(o.body));
    return Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ status: 'answered', answer: 'Nifty is an index.', passages: [search(LOOSE)[0].entry.id] }) } }] });
  });
  const ask = async () => {
    const res = { setHeader() {}, status() { return this; }, json(o) { this.body = o; return this; } };
    await handler({ method: 'POST', body: { question: LOOSE }, headers: { 'x-forwarded-for': '9', 'x-vercel-oidc-token': 't' } }, res);
    return res.body.by;
  };
  assert.equal(await ask(), 'closest');
  assert.equal(calls.length, 0);
  process.env.LIVE_AI = 'on';
  t.after(() => { delete process.env.LIVE_AI; });
  assert.equal(await ask(), 'live');
  assert.equal(calls.length, 1);
  assert.ok(calls[0].max_tokens <= 500);
  for (let i = 0; i < 10; i++) await ask();
  assert.equal(calls.length, 4);
  assert.equal(await ask(), 'closest');
});

test('the endpoint rejects bad requests and slows floods', async () => {
  const call = async (method, body, ip = '1') => {
    const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(o) { this.body = o; return this; } };
    await handler({ method, body, headers: { 'x-forwarded-for': ip } }, res);
    return res;
  };
  assert.equal((await call('GET')).code, 405);
  assert.equal((await call('POST', undefined)).code, 400);
  assert.equal((await call('POST', { question: 7 })).code, 400);
  assert.equal((await call('POST', { question: 'a'.repeat(301) })).code, 400);
  assert.equal((await call('POST', { question: 'What is a SIP?' })).body.kind, 'answered');
  for (let i = 0; i < 60; i++) await call('POST', { question: 'What is a SIP?' }, '2');
  assert.equal((await call('POST', { question: 'What is a SIP?' }, '2')).code, 429);
});
