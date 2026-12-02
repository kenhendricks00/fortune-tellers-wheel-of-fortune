import { revealLetter } from './board.js';
import { markGuessed } from './letters.js';

// Every bonus puzzle starts with these letters showing.
const STARTING_LETTERS = ['R', 'S', 'T', 'L', 'N', 'E'];

// Reveals every R, S, T, L, N and E and marks them as used.
export function revealStartingLetters() {
  for (const letter of STARTING_LETTERS) {
    markGuessed(letter);
    revealLetter(letter);
  }
}
