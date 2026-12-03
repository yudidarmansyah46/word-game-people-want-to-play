# Tidewords — a word game on a shifting tide

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yudidarmansyah46/word-game-people-want-to-play/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yudidarmansyah46/word-game-people-want-to-play/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Tidewords** is an original browser word game built for the
[make.fun word game bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
Letters sit on a living tide: every word you catch makes the tide surge,
the whole grid slides a step, and fresh letters bubble up from below.
No two rounds play the same, and the board you memorised is never quite
the board you face next.

## The wordplay at its heart

Spell words from a 5×5 letter grid — but the grid will not sit still.
Each caught word triggers a tide surge that slides every row one step
left, and the letters you used sink and are replaced by fresh ones.
On top of that, a **chain bonus** rewards flow: a word that starts with
the last letter of the word before it scores +50%. So the game is not
just finding words, it is finding the *next* word while the tide is
already moving the letters under you.

## Rules

- Click tiles (or type letters) to spell a word of 3 or more letters.
- Submit it to catch it. Real words from the built-in dictionary score;
  rare letters are worth more and longer words earn a bonus.
- Chain a word from the previous word's last letter for +50%.
- A word of 7+ letters in one catch scores double.
- Reach **120 points in 90 seconds** to win. Two "stir the tide"
  shuffles per round can rescue a dead board.

## Controls

- **Mouse:** click tiles to pick letters (click the last picked tile to undo it)
- **Keyboard:** type letters to pick them · **Enter** submit · **Backspace** undo ·
  **Esc** clear · **R** play again after the round ends
- **Buttons:** Catch word, Clear, Stir tide

## Play it

Serve `game/` with any static HTTP server and open `game/index.html` in a
desktop browser. Everything it loads is a file under `game/` — no network
requests, no libraries, no install.

```sh
cd game && python3 -m http.server 8080
```

## Layout

- `game/index.html` — the page: start screen, board, end screen
- `game/css/style.css` — ocean styling for every screen
- `game/js/words.js` — the built-in dictionary, letter values, letter bag
- `game/js/board.js` — the 5×5 grid, tide shift, refills, stir
- `game/js/game.js` — round state, scoring, chain bonus, timer
- `game/js/ui.js` — rendering the board, HUD, feedback and screens
- `game/js/main.js` — wiring: clicks, keys, timer, sounds
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `/output/dossier.json`
- `screenshots/` — real renders of the game running in a browser
