// Works out which rule a learner follows when comparing decimals. No dependencies.
// Numbers are strings, because 0.5 and 0.50 look different to a learner.

const digits = s => s.split('.')[1];
const sign = n => (n > 0 ? '>' : n < 0 ? '<' : '=');
const byValue = (a, b) => {
  const n = Math.max(digits(a).length, digits(b).length);
  return Number(digits(a).padEnd(n, '0')) - Number(digits(b).padEnd(n, '0'));
};
const length = s => digits(s).length;
const whole = s => Number(digits(s));

// Each rule answers "a ? b" the way a learner holding it would.
export const RULES = {
  correct: { name: 'Compares place by place', says: (a, b) => sign(byValue(a, b)) },
  longer: { name: 'Longer means larger', says: (a, b) => sign(length(a) - length(b) || byValue(a, b)) },
  whole: { name: 'Reads decimals as whole numbers', says: (a, b) => sign(whole(a) - whole(b)) },
  shorter: { name: 'Shorter means larger', says: (a, b) => sign(length(b) - length(a) || byValue(a, b)) },
  reciprocal: { name: 'Bigger digits mean a smaller number', says: (a, b) => sign(whole(b) - whole(a)) },
  money: { name: 'Stops after two places, like money', says: (a, b) => sign(byValue(a.slice(0, 4), b.slice(0, 4))) },
  zeros: { name: 'Ignores zeros right after the point', says: (a, b) => sign(byValue('0.' + (digits(a).replace(/^0+/, '') || '0'), '0.' + (digits(b).replace(/^0+/, '') || '0'))) },
};

export const ITEMS = [
  ['0.4', '0.35'], ['0.3', '0.45'], ['0.6', '0.62'], ['0.7', '0.4'], ['0.25', '0.68'], ['0.5', '0.05'],
  ['0.50', '0.5'], ['0.08', '0.3'], ['0.045', '0.35'], ['0.453', '0.45'], ['0.731', '0.738'], ['0.2', '0.137'],
  ['0.86', '0.9'], ['0.75', '0.8'], ['0.4', '0.457'], ['0.03', '0.030'], ['0.07', '0.6'], ['0.62', '0.625'],
  ['0.129', '0.12'], ['0.3', '0.30'], ['0.19', '0.2'], ['0.802', '0.82'], ['0.6', '0.06'], ['0.91', '0.19'],
  ['0.27', '0.3'], ['0.5', '0.49'], ['0.348', '0.341'], ['0.1', '0.09'], ['0.8', '0.812'], ['0.055', '0.5'],
  ['0.4', '0.03'], ['0.7', '0.02'], ['0.62', '0.047'], ['0.05', '0.9'],
];

const NAMES = Object.keys(RULES);
const SLIP = 0.1; // chance of a careless answer that does not match the learner's rule
const GUESS = 'unclear';

export const MIN_QUESTIONS = 5;
export const MAX_QUESTIONS = 10;
export const CONFIDENT = 0.95;

export function likelihood(rule, [a, b], answer) {
  if (rule === GUESS) return 1 / 3;
  return RULES[rule].says(a, b) === answer ? 1 - SLIP : SLIP / 2;
}

/** Chance of each rule after a list of [item, answer] pairs. Every rule starts equally likely. */
export function beliefs(history) {
  const p = Object.fromEntries([...NAMES, GUESS].map(r => [r, 1]));
  for (const [item, answer] of history) for (const r in p) p[r] *= likelihood(r, item, answer);
  const total = Object.values(p).reduce((x, y) => x + y, 0);
  for (const r in p) p[r] /= total;
  return p;
}

const entropy = p => -Object.values(p).reduce((sum, x) => sum + (x > 0 ? x * Math.log2(x) : 0), 0);

/** "equal" and "zeros" questions are puzzles about zeros. One of each is enough to start with. */
export function kind([a, b]) {
  if (byValue(a, b) === 0) return 'equal';
  return digits(a).replace(/^0+/, '') === digits(b).replace(/^0+/, '') ? 'zeros' : 'plain';
}

/** The unused question expected to remove the most doubt about which rule is in use. */
export function nextItem(history) {
  const p = beliefs(history);
  const used = new Set(history.map(([item]) => item.join()));
  const puzzles = new Set(history.map(([item]) => kind(item)).filter(k => k !== 'plain'));
  let best = null;
  for (const item of ITEMS) {
    if (used.has(item.join()) || puzzles.has(kind(item))) continue;
    let after = 0;
    for (const answer of ['<', '=', '>']) {
      const chance = Object.keys(p).reduce((sum, r) => sum + p[r] * likelihood(r, item, answer), 0);
      after += chance * entropy(beliefs([...history, [item, answer]]));
    }
    if (!best || after < best.after - 1e-9) best = { item, after };
  }
  return best && best.item;
}

