import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, lineRange } from '../docs/core.mjs';

test('both numbers always land on the number line', () => {
  for (const [a, b] of ITEMS) {
    const [lo, hi] = lineRange(a, b);
    for (const s of [a, b]) assert.ok(Number(s) >= lo - 1e-9 && Number(s) <= hi + 1e-9, `${a} ${b}: ${lo} to ${hi}`);
  }
});

test('close pairs are zoomed, others use the whole line', () => {
  assert.deepEqual(lineRange('0.453', '0.45'), [0.45, 0.46]);
  assert.deepEqual(lineRange('0.802', '0.82'), [0.8, 0.82]);
  assert.deepEqual(lineRange('0.4', '0.35'), [0, 1]);
});
