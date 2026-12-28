import test from 'node:test';
import assert from 'node:assert/strict';
import { TABLE, GROUPS, agreement } from '../tools/published.mjs';
import { RULES } from '../docs/core.mjs';

test('the published table is copied in full, larger number first', () => {
  assert.equal(TABLE.length, 24);
  for (const row of TABLE) { assert.equal(row.length, 10); assert.ok(Number(row[0]) > Number(row[1]), row.join(' ')); }
});

test('each group of real students is predicted best by the rule we match it to', () => {
  for (const [group, { rule }] of Object.entries(GROUPS)) {
    if (!rule) continue;
    const ours = agreement(group, rule);
    assert.ok(ours > 0.95, `${group} ${ours}`);
    // "Longer" and "whole number" give the same answers to these 24 questions, so they tie.
    for (const other of Object.keys(RULES)) assert.ok(agreement(group, other) <= ours + 1e-9, `${group} ${other}`);
  }
});
