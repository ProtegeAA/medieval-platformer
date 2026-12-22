// src/main.js — campaign loop, dual input, NES SFX, obstacle ticks.

import {
  VIEW_W, VIEW_H, TILE, FIXED_STEP, MAX_HEALTH, KEYS, PAD_DEADZONE,
  SCORE_COIN, SCORE_GOBLIN, SCORE_BAT, SCORE_CLEAR, INVULN_FRAMES,
} from './config.js';
import { LEVELS, parseLevel } from './levels.js';
import {
  Player, Goblin, Bat, Coin, updatePlayer, updateGoblin, updateBat,
} from './entities.js';
import {
  tickMovers, tickTraps, tickCrumble, touchesHazard, aabbOverlap, tickVanish, hitBreakables,
} from './physics.js';
import { render, fitCanvas } from './render.js';
import { sfx } from './sprites.js';

const STATE = { TITLE: 'title', PLAY: 'play', PAUSE: 'pause', WIN: 'win', OVER: 'over' };

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const down = new Set();
const pressed = new Set();
const padPrev = new Map();

window.addEventListener('keydown', (e) => {
  if (
    KEYS.left.includes(e.code) ||
    KEYS.right.includes(e.code) ||
    KEYS.jump.includes(e.code) ||
    e.code === 'Space'
  ) {
    e.preventDefault();
  }
  if (!down.has(e.code)) pressed.add(e.code);
  down.add(e.code);
  sfx.unlock();
});
window.addEventListener('keyup', (e) => down.delete(e.code));
window.addEventListener('blur', () => {
  down.clear();
  pressed.clear();
});
window.addEventListener('gamepadconnected', () => sfx.unlock());
window.addEventListener('gamepaddisconnected', () => padPrev.clear());

function held(codes) {
  return codes.some((c) => down.has(c));
}
function just(codes) {
  return codes.some((c) => pressed.has(c));
}

function pollPad() {
  const out = {
    left: false,
    right: false,
    jump: false,
    jumpPressed: false,
    attackPressed: false,
    pause: false,
    restart: false,
    start: false,
  };
  const pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
  for (const gp of pads) {
    if (!gp) continue;
    const ax = gp.axes[0] || 0;
    const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
    if (ax < -PAD_DEADZONE || b(14)) out.left = true;
    if (ax > PAD_DEADZONE || b(15)) out.right = true;
    const a = b(0);
    const bb = b(1);
    const x = b(2);
    const st = b(9);
    const vw = b(8);
    const prev = padPrev.get(gp.index) || {};
    out.jump = out.jump || a;
    out.jumpPressed = out.jumpPressed || (a && !prev.a);
    out.attackPressed = out.attackPressed || ((bb && !prev.b) || (x && !prev.x));
    out.pause = out.pause || (st && !prev.st);
    out.restart = out.restart || (vw && !prev.vw);
    out.start = out.start || ((st && !prev.st) || (a && !prev.a));
    padPrev.set(gp.index, { a, b: bb, x, st, vw });
    if (a || bb || x || st || vw || out.left || out.right) sfx.unlock();
  }
  return out;
}

function makeInput() {
  const pad = pollPad();
  return {
    left: held(KEYS.left) || pad.left,
    right: held(KEYS.right) || pad.right,
    jump: held(KEYS.jump) || pad.jump,
    jumpPressed: just(KEYS.jump) || pad.jumpPressed,
    attackPressed: just(KEYS.attack) || pad.attackPressed,
    pause: just(KEYS.pause) || pad.pause,
    restart: just(KEYS.restart) || pad.restart,
    start: just(KEYS.start) || pad.start,
  };
}

let levelIndex = 0;
let level = null;
let player = null;
let enemies = [];
let coins = [];
let state = STATE.TITLE;
let frame = 0;
let time = 0;
let camX = 0;
let camY = 0;
let world = { score: 0 };

function snapshot() {
  return { score: world.score, lives: player ? player.lives : 3 };
}

function snapCamera() {
  const maxX = Math.max(0, level.width * TILE - VIEW_W);
  const maxY = Math.max(0, level.height * TILE - VIEW_H);
  camX = Math.max(0, Math.min(maxX, player.x + player.w / 2 - VIEW_W / 2));
  camY = Math.max(0, Math.min(maxY, player.y + player.h / 2 - VIEW_H / 2));
}

function loadLevel(index, carry = null) {
  levelIndex = index;
  level = parseLevel(LEVELS[index]);
  player = new Player(level.spawn.x, level.spawn.y);
  if (carry) {
    player.lives = carry.lives;
    player.health = MAX_HEALTH;
    world.score = carry.score;
  } else {
    world.score = 0;
  }
  coins = level.coins.map((c) => new Coin(c.x, c.y));
  enemies = level.enemies.map((e) =>
    e.kind === 'bat' ? new Bat(e.x, e.y, e.homeY ?? e.y) : new Goblin(e.x, e.y),
  );
  time = 0;
  frame = 0;
  snapCamera();
  state = carry ? STATE.PLAY : STATE.TITLE;
}

