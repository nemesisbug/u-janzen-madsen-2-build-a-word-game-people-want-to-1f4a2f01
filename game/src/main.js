// Boot and the one loop: input acts the moment a key is pressed, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the renderer paints
// what is there. The game moves between four screens: title, play, banner and game over.
//
// ?seed=N fixes the dealt rounds. ?shot=start|play|feedback|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  createGame,
  eraseLetter,
  EVENT_MISSED,
  EVENT_OVER,
  EVENT_SOLVED,
  startGame,
  stepGame,
  submitGuess,
  typeLetter,
  useHint,
} from './game.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_BANNER, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

game.best = readBest();
game.prevBest = game.best;

function runShot(name) {
  const screen = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function beginPlay() {
    startGame(game);
    screen = SCREEN_PLAY;
    accumulator = 0;
    announce(`Playing. Round 1 of 8. ${game.rounds[0].a} plus ${game.rounds[0].b}.`);
  }

  function finishGame() {
    screen = SCREEN_OVER;
    if (game.score > game.best) {
      game.best = game.score;
      saveBest(game.best);
    }
    announce(`Game over. Score ${game.score}. Best ${game.best}.`);
  }

  createInput(canvas, {
    onLetter(letter) {
      if (screen === SCREEN_PLAY) typeLetter(game, letter);
    },
    onBackspace() {
      if (screen === SCREEN_PLAY) eraseLetter(game);
    },
    onEnter() {
      if (screen !== SCREEN_PLAY) return;
      const events = submitGuess(game);
      if (events & EVENT_SOLVED) {
        screen = SCREEN_BANNER;
        announce(`Blended! ${game.banner.text}. Plus ${game.banner.points} points.`);
      } else if (events & EVENT_MISSED) {
        screen = SCREEN_BANNER;
        announce(`${game.banner.title} ${game.banner.text}`);
      }
    },
    onConfirm() {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) beginPlay();
    },
    onHint() {
      if (screen !== SCREEN_PLAY) return;
      if (useHint(game)) announce(game.message);
      else announce('No hint left this round.');
    },
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (screen === SCREEN_PLAY || screen === SCREEN_BANNER) {
      while (accumulator >= STEP && (screen === SCREEN_PLAY || screen === SCREEN_BANNER)) {
        const events = stepGame(game, STEP);
        accumulator -= STEP;
        if (events & EVENT_MISSED) {
          screen = SCREEN_BANNER;
          announce(`${game.banner.title} ${game.banner.text}`);
        } else if (events & EVENT_OVER) {
          finishGame();
          break;
        } else if (screen === SCREEN_BANNER && game.phase === 'play') {
          screen = SCREEN_PLAY;
          announce(`Round ${game.roundIndex + 1} of 8. ${game.rounds[game.roundIndex].a} plus ${game.rounds[game.roundIndex].b}.`);
        }
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game, screen);
  }

  // A hidden tab stops the animation frames, and the 0.25 s frame cap above drops the
  // stall instead of replaying it, so the round clock never drains unseen.
  announce('Blend It! The portmanteau game. Press Space or click to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
