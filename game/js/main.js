// Tidewords bootstrap: wires clicks, keys and the round timer together.
import {
  newRound, pickTile, undoPick, clearPick, submitWord, stir, tick, bestWord,
} from "./game.js";
import {
  renderAll, renderGrid, renderCurrent, renderHud, renderFound, renderChainHint,
  showFeedback, shakeGrid, showScreen, renderEnd,
} from "./ui.js";

let state = newRound();
let timerId = null;

const $ = (id) => document.getElementById(id);

function beep(happy) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = happy ? 660 : 180;
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
    osc.onended = () => ctx.close();
  } catch (err) {
    // Sound is a garnish; a silent browser still plays fine.
  }
}

function refresh() {
  renderAll(state);
  $("submitBtn").disabled = state.over;
  $("clearBtn").disabled = state.over;
  $("shuffleBtn").disabled = state.over || state.stirsLeft <= 0;
  $("shuffleBtn").textContent = `Stir tide (${state.stirsLeft} left)`;
}

function endRound() {
  clearInterval(timerId);
  timerId = null;
  renderEnd(state, bestWord(state));
  showScreen("endScreen");
}

function startRound() {
  state = newRound();
  clearInterval(timerId);
  showScreen("playScreen");
  showFeedback("The tide is in — catch your first word!", true);
  refresh();
  timerId = setInterval(() => {
    tick(state);
    renderHud(state);
    if (state.over) endRound();
  }, 1000);
}

function doSubmit() {
  if (state.over) return;
  const result = submitWord(state);
  if (result.ok) {
    beep(true);
    showFeedback(result.message, true);
    refresh();
    if (state.over) endRound();
  } else {
    beep(false);
    showFeedback(result.message, false);
    shakeGrid();
  }
}

function pickLetter(letter) {
  if (state.over) return;
  const upper = letter.toUpperCase();
  const index = state.tiles.findIndex(
    (tile, i) => tile === upper && !state.picked.includes(i),
  );
  if (index >= 0 && pickTile(state, index)) {
    renderGrid(state);
    renderCurrent(state);
  }
}

$("grid").addEventListener("click", (event) => {
  const tile = event.target.closest(".tile");
  if (!tile) return;
  const index = Number(tile.dataset.index);
  if (state.picked.includes(index)) {
    if (state.picked[state.picked.length - 1] === index) {
      undoPick(state);
      renderGrid(state);
      renderCurrent(state);
    }
    return;
  }
  if (pickTile(state, index)) {
    renderGrid(state);
    renderCurrent(state);
  }
});

$("submitBtn").addEventListener("click", doSubmit);
$("clearBtn").addEventListener("click", () => {
  clearPick(state);
  renderGrid(state);
  renderCurrent(state);
});
$("shuffleBtn").addEventListener("click", () => {
  if (stir(state)) {
    showFeedback("You stirred the tide — fresh letters everywhere.", true);
    refresh();
  }
});
$("startBtn").addEventListener("click", startRound);
$("againBtn").addEventListener("click", startRound);

document.addEventListener("keydown", (event) => {
  if (!$("playScreen").classList.contains("hidden")) {
    if (/^[a-zA-Z]$/.test(event.key)) pickLetter(event.key);
    else if (event.key === "Enter") doSubmit();
    else if (event.key === "Backspace") {
      undoPick(state);
      renderGrid(state);
      renderCurrent(state);
    } else if (event.key === "Escape") {
      clearPick(state);
      renderGrid(state);
      renderCurrent(state);
    }
  } else if (!$("endScreen").classList.contains("hidden")) {
    if (event.key === "r" || event.key === "R" || event.key === "Enter") startRound();
  } else if (event.key === "Enter") {
    startRound();
  }
});

// Test hooks: the playtest drives the game through these, never through
// private state, so what the test sees is what a player sees.
window.__tidewords = {
  start: startRound,
  submit: doSubmit,
  pickLetter,
  state: () => state,
};

showScreen("startScreen");
renderAll(state);
