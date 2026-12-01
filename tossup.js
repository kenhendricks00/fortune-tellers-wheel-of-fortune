import { pickPuzzle } from './puzzles.js';
import { showPuzzle, revealRandomLetter, revealAll, isCorrectSolution } from './board.js';
import { clearGuessedLetters } from './letters.js';
import { renderPlayers } from './players.js';

const REVEAL_DELAY = 1000; // milliseconds between letters

const panel = document.getElementById('tossup-panel');
const title = document.getElementById('tossup-title');
const buzzButtons = document.getElementById('buzz-buttons');
const form = document.getElementById('tossup-form');
const messageElement = document.getElementById('message');

// The toss-up being played: { players, prize, buzzedIn, missed, resolve }
let tossUp = null;
let revealTimer = null;

function say(text) {
  messageElement.textContent = text;
}

function setFormEnabled(enabled) {
  for (const control of form.elements) {
    control.disabled = !enabled;
  }
}

function startRevealing() {
  revealTimer = setInterval(() => {
    if (!revealRandomLetter()) finish(null);
  }, REVEAL_DELAY);
}

function stopRevealing() {
  clearInterval(revealTimer);
}

// One buzz button per player. Nobody can buzz while someone is answering,
// and a player who already missed this toss-up can't buzz again.
function renderBuzzButtons() {
  buzzButtons.innerHTML = '';
  for (const player of tossUp.players) {
    const button = document.createElement('button');
    button.textContent = `${player.name} Buzz`;
    button.disabled = tossUp.buzzedIn !== null || tossUp.missed.includes(player);
    button.addEventListener('click', () => buzzIn(player));
    buzzButtons.appendChild(button);
  }
}

function buzzIn(player) {
  stopRevealing();
  tossUp.buzzedIn = player;
  renderBuzzButtons();
  setFormEnabled(true);
  say(`${player.name} buzzed in! Type the answer.`);
}

function handleGuess(guess) {
  const player = tossUp.buzzedIn;
  if (isCorrectSolution(guess)) {
    player.bank += tossUp.prize;
    renderPlayers();
    finish(player);
    return;
  }

  tossUp.missed.push(player);
  tossUp.buzzedIn = null;
  setFormEnabled(false);
  renderBuzzButtons();
  if (tossUp.missed.length === tossUp.players.length) {
    finish(null);
    return;
  }
  say(`Sorry, "${guess}" is not it. ${player.name} can't buzz in again on this toss-up.`);
  startRevealing();
}

function finish(winner) {
  stopRevealing();
  revealAll();
  panel.hidden = true;
  tossUp.resolve(winner);
  tossUp = null;
}

// Plays a toss-up between these players. Letters show up one at a time until someone
// buzzes in. Resolves with the player who solved it, after banking the prize, or null
// if nobody did.
export function runTossUp(players, prize) {
  showPuzzle(pickPuzzle());
  clearGuessedLetters();
  title.textContent = `Toss-Up for $${prize}`;
  panel.hidden = false;
  setFormEnabled(false);

  return new Promise((resolve) => {
    tossUp = { players, prize, buzzedIn: null, missed: [], resolve };
    renderBuzzButtons();
    startRevealing();
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = form.querySelector('input');
  const guess = input.value.trim().toUpperCase();
  input.value = '';
  if (guess) handleGuess(guess);
});
