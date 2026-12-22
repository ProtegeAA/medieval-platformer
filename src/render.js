// src/render.js — parallax background, tiles, entities, HUD, screens.

import { VIEW_W, VIEW_H, TILE, PALETTE, MAX_HEALTH } from './config.js';
import { drawTile, drawPlayer, drawGoblin, drawBat, drawCoin, drawGate } from './sprites.js';

export function fitCanvas(canvas) {
  const hint = 56;
  const sw = window.innerWidth - 24;
  const sh = window.innerHeight - hint;
  const s = Math.max(1, Math.min(4, Math.floor(sw / VIEW_W), Math.floor(sh / VIEW_H)));
  canvas.style.width = `${VIEW_W * s}px`;
  canvas.style.height = `${VIEW_H * s}px`;
}

function wrap(x, period) {
  return ((x % period) + period) % period;
}

function hill(ctx, x, base, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, base - h, w, h);
  ctx.fillRect(x + 10, base - h - 10, Math.max(8, w - 20), 10);
  ctx.fillRect(x + 22, base - h - 18, Math.max(6, w - 44), 8);
}

function drawParallax(ctx, camX, frame) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyBot);
  sky.addColorStop(1, '#c8f0d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // far hills
  const far = wrap(camX * 0.18, 220);
  ctx.fillStyle = PALETTE.hillFar;
  for (let i = -1; i < 4; i++) {
    hill(ctx, i * 220 - far, 168, 140, 36, PALETTE.hillFar);
  }

  // near hills
  const near = wrap(camX * 0.38, 180);
  for (let i = -1; i < 5; i++) {
    hill(ctx, i * 180 - near + 30, 188, 110, 28, PALETTE.hillNear);
  }

  // castle silhouette, slow parallax, sits toward the right of the world
  const cx = 210 - camX * 0.12;
  ctx.fillStyle = PALETTE.castle;
  ctx.fillRect(cx, 118, 70, 70);
  ctx.fillRect(cx - 8, 148, 16, 40);
  ctx.fillRect(cx + 62, 140, 18, 48);
  ctx.fillRect(cx + 18, 98, 16, 20);
  ctx.fillRect(cx + 42, 102, 14, 16);
  ctx.fillRect(cx + 20, 88, 12, 10);
  ctx.fillRect(cx + 44, 90, 10, 12);
  // merlons
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(cx + 4 + i * 12, 110, 7, 8);
  }
  ctx.fillStyle = '#1a1424';
  ctx.fillRect(cx + 28, 150, 14, 38);
  ctx.fillRect(cx + 10, 128, 8, 8);
  ctx.fillRect(cx + 50, 128, 8, 8);

  // ground fade strip so tiles meet bg
  ctx.fillStyle = '#2a6030';
  ctx.fillRect(0, 210, VIEW_W, 30);

  void frame;
}

function drawHud(ctx, game) {
  ctx.fillStyle = 'rgba(12, 8, 18, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, 16);

  const p = game.player;
  // lives as mini knight pips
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
  ctx.fillText(game.level.name, 196, 4);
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

  drawParallax(ctx, camX, frame);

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
      drawTile(ctx, ch, tx * TILE, ty * TILE, frame);
    }
  }

  const g = level.goal;
  drawGate(ctx, g.x, g.y);

  for (const c of game.coins) {
    if (!c.dead) drawCoin(ctx, c, frame);
  }
  for (const e of game.enemies) {
    if (e.dead) continue;
    if (e.type === 'bat') drawBat(ctx, e, frame);
    else drawGoblin(ctx, e, frame);
  }

  const p = game.player;
  if (game.state !== 'over') drawPlayer(ctx, p, frame);

  ctx.restore();

  drawHud(ctx, game);

  if (game.state === 'title') {
    overlay(ctx, 'CASTLE APPROACH', ['A NES-STYLE KNIGHT CRAWL', 'PRESS SPACE TO START']);
  } else if (game.state === 'pause') {
    overlay(ctx, 'PAUSED', ['P / ESC TO RESUME', 'R TO RESTART']);
  } else if (game.state === 'win') {
    const t = Math.floor(game.time);
    overlay(ctx, 'LEVEL COMPLETE', [
      `SCORE ${String(game.score).padStart(6, '0')}`,
      `TIME ${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`,
      'R TO PLAY AGAIN',
    ]);
  } else if (game.state === 'over') {
    overlay(ctx, 'GAME OVER', [`SCORE ${String(game.score).padStart(6, '0')}`, 'R TO RESTART']);
  }
}
