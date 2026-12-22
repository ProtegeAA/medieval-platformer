// src/physics.js — axis-separated tile collision + integration.

import { TILE } from './config.js';

export const SOLID = new Set(['#', '=', 'D', 'T', '^']);
export const HAZARD = new Set(['^']);

export function tileAt(level, tx, ty) {
  if (ty < 0) return '.';
  if (tx < 0 || tx >= level.width) return '#';
  if (ty >= level.height) return '.';
  return level.tiles[ty][tx];
}

export function solidAt(level, tx, ty) {
  if (tx < 0 || tx >= level.width) return true;
  if (ty < 0) return false;
  if (ty >= level.height) return false;
  return SOLID.has(level.tiles[ty][tx]);
}

export function aabbOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function overlapsSolid(level, x, y, w, h) {
  const x0 = Math.floor(x / TILE);
  const y0 = Math.floor(y / TILE);
  const x1 = Math.floor((x + w - 0.001) / TILE);
  const y1 = Math.floor((y + h - 0.001) / TILE);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (solidAt(level, tx, ty)) return true;
    }
  }
  return false;
}

export function moveAndCollide(ent, level) {
  ent.hitWall = false;
  ent.hitCeiling = false;

  ent.x += ent.vx;
  if (overlapsSolid(level, ent.x, ent.y, ent.w, ent.h)) {
    if (ent.vx > 0) {
      ent.x = Math.floor((ent.x + ent.w - 0.001) / TILE) * TILE - ent.w;
    } else if (ent.vx < 0) {
      ent.x = (Math.floor(ent.x / TILE) + 1) * TILE;
    }
    ent.vx = 0;
    ent.hitWall = true;
  }

  const wasOnGround = ent.onGround;
  ent.onGround = false;
  ent.y += ent.vy;
  if (overlapsSolid(level, ent.x, ent.y, ent.w, ent.h)) {
    if (ent.vy > 0) {
      ent.y = Math.floor((ent.y + ent.h - 0.001) / TILE) * TILE - ent.h;
      ent.vy = 0;
      ent.onGround = true;
    } else if (ent.vy < 0) {
      ent.y = (Math.floor(ent.y / TILE) + 1) * TILE;
      ent.vy = 0;
      ent.hitCeiling = true;
    }
  } else if (wasOnGround && ent.vy >= 0) {
    if (overlapsSolid(level, ent.x, ent.y + 1, ent.w, ent.h)) {
      ent.y += 1;
      ent.onGround = true;
      ent.vy = 0;
    }
  }
}

export function tilesTouching(level, x, y, w, h) {
  const out = [];
  const x0 = Math.floor(x / TILE);
  const y0 = Math.floor(y / TILE);
  const x1 = Math.floor((x + w - 0.001) / TILE);
  const y1 = Math.floor((y + h - 0.001) / TILE);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      out.push({ tx, ty, ch: tileAt(level, tx, ty) });
    }
  }
  return out;
}

export function touchesHazard(level, x, y, w, h) {
  for (const t of tilesTouching(level, x, y, w, h)) {
    if (HAZARD.has(t.ch)) return true;
  }
  return false;
}

export function groundAhead(level, x, y, w, h, dir) {
  const footX = dir > 0 ? x + w + 1 : x - 1;
  const footY = y + h + 1;
  const tx = Math.floor(footX / TILE);
  const ty = Math.floor(footY / TILE);
  return solidAt(level, tx, ty);
}
