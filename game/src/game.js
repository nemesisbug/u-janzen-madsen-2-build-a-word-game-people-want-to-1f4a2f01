// BLEND IT! — the game itself: rounds, guesses, hints, the clock and the score. The
// renderer only paints this state; input only calls its small verbs (type, erase, enter,
// hint). A round shows two parent words and a clue; the player melts them into one word.
//
// Scoring: a solved round pays 100, plus 5 for every second left on the clock, plus 10
// for each solve already in the current streak; every hint used in the round costs 25.

import {
  BANNER_SECONDS,
  GUESSES_PER_ROUND,
  HINTS_PER_ROUND,
  HINT_COST,
  ROUNDS_PER_GAME,
  ROUND_SECONDS,
  SCORE,
} from './config.js';
import { BLENDS, dealBlends } from './blends.js';

export const EVENT_SOLVED = 1;
export const EVENT_MISSED = 2;
export const EVENT_OVER = 4;
export const EVENT_TICK = 8;

/** Mark one guess against the answer, Wordle-style: right letter right place wins first. */
export function markGuess(guess, answer) {
  const marks = new Array(guess.length).fill('absent');
  const left = {};
  for (let i = 0; i < answer.length; i += 1) {
    if (guess[i] === answer[i]) marks[i] = 'correct';
    else left[answer[i]] = (left[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < guess.length; i += 1) {
    if (marks[i] !== 'correct' && (left[guess[i]] ?? 0) > 0) {
      marks[i] = 'present';
      left[guess[i]] -= 1;
    }
  }
  return marks;
}

/** A fresh game: the deck is dealt, nothing is played yet. */
export function createGame(random) {
  const game = {
    phase: 'title',
    rounds: dealBlends(random, ROUNDS_PER_GAME),
    roundIndex: 0,
    score: 0,
    streak: 0,
    best: 0,
    prevBest: 0,
    current: '',
    guesses: [],
    revealed: [],
    hintsUsed: 0,
    timeLeft: ROUND_SECONDS,
    banner: null,
    bannerTime: 0,
    results: [],
    keyState: {},
    message: '',
  };
  return game;
}

/** The blend this round is about. */
export function currentBlend(game) {
  return game.rounds[game.roundIndex];
}

/** Start (or restart) a game: fresh deck is dealt by the caller through createGame. */
export function startGame(game) {
  game.phase = 'play';
  game.roundIndex = 0;
  game.score = 0;
  game.streak = 0;
  game.results = [];
  beginRound(game);
}

/** Set up one round: empty guesses, a full clock, no hints spent. */
export function beginRound(game) {
  game.current = '';
  game.guesses = [];
  game.revealed = [];
  game.hintsUsed = 0;
  game.timeLeft = ROUND_SECONDS;
  game.banner = null;
  game.bannerTime = 0;
  game.message = 'Type the melted word, then press Enter.';
}

/** The word as the player sees it: revealed letters sit locked in place, typed letters
 * fill the free slots in order, empty slots stay blank. Returns one entry per position. */
export function displayGuess(game) {
  const answer = currentBlend(game).word;
  const locked = new Set(game.revealed);
  const typed = game.current.split('');
  const shown = [];
  for (let i = 0; i < answer.length; i += 1) {
    if (locked.has(i)) shown.push({ letter: answer[i], locked: true });
    else if (typed.length > 0) shown.push({ letter: typed.shift(), locked: false });
    else shown.push({ letter: '', locked: false });
  }
  return shown;
}

/** Type one letter into the current guess; ignored when the free slots are already full. */
export function typeLetter(game, letter) {
  if (game.phase !== 'play') return;
  const answer = currentBlend(game).word;
  const free = answer.length - game.revealed.length;
  if (game.current.length < free && /^[a-z]$/.test(letter)) {
    game.current += letter;
  }
}

/** Erase the last typed letter. */
export function eraseLetter(game) {
  if (game.phase !== 'play') return;
  game.current = game.current.slice(0, -1);
}

/** Reveal one letter of the answer (the leftmost still hidden); it costs round points. */
export function useHint(game) {
  if (game.phase !== 'play' || game.hintsUsed >= HINTS_PER_ROUND) return false;
  const answer = currentBlend(game).word;
  const known = new Set(game.revealed);
  for (const guess of game.guesses) {
    guess.marks.forEach((mark, i) => {
      if (mark === 'correct') known.add(i);
    });
  }
  for (let i = 0; i < answer.length; i += 1) {
    if (!known.has(i)) {
      game.revealed.push(i);
      game.hintsUsed += 1;
      game.message = `Hint: the word has "${answer[i].toUpperCase()}" in place ${i + 1}.`;
      return true;
    }
  }
  return false;
}

/** Submit the typed word as a guess. Returns an event flag (0 when nothing happened). */
export function submitGuess(game) {
  if (game.phase !== 'play') return 0;
  const blend = currentBlend(game);
  const answer = blend.word;
  const shown = displayGuess(game);
  if (shown.some((slot) => slot.letter === '')) {
    game.message = `The melted word has ${answer.length} letters — keep typing.`;
    return 0;
  }
  const guess = shown.map((slot) => slot.letter).join('');
  const marks = markGuess(guess, answer);
  game.guesses.push({ word: guess, marks });
  for (let i = 0; i < guess.length; i += 1) {
    const letter = guess[i];
    const mark = marks[i];
    const old = game.keyState[letter];
    if (mark === 'correct') game.keyState[letter] = 'correct';
    else if (mark === 'present' && old !== 'correct') game.keyState[letter] = 'present';
    else if (mark === 'absent' && old !== 'correct' && old !== 'present') game.keyState[letter] = 'absent';
  }
  game.current = '';
  if (guess === answer) return solveRound(game);
  if (game.guesses.length >= GUESSES_PER_ROUND) return missRound(game, 'Out of guesses!');
  const placed = marks.filter((m) => m === 'correct').length;
  game.message = placed > 0
    ? `${placed} letter${placed === 1 ? '' : 's'} in the right place — ${GUESSES_PER_ROUND - game.guesses.length} ${game.guesses.length === GUESSES_PER_ROUND - 1 ? 'try' : 'tries'} left.`
    : `No letter in place yet — ${GUESSES_PER_ROUND - game.guesses.length} ${game.guesses.length === GUESSES_PER_ROUND - 1 ? 'try' : 'tries'} left.`;
  return 0;
}

/** A solved round: pay the points, grow the streak, show the banner. */
export function solveRound(game) {
  const blend = currentBlend(game);
  game.streak += 1;
  const points = Math.max(
    0,
    SCORE.solveBase
      + SCORE.perSecondLeft * Math.ceil(game.timeLeft)
      + SCORE.perStreak * (game.streak - 1)
      - HINT_COST * game.hintsUsed,
  );
  game.score += points;
  game.results.push({ blend, solved: true, points, tries: game.guesses.length });
  game.banner = { kind: 'solved', title: 'BLENDED!', text: `${blend.a} + ${blend.b} = ${blend.word}`, points };
  game.bannerTime = BANNER_SECONDS;
  game.phase = 'banner';
  return EVENT_SOLVED;
}

/** A missed round: the streak breaks, the answer is shown, then the banner. */
export function missRound(game, why) {
  const blend = currentBlend(game);
  game.streak = 0;
  game.results.push({ blend, solved: false, points: 0, tries: game.guesses.length });
  game.banner = { kind: 'missed', title: why, text: `The word was ${blend.word.toUpperCase()} — ${blend.a} + ${blend.b}`, points: 0 };
  game.bannerTime = BANNER_SECONDS;
  game.phase = 'banner';
  return EVENT_MISSED;
}

/** Advance the clock; the banner counts down and the round clock can run out. */
export function stepGame(game, dt) {
  if (game.phase === 'banner') {
    game.bannerTime -= dt;
    if (game.bannerTime <= 0) return advanceGame(game);
    return 0;
  }
  if (game.phase !== 'play') return 0;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    return missRound(game, "Time's up!");
  }
  return 0;
}

/** After a banner: the next round, or the game-over screen when the deck is done. */
export function advanceGame(game) {
  game.roundIndex += 1;
  if (game.roundIndex >= game.rounds.length) {
    game.phase = 'over';
    game.prevBest = game.best;
    if (game.score > game.best) game.best = game.score;
    return EVENT_OVER;
  }
  game.phase = 'play';
  beginRound(game);
  return 0;
}

/** How many blends the game ships with (the deck the rounds are dealt from). */
export function blendCount() {
  return BLENDS.length;
}
