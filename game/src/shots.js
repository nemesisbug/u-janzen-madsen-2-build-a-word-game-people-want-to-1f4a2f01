// The screenshot scenes behind ?shot=start|play|feedback|end. Each one sets the real game
// to a fixed moment — a title screen, a round in progress, a round just solved, a finished
// game — using the game's own verbs and marking, so every frame is what a short game
// really looks like, and the same seed always gives the same frame.

import { currentBlend, markGuess, startGame, submitGuess, typeLetter } from './game.js';
import { SCREEN_BANNER, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** A wrong guess of the right length: the answer rotated one place, so the marks mix. */
function rotatedGuess(answer) {
  return answer.slice(1) + answer[0];
}

/**
 * Set `game` to the named scene (start, play, feedback or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    startGame(game);
    game.roundIndex = 2;
    game.score = 245;
    game.streak = 2;
    game.best = 310;
    game.timeLeft = 18.4;
    const answer = currentBlend(game).word;
    const wrong = rotatedGuess(answer);
    game.guesses.push({ word: wrong, marks: markGuess(wrong, answer) });
    // Rebuild the keyboard colours from the wrong guess, as a real guess would.
    game.keyState = {};
    game.guesses[0].marks.forEach((mark, i) => {
      const letter = wrong[i];
      const old = game.keyState[letter];
      if (mark === 'correct') game.keyState[letter] = 'correct';
      else if (mark === 'present' && old !== 'correct') game.keyState[letter] = 'present';
      else if (mark === 'absent' && old !== 'correct' && old !== 'present') game.keyState[letter] = 'absent';
    });
    // The player has typed the first two letters of the answer so far.
    typeLetter(game, answer[0]);
    typeLetter(game, answer[1]);
    game.message = 'Two letters in place — keep going!';
    return SCREEN_PLAY;
  }
  if (name === 'feedback') {
    startGame(game);
    game.score = 390;
    game.streak = 3;
    game.best = 410;
    game.timeLeft = 21.0;
    const answer = currentBlend(game).word;
    for (const letter of answer) typeLetter(game, letter);
    submitGuess(game);
    return SCREEN_BANNER;
  }
  if (name === 'end') {
    startGame(game);
    game.results = game.rounds.map((blend, i) => ({
      blend,
      solved: i % 4 !== 3,
      points: i % 4 === 3 ? 0 : 100 + 5 * (12 + i) + 10 * i,
      tries: i % 4 === 3 ? 3 : 1 + (i % 2),
    }));
    game.score = game.results.reduce((sum, r) => sum + r.points, 0);
    game.prevBest = 480;
    game.best = game.score;
    game.phase = 'over';
    return SCREEN_OVER;
  }
  game.best = 310;
  return SCREEN_TITLE;
}
