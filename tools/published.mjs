// Do our rules predict how real students answered?
// Percentage correct on 24 questions, by group, from Table 4 of Steinle and Stacey (2003),
// "Exploring the right, probing questions to uncover decimal misconceptions", MERGA 26, pp. 634-641.
// The authors put students into groups using these same questions, so some agreement is built in.
import { RULES } from '../docs/core.mjs';

export const GROUPS = { A1: { n: 443, rule: 'correct' }, A2: { n: 127, rule: 'money' }, L1: { n: 428, rule: 'whole' }, S1: { n: 106, rule: 'shorter' }, S3: { n: 225, rule: 'reciprocal' }, L2: { n: 122 }, L4: { n: 99 }, S5: { n: 121 } };
// larger, smaller, then % correct for A1 A2 L1 L2 L4 S1 S3 S5
export const TABLE = `4.8 4.63 97 99 4 14 11 97 95 93
0.5 0.36 97 98 2 2 4 95 98 96
0.8 0.75 98 98 1 0 2 95 97 96
3.92 3.4813 94 98 1 8 8 98 98 96
0.37 0.216 91 97 0 1 0 95 100 97
0.75 0.5 96 94 98 99 97 24 4 13
7.942 7.63 100 96 100 100 92 2 1 7
2.8325 2.516 98 98 99 98 95 3 0 1
5.736 5.62 95 93 99 98 98 4 1 4
0.426 0.3 99 97 100 100 98 3 0 2
4.7 4.08 96 98 11 95 55 98 96 90
8.514 8.052573 100 98 3 98 55 99 100 88
2.621 2.0687986 97 99 2 92 43 97 100 88
3.72 3.073 97 99 2 92 44 99 99 92
17.353 17.35 98 9 99 100 76 4 1 17
3.2618 3.26 96 6 100 99 75 2 0 13
8.24563 8.245 96 4 100 98 67 1 0 17
4.4502 4.45 93 8 99 94 75 1 0 16
1.85 1.84 99 100 100 99 96 97 4 76
3.76 3.71 98 98 100 100 95 99 4 70
0.4 0.3 95 96 100 98 95 90 10 60
0.42 0.35 99 97 98 99 92 93 8 43
2.954 2.186 100 98 96 100 86 89 2 31
0.872 0.813 100 98 100 100 87 92 2 29`.split('\n').map(l => l.split(' '));
const COLS = ['A1', 'A2', 'L1', 'L2', 'L4', 'S1', 'S3', 'S5'];
// Both numbers share the same whole part, and our rules only read the decimals.
const part = s => '0.' + s.split('.')[1];

/** Share of a group's answers that a rule predicts. "The same" counts as not correct, because students had to choose. */
export function agreement(group, rule) {
  const col = COLS.indexOf(group) + 2;
  return TABLE.reduce((sum, row) => { const right = Number(row[col]) / 100; return sum + (RULES[rule].says(part(row[0]), part(row[1])) === '>' ? right : 1 - right); }, 0) / TABLE.length;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let hit = 0, all = 0;
  for (const [g, { n, rule }] of Object.entries(GROUPS)) {
    const by = Object.keys(RULES).map(r => [r, agreement(g, r)]).sort((x, y) => y[1] - x[1]);
    if (rule) { hit += agreement(g, rule) * n; all += n; }
    console.log(g, `n=${n}`, rule ? `${rule} predicts ${(100 * agreement(g, rule)).toFixed(1)}%` : 'no rule of ours', '| best:', by.slice(0, 3).map(([r, v]) => `${r} ${(100 * v).toFixed(1)}`).join(', '));
  }
  console.log(`the five groups we cover, ${all} tests: ${(100 * hit / all).toFixed(1)}%`);
}
