import test from 'node:test';
import { checkCodes, guessers } from './session.mjs';
import { RULES } from '../docs/core.mjs';

// Split across files because Node runs test files at the same time.
test('a code rebuilds the exact session for every rule', () => checkCodes(Object.values(RULES).map(r => ([a, b]) => r.says(a, b))));
test('a code rebuilds the exact session for 100 guessers, part 1', () => checkCodes(guessers(7, 100)));
