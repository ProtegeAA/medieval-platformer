// src/render.js — 320×240 camera, HUD, overlays.

import { VIEW_W, VIEW_H, TILE, PALETTE, MAX_HEALTH, CSS_SCALE } from './config.js';
import {
  drawTile, drawPlayer, drawGoblin, drawBat, drawCoin, drawGate, drawMover, drawDart,
} from './sprites.js';
import { drawBackdrop } from './themes.js';
import { tickVanish } from './physics.js';

export function fitCanvas(canvas) {
  canvas.style.width = `${VIEW_W * CSS_SCALE}px`;
  canvas.style.height = `${VIEW_H * CSS_SCALE}px`;
}

function hud(ctx, game) {
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, 0, VIEW_W, 16);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '8px monospace';
  ctx.fillText('L', 4, 11);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < game.player.lives ? '#f8e8c0' : '#3c3428';
    ctx.fillRect(14 + i * 8, 5, 6, 7);
  }
  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText('HP', 44, 11);
  for (let i = 0; i < MAX_HEALTH; i++) {
    ctx.fillStyle = i < game.player.health ? PALETTE.health : PALETTE.healthEmpty;
    ctx.fillRect(60 + i * 8, 5, 6, 7);
  }
  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText(String(game.score).padStart(6, '0'), 140, 11);
  const t = Math.max(0, Math.floor(game.time));
  const mm = String(Math.floor(t / 60)).padStart(2, '0');
  const ss = String(t % 60).padStart(2, '0');
  ctx.fillText(`${mm}:${ss}`, 196, 11);
  const short = game.level.short || '';
  ctx.fillStyle = '#c8b890';
  ctx.fillText(`${short} ${game.levelIndex + 1}/${game.levels}`, 244, 11);
}

function overlay(ctx, title, lines) {
  ctx.fillStyle = 'rgba(12, 8, 16, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#14101a';
  ctx.fillRect(40, 62, VIEW_W - 80, 116);
  ctx.strokeStyle = '#d8b060';
  ctx.strokeRect(40.5, 62.5, VIEW_W - 81, 115);
  ctx.fillStyle = '#f8e8c0';
  ctx.font = '14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW_W / 2, 88);
  ctx.font = '8px monospace';
  ctx.fillStyle = '#c8b890';
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 110 + i * 14));
  ctx.textAlign = 'left';
}

export function render(ctx, game) {
  ctx.imageSmoothingEnabled = false;
  const { level, player, enemies, coins, frame, camX, camY, state } = game;
  if (!level) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    return;
  }

  drawBackdrop(ctx, level.theme, camX, frame);
  ctx.save();
  ctx.translate(-Math.floor(camX), -Math.floor(camY));

  const x0 = Math.max(0, Math.floor(camX / TILE) - 1);
  const x1 = Math.min(level.width, Math.ceil((camX + VIEW_W) / TILE) + 1);
  const y0 = Math.max(0, Math.floor(camY / TILE) - 1);
  const y1 = Math.min(level.height, Math.ceil((camY + VIEW_H) / TILE) + 1);
  for (let ty = y0; ty < y1; ty++) {
    for (let tx = x0; tx < x1; tx++) {
      const ch = level.tiles[ty][tx];
      if (!ch || ch === '.' || ch === ' ') continue;
      if (ch === 'B' && level.broken.has(`${tx},${ty}`)) continue;
      if (ch === '~' && level.crumbled.has(`${tx},${ty}`)) continue;
      if (ch === '%' && level.vanishOff) continue;
      drawTile(ctx, ch, tx * TILE, ty * TILE, frame, level.theme);
    }
  }

  if (level.goal) drawGate(ctx, level.goal.x, level.goal.y, level.theme);
  for (const m of level.movers) drawMover(ctx, m, level.theme);
  for (const d of level.darts) drawDart(ctx, d);
  for (const c of coins) if (!c.dead) drawCoin(ctx, c, frame, level.theme);
  for (const e of enemies) {
    if (e.dead) continue;
    if (e.type === 'bat') drawBat(ctx, e, frame, level.theme);
    else drawGoblin(ctx, e, frame, level.theme);
  }
  if (state !== 'over' && player) drawPlayer(ctx, player, frame);
  ctx.restore();

  hud(ctx, game);

  if (state === 'title') {
    overlay(ctx, 'MEDIEVAL KNIGHT', [
      'A NES-STYLE SIX-LEVEL CRAWL',
      'KEYBOARD OR XBOX ONE',
      'PRESS SPACE / A TO START',
    ]);
  } else if (state === 'pause') {
    overlay(ctx, 'PAUSED', ['P / START RESUME', 'R / VIEW RETRY LEVEL']);
  } else if (state === 'win') {
    const last = game.levelIndex + 1 >= game.levels;
    overlay(ctx, last ? 'QUEST COMPLETE' : 'LEVEL COMPLETE', [
      last ? 'PRESS SPACE / A FOR TITLE' : 'PRESS SPACE / A TO CONTINUE',
    ]);
  } else if (state === 'over') {
    overlay(ctx, 'GAME OVER', ['R / VIEW RESTART']);
  }
}
