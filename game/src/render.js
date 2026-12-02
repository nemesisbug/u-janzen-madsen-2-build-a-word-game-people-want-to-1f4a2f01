// The renderer: everything the player sees, painted on one canvas in a fixed 1280x720
// logical field and scaled to the window. Four screens: title (rules + example), play
// (the melt, the guesses, the keyboard), the banner over a finished round, and game over
// (the score and every round's word). Nothing here changes the game; it only paints it.

import { FIELD, FONT, PALETTE, ROUNDS_PER_GAME, GUESSES_PER_ROUND, ROUND_SECONDS, HINTS_PER_ROUND } from './config.js';
import { currentBlend, displayGuess } from './game.js';
import { bigButtonRect, hintRect, keyRects } from './input.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BANNER = 'banner';
export const SCREEN_OVER = 'over';

function rr(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 600, align = 'center', font = FONT) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function tileSizeFor(length) {
  return Math.min(56, Math.floor((920 - (length - 1) * 8) / length));
}

function drawTile(ctx, x, y, size, letter, fill, edge, color = '#ffffff') {
  rr(ctx, x, y, size, size, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = edge;
  ctx.stroke();
  if (letter) text(ctx, letter.toUpperCase(), x + size / 2, y + size / 2 + 1, Math.floor(size * 0.55), color, 800);
}

function tileFill(mark) {
  if (mark === 'correct') return { fill: PALETTE.correct, edge: PALETTE.correctDeep };
  if (mark === 'present') return { fill: PALETTE.present, edge: PALETTE.presentDeep };
  return { fill: PALETTE.absent, edge: '#7d766d' };
}

/** One row of letter tiles, centred on `cx`. `slots` are {letter, mark?, locked?}. */
function drawTileRow(ctx, cx, y, slots, size, current = false) {
  const gap = 8;
  const width = slots.length * size + (slots.length - 1) * gap;
  let x = cx - width / 2;
  slots.forEach((slot) => {
    if (slot.mark) {
      const colors = tileFill(slot.mark);
      drawTile(ctx, x, y, size, slot.letter, colors.fill, colors.edge);
    } else if (slot.locked) {
      drawTile(ctx, x, y, size, slot.letter, PALETTE.correct, PALETTE.correctDeep);
    } else if (slot.letter) {
      drawTile(ctx, x, y, size, slot.letter, PALETTE.tile, PALETTE.ink, PALETTE.ink);
    } else {
      drawTile(ctx, x, y, size, '', PALETTE.empty, PALETTE.tileEdge);
    }
    x += size + gap;
  });
  if (current) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = PALETTE.accent;
    rr(ctx, cx - width / 2 - 6, y - 6, width + 12, size + 12, 14);
    ctx.stroke();
  }
}

/** A word card: the parent word on a warm card. Returns its width. */
function drawWordCard(ctx, x, y, word) {
  ctx.font = `800 34px ${FONT}`;
  const w = ctx.measureText(word.toUpperCase()).width + 44;
  rr(ctx, x, y, w, 58, 14);
  ctx.fillStyle = PALETTE.card;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.cardEdge;
  ctx.stroke();
  text(ctx, word.toUpperCase(), x + w / 2, y + 30, 34, PALETTE.ink, 800);
  return w;
}

function drawTimerBar(ctx, cx, y, fraction) {
  const w = 320;
  const h = 14;
  rr(ctx, cx - w / 2, y, w, h, 7);
  ctx.fillStyle = PALETTE.paperDeep;
  ctx.fill();
  const color = fraction < 0.25 ? PALETTE.danger : fraction < 0.5 ? PALETTE.present : PALETTE.teal;
  if (fraction > 0) {
    rr(ctx, cx - w / 2, y, Math.max(h, w * fraction), h, 7);
    ctx.fillStyle = color;
    ctx.fill();
  }
  text(ctx, `${Math.ceil(fraction * ROUND_SECONDS)}s`, cx + w / 2 + 28, y + 7, 20, fraction < 0.25 ? PALETTE.danger : PALETTE.muted, 700, 'left');
}