function respawnStart() {
  player.x = level.spawn.x;
  player.y = level.spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.invuln = INVULN_FRAMES;
  snapCamera();
}

function hurt(reason) {
  if (reason !== 'pit' && player.invuln > 0) return;
  player.health -= 1;
  sfx.hurt();
  player.invuln = INVULN_FRAMES;
  if (reason === 'pit') {
    player.x = player.safeX;
    player.y = player.safeY;
    player.vx = 0;
    player.vy = 0;
  }
  if (player.health <= 0) {
    player.lives -= 1;
    player.health = MAX_HEALTH;
    sfx.death();
    if (player.lives <= 0) {
      state = STATE.OVER;
      return;
    }
    respawnStart();
  }
}

function update() {
  const input = makeInput();
  if (state === STATE.TITLE) {
    if (input.start || input.jumpPressed) {
      sfx.blip();
      state = STATE.PLAY;
    }
    pressed.clear();
    return;
  }
  if (state === STATE.PAUSE) {
    if (input.pause) {
      sfx.blip();
      state = STATE.PLAY;
    }
    if (input.restart) {
      sfx.blip();
      loadLevel(levelIndex, snapshot());
      state = STATE.PLAY;
    }
    pressed.clear();
    return;
  }
  if (state === STATE.WIN) {
    if (input.start || input.jumpPressed) {
      sfx.blip();
      if (levelIndex + 1 < LEVELS.length) loadLevel(levelIndex + 1, snapshot());
      else loadLevel(0, null);
    }
    pressed.clear();
    return;
  }
  if (state === STATE.OVER) {
    if (input.restart || input.start) {
      sfx.blip();
      loadLevel(0, null);
    }
    pressed.clear();
    return;
  }

  if (input.pause) {
    sfx.blip();
    state = STATE.PAUSE;
    pressed.clear();
    return;
  }
  if (input.restart) {
    sfx.blip();
    loadLevel(levelIndex, snapshot());
    state = STATE.PLAY;
    pressed.clear();
    return;
  }

  time += FIXED_STEP;
  frame += 1;
  if (input.jumpPressed) sfx.jump();
  if (input.attackPressed) sfx.slash();

  const ev = updatePlayer(player, input, level, frame);
  if (ev === 'bump') sfx.bump();

  tickMovers(level);
  const firedDarts = tickTraps(level);
  if (firedDarts.length) sfx.dart();
  for (const d of level.darts) {
    if (aabbOverlap(player.x, player.y, player.w, player.h, d.x, d.y, d.w, d.h)) hurt('dart');
  }
  const crumbledKey = tickCrumble(level, player);
  if (crumbledKey) sfx.crumble();
  const brokeKey = hitBreakables(player, level);
  if (brokeKey) sfx.brick();
  tickVanish(level);

  for (const e of enemies) {
    if (e.dead) continue;
    if (e.type === 'bat') updateBat(e, level, frame);
    else updateGoblin(e, level);
    const box = player.swordBox();
    if (box && aabbOverlap(box.x, box.y, box.w, box.h, e.x, e.y, e.w, e.h)) {
      e.dead = true;
      world.score += e.type === 'bat' ? SCORE_BAT : SCORE_GOBLIN;
      sfx.enemyHit();
    } else if (aabbOverlap(player.x, player.y, player.w, player.h, e.x, e.y, e.w, e.h)) {
      hurt('enemy');
    }
  }

  for (const c of coins) {
    if (c.dead) continue;
    if (aabbOverlap(player.x, player.y, player.w, player.h, c.x, c.y, c.w, c.h)) {
      c.dead = true;
      world.score += SCORE_COIN;
      sfx.coin();
    }
  }

  if (touchesHazard(level, player.x, player.y, player.w, player.h)) hurt('spike');
  if (player.y > level.height * TILE + 8) hurt('pit');

  const g = level.goal;
  if (g && aabbOverlap(player.x, player.y, player.w, player.h, g.x, g.y, g.w, g.h)) {
    world.score += SCORE_CLEAR + Math.max(0, Math.floor((level.parTime - time) * 10));
    state = STATE.WIN;
    sfx.gate();
  }

  snapCamera();
  pressed.clear();
}

let acc = 0;
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= FIXED_STEP) {
    update();
    acc -= FIXED_STEP;
  }
  render(ctx, {
    state,
    level,
    player,
    enemies,
    coins,
    frame,
    time,
    camX,
    camY,
    score: world.score,
    levelIndex,
    levels: LEVELS.length,
  });
  requestAnimationFrame(loop);
}

fitCanvas(canvas);
window.addEventListener('resize', () => fitCanvas(canvas));
loadLevel(0);
requestAnimationFrame(loop);
