# Fortune Tellers: Wheel of Fortune

CSC 381-31, Sprint 2

## Team

- Kenneth Hendricks
- Mohamad Ghazia
- Trajan Womack

## About the project

This is a Wheel of Fortune game for three players who share one device. It is written in plain JavaScript modules and uses Three.js to draw and spin the wheel. A game has four rounds, each started by a toss-up, and then a bonus round for the winner. Players take turns spinning, calling consonants, buying vowels and solving the puzzle. Each player has a round total and a bank, and only the player who solves the puzzle banks their round money.

## Install and run

There is nothing to install besides a way to run a local web server. The game uses JavaScript modules, so opening `index.html` straight from the file system usually won't work. It has to be served over HTTP.

1. Get the project files from the GitHub repository (linked at the bottom of this file), either with `git clone` or with **Code > Download ZIP** and then unzipping it.
2. Open a terminal in the project folder, the one that has `index.html` in it.
3. Start a server with either of these commands:

   ```
   npx serve
   ```

   ```
   python -m http.server 8000
   ```

   `npx serve` needs Node.js. The second command needs Python 3 (on some Macs it is `python3`).
4. Open the address the server prints in a browser. For the Python command that is http://localhost:8000.

Three.js is loaded from a CDN (jsDelivr), so the computer needs an internet connection. To stop the server, press Ctrl+C in the terminal.

## How to play

A game has four rounds and then a bonus round. The highlighted row in the player list shows whose turn it is.

### Toss-ups

Every round starts with a toss-up. Click **Start Toss-Up** and a puzzle's letters show up one at a time, one per second. A player who knows the answer clicks their **Buzz** button. That stops the letters, and the player types the answer.

- A right answer banks the toss-up prize ($1,000 before round 1, $2,000 before round 2, and so on), and that player starts the round.
- A wrong answer means that player can't buzz in again on that toss-up, and the letters start again.
- If nobody solves it, Player 1 starts round 1, Player 2 starts round 2, and so on.

### Rounds

The wheel has 24 wedges: 21 cash wedges, two Bankrupt and one Lose a Turn. The cash wedges run from $500 to $900, plus one top wedge that is worth $2,500 in round 1, $3,500 in rounds 2 and 3, and $5,000 in round 4.

1. Click **Spin**. The button stays disabled until the wheel stops.
2. On a cash wedge, type a consonant and click **Guess**. Every match is revealed and you earn the wedge value for each one.
3. Between spins you can buy a vowel for $500 of round money, or type the full answer and click **Solve**. Once every vowel in the puzzle is showing, the game says there are no more vowels and the vowel box is turned off. Case, spaces and punctuation don't matter when solving.
4. A missed letter, a letter that was already called or a wrong solve passes the turn. Lose a Turn passes the turn. Bankrupt also sets your round total to $0, but your bank is not touched.
5. When someone solves the puzzle, their round total goes into their bank and every round total resets to $0. Click **Next Toss-Up** to go on to the next round.

### Winner

After round 4, click **Final Results**. The player with the most banked money wins the game. If players are tied for first, they play a tie-breaker toss-up for $1,000 and only the tied players can buzz in. Once there is a winner, each of the other players gets $1,000 in consolation money, shown as a "Consolation: $1000" line under their name. It is not added to their bank, so it never changes who won.

### Bonus round

1. The winner clicks **Start Bonus Round** and picks one of three categories. A prize is picked at random from a list of 24 and kept secret until the end.
2. A puzzle from that category goes on the board with every R, S, T, L, N and E showing.
3. The winner picks three more consonants and one vowel, and those letters are revealed.
4. The winner then has 30 seconds to type the answer and can guess as many times as they like. After time runs out the answer box turns off.
5. A right answer wins the prize, which is added to the winner's bank. Either way the answer, the prize and the winner's final winnings are shown.

## Files

- `index.html` - page layout, styles and the Three.js import map
- `wheel-data.js` - the 24 wedges (label, value, type and color) and the top value for each round
- `wheel.js` - draws the 3D wheel and pointer, animates the spin and redraws the wheel face for a new round
- `main.js` - Spin button, result text, the `spinWheel()` function and `setRound()`
- `puzzles.js` - category and puzzle pairs
- `board.js` - puzzle board tiles, revealing letters and checking a solve
- `players.js` - the three players, whose turn it is, round totals and banks
- `letters.js` - the used-letters board
- `game.js` - game flow: four rounds with a toss-up before each, spin results, consonants, vowels, solving, banking and picking the winner
- `tossup.js` - toss-ups: letters revealed on a timer, buzzing in and banking the toss-up prize
- `bonus.js` - bonus round: category choice, the 24 prizes and the random pick, bonus puzzle and the 30 second timer
- `rstlne.js` - shows every R, S, T, L, N and E in the bonus puzzle
- `bonus-picks.js` - the winner's three consonants and one vowel in the bonus round
- `bonus-result.js` - checks bonus answers, awards the prize and shows final winnings
- `NOTES.txt` - Trajan's notes on his stories
- `Mohamad_NOTES.txt` - Mohamad's notes on his stories
- `README.md` - this file

