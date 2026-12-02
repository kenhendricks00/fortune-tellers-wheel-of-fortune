const listElement = document.getElementById('players');

export const players = ['Player 1', 'Player 2', 'Player 3'].map((name) => ({ name, roundTotal: 0, bank: 0, consolation: 0 }));
let currentIndex = 0;

export function currentPlayer() {
  return players[currentIndex];
}

export function setCurrentPlayer(player) {
  currentIndex = players.indexOf(player);
  renderPlayers();
}

// Gives every player except the winner consolation money. It is kept out of the
// bank so it can never change who won.
export function payConsolation(winner, amount) {
  for (const player of players) {
    if (player !== winner) player.consolation = amount;
  }
  renderPlayers();
}

// Everyone tied for the most banked money. One player unless there is a tie.
export function playersWithTopBank() {
  const topBank = Math.max(...players.map((player) => player.bank));
  return players.filter((player) => player.bank === topBank);
}

export function passTurn() {
  currentIndex = (currentIndex + 1) % players.length;
  renderPlayers();
}

export function addToRoundTotal(amount) {
  currentPlayer().roundTotal += amount;
  renderPlayers();
}

export function goBankrupt() {
  currentPlayer().roundTotal = 0;
  renderPlayers();
}

// The solver moves their round total into the bank. Everyone else loses theirs.
export function bankWinnings() {
  const solver = currentPlayer();
  solver.bank += solver.roundTotal;
  for (const player of players) {
    player.roundTotal = 0;
  }
  renderPlayers();
}

export function renderPlayers() {
  listElement.innerHTML = '';
  players.forEach((player, i) => {
    const item = document.createElement('li');
    item.className = i === currentIndex ? 'player current' : 'player';
    item.innerHTML = `
      <span class="player-name">${player.name}</span>
      <span>Round: $${player.roundTotal}</span>
      <span>Bank: $${player.bank}</span>`;
    if (player.consolation > 0) {
      item.innerHTML += `<span class="consolation">Consolation: $${player.consolation}</span>`;
    }
    listElement.appendChild(item);
  });
}
