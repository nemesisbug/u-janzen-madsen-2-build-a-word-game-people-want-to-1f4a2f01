// BLEND IT! — every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Rounds in one game, guesses allowed per round, seconds on the round clock. */
export const ROUNDS_PER_GAME = 8;
export const GUESSES_PER_ROUND = 3;
export const ROUND_SECONDS = 30;

/** Hints: how many letters a hint may reveal in one round, and what one costs. */
export const HINTS_PER_ROUND = 2;
export const HINT_COST = 25;

/** Scoring: a solved round pays a base, plus time left, plus a streak bonus. */
export const SCORE = {
  solveBase: 100,
  perSecondLeft: 5,
  perStreak: 10,
};

/** How long the "BLENDED!" / "The word was ..." banner stays up before the next round. */
export const BANNER_SECONDS = 2.2;

export const PALETTE = {
  paper: '#f7efdd',
  paperDeep: '#efe3c8',
  ink: '#2b2620',
  muted: '#7a6f5d',
  card: '#fffaf0',
  cardEdge: '#d9c9a8',
  accent: '#e8590c',
  accentDeep: '#c94a08',
  teal: '#0b7285',
  tealDeep: '#095a6a',
  gold: '#f2c94c',
  tile: '#ffffff',
  tileEdge: '#cbbd9c',
  empty: '#e9dfc9',
  correct: '#3d9e57',
  correctDeep: '#2b7a41',
  present: '#e0a100',
  presentDeep: '#b57f00',
  absent: '#9a938a',
  key: '#fbf6ea',
  keyEdge: '#cfc2a4',
  banner: '#2f6b3a',
  danger: '#c0392b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'blend-it.best';

/** The on-screen keyboard rows (QWERTY), drawn by the renderer and hit-tested by input. */
export const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
