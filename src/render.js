// src/render.js — themed parallax, tiles, entities, HUD, screens.

import { VIEW_W, VIEW_H, TILE, PALETTE, MAX_HEALTH } from './config.js';
import { LEVELS } from './levels.js';
import { drawTile, drawPlayer, drawGoblin, drawBat, drawCoin, drawGate } from './sprites.js';
import { drawBackdrop } from './themes.js';

export function fitCanvas(canvas) {
  const hint = 56;
  const sw = window.innerWidth - 24;
  const sh = window.innerHeight - hint;
  const s = Math.max(1, Math.min(4, Math.floor(sw / VIEW_W), Math.floor(sh / VIEW_H)));
  canvas.style.width = `${VIEW_W * s}px`;
  canvas.style.height = `${VIEW_H * s}px`;
}

function drawHud(ctx, game) {
  ctx.fillStyle = 'rgba(12, 8, 18, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, 16);

  const p = game.player;
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '8px monospace';
  ctx.textBaseline = 'top';
  ctx.fillText('L', 4, 4);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < p.lives ? '#d8b060' : '#3a3028';
    ctx.fillRect(14 + i * 8, 4, 6, 8);
    ctx.fillStyle = i < p.lives ? '#183890' : '#241c20';
    ctx.fillRect(15 + i * 8, 8, 4, 3);
  }

  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText('HP', 44, 4);
  for (let i = 0; i < MAX_HEALTH; i++) {
    ctx.fillStyle = i < p.health ? PALETTE.health : PALETTE.healthEmpty;
    ctx.fillRect(60 + i * 8, 5, 7, 6);
  }

  ctx.fillStyle = PALETTE.hudText;
  const score = String(game.score | 0).padStart(6, '0');
  ctx.fillText(score, 108, 4);

  const t = Math.floor(game.time);
  const mm = String(Math.floor(t / 60)).padStart(2, '0');
  const ss = String(t % 60).padStart(2, '0');
  ctx.fillText(`${mm}:${ss}`, 160, 4);

  ctx.fillStyle = '#c8b890';
  const n = (game.index | 0) + 1;
  ctx.fillText(`${game.level.short} ${n}/${LEVELS.length}`, 196, 4);
}

function centerText(ctx, text, y, color, size = 12) {
  ctx.fillStyle = color;
  ctx.font = `${size}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(text, VIEW_W / 2, y);
  ctx.textAlign = 'left';
}

function overlay(ctx, title, lines) {
  ctx.fillStyle = 'rgba(8, 6, 14, 0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(16, 12, 24, 0.92)';
  ctx.fillRect(28, 70, VIEW_W - 56, 108);
  ctx.strokeStyle = '#d8b060';
  ctx.strokeRect(28.5, 70.5, VIEW_W - 57, 107);
  centerText(ctx, title, 84, '#f8e8c0', 14);
  lines.forEach((ln, i) => centerText(ctx, ln, 110 + i * 14, '#c8b890', 8));
}

export function render(ctx, game) {
  ctx.imageSmoothingEnabled = false;
  const camX = game.camX || 0;
  const camY = game.camY || 0;
  const frame = game.frame | 0;
  const level = game.level;
  const theme = level.theme || 'approach';

  drawBackdrop(ctx, theme, camX, frame);

  ctx.save();
  ctx.translate(-Math.floor(camX), -Math.floor(camY));

  const tx0 = Math.max(0, Math.floor(camX / TILE) - 1);
  const ty0 = Math.max(0, Math.floor(camY / TILE) - 1);
  const tx1 = Math.min(level.width - 1, Math.floor((camX + VIEW_W) / TILE) + 1);
  const ty1 = Math.min(level.height - 1, Math.floor((camY + VIEW_H) / TILE) + 1);

  for (let ty = ty0; ty <= ty1; ty++) {
    const row = level.tiles[ty];
    for (let tx = tx0; tx <= tx1; tx++) {
      const ch = row[tx];
      if (ch === '.' || ch === ' ') continue;
      drawTile(ctx, ch, tx * TILE, ty * TILE, frame, theme);
    }
  }

  const g = level.goal;
  drawGate(ctx, g.x, g.y, theme);

  for (const c of game.coins) {
    if (!c.dead) drawCoin(ctx, c, frame, theme);
  }
  for (const e of game.enemies) {
    if (e.dead) continue;
    if (e.type === 'bat') drawBat(ctx, e, frame, theme);
    else drawGoblin(ctx, e, frame, theme);
  }

  const p = game.player;
  if (game.state !== 'over') drawPlayer(ctx, p, frame);

  ctx.restore();

  drawHud(ctx, game);

  if (game.state === 'title') {
    overlay(ctx, 'MEDIEVAL KNIGHT', ['A NES-STYLE SIX-LEVEL CRAWL', 'PRESS SPACE TO START']);
  } else if (game.state === 'pause') {
    overlay(ctx, 'PAUSED', ['P / ESC TO RESUME', 'R RETRIES THIS LEVEL']);
  } else if (game.state === 'win') {
    const t = Math.floor(game.time);
    const last = game.index >= LEVELS.length - 1;
    overlay(ctx, last ? 'QUEST COMPLETE' : 'LEVEL COMPLETE', [
      `SCORE ${String(game.score).padStart(6, '0')}`,
      `TIME ${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`,
      last ? 'SPACE TO TITLE' : 'SPACE FOR NEXT LEVEL',
    ]);
  } else if (game.state === 'over') {
    overlay(ctx, 'GAME OVER', [`SCORE ${String(game.score).padStart(6, '0')}`, 'R TO RESTART']);
  }
}
