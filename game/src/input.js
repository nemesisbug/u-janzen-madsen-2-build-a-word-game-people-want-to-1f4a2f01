// Input: the physical keyboard and the clickable on-screen keyboard, both speaking the
// same verbs. The on-screen keyboard's geometry lives here so the renderer draws exactly
// the keys this file hit-tests; coordinates are in the 1280x720 logical field.

import { FIELD, KEY_ROWS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_HINT = 2;

const KEY_W = 62;
const KEY_H = 48;
const KEY_GAP = 8;
const KEY_Y0 = 478;

/** Every key on the screen keyboard, with its rect: letters plus ENTER and backspace. */
export function keyRects() {
  const rects = [];
  KEY_ROWS.forEach((row, rowIndex) => {
    const y = KEY_Y0 + rowIndex * (KEY_H + KEY_GAP);
    if (rowIndex < 2) {
      const width = row.length * KEY_W + (row.length - 1) * KEY_GAP;
      const x0 = (FIELD.width - width) / 2;
      for (let i = 0; i < row.length; i += 1) {
        rects.push({ label: row[i], kind: 'letter', x: x0 + i * (KEY_W + KEY_GAP), y, w: KEY_W, h: KEY_H });
      }
    } else {
      const enterW = 96;
      const backW = 96;
      const width = enterW + KEY_GAP + row.length * KEY_W + (row.length - 1) * KEY_GAP + KEY_GAP + backW;
      let x = (FIELD.width - width) / 2;
      rects.push({ label: 'ENTER', kind: 'enter', x, y, w: enterW, h: KEY_H });
      x += enterW + KEY_GAP;
      for (let i = 0; i < row.length; i += 1) {
        rects.push({ label: row[i], kind: 'letter', x: x + i * (KEY_W + KEY_GAP), y, w: KEY_W, h: KEY_H });
      }
      x += row.length * KEY_W + (row.length - 1) * KEY_GAP + KEY_GAP;
      rects.push({ label: 'DEL', kind: 'backspace', x, y, w: backW, h: KEY_H });
    }
  });
  return rects;
}

/** The HINT button at the right of the on-screen keyboard (drawn by the renderer, hit-tested here). */
export function hintRect() {
  return { x: 1024, y: 534, w: 196, h: 48 };
}

/** The big button on the title and game-over screens ("PLAY" / "PLAY AGAIN"). */
export function bigButtonRect() {
  return { x: 490, y: 560, w: 300, h: 64 };
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/**
 * Wire the canvas and the keyboard to the game's verbs. `handlers` gets:
 * onLetter, onBackspace, onEnter, onConfirm (start / play again), onHint.
 * Returns nothing to poll: keys act the moment they are pressed.
 */
export function createInput(canvas, handlers) {
  function toLogical(event) {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * FIELD.width,
      y: ((event.clientY - box.top) / box.height) * FIELD.height,
    };
  }

  function clickAt(x, y) {
    for (const key of keyRects()) {
      if (!inside(key, x, y)) continue;
      if (key.kind === 'letter') handlers.onLetter(key.label.toLowerCase());
      else if (key.kind === 'enter') handlers.onEnter();
      else handlers.onBackspace();
      return true;
    }
    if (inside(hintRect(), x, y)) {
      handlers.onHint();
      return true;
    }
    if (inside(bigButtonRect(), x, y)) {
      handlers.onConfirm();
      return true;
    }
    return false;
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const point = toLogical(event);
    if (!clickAt(point.x, point.y)) handlers.onConfirm();
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      handlers.onLetter(key.toLowerCase());
      event.preventDefault();
    } else if (key === 'Backspace') {
      handlers.onBackspace();
      event.preventDefault();
    } else if (key === 'Enter') {
      handlers.onEnter();
      event.preventDefault();
    } else if (key === ' ') {
      handlers.onConfirm();
      event.preventDefault();
    } else if (key === 'h' || key === 'H') {
      handlers.onHint();
    }
  });
}
