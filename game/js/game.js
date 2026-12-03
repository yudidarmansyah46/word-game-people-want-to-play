// Tidewords round state: score, timer, chain bonus and the catch itself.
import { isWord, wordBaseScore, findPlayableWord, randomLetter } from "./words.js";
import { newBoard, tideShift, refillTiles, stirTiles } from "./board.js";

export const ROUND_SECONDS = 90;
export const TARGET_SCORE = 120;
export const MIN_WORD = 3;

// A board with no playable word is a dead round, so deal until the tide
// offers at least one word a player can actually catch.
function dealLiveBoard() {
  for (let attempt = 0; attempt < 20; attempt++) {
    const tiles = newBoard();
    if (findPlayableWord(tiles)) return tiles;
  }
  return newBoard();
}

export function newRound() {
  return {
    tiles: dealLiveBoard(),
    picked: [],
    score: 0,
    found: [],
    lastLetter: null,
    secondsLeft: ROUND_SECONDS,
    stirsLeft: 2,
    over: false,
    won: false,
    freshTiles: [],
  };
}

export function pickedWord(state) {
  return state.picked.map((i) => state.tiles[i]).join("");
}

export function canPick(state, index) {
  return !state.over && !state.picked.includes(index) && state.picked.length < 8;
}

export function pickTile(state, index) {
  if (!canPick(state, index)) return false;
  state.picked.push(index);
  return true;
}

export function undoPick(state) {
  state.picked.pop();
}

export function clearPick(state) {
  state.picked = [];
}

// Score a word: base value, +50% when it chains from the previous word's
// last letter, doubled when it uses seven or more tiles in one catch.
export function scoreWord(state, word) {
  const base = wordBaseScore(word);
  const chains = state.lastLetter !== null && word[0].toLowerCase() === state.lastLetter;
  const longCatch = word.length >= 7;
  let points = base;
  if (chains) points = Math.round(points * 1.5);
  if (longCatch) points *= 2;
  return { points, chains, longCatch, base };
}

export function submitWord(state) {
  const word = pickedWord(state);
  if (word.length < MIN_WORD) {
    return { ok: false, message: `Too short — words need at least ${MIN_WORD} letters.` };
  }
  if (state.found.some((f) => f.word === word.toLowerCase())) {
    return { ok: false, message: `"${word.toUpperCase()}" is already caught — find a new one.` };
  }
  if (!isWord(word)) {
    return { ok: false, message: `"${word.toUpperCase()}" is not in the tide dictionary.` };
  }
  const scored = scoreWord(state, word);
  state.score += scored.points;
  state.found.push({ word: word.toLowerCase(), points: scored.points, chains: scored.chains });
  state.lastLetter = word[word.length - 1].toLowerCase();
  const used = state.picked.slice();
  const refilled = refillTiles(state.tiles, used);
  state.tiles = tideShift(refilled.tiles);
  state.freshTiles = refilled.fresh;
  state.picked = [];
  // If the surge left a board with no playable word, the tide deals fresh
  // letters into the top row until a word is possible again — a shuffle
  // alone could not fix it, since any tile can be picked from anywhere.
  let retided = false;
  for (let attempt = 0; attempt < 10 && !findPlayableWord(state.tiles); attempt++) {
    for (let col = 0; col < 5; col++) state.tiles[col] = randomLetter();
    state.freshTiles = [0, 1, 2, 3, 4];
    retided = true;
  }
  if (state.score >= TARGET_SCORE) {
    state.over = true;
    state.won = true;
  }
  let message = `+${scored.points} for ${word.toUpperCase()}! The tide surges…`;
  if (scored.chains) message = `Chain! +${scored.points} for ${word.toUpperCase()} — the tide loves a chain.`;
  if (scored.longCatch) message = `Huge catch! +${scored.points} for ${word.toUpperCase()}!`;
  if (retided) message += " The tide went still, so it dealt fresh letters.";
  return { ok: true, message, points: scored.points };
}

export function stir(state) {
  if (state.over || state.stirsLeft <= 0) return false;
  state.tiles = stirTiles(state.tiles);
  state.stirsLeft -= 1;
  state.picked = [];
  state.freshTiles = state.tiles.map((_, i) => i);
  return true;
}

export function tick(state) {
  if (state.over) return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    state.over = true;
    state.won = state.score >= TARGET_SCORE;
  }
}

export function bestWord(state) {
  if (state.found.length === 0) return null;
  return state.found.reduce((best, cur) => (cur.points > best.points ? cur : best), state.found[0]);
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
