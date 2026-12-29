// Does the same method work on another topic? A trial with fractions, using simulated learners only.
// The method, the 10% slip, the 95% stopping point and the 5 to 10 questions are the same as docs/core.mjs.
// Only the rules and the questions are new. We wrote these rules. They have not been checked against student data.
const sign = n => (n > 0 ? '>' : n < 0 ? '<' : '=');
export const RULES = {
  correct: { name: 'Compares the values', says: ([a, b], [c, d]) => sign(a * d - c * b) },
  bottom: { name: 'Bigger bottom number means larger', says: ([a, b], [c, d]) => sign(b - d || a - c) },
  smallBottom: { name: 'Smaller bottom number always means larger', says: ([a, b], [c, d]) => sign(d - b || a - c) },
  top: { name: 'Looks only at the top number', says: ([a], [c]) => sign(a - c) },
  gap: { name: 'Smaller gap between top and bottom means larger', says: ([a, b], [c, d]) => sign((d - c) - (b - a)) },
};
const NAMES = [...Object.keys(RULES), 'unclear'], ANSWERS = ['<', '=', '>'], SLIP = 0.1;
const all = []; for (let b = 2; b <= 9; b++) for (let a = 1; a < b; a++) all.push([a, b]);
export const ITEMS = all.flatMap((x, i) => all.slice(i + 1).map(y => [x, y]));
const like = (r, [x, y], ans) => (r === 'unclear' ? 1 / 3 : RULES[r].says(x, y) === ans ? 1 - SLIP : SLIP / 2);
const update = (p, item, ans) => { const q = NAMES.map((r, i) => p[i] * like(r, item, ans)), t = q.reduce((x, y) => x + y); return q.map(x => x / t); };
const doubt = p => -p.reduce((s, x) => s + (x > 0 ? x * Math.log2(x) : 0), 0);
const seen = new Map();
function next(p, used, key) {
  if (seen.has(key)) return seen.get(key);
  let best = null;
  ITEMS.forEach((item, i) => {
    if (used.has(i)) return;
    const after = ANSWERS.reduce((s, ans) => s + NAMES.reduce((c, r, k) => c + p[k] * like(r, item, ans), 0) * doubt(update(p, item, ans)), 0);
    if (!best || after < best.after - 1e-9) best = { i, after };
  });
  seen.set(key, best.i); return best.i;
}
let seed = 20261229;
const random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
export function run(rule, slip, chosen) {
  let p = NAMES.map(() => 1 / NAMES.length), key = ''; const used = new Set();
  for (;;) {
    let i; if (chosen) i = next(p, used, key); else do i = Math.floor(random() * ITEMS.length); while (used.has(i));
    used.add(i);
    let ans = RULES[rule].says(...ITEMS[i]); if (random() < slip) ans = ANSWERS.filter(x => x !== ans)[random() < 0.5 ? 0 : 1];
    p = update(p, ITEMS[i], ans); key += i + ans;
    const k = p.indexOf(Math.max(...p));
    if (used.size >= 5 && p[k] >= 0.95) return { rule: NAMES[k], asked: used.size };
    if (used.size >= 10) return { rule: 'unclear', asked: 10 };
  }
}
if (import.meta.url === `file://${process.argv[1]}`) {
  for (const slip of [0, 0.1, 0.2]) for (const chosen of [true, false]) {
    let right = 0, unclear = 0, asked = 0, n = 0;
    for (const rule of Object.keys(RULES)) for (let i = 0; i < 1000; i++) { const r = run(rule, slip, chosen); n++; asked += r.asked; if (r.rule === rule) right++; else if (r.rule === 'unclear') unclear++; }
    console.log(`slip ${slip}`, chosen ? 'chosen questions' : 'random questions', `right ${(100 * right / n).toFixed(1)}%`, `unclear ${(100 * unclear / n).toFixed(1)}%`, `wrong ${(100 * (n - right - unclear) / n).toFixed(1)}%`, `questions ${(asked / n).toFixed(1)}`);
  }
}
