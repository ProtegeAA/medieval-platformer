// src/sprites.js — NES-style pixel-map sprites, baked to canvases.

const P = {
  '.': null,
  k: '#000000',
  d: '#3c3c3c',
  m: '#7c7c7c',
  l: '#bcbcbc',
  w: '#f8f8f8',
  n: '#7c4c24',
  o: '#c47838',
  t: '#f8d0a0',
  g: '#389818',
  G: '#70d440',
  r: '#d82800',
  R: '#fc7460',
  b: '#183890',
  B: '#3c74d8',
  y: '#fcbc00',
  Y: '#fce8a0',
  s: '#e8b090',
  e: '#215818',
  f: '#4a9c3a',
  h: '#8cdc70',
  u: '#5c3818',
  x: '#181820',
  p: '#5c187c',
  q: '#b47cdc',
  a: '#a86c3c',
  A: '#7c4c24',
  z: '#d0d0d0',
  i: '#888888',
  c: '#fc9838',
  C: '#fcfc64',
};

const bake = new Map();

function blit(ctx, rows, dx, dy, flipX = false) {
  const key = rows.join('\n') + (flipX ? '#F' : '');
  let img = bake.get(key);
  if (!img) {
    const h = rows.length;
    const w = rows[0].length;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[flipX ? w - 1 - x : x];
        const col = P[ch];
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(x, y, 1, 1);
      }
    }
    bake.set(key, c);
    img = c;
  }
  ctx.drawImage(img, Math.round(dx), Math.round(dy));
}

const STONE = [
  'llllllllllllllll',
  'lmmmdmmmmdmmmmdl',
  'lmmmdmmmmdmmmmdl',
  'lddddddddddddddl',
  'mmmdmmmmdmmmmdmm',
  'mmmdmmmmdmmmmdmm',
  'dddddddddddddddd',
  'lmmmdmmmmdmmmmdl',
  'lmmmdmmmmdmmmmdl',
  'lddddddddddddddl',
  'mmmdmmmmdmmmmdmm',
  'mmmdmmmmdmmmmdmm',
  'dddddddddddddddd',
  'lmmmdmmmmdmmmmdl',
  'lddddddddddddddl',
  'dddddddddddddddd',
];

const DIRT = [
  'aaaaaaaaaaaaaaaa',
  'aAaaAaaAaaAaaAaa',
  'aaaaaaaaaaaaaaaa',
  'AaaAaaAaaAaaAaaA',
  'aaaaaaaaaaaaaaaa',
  'aAaaAaanAAaaAaaa',
  'aaaaaaaaaaaaaaaa',
  'AaaAaaAaaAaaAaaA',
  'aaaaaaaaaaaaaaaa',
  'aAaaAaaAaaAaaAaa',
  'AaaaaaaaaaaaaaaA',
  'aaaaaaaaaaaaaaaa',
  'AaaAaanAaaAaaAaA',
  'aaaaaaaaaaaaaaaa',
  'aAaaAaaAaaAaaAaa',
  'AAAAAAAAAAAAAAAA',
];

const GRASS = [
  'gGgGgGgGgGgGgGgG',
  'GgGggGGgGggGGgGg',
  'gggggggggggggggg',
  'gGgaaagGaagGaaGg',
  'aaaaaaaaaaaaaaaa',
  'aAaaAaaAaaAaaAaa',
  'aaaaaaaaaaaaaaaa',
  'AaaAaaAaaAaaAaaA',
  'aaaaaaaaaaaaaaaa',
  'aAaaAaaAaaAaaAaa',
  'aaaaaaaaaaaaaaaa',
  'AaaAaaAaaAaaAaaA',
  'aaaaaaaaaaaaaaaa',
  'aAaaAaanAaaAaaaa',
  'aaaaaaaaaaaaaaaa',
  'AAAAAAAAAAAAAAAA',
];

const WOOD = [
  'oooooooooooooooo',
  'onnnnnnnnnnnnnno',
  'onoooooooooooono',
  'onoooooooooooono',
  'onnnnnnnnnnnnnno',
  'oooooooooooooooo',
  'uuuuuuuuuuuuuuuu',
  'oooooooooooooooo',
  'onnnnnnnnnnnnnno',
  'onoooooooooooono',
  'onoooooooooooono',
  'onnnnnnnnnnnnnno',
  'oooooooooooooooo',
  'uuuuuuuuuuuuuuuu',
  'nnnnnnnnnnnnnnnn',
  'uuuuuuuuuuuuuuuu',
];

