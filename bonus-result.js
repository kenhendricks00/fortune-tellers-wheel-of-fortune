import { isCorrectSolution, revealAll } from './board.js';
import { renderPlayers } from './players.js';

const messageElement = document.getElementById('message');
let prizeAwarded = false;

// Uses the same check as a regular solve. A wrong answer just gets a message.
export function checkBonusAnswer(guess) {
  if (isCorrectSolution(guess)) return true;
  messageElement.textContent = `Sorry, "${guess}" is not the answer. Keep trying!`;
  return false;
}

// Shows the answer, gives the winner the prize if they solved it (only once),
// and shows their final winnings.
export function finishBonusRound(player, prize, solved) {
  revealAll();
  let result;
  if (solved && !prizeAwarded) {
    prizeAwarded = true;
    player.bank += prize.value;
    renderPlayers();
    result = `${player.name} solved the bonus puzzle and wins ${prize.name} worth $${prize.value}!`;
  } else {
    result = `${player.name} didn't solve it in time. The prize was ${prize.name} worth $${prize.value}.`;
  }
  messageElement.textContent = `${result} Final winnings: $${player.bank}.`;
}
