// src/entities.js — Player, Goblin, Bat, Coin + per-frame updates.

import {
  TILE, GRAVITY, MAX_FALL, MOVE_SPEED, JUMP_VEL, COYOTE_FRAMES, JUMP_BUFFER,
  ATTACK_FRAMES, ATTACK_COOLDOWN, MAX_HEALTH, MAX_LIVES, PLAYER_W, PLAYER_H,
  GOBLIN_W, GOBLIN_H, BAT_W, BAT_H, CRUMBLE_DELAY, VANISH_ON, VANISH_PERIOD,
  DART_PERIOD, DART_TELEGRAPH, BRICK_HITS,
} from './config.js';
import { moveAndCollide, groundAhead } from './physics.js';

export class Player {
  constructor(x, y) {
    this.type = 'player';
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.w = PLAYER_W;
    this.h = PLAYER_H;
    this.facing = 1;
    this.onGround = false;
    this.coyote = 0;
    this.jumpBuf = 0;
    this.attackT = 0;
    this.attackCd = 0;
    this.invuln = 0;
    this.anim = 0;
    this.health = MAX_HEALTH;
    this.lives = MAX_LIVES;
    this.safeX = x;
    this.safeY = y;
    this.hitWall = false;
    this.hitCeiling = false;
    this.ride = null;
    this.swingHits = new Set();
  }

  swordBox() {
    if (this.attackT <= 0) return null;
    const w = 14;
    const h = 10;
    const y = this.y + 4;
    const x = this.facing > 0 ? this.x + this.w - 2 : this.x - w + 2;
    return { x, y, w, h };
  }
}

export class Goblin {
  constructor(x, y) {
    this.type = 'goblin';
    this.x = x;
    this.y = y;
    this.vx = -0.5;
    this.vy = 0;
    this.w = GOBLIN_W;
    this.h = GOBLIN_H;
    this.facing = -1;
    this.onGround = false;
    this.anim = 0;
    this.dead = false;
    this.hitWall = false;
  }
}

export class Bat {
  constructor(x, y) {
    this.type = 'bat';
    this.baseY = y;
    this.x = x;
    this.y = y;
    this.vx = 0.65;
    this.vy = 0;
    this.w = BAT_W;
    this.h = BAT_H;
    this.minX = x - 48;
    this.maxX = x + 48;
    this.t = Math.random() * Math.PI * 2;
    this.anim = 0;
    this.dead = false;
    this.facing = 1;
  }
}

export class Coin {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 8;
    this.h = 8;
    this.baseY = y;
    this.t = Math.random() * Math.PI * 2;
    this.dead = false;
  }
}

export function updatePlayer(p, input, level) {
  let ev = null;
  if (p.ride) {
    const dx = p.ride.x - (p.ride.lx ?? p.ride.x);
    const dy = p.ride.y - (p.ride.ly ?? p.ride.y);
    p.x += dx;
    p.y += dy;
    p.ride = null;
  }
  if (p.invuln > 0) p.invuln--;
  if (p.attackT > 0) p.attackT--;
  if (p.attackCd > 0) p.attackCd--;
  p.anim++;

  if (input.left) {
    p.vx = -MOVE_SPEED;
    p.facing = -1;
  } else if (input.right) {
    p.vx = MOVE_SPEED;
    p.facing = 1;
  } else {
    p.vx = 0;
  }

  if (p.onGround) p.coyote = COYOTE_FRAMES;
  else if (p.coyote > 0) p.coyote--;

  if (input.jumpPressed) p.jumpBuf = JUMP_BUFFER;
  else if (p.jumpBuf > 0) p.jumpBuf--;

  if (p.jumpBuf > 0 && p.coyote > 0) {
    p.vy = JUMP_VEL;
    p.onGround = false;
    p.coyote = 0;
    p.jumpBuf = 0;
    ev = 'jump';
  }

  p.vy = Math.min(MAX_FALL, p.vy + GRAVITY);
  if (p.vy < 0 && !input.jump) p.vy += GRAVITY;

  if (input.attackPressed && p.attackCd <= 0) {
    p.attackT = ATTACK_FRAMES;
    p.attackCd = ATTACK_COOLDOWN;
    p.swingHits = new Set();
    if (ev !== 'jump') ev = 'attack';
  }

  moveAndCollide(p, level);
  if (p.hitCeiling || (p.hitWall && !p.onGround && p.vy !== 0)) {
    if (ev !== 'jump' && ev !== 'attack') ev = 'bump';
  }
  if (p.onGround) {
    p.safeX = p.x;
    p.safeY = p.y;
  }
  return ev;
}

export function updateGoblin(e, level) {
  e.anim++;
  const dir = Math.sign(e.vx) || e.facing;
  if (e.onGround && !groundAhead(level, e.x, e.y, e.w, e.h, dir)) {
    e.vx = -dir * 0.5;
  }
  e.vy = Math.min(MAX_FALL, e.vy + GRAVITY);
  moveAndCollide(e, level);
  if (e.hitWall) e.vx = -dir * 0.5;
  e.facing = e.vx >= 0 ? 1 : -1;
}

export function updateBat(e, level) {
  e.anim++;
  e.t += 0.07;
  e.x += e.vx;
  e.y = e.baseY + Math.sin(e.t) * 16;
  const minX = Math.max(0, e.minX);
  const maxX = Math.min(level.width * TILE - e.w, e.maxX);
  if (e.x < minX) {
    e.x = minX;
    e.vx = Math.abs(e.vx);
  } else if (e.x > maxX) {
    e.x = maxX;
    e.vx = -Math.abs(e.vx);
  }
  e.facing = e.vx >= 0 ? 1 : -1;
}

export function updateCoin(c) {
  c.t += 0.12;
  c.y = c.baseY + Math.sin(c.t) * 1.5;
}
