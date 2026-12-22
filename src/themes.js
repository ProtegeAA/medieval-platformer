// src/themes.js — per-level palettes and NES backdrops.

export const THEMES = {
  approach: {
    skyTop: '#3cbcfc',
    skyBot: '#88d8fc',
    fade: '#2a6030',
    hillFar: '#5c9c4c',
    hillNear: '#3d7a38',
    accent: '#2c2438',
    star: '#f8f8f8',
    kind: 'hills',
  },
  moat: {
    skyTop: '#3a5870',
    skyBot: '#6a8870',
    fade: '#1c4038',
    hillFar: '#2c5848',
    hillNear: '#1c4030',
    accent: '#d8e0a0',
    star: '#c8d8b0',
    kind: 'swamp',
  },
  forest: {
    skyTop: '#f8a848',
    skyBot: '#f8d090',
    fade: '#2c4018',
    hillFar: '#885028',
    hillNear: '#5c3818',
    accent: '#3c2010',
    star: '#f8e0b0',
    kind: 'woods',
  },
  crypt: {
    skyTop: '#18141c',
    skyBot: '#241c28',
    fade: '#141018',
    hillFar: '#2c2430',
    hillNear: '#1c1818',
    accent: '#e8dcc0',
    star: '#988868',
    kind: 'crypt',
  },
  ramparts: {
    skyTop: '#141828',
    skyBot: '#283848',
    fade: '#1c2030',
    hillFar: '#243040',
    hillNear: '#1c2438',
    accent: '#d8b060',
    star: '#f8f0c8',
    kind: 'night',
  },
  spire: {
    skyTop: '#180828',
    skyBot: '#301848',
    fade: '#201038',
    hillFar: '#482878',
    hillNear: '#382060',
    accent: '#70f0f8',
    star: '#e070c8',
    kind: 'aurora',
  },
};

function wrap(x, period) {
  return ((x % period) + period) % period;
}

function hill(ctx, x, base, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, base - h, w, h);
  ctx.fillRect(x + 10, base - h - 10, Math.max(8, w - 20), 10);
  ctx.fillRect(x + 22, base - h - 18, Math.max(6, w - 44), 8);
}

function stars(ctx, camX, t, color, n, period, par) {
  ctx.fillStyle = color;
  const off = wrap(camX * par, period);
  for (let i = 0; i < n; i++) {
    const x = wrap(i * 37 + 11 - off, period);
    const y = 12 + ((i * 17) % 90);
    const tw = (t + i * 7) % 40 < 6 ? 2 : 1;
    ctx.fillRect(x, y, tw, tw);
  }
}

function drawHills(ctx, th, camX) {
  const far = wrap(camX * 0.18, 220);
  for (let i = -1; i < 4; i++) hill(ctx, i * 220 - far, 168, 140, 36, th.hillFar);
  const near = wrap(camX * 0.38, 180);
  for (let i = -1; i < 5; i++) hill(ctx, i * 180 - near + 30, 188, 110, 28, th.hillNear);
  const cx = 210 - camX * 0.12;
  ctx.fillStyle = th.accent;
  ctx.fillRect(cx, 118, 70, 70);
  ctx.fillRect(cx - 8, 148, 16, 40);
  ctx.fillRect(cx + 62, 140, 18, 48);
  ctx.fillRect(cx + 18, 98, 16, 20);
  ctx.fillRect(cx + 42, 102, 14, 16);
  ctx.fillRect(cx + 20, 88, 12, 10);
  ctx.fillRect(cx + 44, 90, 10, 12);
  for (let i = 0; i < 6; i++) ctx.fillRect(cx + 4 + i * 12, 110, 7, 8);
  ctx.fillStyle = '#1a1424';
  ctx.fillRect(cx + 28, 150, 14, 38);
  ctx.fillRect(cx + 10, 128, 8, 8);
  ctx.fillRect(cx + 50, 128, 8, 8);
}

function drawSwamp(ctx, th, camX, frame) {
  const far = wrap(camX * 0.15, 200);
  ctx.fillStyle = th.hillFar;
  for (let i = -1; i < 5; i++) {
    const x = i * 200 - far;
    ctx.fillRect(x + 20, 150, 8, 58);
    ctx.fillRect(x + 12, 148, 24, 8);
    ctx.fillRect(x + 80, 160, 6, 48);
    ctx.fillRect(x + 74, 156, 18, 6);
  }
  ctx.fillStyle = 'rgba(180,200,160,0.18)';
  ctx.fillRect(0, 120 + ((frame >> 3) % 3), 256, 18);
  ctx.fillRect(0, 148, 256, 12);
  const near = wrap(camX * 0.4, 160);
  ctx.fillStyle = th.hillNear;
  for (let i = -1; i < 5; i++) hill(ctx, i * 160 - near, 196, 100, 22, th.hillNear);
  ctx.fillStyle = '#245868';
  ctx.fillRect(0, 200, 256, 40);
  ctx.fillStyle = 'rgba(200,220,160,0.15)';
  ctx.fillRect(0, 202, 256, 4);
}

