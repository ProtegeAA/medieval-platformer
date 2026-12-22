// src/physics.js — tile collision, one-way, vanish, crumble, movers, darts.

import { TILE, CRUMBLE_DELAY, VANISH_ON, VANISH_PERIOD, DART_PERIOD, DART_TELEGRAPH, BRICK_HITS } from './config.js';

const FULL_SOLID = new Set(['#', 'D', 'T', '^', 'B', '~', '%']);
export const HAZARD = new Set(['^']);

export function resolveTile(level, tx, ty) {
  if (ty < 0) return '.';
  if (tx < 0 || tx >= level.width) return '#';
  if (ty >= level.height) return '.';
  const ch = level.tiles[ty][tx];
  const key = tx + ',' + ty;
  if (ch === 'B' && level.broken && level.broken.has(key)) return '.';
  if (ch === '~' && level.crumbled && level.crumbled.has(key)) return '.';
  if (ch === '%' && level.vanishOff) return '.';
  return ch;
}

export function tileAt(level, tx, ty) {
  return resolveTile(level, tx, ty);
}

export function solidAt(level, tx, ty) {
  if (tx < 0 || tx >= level.width) return true;
  if (ty < 0) return false;
  const ch = resolveTile(level, tx, ty);
  return FULL_SOLID.has(ch) || ch === '=';
}

function solidXAt(level, tx, ty) {
  if (tx < 0 || tx >= level.width) return true;
  if (ty < 0) return false;
  return FULL_SOLID.has(resolveTile(level, tx, ty));
}

function solidYAt(level, tx, ty, ent, prevY) {
  if (tx < 0 || tx >= level.width) return true;
  if (ty < 0) return false;
  const ch = resolveTile(level, tx, ty);
  if (FULL_SOLID.has(ch)) return true;
  if (ch === '=') {
    if (ent.vy < 0) return false;
    const top = ty * TILE;
    return prevY + ent.h <= top + 3;
  }
  return false;
}

export function tilesTouching(x, y, w, h) {
  const x0 = Math.floor(x / TILE);
  const y0 = Math.floor(y / TILE);
  const x1 = Math.floor((x + w - 0.001) / TILE);
  const y1 = Math.floor((y + h - 0.001) / TILE);
  const out = [];
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) out.push([tx, ty]);
  }
  return out;
}

function overlapsPred(level, x, y, w, h, pred) {
  for (const [tx, ty] of tilesTouching(x, y, w, h)) {
    if (pred(tx, ty)) return true;
  }
  return false;
}

export function aabbOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function moveAndCollide(ent, level) {
  ent.hitWall = false;
  ent.hitCeiling = false;

  ent.x += ent.vx;
  if (overlapsPred(level, ent.x, ent.y, ent.w, ent.h, (tx, ty) => solidXAt(level, tx, ty))) {
    if (ent.vx > 0) {
      const tx = Math.floor((ent.x + ent.w - 0.001) / TILE);
      ent.x = tx * TILE - ent.w;
    } else if (ent.vx < 0) {
      const tx = Math.floor(ent.x / TILE);
      ent.x = (tx + 1) * TILE;
    }
    ent.vx = 0;
    ent.hitWall = true;
  }

  const prevY = ent.y;
  ent.y += ent.vy;
  ent.onGround = false;
  if (overlapsPred(level, ent.x, ent.y, ent.w, ent.h, (tx, ty) => solidYAt(level, tx, ty, ent, prevY))) {
    if (ent.vy > 0) {
      const ty = Math.floor((ent.y + ent.h - 0.001) / TILE);
      ent.y = ty * TILE - ent.h;
      ent.onGround = true;
    } else if (ent.vy < 0) {
      const ty = Math.floor(ent.y / TILE);
      ent.y = (ty + 1) * TILE;
      ent.hitCeiling = true;
    }
    ent.vy = 0;
  }

  collideMovers(ent, level, prevY);
}

