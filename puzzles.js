// Category and puzzle pairs. Spaces and punctuation are shown on the board from the start.
export const PUZZLES = [
  { category: 'PHRASE', text: "DON'T COUNT YOUR CHICKENS" },
  { category: 'FOOD & DRINK', text: 'PEANUT BUTTER & JELLY' },
  { category: 'PLACE', text: 'THE GRAND CANYON' },
  { category: 'PHRASE', text: 'READY, SET, GO!' },
  { category: 'SONG TITLE', text: 'HAPPY BIRTHDAY TO YOU' },
  { category: 'FUN & GAMES', text: 'HIDE-AND-SEEK' },
  { category: 'QUESTION', text: "WHAT'S FOR DINNER?" },
  { category: 'OCCUPATION', text: 'SOFTWARE ENGINEER' },
  { category: 'PHRASE', text: 'BETTER LATE THAN NEVER' },
  { category: 'THING', text: 'A CUP OF HOT COCOA' },
  { category: 'PHRASE', text: 'PIECE OF CAKE' },
  { category: 'FOOD & DRINK', text: 'CHOCOLATE CHIP COOKIES' },
  { category: 'FOOD & DRINK', text: 'FRESH LEMONADE' },
  { category: 'PLACE', text: 'NIAGARA FALLS' },
  { category: 'PLACE', text: 'THE EIFFEL TOWER' },
  { category: 'SONG TITLE', text: 'JINGLE BELLS' },
  { category: 'SONG TITLE', text: 'TWINKLE TWINKLE LITTLE STAR' },
  { category: 'FUN & GAMES', text: 'PLAYING CHECKERS' },
  { category: 'FUN & GAMES', text: 'FLYING A KITE' },
  { category: 'QUESTION', text: 'ARE WE THERE YET?' },
  { category: 'QUESTION', text: 'WHO WANTS ICE CREAM?' },
  { category: 'OCCUPATION', text: 'FIREFIGHTER' },
  { category: 'OCCUPATION', text: 'SCHOOL TEACHER' },
  { category: 'THING', text: 'A ROLL OF DUCT TAPE' },
  { category: 'THING', text: 'BIRTHDAY CANDLES' },
];

const usedPuzzles = new Set();

function unusedPuzzles() {
  return PUZZLES.filter((puzzle) => !usedPuzzles.has(puzzle));
}

// Picks a random puzzle that hasn't been played yet this game, from one category if given.
// If every puzzle has been played, the list starts over.
export function pickPuzzle(category) {
  const choices = unusedPuzzles().filter((puzzle) => !category || puzzle.category === category);
  if (choices.length === 0) {
    usedPuzzles.clear();
    return pickPuzzle(category);
  }
  const puzzle = choices[Math.floor(Math.random() * choices.length)];
  usedPuzzles.add(puzzle);
  return puzzle;
}

// Categories that still have at least one puzzle left to play.
export function openCategories() {
  return [...new Set(unusedPuzzles().map((puzzle) => puzzle.category))];
}