function drawWoods(ctx, th, camX) {
  const far = wrap(camX * 0.12, 90);
  ctx.fillStyle = th.hillFar;
  for (let i = -1; i < 8; i++) {
    const x = i * 90 - far;
    ctx.fillRect(x + 18, 40, 14, 170);
    ctx.fillRect(x + 6, 48, 40, 24);
    ctx.fillRect(x + 10, 70, 32, 18);
  }
  const near = wrap(camX * 0.45, 70);
  ctx.fillStyle = th.accent;
  for (let i = -1; i < 10; i++) {
    const x = i * 70 - near + 8;
    ctx.fillRect(x, 20, 18, 200);
    ctx.fillRect(x - 10, 28, 40, 16);
  }
  ctx.fillStyle = th.hillNear;
  ctx.fillRect(0, 188, 256, 52);
}

function drawCrypt(ctx, th, camX) {
  ctx.fillStyle = th.skyTop;
  ctx.fillRect(0, 0, 256, 240);
  const off = wrap(camX * 0.2, 32);
  ctx.fillStyle = th.hillFar;
  for (let x = -off; x < 256; x += 32) {
    ctx.fillRect(x, 0, 30, 240);
    ctx.fillStyle = th.skyBot;
    ctx.fillRect(x + 6, 20, 8, 10);
    ctx.fillRect(x + 18, 48, 8, 10);
    ctx.fillRect(x + 8, 90, 8, 10);
    ctx.fillStyle = th.hillFar;
  }
  ctx.fillStyle = 'rgba(232,220,192,0.08)';
  ctx.fillRect(80, 40, 96, 120);
  const chain = wrap(camX * 0.5, 48);
  ctx.fillStyle = th.star;
  for (let i = 0; i < 8; i++) {
    const x = i * 48 - chain + 10;
    for (let y = 0; y < 70; y += 6) ctx.fillRect(x, y, 2, 4);
  }
}

function drawNight(ctx, th, camX, frame) {
  stars(ctx, camX, frame, th.star, 28, 256, 0.08);
  ctx.fillStyle = '#f8e8c0';
  ctx.fillRect(200, 22, 18, 18);
  ctx.fillStyle = th.skyTop;
  ctx.fillRect(206, 24, 10, 10);
  const far = wrap(camX * 0.16, 180);
  ctx.fillStyle = th.hillFar;
  for (let i = -1; i < 5; i++) {
    const x = i * 180 - far;
    ctx.fillRect(x + 20, 130, 50, 80);
    ctx.fillRect(x + 28, 118, 10, 12);
    ctx.fillRect(x + 52, 120, 8, 10);
    for (let m = 0; m < 5; m++) ctx.fillRect(x + 22 + m * 10, 124, 6, 6);
  }
  ctx.fillStyle = th.accent;
  const flag = wrap(camX * 0.5, 90);
  for (let i = -1; i < 6; i++) {
    const x = i * 90 - flag + 40;
    ctx.fillRect(x, 100, 2, 40);
    ctx.fillRect(x + 2, 100 + ((frame >> 4) % 2), 10, 6);
  }
}

function drawAurora(ctx, th, camX, frame) {
  stars(ctx, camX, frame, th.star, 36, 256, 0.1);
  const t = frame * 0.02;
  ctx.fillStyle = 'rgba(112,240,248,0.18)';
  ctx.fillRect(0, 40 + Math.sin(t) * 6, 256, 16);
  ctx.fillStyle = 'rgba(224,112,200,0.14)';
  ctx.fillRect(0, 70 + Math.cos(t * 0.8) * 8, 256, 20);
  ctx.fillStyle = 'rgba(144,112,224,0.12)';
  ctx.fillRect(0, 100, 256, 24);
  const cr = wrap(camX * 0.22, 140);
  ctx.fillStyle = th.accent;
  for (let i = -1; i < 5; i++) {
    const x = i * 140 - cr + 30;
    ctx.fillRect(x + 8, 150, 10, 10);
    ctx.fillRect(x + 4, 160, 18, 8);
    ctx.fillRect(x + 8, 168, 10, 28);
  }
}

export function drawBackdrop(ctx, themeId, camX, frame) {
  const th = THEMES[themeId] || THEMES.approach;
  const sky = ctx.createLinearGradient(0, 0, 0, 240);
  sky.addColorStop(0, th.skyTop);
  sky.addColorStop(0.6, th.skyBot);
  sky.addColorStop(1, th.fade);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 240);

  if (th.kind === 'hills') drawHills(ctx, th, camX);
  else if (th.kind === 'swamp') drawSwamp(ctx, th, camX, frame);
  else if (th.kind === 'woods') drawWoods(ctx, th, camX);
  else if (th.kind === 'crypt') drawCrypt(ctx, th, camX);
  else if (th.kind === 'night') drawNight(ctx, th, camX, frame);
  else if (th.kind === 'aurora') drawAurora(ctx, th, camX, frame);

  ctx.fillStyle = th.fade;
  ctx.fillRect(0, 210, 256, 30);
}
