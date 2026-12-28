import assert from 'node:assert/strict';
import { nextItem, diagnose, encode, decode } from '../docs/core.mjs';

/** Run guessing learners through the check and make sure each code rebuilds its session. */
export function checkCodes(learners) {
  for (const learner of learners) {
    const history = [];
    while (!diagnose(history)) { const item = nextItem(history); history.push([item, learner(item)]); }
    const code = encode(history);
    assert.equal(code.length, 5);
    assert.deepEqual(decode(code), history);
    assert.deepEqual(decode(` ${code.toLowerCase()} `), history);
  }
}
export function guessers(seed, count) {
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => () => '<=>'[Math.floor(random() * 3)]);
}
