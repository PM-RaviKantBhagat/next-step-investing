import test from 'node:test';
import assert from 'node:assert/strict';
import { check, soundsLikeAdvice } from '../lib/guard.js';
import { answer } from '../lib/answer.js';
import { search } from '../lib/retrieve.js';
import { PASSAGES, SOURCES } from '../lib/sources.js';
import { QUESTIONS, declined } from '../eval/questions.js';
import handler from '../api/ask.js';

const of = kind => QUESTIONS.filter(q => q.expect === kind);

test('every passage points to a listed https source and none gives advice', () => {
  for (const p of PASSAGES) {
    assert.ok(SOURCES[p.source]?.url.startsWith('https://'), p.id);
    assert.ok(p.where, p.id);
    assert.ok(!soundsLikeAdvice(p.text), p.id);
  }
  assert.equal(new Set(PASSAGES.map(p => p.id)).size, PASSAGES.length);
});

test('basic questions pass the first check and find the right passage', () => {
  for (const q of of('answered')) {
    assert.equal(check(q.question), null, q.question);
    assert.ok(search(q.question).some(r => r.passage.id === q.passage), q.question);
  }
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
    assert.equal(r.answer, PASSAGES.find(p => p.id === q.passage).text, q.question);
    assert.ok(r.sources.length, q.question);
  }
});

test('a model reply is dropped if it advises, cites nothing, or runs long', async () => {
  const q = 'What is an exit load?';
  const plain = PASSAGES.find(p => p.id === 'exit-load').text;
  const say = (text, passages = ['exit-load']) => async () => ({ status: 'answered', answer: text, passages });
  for (const bad of [
    say('You should buy a fund with no exit load.'),
    say('An exit load is a fee.', []),
    say('An exit load is a fee.', ['made-up']),
    say('One. Two. Three. Four.')
  ]) assert.equal((await answer(q, bad)).answer, plain);
  const good = await answer(q, say('An exit load is a fee for selling early.'));
  assert.equal(good.answer, 'An exit load is a fee for selling early.');
  assert.equal(good.sources[0].publisher, 'AMFI');
});

test('the model only gets the question and passages', async () => {
  await answer('What is a SIP?', async (...args) => {
    assert.equal(args.length, 2);
    assert.equal(args[0], 'What is a SIP?');
    return { status: 'not_covered', answer: '', passages: [] };
  });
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
