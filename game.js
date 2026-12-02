import { pickPuzzle } from './puzzles.js';
import { showPuzzle, revealLetter, revealAll, isCorrectSolution, hasHiddenVowels } from './board.js';
import {
  players, currentPlayer, setCurrentPlayer, passTurn, addToRoundTotal, goBankrupt, bankWinnings,
  playersWithTopBank, payConsolation, renderPlayers,
} from './players.js';
import { hasBeenGuessed, markGuessed, clearGuessedLetters } from './letters.js';
import { setRound } from './main.js';
import { runTossUp } from './tossup.js';
import { playBonusRound } from './bonus.js';

const ROUND_COUNT = 4;
const TOSSUP_PRIZE = 1000; // per round number, so $1000 before round 1, $2000 before round 2...
const TIEBREAKER_PRIZE = 1000;
const CONSOLATION_PRIZE = 1000;
const VOWEL_COST = 500;
const NO_VOWELS_MESSAGE = 'There are no more vowels in this puzzle.';

const spinButton = document.getElementById('spin-button');
const consonantForm = document.getElementById('consonant-form');
const vowelForm = document.getElementById('vowel-form');
const vowelInput = document.getElementById('vowel-input');
const solveForm = document.getElementById('solve-form');
const roundControls = document.getElementById('round-controls');
const nextButton = document.getElementById('next-button');
const messageElement = document.getElementById('message');

// What the players can do right now:
//   'waiting'  click the next button to move on
//   'tossup'   a toss-up is being played
//   'spin'     spin, buy a vowel or solve
//   'spinning' wait for the wheel to stop
//   'guess'    guess a consonant after landing on a cash wedge
//   'bonus'    the winner is playing the bonus round
let phase = 'waiting';
let round = 0;
let wedgeValue = 0;
let nextStep = null;

function setPhase(nextPhase) {
  phase = nextPhase;
  spinButton.disabled = phase !== 'spin';
  setFormEnabled(consonantForm, phase === 'guess');
  setFormEnabled(vowelForm, phase === 'spin' && hasHiddenVowels());
  vowelInput.placeholder = phase !== 'waiting' && !hasHiddenVowels() ? 'No vowels left' : '';
  setFormEnabled(solveForm, phase === 'spin');
  roundControls.hidden = phase === 'tossup' || phase === 'bonus';
  nextButton.hidden = phase !== 'waiting';
}

// Shows the next button with this label. Clicking it runs `step`.
function waitForNext(label, step) {
  nextButton.textContent = label;
  nextStep = step;
  setPhase('waiting');
}

function setFormEnabled(form, enabled) {
  for (const control of form.elements) {
    control.disabled = !enabled;
  }
}

function say(text) {
  messageElement.textContent = text;
}

function endTurn(reason) {
  passTurn();
  say(`${reason} It's ${currentPlayer().name}'s turn.`);
  setPhase('spin');
}

function describeCount(count, letter) {
  return count === 1 ? `There is 1 ${letter}.` : `There are ${count} ${letter}'s.`;
}

function names(list) {
  return list.map((player) => player.name).join(' and ');
}

// Every round starts with a toss-up. Whoever solves it starts the round. If nobody
// does, the starting player moves one seat each round.
async function playTossUp() {
  round += 1;
  const prize = TOSSUP_PRIZE * round;
  say(`Toss-up for $${prize}! Buzz in when you know the answer.`);
  setPhase('tossup');

  const winner = await runTossUp(players, prize);
  const starter = winner ?? players[(round - 1) % players.length];
  setCurrentPlayer(starter);
  const result = winner ? `${winner.name} solved the toss-up and banks $${prize}.` : 'Nobody solved the toss-up.';
  say(`${result} ${starter.name} starts Round ${round}.`);
  waitForNext(`Start Round ${round}`, startRound);
}

function startRound() {
  setRound(round);
  showPuzzle(pickPuzzle());
  clearGuessedLetters();
  say(`Round ${round} of ${ROUND_COUNT}. ${currentPlayer().name}, spin the wheel, buy a vowel or solve the puzzle.`);
  setPhase('spin');
}