function drawHud(ctx, game) {
  text(ctx, `ROUND ${game.roundIndex + 1} / ${ROUNDS_PER_GAME}`, 40, 34, 22, PALETTE.muted, 700, 'left');
  drawTimerBar(ctx, FIELD.width / 2, 27, Math.max(0, game.timeLeft / ROUND_SECONDS));
  text(ctx, `SCORE ${game.score}`, FIELD.width - 40, 26, 24, PALETTE.ink, 800, 'right');
  if (game.streak > 1) {
    text(ctx, `STREAK ×${game.streak}`, FIELD.width - 40, 56, 18, PALETTE.accent, 800, 'right');
  }
  if (game.best > 0) {
    text(ctx, `BEST ${game.best}`, 40, 60, 16, PALETTE.muted, 600, 'left');
  }
}

function drawKeyboard(ctx, game) {
  for (const key of keyRects()) {
    let fill = PALETTE.key;
    let edge = PALETTE.keyEdge;
    let color = PALETTE.ink;
    if (key.kind === 'letter') {
      const state = game.keyState[key.label.toLowerCase()];
      if (state === 'correct') { fill = PALETTE.correct; edge = PALETTE.correctDeep; color = '#ffffff'; }
      else if (state === 'present') { fill = PALETTE.present; edge = PALETTE.presentDeep; color = '#ffffff'; }
      else if (state === 'absent') { fill = PALETTE.absent; edge = '#7d766d'; color = '#f2efe8'; }
    } else {
      fill = PALETTE.teal;
      edge = PALETTE.tealDeep;
      color = '#ffffff';
    }
    rr(ctx, key.x, key.y, key.w, key.h, 10);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = edge;
    ctx.stroke();
    text(ctx, key.label, key.x + key.w / 2, key.y + key.h / 2 + 1, key.kind === 'letter' ? 22 : 17, color, 800);
  }
  const hint = hintRect();
  const afford = game.phase === 'play' && game.hintsUsed < HINTS_PER_ROUND;
  rr(ctx, hint.x, hint.y, hint.w, hint.h, 10);
  ctx.fillStyle = afford ? PALETTE.gold : PALETTE.paperDeep;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = afford ? PALETTE.presentDeep : PALETTE.tileEdge;
  ctx.stroke();
  text(ctx, `HINT  −25`, hint.x + hint.w / 2, hint.y + hint.h / 2 - 8, 19, PALETTE.ink, 800);
  text(ctx, `${HINTS_PER_ROUND - game.hintsUsed} left`, hint.x + hint.w / 2, hint.y + hint.h / 2 + 13, 14, PALETTE.muted, 600);
}

