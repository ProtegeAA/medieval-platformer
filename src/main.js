// src/main.js — game loop (fixed timestep), state machine, input, wiring.

import {
  VIEW_W,
  VIEW_H,
  TILE,
  FIXED_STEP,
  KEYS,
  MAX_HEALTH,
  INVULN_FRAMES,
  SCORE_COIN,
  SCORE_GOBLIN,
  SCORE_BAT,
  SCORE_CLEAR,
} from './config.js';
import { LEVELS, parseLevel } from './levels.js';
import {
  Player,
  Goblin,
  Bat,
  Coin,
  updatePlayer,
  updateGoblin,
  updateBat,
  updateCoin,
} from './entities.js';
import { aabbOverlap, touchesHazard } from './physics.js';
import { render, fitCanvas } from './render.js';
import { sfx } from './sprites.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const STATE = {
  TITLE: 'title',
  PLAY: 'play',
  PAUSE: 'pause',
  WIN: 'win',
  OVER: 'over',
};

const down = new Set();
const pressed = new Set();

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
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

function held(keys) {
  return keys.some((k) => down.has(k));
}
function just(keys) {
  return keys.some((k) => pressed.has(k));
}

function makeInput() {
  return {
    left: held(KEYS.left),
    right: held(KEYS.right),
    jump: held(KEYS.jump),
    jumpPressed: just(KEYS.jump),
    attackPressed: just(KEYS.attack),
    pause: just(KEYS.pause),
    restart: just(KEYS.restart),
    start: just(KEYS.start),
  };
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function loadLevel(index, carry = null) {
  const parsed = parseLevel(LEVELS[index]);
  const player = new Player(parsed.spawn.x, parsed.spawn.y);
  if (carry) {
    player.lives = carry.lives;
    player.health = MAX_HEALTH;
  }
  return {
    index,
    level: parsed,
    player,
    coins: parsed.coins.map((c) => new Coin(c.x, c.y)),
    enemies: parsed.enemies.map((e) =>
      e.kind === 'bat' ? new Bat(e.x, e.y) : new Goblin(e.x, e.y),
    ),
    score: carry ? carry.score : 0,
    time: 0,
    frame: 0,
    camX: 0,
    camY: 0,
    state: carry ? STATE.PLAY : STATE.TITLE,
  };
}

function snapshot() {
  return { score: game.score, lives: game.player.lives };
}

let game = loadLevel(0);

function snapCamera() {
  const p = game.player;
  const maxX = Math.max(0, game.level.width * TILE - VIEW_W);
  const maxY = Math.max(0, game.level.height * TILE - VIEW_H);
  game.camX = clamp(p.x + p.w / 2 - VIEW_W / 2, 0, maxX);
  game.camY = clamp(p.y + p.h / 2 - VIEW_H / 2, 0, maxY);
}

function respawnStart() {
  const p = game.player;
  p.x = game.level.spawn.x;
  p.y = game.level.spawn.y;
  p.vx = 0;
  p.vy = 0;
  p.invuln = INVULN_FRAMES;
  p.safeX = p.x;
  p.safeY = p.y;
  snapCamera();
}

function hurt(reason) {
  const p = game.player;
  if (reason !== 'pit' && p.invuln > 0) return;
  p.health -= 1;
  p.invuln = INVULN_FRAMES;
  sfx.hit();
  if (reason === 'pit') {
    p.x = p.safeX;
    p.y = p.safeY;
    p.vx = 0;
    p.vy = 0;
  }
  if (p.health <= 0) {
    p.lives -= 1;
    p.health = MAX_HEALTH;
    if (p.lives <= 0) {
      game.state = STATE.OVER;
      return;
    }
    respawnStart();
  }
}

function update(dt) {
  const input = makeInput();
  const p = game.player;

  if (input.restart && game.state !== STATE.TITLE) {
    if (game.state === STATE.PLAY || game.state === STATE.PAUSE) {
      game = loadLevel(game.index, snapshot());
    } else {
      game = loadLevel(0);
    }
    snapCamera();
    pressed.clear();
    return;
  }

  if (game.state === STATE.TITLE) {
    if (input.start || input.jumpPressed) {
      game.state = STATE.PLAY;
    }
    snapCamera();
    pressed.clear();
    return;
  }

  if (game.state === STATE.OVER) {
    pressed.clear();
    return;
  }

  if (game.state === STATE.WIN) {
    if (input.start || input.jumpPressed) {
      if (game.index < LEVELS.length - 1) {
        game = loadLevel(game.index + 1, snapshot());
      } else {
        game = loadLevel(0);
      }
      snapCamera();
    }
    pressed.clear();
    return;
  }

  if (input.pause && game.state === STATE.PLAY) {
    game.state = STATE.PAUSE;
    pressed.clear();
    return;
  }
  if (input.pause && game.state === STATE.PAUSE) {
    game.state = STATE.PLAY;
    pressed.clear();
    return;
  }
  if (game.state === STATE.PAUSE) {
    pressed.clear();
    return;
  }

  game.time += dt;
  game.frame++;

  const ev = updatePlayer(p, input, game.level);
  if (ev === 'jump') sfx.jump();
  if (ev === 'attack') sfx.slash();

  if (p.onGround && !touchesHazard(game.level, p.x, p.y, p.w, p.h)) {
    p.safeX = p.x;
    p.safeY = p.y;
  }

  for (const e of game.enemies) {
    if (e.dead) continue;
    if (e.type === 'goblin') updateGoblin(e, game.level);
    else updateBat(e, game.level);
  }
  for (const c of game.coins) {
    if (!c.dead) updateCoin(c);
  }

  const sword = p.swordBox();
  for (const e of game.enemies) {
    if (e.dead) continue;
    if (sword && aabbOverlap(sword.x, sword.y, sword.w, sword.h, e.x, e.y, e.w, e.h)) {
      e.dead = true;
      game.score += e.type === 'bat' ? SCORE_BAT : SCORE_GOBLIN;
      sfx.hit();
      continue;
    }
    if (p.invuln > 0) continue;
    if (aabbOverlap(p.x, p.y, p.w, p.h, e.x, e.y, e.w, e.h)) {
      hurt('enemy');
    }
  }

  for (const c of game.coins) {
    if (c.dead) continue;
    if (aabbOverlap(p.x, p.y, p.w, p.h, c.x, c.y, c.w, c.h)) {
      c.dead = true;
      game.score += SCORE_COIN;
      sfx.coin();
    }
  }

  if (touchesHazard(game.level, p.x, p.y, p.w, p.h)) {
    hurt('spike');
  }

  if (p.y > game.level.height * TILE + 8) {
    hurt('pit');
  }

  const g = game.level.goal;
  if (aabbOverlap(p.x, p.y, p.w, p.h, g.x, g.y, g.w, g.h)) {
    const leftover = Math.max(0, game.level.parTime - game.time);
    game.score += SCORE_CLEAR + Math.floor(leftover * 10);
    game.state = STATE.WIN;
    sfx.goal();
  }

  snapCamera();
  pressed.clear();
}

let acc = 0;
let last = performance.now();
function frame(now) {
  const raw = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += raw;
  while (acc >= FIXED_STEP) {
    update(FIXED_STEP);
    acc -= FIXED_STEP;
  }
  render(ctx, game);
  requestAnimationFrame(frame);
}

snapCamera();
fitCanvas(canvas);
window.addEventListener('resize', () => fitCanvas(canvas));
requestAnimationFrame(frame);