// The player with the most banked money wins. A tie for first place is broken
// with a toss-up between the tied players. After that, the other players each get
// consolation money, which is not added to their banks.
async function finishGame() {
  let leaders = playersWithTopBank();
  while (leaders.length > 1) {
    say(`${names(leaders)} are tied with $${leaders[0].bank}. Tie-breaker toss-up for $${TIEBREAKER_PRIZE}!`);
    setPhase('tossup');
    const winner = await runTossUp(leaders, TIEBREAKER_PRIZE);
    if (winner) leaders = [winner];
  }

  const winner = leaders[0];
  const others = players.filter((player) => player !== winner);
  payConsolation(winner, CONSOLATION_PRIZE);
  setCurrentPlayer(winner);
  say(`${winner.name} wins the game with $${winner.bank} and goes to the bonus round! `
    + `${names(others)} each get $${CONSOLATION_PRIZE} in consolation money.`);
  waitForNext('Start Bonus Round', () => {
    setPhase('bonus');
    playBonusRound(winner);
  });
}

function handleSpinResult(wedge) {
  const name = currentPlayer().name;
  if (wedge.type === 'bankrupt') {
    goBankrupt();
    endTurn(`${name} went bankrupt and loses their round total.`);
  } else if (wedge.type === 'lose-turn') {
    endTurn(`${name} loses a turn.`);
  } else {
    wedgeValue = wedge.value;
    say(`${name} landed on ${wedge.label}. Guess a consonant.`);
    setPhase('guess');
  }
}

function guessConsonant(letter) {
  if (!/^[B-DF-HJ-NP-TV-Z]$/.test(letter)) {
    say('Type one consonant (any letter except A, E, I, O, U).');
    return;
  }
  if (hasBeenGuessed(letter)) {
    endTurn(`${letter} was already called.`);
    return;
  }

  markGuessed(letter);
  const count = revealLetter(letter);
  if (count === 0) {
    endTurn(`Sorry, there is no ${letter}.`);
    return;
  }

  const winnings = count * wedgeValue;
  addToRoundTotal(winnings);
  say(`${describeCount(count, letter)} ${currentPlayer().name} earns $${winnings}. Spin, buy a vowel or solve.`);
  setPhase('spin');
}

function buyVowel(letter) {
  if (!/^[AEIOU]$/.test(letter)) {
    say('Type one vowel: A, E, I, O or U.');
    return;
  }
  if (!hasHiddenVowels()) {
    say(NO_VOWELS_MESSAGE);
    return;
  }
  if (currentPlayer().roundTotal < VOWEL_COST) {
    say(`${currentPlayer().name} needs at least $${VOWEL_COST} this round to buy a vowel.`);
    return;
  }
  if (hasBeenGuessed(letter)) {
    endTurn(`${letter} was already called.`);
    return;
  }

  addToRoundTotal(-VOWEL_COST);
  markGuessed(letter);
  const count = revealLetter(letter);
  if (count === 0) {
    endTurn(`Sorry, there is no ${letter}.`);
    return;
  }
  if (!hasHiddenVowels()) {
    say(`${describeCount(count, letter)} ${NO_VOWELS_MESSAGE} Spin or solve.`);
    setPhase('spin');
    return;
  }
  say(`${describeCount(count, letter)} Spin, buy another vowel or solve.`);
}

function solvePuzzle(guess) {
  if (!isCorrectSolution(guess)) {
    endTurn(`Sorry, "${guess}" is not the answer.`);
    return;
  }

  revealAll();
  const solver = currentPlayer();
  const winnings = solver.roundTotal;
  bankWinnings();
  say(`${solver.name} solved it and banks $${winnings}!`);
  if (round < ROUND_COUNT) {
    waitForNext('Next Toss-Up', playTossUp);
  } else {
    waitForNext('Final Results', finishGame);
  }
}

// Reads the form's text box, clears it and returns the uppercase text.
function takeInput(form) {
  const input = form.querySelector('input');
  const text = input.value.trim().toUpperCase();
  input.value = '';
  return text;
}

spinButton.addEventListener('click', () => setPhase('spinning'));
document.addEventListener('spinresult', (event) => handleSpinResult(event.detail.wedge));

consonantForm.addEventListener('submit', (event) => {
  event.preventDefault();
  guessConsonant(takeInput(consonantForm));
});

vowelForm.addEventListener('submit', (event) => {
  event.preventDefault();
  buyVowel(takeInput(vowelForm));
});

solveForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const guess = takeInput(solveForm);
  if (guess) solvePuzzle(guess);
});

nextButton.addEventListener('click', () => nextStep());

renderPlayers();
clearGuessedLetters();
say('Every round starts with a toss-up. Click Start Toss-Up when everyone is ready.');
waitForNext('Start Toss-Up', playTossUp);
