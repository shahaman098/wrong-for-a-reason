import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES, ITEMS, beliefs, nextItem, diagnose, recheck, kind, encode, decode, talkingPoint, MAX_QUESTIONS, simulate } from '../docs/core.mjs';

const take = answerer => {
  const history = [];
  for (;;) {
    const result = diagnose(history);
    if (result) return { ...result, history };
    const item = nextItem(history);
    history.push([item, answerer(item, history.length)]);
  }
};

test('the correct rule matches real decimal values on every question', () => {
  for (const [a, b] of ITEMS) {
    const want = Number(a) > Number(b) ? '>' : Number(a) < Number(b) ? '<' : '=';
    assert.equal(RULES.correct.says(a, b), want, `${a} ${b}`);
  }
});

test('rules answer the textbook examples as expected', () => {
  assert.equal(RULES.longer.says('0.4', '0.35'), '<');
  assert.equal(RULES.whole.says('0.5', '0.05'), '=');
  assert.equal(RULES.shorter.says('0.3', '0.45'), '>');
  assert.equal(RULES.reciprocal.says('0.3', '0.4'), '>');
  assert.equal(RULES.money.says('0.453', '0.45'), '=');
  assert.equal(RULES.zeros.says('0.5', '0.05'), '=');
});

test('at least two questions separate every pair of rules, counting one puzzle of each kind', () => {
  const names = Object.keys(RULES);
  for (const x of names) for (const y of names) if (x < y) {
    const apart = ITEMS.filter(([a, b]) => RULES[x].says(a, b) !== RULES[y].says(a, b)).map(kind);
    const n = apart.filter(k => k === 'plain').length + new Set(apart.filter(k => k !== 'plain')).size;
    assert.ok(n >= 2, `${x} and ${y}: ${n}`);
  }
});

test('one session has at most one puzzle of each kind', () => {
  for (const rule in RULES) {
    const kinds = take(([a, b]) => RULES[rule].says(a, b)).history.map(([i]) => kind(i)).filter(k => k !== 'plain');
    assert.equal(new Set(kinds).size, kinds.length);
  }
});

test('a learner who follows a rule without slips is always identified', () => {
  for (const rule in RULES) {
    const r = take(([a, b]) => RULES[rule].says(a, b));
    assert.equal(r.rule, rule);
    assert.ok(r.history.length <= MAX_QUESTIONS);
  }
});

test('no question is asked twice', () => {
  const { history } = take((_, i) => '<=>'[i % 3]);
  assert.equal(new Set(history.map(([i]) => i.join())).size, history.length);
});

test('chances add up to one', () => {
  const sum = Object.values(beliefs([[['0.4', '0.35'], '<']])).reduce((a, b) => a + b);
  assert.ok(Math.abs(sum - 1) < 1e-9);
});

test('every wrong rule has three re-check questions it fails', () => {
  for (const rule in RULES) if (rule !== 'correct') {
    const items = recheck(rule, []);
    assert.equal(items.length, 3, rule);
    for (const [a, b] of items) assert.notEqual(RULES[rule].says(a, b), RULES.correct.says(a, b));
  }
});

test('re-check questions are new, and swapping to the opposite rule fails them', () => {
  const swaps = { longer: 'shorter', whole: 'shorter', shorter: 'longer', reciprocal: 'whole' };
  for (const rule in RULES) if (rule !== 'correct') {
    const { history } = take((item) => RULES[rule].says(...item)), items = recheck(rule, history);
    const used = new Set(history.map(([i]) => i.join()));
    for (const i of items) assert.ok(!used.has(i.join()), `${rule} repeats ${i}`);
    if (swaps[rule]) assert.ok(items.some(i => RULES[swaps[rule]].says(...i) !== RULES.correct.says(...i)), rule);
  }
});

test('the simulation on the page finds the right rule when nobody slips', () => {
  for (const rule in RULES) assert.equal(simulate(rule, 0, Math.random).rule, rule);
});

test('one wrong character in a code is always caught', () => {
  const code = encode(take(([a, b]) => RULES.whole.says(a, b)).history);
  for (let i = 0; i < 5; i++) for (const c of '23456789ABCDEFGHJKLMNPQRSTUVWXYZ') if (c !== code[i]) {
    assert.equal(decode(code.slice(0, i) + c + code.slice(i + 1)), null);
  }
  for (const bad of ['', 'HELLO', '22222', 'ABC', '0O1I0']) assert.equal(decode(bad), null, bad);
});

test('the talking point splits the class, and is empty when everyone agrees', () => {
  const { item, split } = talkingPoint({ correct: 10, whole: 10, unclear: 3 });
  assert.notEqual(RULES.correct.says(...item), RULES.whole.says(...item));
  assert.ok(Math.abs(split['<'] + split['='] + split['>'] - 1) < 1e-9);
  const even = talkingPoint({ correct: 13, whole: 6, longer: 3, shorter: 3, reciprocal: 2, money: 2, zeros: 1 });
  assert.ok(Math.max(...Object.values(even.split)) < 0.75);
  assert.equal(talkingPoint({ correct: 12 }), null);
  assert.equal(talkingPoint({ unclear: 5 }), null);
});
