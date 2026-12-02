import { revealLetter } from './board.js';
import { hasBeenGuessed, markGuessed } from './letters.js';

const container = document.getElementById('bonus-letters');
const messageElement = document.getElementById('message');

function isVowel(letter) {
  return 'AEIOU'.includes(letter);
}

// Returns what's wrong with the picks, or an empty string if they are
// three new consonants and one new vowel.
function checkPicks(text) {
  if (!/^[A-Z]{4}$/.test(text)) return 'Type four letters: three consonants and one vowel.';

  const letters = [...text];
  if (new Set(letters).size !== 4) return 'Pick four different letters.';

  const used = letters.find(hasBeenGuessed);
  if (used) return `${used} was already given. Pick a different letter.`;

  if (letters.filter(isVowel).length !== 1) return 'Pick exactly three consonants and one vowel.';
  return '';
}

// Asks the winner for three consonants and a vowel and reveals them on the board.
// Resolves with the four letters.
export function chooseBonusLetters(player) {
  container.innerHTML = `
    <form>
      <label for="bonus-picks-input">3 consonants, 1 vowel</label>
      <input id="bonus-picks-input" maxlength="4" autocomplete="off">
      <button>Reveal</button>
    </form>`;
  const form = container.querySelector('form');
  const input = form.querySelector('input');
  messageElement.textContent = `${player.name}, pick three more consonants and one vowel.`;

  return new Promise((resolve) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = input.value.trim().toUpperCase();
      input.value = '';

      const problem = checkPicks(text);
      if (problem) {
        messageElement.textContent = problem;
        return;
      }

      for (const letter of text) {
        markGuessed(letter);
        revealLetter(letter);
      }
      container.innerHTML = '';
      resolve(text);
    });
  });
}