const SPIKE = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '.......z........',
  '......ziz.......',
  '.....ziiiz......',
  '....ziiiiiz.....',
  '...ziiiiiiiz....',
  '..ziiiiiiiiiz...',
  '.ziiiiiiiiiiz...',
  'ziiiiiiiiiiiiz.z',
  'iiiiiiiiiiiiiiii',
  'AAAAAAAAAAAAAAAA',
  'aaaaaaaaaaaaaaaa',
];

const TORCH_A = [
  '................',
  '.......C........',
  '......CcC.......',
  '.....Cccyc......',
  '......cRc.......',
  '.......r........',
  '.......n........',
  '......unu.......',
  '......unu.......',
  '......unu.......',
  '......unu.......',
  '.....unnnn......',
  '......nnn.......',
  '................',
  '................',
  '................',
];

const TORCH_B = [
  '................',
  '......yC........',
  '.....CycC.......',
  '......cRc.......',
  '.......c........',
  '.......n........',
  '.......n........',
  '......unu.......',
  '......unu.......',
  '......unu.......',
  '......unu.......',
  '.....unnnn......',
  '......nnn.......',
  '................',
  '................',
  '................',
];

const KNIGHT_IDLE = [
  '................',
  '......rr........',
  '.....rRRr.......',
  '.....smmms......',
  '....smmdmms.....',
  '....smyyyms.....',
  '.....smmms......',
  '.....BBBBB......',
  '....BByyyBB.....',
  '....BBBBBBB.....',
  '.....B.B.B......',
  '.....ll.ll......',
  '.....nn.nn......',
  '.....nn.nn......',
  '................',
  '................',
];

const KNIGHT_RUN1 = [
  '................',
  '......rr........',
  '.....rRRr.......',
  '.....smmms......',
  '....smmdmms.....',
  '....smyyyms.....',
  '.....smmms......',
  '.....BBBBB......',
  '....BByyyBB.....',
  '....BBBBBBB.....',
  '.....B.B.B......',
  '....ll...ll.....',
  '...nn.....nn....',
  '...nn.....nn....',
  '................',
  '................',
];

const KNIGHT_RUN2 = [
  '................',
  '......rr........',
  '.....rRRr.......',
  '.....smmms......',
  '....smmdmms.....',
  '....smyyyms.....',
  '.....smmms......',
  '.....BBBBB......',
  '....BByyyBB.....',
  '....BBBBBBB.....',
  '.....B.B.B......',
  '.....lllll......',
  '......nnn.......',
  '......nnn.......',
  '................',
  '................',
];

const KNIGHT_JUMP = [
  '................',
  '......rr........',
  '.....rRRr.......',
  '.....smmms......',
  '....smmdmms.....',
  '....smyyyms.....',
  '.....smmms......',
  '....BBBBBBB.....',
  '...BBByyyBBB....',
  '....BBBBBBB.....',
  '.....B...B......',
  '.....ll.ll......',
  '.....nn.nn......',
  '................',
  '................',
  '................',
];

const KNIGHT_ATK = [
  '................',
  '......rr........',
  '.....rRRr.......',
  '.....smmms......',
  '....smmdmms.....',
  '....smyyyms.Y...',
  '.....smmms.YYY..',
  '.....BBBBB.YlY..',
  '....BByyyBBl....',
  '....BBBBBBB.....',
  '.....B.B.B......',
  '.....ll.ll......',
  '.....nn.nn......',
  '.....nn.nn......',
  '................',
  '................',
];

const GOBLIN_A = [
  '................',
  '................',
  '.....eeeee......',
  '....ehhhhe......',
  '....ekh.hke.....',
  '....ehhhhhe.....',
  '.....efffe......',
  '....efffffe.....',
  '....feeeeef.....',
  '.....fffff......',
  '.....ee.ee......',
  '.....nn.nn......',
  '.....nn.nn......',
  '................',
  '................',
  '................',
];

const GOBLIN_B = [
  '................',
  '................',
  '.....eeeee......',
  '....ehhhhe......',
  '....ekh.hke.....',
  '....ehhhhhe.....',
  '.....efffe......',
  '....efffffe.....',
  '....feeeeef.....',
  '.....fffff......',
  '....ee...ee.....',
  '...nn.....nn....',
  '...nn.....nn....',
  '................',
  '................',
  '................',
];

const BAT_A = [
  '................',
  '................',
  '..p..........p..',
  '.pqp........pqp.',
  'pqqqp......pqqqp',
  '.pqqqp.kk.pqqqp.',
  '..pqqqpkqpqqqp..',
  '...pqqqkkqqqp...',
  '....pqq..qqp....',
  '.....p....p.....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const BAT_B = [
  '................',
  '................',
  '................',
  '................',
  'p..............p',
  'qp.....kk.....pq',
  '.qpqqqpkqpqqqpq.',
  '..pqqqqkkqqqqp..',
  '...pqqq..qqqp...',
  '....pp....pp....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const COIN_A = [
  '..yyyy..',
  '.yYYYyy.',
  'yYYwwYYy',
  'yYYwwYYy',
  'yYYYyYYy',
  'yYYYYYYy',
  '.yyyyyy.',
  '..yyyy..',
];

