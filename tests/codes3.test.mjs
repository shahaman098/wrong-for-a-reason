import test from 'node:test';
import { checkCodes, guessers } from './session.mjs';

// Split across files because Node runs test files at the same time.
test('a code rebuilds the exact session for 100 guessers, part 3', () => checkCodes(guessers(50021, 100)));