function collideMovers(ent, level, prevY) {
  if (!level.movers) return;
  for (const m of level.movers) {
    if (!aabbOverlap(ent.x, ent.y, ent.w, ent.h, m.x, m.y, m.w, m.h)) continue;
    if (ent.vy < 0) continue;
    const prevBottom = prevY + ent.h;
    if (prevBottom <= m.y + 5) {
      ent.y = m.y - ent.h;
      ent.vy = 0;
      ent.onGround = true;
      ent.ride = m;
    }
  }
}

export function touchesHazard(level, x, y, w, h) {
  for (const [tx, ty] of tilesTouching(x, y, w, h)) {
    if (HAZARD.has(resolveTile(level, tx, ty))) return true;
  }
  return false;
}

export function groundAhead(level, x, y, w, h, dir) {
  const footX = dir > 0 ? x + w + 1 : x - 1;
  const footY = y + h + 1;
  return solidAt(level, Math.floor(footX / TILE), Math.floor(footY / TILE));
}

export function tickVanish(level) {
  level.vanishT = (level.vanishT || 0) + 1;
  level.vanishOff = level.vanishT % VANISH_PERIOD >= VANISH_ON;
}

export function tickMovers(level) {
  if (!level.movers) return;
  for (const m of level.movers) {
    m.lx = m.x;
    m.ly = m.y;
    if (m.axis === 'x') {
      m.x += m.spd;
      if (m.x > m.home + m.range || m.x < m.home - m.range) {
        m.spd = -m.spd;
        m.x += m.spd;
      }
    } else {
      m.y += m.spd;
      if (m.y > m.home + m.range || m.y < m.home - m.range) {
        m.spd = -m.spd;
        m.y += m.spd;
      }
    }
  }
}

export function tickCrumble(level, p) {
  if (!level.crumbleT) level.crumbleT = new Map();
  if (!level.crumbled) level.crumbled = new Set();
  if (!p.onGround) return null;
  const fy = Math.floor((p.y + p.h + 0.5) / TILE);
  let broke = null;
  const x0 = Math.floor(p.x / TILE);
  const x1 = Math.floor((p.x + p.w - 0.001) / TILE);
  for (let tx = x0; tx <= x1; tx++) {
    if (resolveTile(level, tx, fy) !== '~') continue;
    const k = tx + ',' + fy;
    const n = (level.crumbleT.get(k) || 0) + 1;
    level.crumbleT.set(k, n);
    if (n >= CRUMBLE_DELAY && !level.crumbled.has(k)) {
      level.crumbled.add(k);
      broke = k;
    }
  }
  return broke;
}

export function tickTraps(level) {
  const fired = [];
  if (!level.traps) return fired;
  if (!level.darts) level.darts = [];
  for (const t of level.traps) {
    t.t = (t.t || 0) + 1;
    t.telegraph = t.t % DART_PERIOD >= DART_PERIOD - DART_TELEGRAPH;
    if (t.t % DART_PERIOD === 0) {
      fired.push(t);
      level.darts.push({
        x: t.dir > 0 ? t.x + TILE : t.x - 6,
        y: t.y + 6,
        w: 6,
        h: 3,
        vx: t.dir * 1.8,
        life: 70,
      });
    }
  }
  for (const d of level.darts) {
    d.x += d.vx;
    d.life--;
  }
  level.darts = level.darts.filter((d) => d.life > 0);
  return fired;
}

export function hitBreakables(p, level) {
  const sword = p.swordBox();
  if (!sword) return [];
  if (!p.swingHits) p.swingHits = new Set();
  if (!level.brickHits) level.brickHits = new Map();
  if (!level.broken) level.broken = new Set();
  const events = [];
  for (const [tx, ty] of tilesTouching(sword.x, sword.y, sword.w, sword.h)) {
    if (resolveTile(level, tx, ty) !== 'B') continue;
    const k = tx + ',' + ty;
    if (p.swingHits.has(k)) continue;
    p.swingHits.add(k);
    const left = (level.brickHits.get(k) ?? BRICK_HITS) - 1;
    level.brickHits.set(k, left);
    if (left <= 0) {
      level.broken.add(k);
      events.push({ kind: 'break', k });
    } else {
      events.push({ kind: 'chip', k });
    }
  }
  return events;
}