const COIN_B = [
  '...yy...',
  '..yYYy..',
  '.yYwwYy.',
  '.yYwwYy.',
  '.yYyYYy.',
  '.yYYYYy.',
  '..yyyy..',
  '...yy...',
];

const GATE = [
  'mmkmmmmkmmmmkmmk',
  'mkkmmmmkmmmmkkkm',
  'mmkyyyyyyyyyykmm',
  'mkkyyyyyyyyyykkm',
  'mmkyyyyyyyyyykmm',
  'mkkyykkkkkkyykkm',
  'mmkyykmmmmkyykmm',
  'mkkyykmyymkyykkm',
  'mmkyykmyymkyykmm',
  'mkkyykmmmmkyykkm',
  'mmkyykmyymkyykmm',
  'mkkyykmyymkyykkm',
  'mmkyykmmmmkyykmm',
  'mkkyykkkkkkyykkm',
  'mmkyyyyyyyyyykmm',
  'mkkyyyyyyyyyykkm',
  'mmkyykmmmmkyykmm',
  'mkkyykmyymkyykkm',
  'mmkyykmyymkyykmm',
  'mkkyykmmmmkyykkm',
  'mmkyykmyymkyykmm',
  'mkkyykmyymkyykkm',
  'mmkyykmmmmkyykmm',
  'mkkyykkkkkkyykkm',
  'mmkyyyyyyyyyykmm',
  'mkkmmmmmmmmmmkkm',
  'mmkmmmmmmmmmmkmm',
  'dddddddddddddddd',
  'mmmmmmmmmmmmmmmm',
  'dddddddddddddddd',
  'mmmmmmmmmmmmmmmm',
  'dddddddddddddddd',
];

export function drawTile(ctx, ch, x, y, frame = 0) {
  if (ch === '#' ) blit(ctx, STONE, x, y);
  else if (ch === 'D') blit(ctx, DIRT, x, y);
  else if (ch === 'T') blit(ctx, GRASS, x, y);
  else if (ch === '=') blit(ctx, WOOD, x, y);
  else if (ch === '^') blit(ctx, SPIKE, x, y);
  else if (ch === '*') blit(ctx, frame % 16 < 8 ? TORCH_A : TORCH_B, x, y);
}

export function drawPlayer(ctx, p, frame) {
  let map = KNIGHT_IDLE;
  if (p.attackT > 0) map = KNIGHT_ATK;
  else if (!p.onGround) map = KNIGHT_JUMP;
  else if (Math.abs(p.vx) > 0.1) map = (frame >> 3) % 2 ? KNIGHT_RUN1 : KNIGHT_RUN2;
  const flash = p.invuln > 0 && (p.invuln % 6 < 3);
  if (flash) ctx.globalAlpha = 0.35;
  blit(ctx, map, p.x - 3, p.y - 2, p.facing < 0);
  ctx.globalAlpha = 1;
}

export function drawGoblin(ctx, e, frame) {
  const map = (frame >> 4) % 2 ? GOBLIN_A : GOBLIN_B;
  blit(ctx, map, e.x - 2, e.y - 2, e.facing < 0);
}

export function drawBat(ctx, e, frame) {
  const map = (frame >> 3) % 2 ? BAT_A : BAT_B;
  blit(ctx, map, e.x - 1, e.y - 3, e.facing < 0);
}

export function drawCoin(ctx, c, frame) {
  blit(ctx, (frame >> 3) % 2 ? COIN_A : COIN_B, c.x, c.y);
}

export function drawGate(ctx, x, y) {
  blit(ctx, GATE, x, y);
}

let ac = null;
export const sfx = {
  unlock() {
    if (!ac) {
      try { ac = new AudioContext(); } catch (_) { return; }
    }
    if (ac.state === 'suspended') ac.resume();
  },
  beep(freq, dur, vol = 0.045) {
    if (!ac) return;
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start(t);
    o.stop(t + dur + 0.01);
  },
  jump() { this.beep(420, 0.09); },
  coin() { this.beep(880, 0.06); this.beep(1240, 0.1); },
  hit() { this.beep(160, 0.14, 0.06); },
  slash() { this.beep(260, 0.05, 0.035); },
  goal() { this.beep(523, 0.12); this.beep(659, 0.16); this.beep(784, 0.22); },
};
