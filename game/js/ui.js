// Rendering: draws the board, the HUD and the screens from round state.
import { LETTER_VALUES } from "./words.js";
import { formatClock, pickedWord, TARGET_SCORE } from "./game.js";

const $ = (id) => document.getElementById(id);

export function renderAll(state) {
  renderHud(state);
  renderGrid(state);
  renderCurrent(state);
  renderFound(state);
  renderChainHint(state);
}

export function renderHud(state) {
  $("score").textContent = String(state.score);
  $("target").textContent = String(TARGET_SCORE);
  const clock = $("clock");
  clock.textContent = formatClock(state.secondsLeft);
  clock.classList.toggle("low", state.secondsLeft <= 15 && !state.over);
  $("wordCount").textContent = String(state.found.length);
}

export function renderGrid(state) {
  const grid = $("grid");
  grid.innerHTML = "";
  state.tiles.forEach((letter, index) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    if (state.picked.includes(index)) tile.classList.add("picked");
    if (state.freshTiles.includes(index)) tile.classList.add("fresh");
    tile.dataset.index = String(index);
    tile.setAttribute("aria-label", `Letter ${letter}, ${LETTER_VALUES[letter]} points`);
    tile.innerHTML = `${letter}<small>${LETTER_VALUES[letter]}</small>`;
    grid.appendChild(tile);
  });
}

export function renderCurrent(state) {
  const word = pickedWord(state);
  $("currentWord").textContent = word ? word.toUpperCase() : "Pick letters…";
}

export function renderFound(state) {
  const list = $("foundList");
  list.innerHTML = "";
  for (const entry of state.found) {
    const item = document.createElement("li");
    item.textContent = `${entry.word.toUpperCase()} `;
    const points = document.createElement("span");
    points.textContent = `+${entry.points}${entry.chains ? " ⛓" : ""}`;
    item.appendChild(points);
    list.appendChild(item);
  }
}

export function renderChainHint(state) {
  const hint = $("chainHint");
  if (state.found.length === 0) {
    hint.textContent = "First word: any word scores. Chain it next time!";
  } else {
    hint.textContent = `Chain bonus: start your next word with “${state.lastLetter.toUpperCase()}” for +50%.`;
  }
}

export function showFeedback(message, good) {
  const el = $("feedback");
  el.textContent = message;
  el.className = `feedback ${good ? "good" : "bad"}`;
}

export function shakeGrid() {
  document.querySelectorAll(".tile.picked").forEach((tile) => {
    tile.classList.remove("shake");
    void tile.offsetWidth;
    tile.classList.add("shake");
  });
}

export function showScreen(name) {
  for (const id of ["startScreen", "playScreen", "endScreen"]) {
    $(id).classList.toggle("hidden", id !== name);
  }
}

export function renderEnd(state, best) {
  $("endTitle").textContent = state.won
    ? "You rode out the tide! 🏆"
    : "The tide goes out…";
  $("endSummary").textContent = state.won
    ? `You reached ${state.score} points — past the ${TARGET_SCORE} target — with ${state.found.length} words caught.`
    : `You scored ${state.score} of the ${TARGET_SCORE} target with ${state.found.length} words caught. So close — the tide will turn.`;
  $("endBest").textContent = best
    ? `Best catch: ${best.word.toUpperCase()} for +${best.points} points.`
    : "No words caught this round — the letters are still out there.";
}
