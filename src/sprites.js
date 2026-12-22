// src/sprites.js — procedural pixel-map sprites & tile art.
// Phase 1 placeholder — filled in Phase 4 (core engine may use simple rectangles).

export function drawTile(ctx, name, x, y) {
  // TODO(Phase 4): draw 16x16 tile art from pixel-map data
  ctx.fillStyle = '#555';
  ctx.fillRect(x, y, 16, 16);
}

export function drawPlayer(ctx, frame, x, y, facing) {
  ctx.fillStyle = '#e8c860';
  ctx.fillRect(x + 3, y + 2, 10, 12);
}

export function drawGoblin(ctx, frame, x, y) {
  ctx.fillStyle = '#4a9c3a';
  ctx.fillRect(x + 2, y + 4, 12, 11);
}

export function drawBat(ctx, frame, x, y) {
  ctx.fillStyle = '#7a5aa0';
  ctx.fillRect(x + 2, y + 5, 12, 7);
}

export function drawCoin(ctx, frame, x, y) {
  ctx.fillStyle = '#ffd040';
  ctx.fillRect(x + 3, y + 3, 6, 8);
}
