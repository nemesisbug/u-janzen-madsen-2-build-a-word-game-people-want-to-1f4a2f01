[![BLEND IT!](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nemesisbug/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nemesisbug/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# BLEND IT! — The Portmanteau Game

**Two words melt into one. Guess the melted word.**

> SMOKE + FOG = **SMOG** · BREAKFAST + LUNCH = **BRUNCH** · SPOON + FORK = **SPORK**

A small, complete, original word game for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). No install, no network: serve `game/` with any static server and open `index.html` in desktop Chrome.

## The wordplay at its heart

Every round melts two everyday words into one real portmanteau, and the player has to
un-melt it. The twist is the melt itself: the answer is never a word you memorise, it is
a word you *build* in your head from its parents — and the clue tells you what the
melted thing means, not what it is called. 48 real portmanteaus ship in the deck
(`game/src/blends.js`), from SMOG to BREATHALYZER, dealt 8 at a time. Nothing here
copies an existing game: no Wordle grid, no crossword, no word search — the melt is
the game.

## Rules

- **8 rounds, 30 seconds each, 3 tries a round.** A round shows two parent words and a
  one-line clue for the melted word.
- **Type your guess and press Enter** (or tap the on-screen keys with the mouse).
  After each guess every letter lights up: **green** = right letter, right place;
  **amber** = in the word, wrong place; **grey** = not in the word at all. The
  on-screen keyboard remembers what you have learned.
- **Hints** (H key, or the HINT button) reveal one letter of the answer — each costs
  25 points, at most 2 a round.
- **Scoring:** a solve pays 100, plus 5 per second left on the clock, plus 10 per
  solve already in your streak. A miss breaks the streak and shows the answer.
- Best score is kept in your browser between visits.

## Controls

| Input | Does |
| --- | --- |
| A–Z | Type a letter |
| Enter | Submit the guess |
| Backspace | Erase a letter |
| H | Hint (−25 points) |
| Space / click | Start, play again |
| Mouse | Tap the on-screen keys, HINT, or PLAY |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html` — the page; `game/src/main.js` — boot and loop.
- `game/src/game.js` — rounds, guesses, hints, clock, score.
- `game/src/blends.js` — the 48 portmanteaus and the deck shuffle.
- `game/src/render.js` — everything painted on the canvas.
- `game/src/input.js` — physical keyboard and the clickable on-screen keys.
- `game/src/shots.js` — the four staged scenes for the screenshots.
- `game/src/random.js` — the seeded RNG; `game/src/config.js` — tuning and colours.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code (title, a round in
  progress, a round just solved, game over), staged with `?shot=…&seed=1`.

## Screenshots

The cover is the title screen with the rules; the others show a round in progress
with letter feedback, a solved round's banner, and the game-over table of all 8 rounds.