export function top(p) {
  return Object.entries(p).sort((x, y) => y[1] - x[1])[0];
}

/** null while more questions are needed, otherwise { rule, chance }. "unclear" is a valid result. */
export function diagnose(history) {
  const [rule, chance] = top(beliefs(history));
  if (history.length >= MIN_QUESTIONS && chance >= CONFIDENT) return { rule, chance };
  if (history.length >= MAX_QUESTIONS) return { rule: GUESS, chance };
  return null;
}

// Only for the re-check. Adding to ITEMS would change what old codes mean.
const EXTRA = [['0.237', '0.23'], ['0.564', '0.569'], ['0.71', '0.718'], ['0.2', '0.02'], ['0.08', '0.8']];

/** Fresh questions the learner's rule gets wrong, chosen so that swapping to another wrong rule rarely passes. */
export function recheck(rule, history, count = 3) {
  const used = new Set(history.map(([item]) => item.join()));
  const right = (r, item) => RULES[r].says(...item) === RULES.correct.says(...item);
  const pool = [...ITEMS, ...EXTRA].filter(i => !right(rule, i)), chosen = [];
  let rivals = NAMES.filter(r => r !== 'correct');
  while (chosen.length < count) {
    const score = i => (used.has(i.join()) ? 0 : 100) + rivals.filter(r => !right(r, i)).length;
    const best = pool.reduce((x, y) => (score(y) > score(x) ? y : x));
    pool.splice(pool.indexOf(best), 1);
    chosen.push(best);
    rivals = rivals.filter(r => right(r, best));
  }
  return chosen;
}

/** One simulated learner. A slip swaps the answer for one of the other two. */
export function simulate(rule, slip, random, chosen = true) {
  const history = [], pool = [...ITEMS];
  while (!diagnose(history)) {
    const item = chosen ? nextItem(history) : pool.splice(Math.floor(random() * pool.length), 1)[0], ans = RULES[rule].says(...item);
    history.push([item, random() < slip ? ['<', '=', '>'].filter(a => a !== ans)[random() < 0.5 ? 0 : 1] : ans]);
  }
  return { rule: diagnose(history).rule, asked: history.length };
}

// A learner's code holds their answers and nothing else. The questions follow from the answers,
// so replaying the answers rebuilds the whole session. No I, O, 0 or 1, which are easy to misread.
const LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const ANSWERS = '<=>';
const checkLetter = four => LETTERS[[...four].reduce((sum, c, i) => sum + LETTERS.indexOf(c) * (2 * i + 1), 0) % 32];

export function encode(history) {
  let n = history.reduce((sum, [, answer]) => sum * 3 + ANSWERS.indexOf(answer), 1), four = '';
  for (let i = 0; i < 4; i++) { four = LETTERS[n % 32] + four; n = Math.floor(n / 32); }
  return four + checkLetter(four);
}

/** The session behind a code, or null if the code was mistyped. */
export function decode(code) {
  const text = code.trim().toUpperCase();
  if (text.length !== 5 || [...text].some(c => !LETTERS.includes(c)) || checkLetter(text.slice(0, 4)) !== text[4]) return null;
  let n = [...text.slice(0, 4)].reduce((sum, c) => sum * 32 + LETTERS.indexOf(c), 0);
  const answers = [];
  while (n > 1) { answers.unshift(ANSWERS[n % 3]); n = Math.floor(n / 3); }
  if (n !== 1 || answers.length > MAX_QUESTIONS) return null;
  const history = [];
  for (const answer of answers) {
    if (diagnose(history)) return null; // the check would already have stopped
    history.push([nextItem(history), answer]);
  }
  return diagnose(history) ? history : null;
}

/** The question a class would disagree about most, given how many learners use each rule. */
export function talkingPoint(counts) {
  const rules = Object.keys(counts).filter(r => RULES[r] && counts[r] > 0);
  if (!rules.length) return null;
  const total = rules.reduce((sum, r) => sum + counts[r], 0);
  let best = null;
  for (const item of ITEMS) {
    if (kind(item) !== 'plain') continue;
    const split = { '<': 0, '=': 0, '>': 0 };
    for (const r of rules) split[RULES[r].says(...item)] += counts[r] / total;
    const doubt = 1 - Math.max(...Object.values(split)); // how many would not be in the majority
    if (doubt > 1e-9 && (!best || doubt > best.doubt + 1e-9)) best = { item, split, doubt };
  }
  return best;
}

/** Which stretch of the number line to draw. Close pairs get a zoomed one that still holds both numbers. */
export function lineRange(a, b) {
  const x = Number(a), y = Number(b);
  if (Math.abs(x - y) >= 0.02) return [0, 1];
  const lo = Math.floor(Math.min(x, y) * 100 + 1e-6), hi = Math.ceil(Math.max(x, y) * 100 - 1e-6);
  return [lo / 100, Math.max(hi, lo + 1) / 100];
}
