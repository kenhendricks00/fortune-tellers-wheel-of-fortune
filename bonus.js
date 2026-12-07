import { openCategories, pickPuzzle } from './puzzles.js';
import { showPuzzle } from './board.js';
import { clearGuessedLetters } from './letters.js';
import { revealStartingLetters } from './rstlne.js';
import { chooseBonusLetters } from './bonus-picks.js';
import { checkBonusAnswer, finishBonusRound } from './bonus-result.js';

const CATEGORY_CHOICES = 3;
const BONUS_SECONDS = 30;

// The 24 bonus prizes. One is picked at random for each bonus round.
export const BONUS_PRIZES = [
  { name: 'a new car', value: 30000 },
  { name: 'a trip to Hawaii', value: 12000 },
  { name: 'a cruise to the Bahamas', value: 8000 },
  { name: 'a jet ski', value: 10000 },
  { name: 'a home theater system', value: 6000 },
  { name: 'a hot tub', value: 9000 },
  { name: 'a motorcycle', value: 15000 },
  { name: 'a year of free groceries', value: 7500 },
  { name: 'a cash prize', value: 25000 },
  { name: 'the grand prize', value: 100000 },
  { name: 'a trip to Paris', value: 14000 },
  { name: 'a ski trip to Colorado', value: 9500 },
  { name: 'a pickup truck', value: 40000 },
  { name: 'a camper', value: 35000 },
  { name: 'a boat', value: 28000 },
  { name: 'a kitchen makeover', value: 20000 },
  { name: 'a gaming setup', value: 5000 },
  { name: 'a diamond necklace', value: 11000 },
  { name: 'a living room set', value: 8500 },
  { name: 'a pair of e-bikes', value: 6500 },
  { name: 'a trip to Japan', value: 16000 },
  { name: 'a golf cart', value: 12500 },
  { name: 'a year of free gas', value: 5500 },
  { name: 'a smart home package', value: 7000 },
];

const panel = document.getElementById('bonus-panel');
const categoryButtons = document.getElementById('bonus-categories');
const timerElement = document.getElementById('bonus-timer');
const answerForm = document.getElementById('bonus-form');
const messageElement = document.getElementById('message');

function say(text) {
  messageElement.textContent = text;
}

function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function setAnswerEnabled(enabled) {
  for (const control of answerForm.elements) {
    control.disabled = !enabled;
  }
}

// Up to three different random categories that still have a puzzle left.
function categoryChoices() {
  const categories = openCategories();
  const choices = [];
  while (choices.length < CATEGORY_CHOICES && categories.length > 0) {
    const i = Math.floor(Math.random() * categories.length);
    choices.push(categories.splice(i, 1)[0]);
  }
  return choices;
}

// Shows the category buttons and resolves with the one the winner clicks.
function chooseCategory(player) {
  say(`${player.name}, pick a category for the bonus round.`);
  return new Promise((resolve) => {
    for (const category of categoryChoices()) {
      const button = document.createElement('button');
      button.textContent = category;
      button.addEventListener('click', () => {
        categoryButtons.innerHTML = '';
        resolve(category);
      });
      categoryButtons.appendChild(button);
    }
  });
}

// Gives the winner 30 seconds to solve. Resolves true if they solve it in time,
// or false when time runs out. The answer box is turned off after that.
function guessBeforeTimeRunsOut(player) {
  let secondsLeft = BONUS_SECONDS;
  timerElement.textContent = `Time left: ${secondsLeft}`;
  answerForm.hidden = false;
  setAnswerEnabled(true);
  say(`${player.name}, you have ${BONUS_SECONDS} seconds to solve the puzzle.`);

  return new Promise((resolve) => {
    function stop(solved) {
      clearInterval(timer);
      setAnswerEnabled(false);
      resolve(solved);
    }

    const timer = setInterval(() => {
      secondsLeft -= 1;
      timerElement.textContent = `Time left: ${secondsLeft}`;
      if (secondsLeft === 0) {
        timerElement.textContent = "Time's up!";
        stop(false);
      }
    }, 1000);

    answerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = answerForm.querySelector('input');
      const guess = input.value.trim().toUpperCase();
      input.value = '';
      if (guess && checkBonusAnswer(guess)) stop(true);
    });
  });
}

export async function playBonusRound(player) {
  panel.hidden = false;
  const category = await chooseCategory(player);
  const prize = randomItem(BONUS_PRIZES);

  showPuzzle(pickPuzzle(category));
  clearGuessedLetters();
  revealStartingLetters();
  await chooseBonusLetters(player);

  const solved = await guessBeforeTimeRunsOut(player);
  finishBonusRound(player, prize, solved);
}