function drawBackground(ctx) {
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = 'rgba(232, 89, 12, 0.06)';
  ctx.beginPath();
  ctx.arc(1180, 60, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(11, 114, 133, 0.06)';
  ctx.beginPath();
  ctx.arc(60, 680, 170, 0, Math.PI * 2);
  ctx.fill();
}

function drawTitle(ctx, game) {
  text(ctx, 'BLEND IT!', FIELD.width / 2, 108, 104, PALETTE.accent, 900);
  text(ctx, 'T H E   P O R T M A N T E A U   G A M E', FIELD.width / 2, 176, 24, PALETTE.teal, 800);
  // The example melt: SMOKE + FOG = SMOG, its tiles already green.
  const y = 216;
  ctx.font = `800 34px ${FONT}`;
  const exA = ctx.measureText('SMOKE').width + 44;
  const exB = ctx.measureText('FOG').width + 44;
  const exTiles = 4 * 52 + 3 * 8;
  let x = FIELD.width / 2 - (exA + 52 + exB + 52 + exTiles) / 2;
  x += drawWordCard(ctx, x, y, 'smoke');
  text(ctx, '+', x + 26, y + 29, 40, PALETTE.ink, 800);
  x += 52;
  x += drawWordCard(ctx, x, y, 'fog');
  text(ctx, '=', x + 26, y + 29, 40, PALETTE.ink, 800);
  x += 52;
  'smog'.split('').forEach((letter) => {
    const colors = tileFill('correct');
    drawTile(ctx, x, y + 3, 52, letter, colors.fill, colors.edge);
    x += 52 + 8;
  });
  // The rules panel.
  rr(ctx, 240, 312, 800, 196, 18);
  ctx.fillStyle = PALETTE.card;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.cardEdge;
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', FIELD.width / 2, 340, 22, PALETTE.teal, 800);
  const rules = [
    '1.  Two words melt into one — SMOKE + FOG = SMOG. Guess the melted word.',
    '2.  Type and press Enter. Green = right letter, right place. Amber = in the word,',
    '      wrong place. Grey = not in the word at all.',
    `3.  ${ROUNDS_PER_GAME} rounds, ${ROUND_SECONDS} seconds each, ${GUESSES_PER_ROUND} tries a round.`,
    '      Hints cost 25 points. Solves in a row pay a streak bonus.',
  ];
  rules.forEach((line, i) => {
    text(ctx, line, FIELD.width / 2, 372 + i * 28, 19, PALETTE.ink, 500);
  });
  const button = bigButtonRect();
  rr(ctx, button.x, button.y, button.w, button.h, 16);
  ctx.fillStyle = PALETTE.accent;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.accentDeep;
  ctx.stroke();
  text(ctx, '▶  PLAY', button.x + button.w / 2, button.y + button.h / 2 + 1, 30, '#ffffff', 800);
  text(ctx, 'Type on your keyboard or tap the keys  •  H for a hint  •  Space to start', FIELD.width / 2, 656, 17, PALETTE.muted, 600);
  if (game.best > 0) text(ctx, `Best score: ${game.best}`, FIELD.width / 2, 686, 17, PALETTE.teal, 700);
}

function drawPlay(ctx, game) {
  const blend = currentBlend(game);
  drawHud(ctx, game);
  text(ctx, `“${blend.clue}”`, FIELD.width / 2, 84, 24, PALETTE.muted, 600);
  // The melt, on one line: SMOKE + FOG = [the live tiles you are typing into].
  const y = 108;
  ctx.font = `800 34px ${FONT}`;
  const wA = ctx.measureText(blend.a.toUpperCase()).width + 44;
  const wB = ctx.measureText(blend.b.toUpperCase()).width + 44;
  const size = tileSizeFor(blend.word.length);
  const tilesW = blend.word.length * size + (blend.word.length - 1) * 8;
  const total = wA + 52 + wB + 52 + tilesW;
  let x = FIELD.width / 2 - total / 2;
  x += drawWordCard(ctx, x, y, blend.a);
  text(ctx, '+', x + 26, y + 29, 40, PALETTE.ink, 800);
  x += 52;
  x += drawWordCard(ctx, x, y, blend.b);
  text(ctx, '=', x + 26, y + 29, 40, PALETTE.ink, 800);
  x += 52;
  const shown = displayGuess(game).map((slot) => ({ letter: slot.letter, locked: slot.locked }));
  drawTileRow(ctx, x + tilesW / 2, y + 1, shown, size, true);
  // The guess history: past guesses above the keyboard, empty rows waiting below them.
  const rowY = [196, 254, 312];
  game.guesses.forEach((guess, i) => {
    const slots = guess.word.split('').map((letter, j) => ({ letter, mark: guess.marks[j] }));
    drawTileRow(ctx, FIELD.width / 2, rowY[i], slots, size);
  });
  for (let i = game.guesses.length; i < GUESSES_PER_ROUND; i += 1) {
    const slots = blend.word.split('').map(() => ({ letter: '' }));
    drawTileRow(ctx, FIELD.width / 2, rowY[i], slots, size);
  }
  text(ctx, game.message, FIELD.width / 2, 412, 19, PALETTE.muted, 600);
  drawKeyboard(ctx, game);
}

function drawBanner(ctx, game) {
  drawPlay(ctx, game);
  ctx.fillStyle = 'rgba(43, 38, 32, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const panel = { x: 340, y: 240, w: 600, h: 220 };
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 20);
  ctx.fillStyle = PALETTE.card;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = game.banner.kind === 'solved' ? PALETTE.correct : PALETTE.danger;
  ctx.stroke();
  text(ctx, game.banner.title, FIELD.width / 2, panel.y + 52, 44, game.banner.kind === 'solved' ? PALETTE.correct : PALETTE.danger, 900);
  text(ctx, game.banner.text, FIELD.width / 2, panel.y + 116, 24, PALETTE.ink, 700);
  if (game.banner.kind === 'solved') {
    text(ctx, `+${game.banner.points} points`, FIELD.width / 2, panel.y + 162, 26, PALETTE.accent, 800);
  } else {
    text(ctx, 'Next round coming up…', FIELD.width / 2, panel.y + 162, 20, PALETTE.muted, 600);
  }
}

