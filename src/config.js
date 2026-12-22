// src/config.js — global constants (resolution, tile size, physics, palette, keys).
// Phase 1 placeholder — filled in Phase 2.

export const VIEW_W = 256;
export const VIEW_H = 240;
export const TILE = 16;
export const COLS = VIEW_W / TILE;   // 16
export const ROWS = VIEW_H / TILE;   // 15

export const FIXED_STEP = 1 / 60;    // fixed timestep in seconds

export const GRAVITY = 0.45;         // px/frame^2 @60fps (tuned in Phase 2)
export const MOVE_SPEED = 1.6;       // px/frame
export const JUMP_VEL = -8.5;        // px/frame
export const COYOTE_FRAMES = 6;

export const PALETTE = {
  // NES-ish dark medieval palette — filled in Phase 4
};

export const KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  jump: ['Space', 'KeyW', 'ArrowUp'],
  attack: ['KeyJ', 'KeyX', 'KeyZ'],
  pause: ['KeyP', 'Escape'],
  restart: ['KeyR'],
};
