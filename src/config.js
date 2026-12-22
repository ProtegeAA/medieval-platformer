// src/config.js — resolution, tiles, physics, palette, keys.

export const VIEW_W = 320;
export const VIEW_H = 240;
export const TILE = 16;
export const COLS = VIEW_W / TILE; // 20
export const ROWS = VIEW_H / TILE; // 15
export const CSS_SCALE = 3; // 960×720

export const FIXED_STEP = 1 / 60;

export const GRAVITY = 0.35;
export const MAX_FALL = 6.5;
export const MOVE_SPEED = 1.55;
export const JUMP_VEL = -7.4;
export const JUMP_CUT = 0.55;
export const COYOTE_FRAMES = 6;
export const JUMP_BUFFER = 6;

export const PLAYER_W = 14;
export const PLAYER_H = 18;
export const GOBLIN_W = 16;
export const GOBLIN_H = 16;
export const BAT_W = 18;
export const BAT_H = 14;

export const MAX_HEALTH = 5;
export const MAX_LIVES = 3;
export const INVULN_FRAMES = 72;
export const ATTACK_FRAMES = 14;
export const ATTACK_COOLDOWN = 22;

export const SCORE_COIN = 100;
export const SCORE_GOBLIN = 150;
export const SCORE_BAT = 200;
export const SCORE_CLEAR = 500;

export const CRUMBLE_DELAY = 24;
export const VANISH_ON = 90;
export const VANISH_OFF = 60;
export const VANISH_PERIOD = VANISH_ON + VANISH_OFF;
export const DART_PERIOD = 90;
export const DART_TELEGRAPH = 20;
export const BRICK_HITS = 2;
export const PAD_DEADZONE = 0.25;

export const PALETTE = {
  skyTop: '#3cbcfc',
  skyBot: '#88d8fc',
  night: '#1a1430',
  hillFar: '#5c9c4c',
  hillNear: '#3d7a38',
  castle: '#2c2438',
  hud: '#14101a',
  hudText: '#f8e8c0',
  health: '#d82800',
  healthEmpty: '#5c1810',
  stone: '#7c7c7c',
  stoneDk: '#5c5c5c',
  mortar: '#3c3c3c',
  dirt: '#a86c3c',
  dirtDk: '#7c4c24',
  grass: '#58c830',
  grassDk: '#389818',
  wood: '#c47838',
  woodDk: '#8c5020',
  spike: '#d0d0d0',
  spikeDk: '#888888',
};

export const KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  jump: ['Space', 'KeyW', 'ArrowUp'],
  attack: ['KeyJ', 'KeyX', 'KeyZ'],
  pause: ['KeyP', 'Escape'],
  restart: ['KeyR'],
  start: ['Space', 'Enter'],
};