function drawOver(ctx, game) {
  text(ctx, 'GAME OVER', FIELD.width / 2, 84, 72, PALETTE.ink, 900);
  text(ctx, `SCORE  ${game.score}`, FIELD.width / 2, 158, 40, PALETTE.accent, 900);
  text(ctx, game.score > game.prevBest && game.score > 0 ? `New best!  (was ${game.prevBest})` : `Best score: ${game.best}`, FIELD.width / 2, 198, 20, PALETTE.teal, 700);
  text(ctx, 'EVERY ROUND', FIELD.width / 2, 240, 20, PALETTE.muted, 800);
  game.results.forEach((result, i) => {
    const y = 272 + i * 34;
    const mark = result.solved ? '✓' : '✗';
    const color = result.solved ? PALETTE.correct : PALETTE.danger;
    text(ctx, `${i + 1}.`, 400, y, 20, PALETTE.muted, 700, 'right');
    text(ctx, mark, 428, y, 22, color, 800, 'left');
    text(ctx, result.blend.word.toUpperCase(), 470, y, 20, PALETTE.ink, 800, 'left');
    text(ctx, `${result.blend.a} + ${result.blend.b}`, 640, y, 18, PALETTE.muted, 500, 'left');
    text(ctx, result.solved ? `+${result.points}` : '—', 930, y, 20, result.solved ? PALETTE.accent : PALETTE.muted, 800, 'right');
  });
  const button = bigButtonRect();
  rr(ctx, button.x, button.y, button.w, button.h, 16);
  ctx.fillStyle = PALETTE.accent;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.accentDeep;
  ctx.stroke();
  text(ctx, '↻  PLAY AGAIN', button.x + button.w / 2, button.y + button.h / 2 + 1, 28, '#ffffff', 800);
  text(ctx, 'Press Space or click PLAY AGAIN for another 8 rounds', FIELD.width / 2, 656, 17, PALETTE.muted, 600);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function resize() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.floor(FIELD.width * scale * (window.devicePixelRatio || 1));
    canvas.height = Math.floor(FIELD.height * scale * (window.devicePixelRatio || 1));
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
  }
  function draw(game, screen) {
    resize();
    const scale = canvas.width / FIELD.width;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawBackground(ctx);
    if (screen === SCREEN_TITLE) drawTitle(ctx, game);
    else if (screen === SCREEN_OVER) drawOver(ctx, game);
    else if (screen === SCREEN_BANNER) drawBanner(ctx, game);
    else drawPlay(ctx, game);
  }
  return { draw, resize };
}
