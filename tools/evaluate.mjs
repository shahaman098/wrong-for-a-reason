// Simulated learners only. Compares chosen questions with random ones and with the full list.
import { writeFileSync } from 'node:fs';
import { RULES, ITEMS, nextItem, diagnose, beliefs, top, CONFIDENT } from '../docs/core.mjs';

const RUNS = Number(process.env.RUNS || 1000);
let seed = 20261224;
const random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const pick = list => list[Math.floor(random() * list.length)];
const shuffled = () => { const a = [...ITEMS]; for (let i = a.length - 1; i; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// The same answers always lead to the same next question, so remember it.
const seen = new Map();
const chosen = history => {
  const key = history.map(([i, a]) => i.join() + a).join('|');
  if (!seen.has(key)) seen.set(key, nextItem(history));
  return seen.get(key);
};

/** A learner answers with one of their rules (picked fresh each time), and sometimes slips. */
const answer = (rules, [a, b], slip) => {
  const own = rules.length ? RULES[pick(rules)].says(a, b) : null;
  return own && random() >= slip ? own : pick(['<', '=', '>'].filter(x => x !== own));
};

const METHODS = {
  chosen(rules, slip) {
    const history = []; let result;
    while (!(result = diagnose(history))) { const item = chosen(history); history.push([item, answer(rules, item, slip)]); }
    return { rule: result.rule, asked: history.length };
  },
  random(rules, slip) {
    const history = [], order = shuffled(); let result;
    while (!(result = diagnose(history))) { const item = order[history.length]; history.push([item, answer(rules, item, slip)]); }
    return { rule: result.rule, asked: history.length };
  },
  all(rules, slip) {
    const [rule, chance] = top(beliefs(ITEMS.map(item => [item, answer(rules, item, slip)])));
    return { rule: chance >= CONFIDENT ? rule : 'unclear', asked: ITEMS.length };
  },
};

function score(method, learners, slip, runs) {
  let right = 0, unclear = 0, asked = 0, n = 0;
  for (const rules of learners) for (let i = 0; i < runs; i++) {
    const r = METHODS[method](rules, slip);
    n++; asked += r.asked;
    if (r.rule === 'unclear') unclear++; else if (rules.includes(r.rule)) right++;
  }
  const pc = x => Math.round(1000 * x / n) / 10;
  return { method, slip, right: pc(right), unclear: pc(unclear), wrong: pc(n - right - unclear), asked: Math.round(10 * asked / n) / 10 };
}

const names = Object.keys(RULES), single = names.map(r => [r]);
const pairs = names.flatMap((x, i) => names.slice(i + 1).map(y => [x, y]));
const out = { runsPerRule: RUNS, questionsInList: ITEMS.length, confident: CONFIDENT, oneRule: [], perRule: [], mixesTwoRules: [], guesses: [] };
for (const slip of [0, 0.1, 0.2]) for (const m in METHODS) out.oneRule.push(score(m, single, slip, RUNS));
for (const r of names) out.perRule.push({ rule: r, ...score('chosen', [[r]], 0.1, RUNS) });
for (const m in METHODS) out.mixesTwoRules.push(score(m, pairs, 0.1, Math.ceil(RUNS / 3)));
for (const m in METHODS) out.guesses.push(score(m, [[]], 0, RUNS));
writeFileSync(new URL('../evaluation.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
for (const k of ['oneRule', 'perRule', 'mixesTwoRules', 'guesses']) { console.log(k); console.table(out[k]); }
