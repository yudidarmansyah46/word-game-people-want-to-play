// The tide board: a 5x5 grid of letters that slides after every caught word.
import { randomLetter } from "./words.js";

export const SIZE = 5;

export function newBoard() {
  const tiles = [];
  for (let i = 0; i < SIZE * SIZE; i++) tiles.push(randomLetter());
  return tiles;
}

// The tide surge: every row slides one step left, wrapping around,
// so the board a player memorised is never quite the board they face next.
export function tideShift(tiles) {
  const next = tiles.slice();
  for (let row = 0; row < SIZE; row++) {
    const start = row * SIZE;
    const first = next[start];
    for (let col = 0; col < SIZE - 1; col++) next[start + col] = next[start + col + 1];
    next[start + SIZE - 1] = first;
  }
  return next;
}

// Caught letters sink and fresh letters bubble up from below.
export function refillTiles(tiles, usedIndexes) {
  const next = tiles.slice();
  const fresh = [];
  for (const idx of usedIndexes) {
    next[idx] = randomLetter();
    fresh.push(idx);
  }
  return { tiles: next, fresh };
}

// A stir shuffles the whole board in place. Limited to two per round,
// so it is a rescue move, not a way to fish for a perfect board.
export function stirTiles(tiles) {
  const next = tiles.slice();
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
  }
  return next;
}

export function indexToRowCol(index) {
  return { row: Math.floor(index / SIZE), col: index % SIZE };
}