## Using the spin result

`spinWheel()` in `main.js` spins the wheel and returns a Promise with the wedge it landed on. The landing wedge is picked before the animation starts, and the wheel stops on that same wedge. You can also pass a wedge index to force a result.

```js
import { spinWheel } from './main.js';

const wedge = await spinWheel();
// { label: '$650', value: 650, type: 'cash', color: '#43a047' }
```

Every spin also fires a `spinresult` event on `document`, which `game.js` listens for:

```js
document.addEventListener('spinresult', (event) => {
  const { wedge, index } = event.detail;
  if (wedge.type === 'bankrupt') {
    // ...
  }
});
```

Wedge types are `cash`, `bankrupt` and `lose-turn`.

## Sprint 1 stories

Status as of October 28, 2026. All 11 stories work in this build, and the code for all of them is on the GitHub main branch.

| Story | Title | Owner | Points | Status |
| ---: | --- | --- | ---: | --- |
| 2 | Choose clue and display puzzle board | Trajan Womack | 5 | Complete (on GitHub main) |
| 3 | Create wheel for the round | Kenneth Hendricks | 8 | Complete (on GitHub main) |
| 4 | Control player turns | Mohamad Ghazia | 5 | Complete (on GitHub main, notes in Mohamad_NOTES.txt) |
| 5 | Spin wheel and show result | Mohamad Ghazia | 3 | Complete (on GitHub main, notes in Mohamad_NOTES.txt) |
| 6 | Animate wheel spin | Kenneth Hendricks | 8 | Complete (on GitHub main) |
| 7 | Guess consonant and update results | Trajan Womack | 5 | Complete (on GitHub main) |
| 8 | Buy vowel and update results | Trajan Womack | 3 | Complete (on GitHub main) |
| 9 | Show previously guessed letters | Mohamad Ghazia | 2 | Complete (on GitHub main, notes in Mohamad_NOTES.txt) |
| 10 | Enforce Bankrupt and Lose a Turn | Mohamad Ghazia | 3 | Complete (on GitHub main, notes in Mohamad_NOTES.txt) |
| 11 | Check puzzle solution | Trajan Womack | 3 | Complete (on GitHub main) |
| 12 | Bank winnings after a solved puzzle | Mohamad Ghazia | 3 | Complete (on GitHub main, notes in Mohamad_NOTES.txt) |

That covers all 48 Sprint 1 points.

## Sprint 2 stories

Status as of December 1, 2026, following the Sprint 2 plan (Fortune_Tellers_Sprint2_Plan v2.xlsx). All 10 Sprint 2 stories work in the full team build. Kenneth's stories are on GitHub in the `kenneth-sprint2` branch, and Mohamad and Trajan are pushing their own stories.

| Story | Title | Owner | Points | Status |
| ---: | --- | --- | ---: | --- |
| 1 | Display ads | Kenneth Hendricks | 3 | Not in Sprint 2 (stretch work) |
| 13 | Control rounds | Mohamad Ghazia | 8 | Complete (local, not on GitHub yet) |
| 14 | Toss up with timer | Kenneth Hendricks | 8 | Complete (on GitHub, kenneth-sprint2 branch) |
| 15 | Determine winner | Mohamad Ghazia | 5 | Complete (local, not on GitHub yet) |
| 16 | Choose bonus clue category | Kenneth Hendricks | 2 | Complete (on GitHub, kenneth-sprint2 branch) |
| 17 | Determine bonus prize | Kenneth Hendricks | 2 | Complete (on GitHub, kenneth-sprint2 branch) |
| 18 | Choose bonus clue | Kenneth Hendricks | 2 | Complete (on GitHub, kenneth-sprint2 branch) |
| 19 | Display normal bonus letters | Mohamad Ghazia | 1 | Complete (local, not on GitHub yet) |
| 20 | Guess bonus letters | Trajan Womack | 3 | Complete (local, not on GitHub yet) |
| 21 | Control bonus guessing | Kenneth Hendricks | 3 | Complete (on GitHub, kenneth-sprint2 branch) |
| 22 | Oral guessing | Trajan Womack | 13 | Not in Sprint 2 (stretch work) |
| 23 | Determine bonus correctness | Trajan Womack | 3 | Complete (local, not on GitHub yet) |
| 24 | Show all time standings | Mohamad Ghazia | 5 | Not in Sprint 2 (left for later) |

That covers all 37 Sprint 2 points (stories 13 to 21 and 23). Stories 1, 22 and 24 are low priority and stay out of Sprint 2.

## Links

- Trello board: https://trello.com/b/AJDkaNk8/csc-381-wheel-of-fortune
- GitHub repository: https://github.com/kenhendricks00/fortune-tellers-wheel-of-fortune
