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
  1: '#1c4030',
  2: '#4a7c38',
  3: '#1c4858',
  4: '#e8dcc8',
  5: '#988868',
  6: '#a84820',
  7: '#243048',
  8: '#70f0f8',
  9: '#e070c8',
  0: '#d8f8ff',
  v: '#382060',
  V: '#9070e0',
  S: '#88c050',
  M: '#185030',
  F: '#d07028',
  E: '#f0a848',
  J: '#d87840',
  K: '#101820',
  Q: '#187888',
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

function remap(rows, table) {
  return rows.map((row) => {
    let o = '';
    for (let i = 0; i < row.length; i++) o += table[row[i]] || row[i];
    return o;
  });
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

const STONE_MOAT = [
  '2222211111222222',
  '2S2S1MMMM1S2S2S2',
  '22221MMMM1222222',
  '11111kkkk1111111',
  '1S2S222222S2S211',
  '122222SS22222221',
  'kkkkkkkkkkkkkkkk',
  '2222S2M2S2222211',
  '2S222MMMM2222S22',
  '11111kkkk1111111',
  'SS2222222222SS21',
  '2S2S2MMMM2S2S222',
  'kkkkkkkkkkkkkkkk',
  '2222211111222S22',
  '1MMMM1kkkk1MMMM1',
  'kkkkkkkkkkkkkkkk',
];

const STONE_FOREST = [
  'nnuunnuunnuunnuu',
  'nuFFnuFFnuFFnuFF',
  'nuFFnuFFnuFFnuFF',
  'nuuunuuunuuunuun',
  'uunnFFnnFFnnFFnn',
  'uunnFFnnFFnnFFnn',
  'uuuuuuuuuuuuuuuu',
  'nnuunnuunnuunnuu',
  'nuEEnuFFnuEEnuFF',
  'nuuunuuunuuunuun',
  'uunnFFnnFFnnFFnn',
  'uunnFFnnFFnnFFnn',
  'uuuuuuuuuuuuuuuu',
  'nnuunnuunnuunnuu',
  'nuuunuuunuuunuun',
  'uuuuuuuuuuuuuuuu',
];

const STONE_CRYPT = [
  '5555444455554444',
  '54w4555454w45554',
  '5wkw55555wkw5555',
  '54w4nnnn54w4nnnn',
  '5555444455554444',
  '4444555544445555',
  'nnnnnnnnnnnnnnnn',
  '4w4455554w445555',
  'wkw45555wkw45555',
  '4w44nnnn4w44nnnn',
  '5555444455554444',
  '4444555544445555',
  'nnnnnnnnnnnnnnnn',
  '55554ww455554444',
  'nnnnnnnnnnnnnnnn',
  'nnnnnnnnnnnnnnnn',
];

const STONE_RAMPARTS = [
  '7777KKKK7777KKKK',
  '7lllKkkK7lllKkkK',
  '7l.lKkkK7l.lKkkK',
  '7lllKKKK7lllKKKK',
  'KKKK7777KKKK7777',
  'KkkK7lllKkkK7lll',
  'KkkK7l.lKkkK7l.l',
  'KKKK7lllKKKK7lll',
  '7777KKKK7777KKKK',
  '7lllKkkK7lllKkkK',
  '7l.lKkkK7l.lKkkK',
  '7lllKKKK7lllKKKK',
  'KKKKKKKKKKKKKKKK',
  '7777777777777777',
  'KKKKKKKKKKKKKKKK',
  'kkkkkkkkkkkkkkkk',
];

const STONE_SPIRE = [
  'vvvVvvvvVvvvvVvv',
  'vvV8VvvV8VvvV8Vv',
  'vV888V888V888V8v',
  'V8v.v8v.v8v.v8vV',
  'vvV8VvvV8VvvV8Vv',
  'vvvvvvvvvvvvvvvv',
  'pppppppppppppppp',
  'VvvvvVvvvvVvvvvV',
  'vV8VvvV8VvvV8Vvv',
  'V888V888V888V888',
  '8v.v8v.v8v.v8v.v',
  'vV8VvvV8VvvV8Vvv',
  'pppppppppppppppp',
  'vvvvVvvvvVvvvvVv',
  'pppppppppppppppp',
  'pppppppppppppppp',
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

const LANTERN_A = [
  '................',
  '......nnn.......',
  '.....nSSSn......',
  '....nScCcSn.....',
  '....nSCcCSn.....',
  '.....nSSSn......',
  '......n.n.......',
  '......nnn.......',
  '.......n........',
  '.......n........',
  '......nnn.......',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const LANTERN_B = [
  '................',
  '......nnn.......',
  '.....nS2Sn......',
  '....nS2c2Sn.....',
  '....nScycSn.....',
  '.....nSSSn......',
  '......n.n.......',
  '......nnn.......',
  '.......n........',
  '.......n........',
  '......nnn.......',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const JAR_A = [
  '................',
  '......EEE.......',
  '.....EFCFE......',
  '....EFCGCFE.....',
  '....EFGGCFE.....',
  '.....EFFFE......',
  '......nnn.......',
  '.......n........',
  '......nnn.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const JAR_B = [
  '................',
  '......EEE.......',
  '.....EYGYE......',
  '....EYCGCYE.....',
  '....EYGGGYE.....',
  '.....EYYYE......',
  '......nnn.......',
  '.......n........',
  '......nnn.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const CANDLE_A = [
  '................',
  '.......C........',
  '......CyC.......',
  '.......y........',
  '......www.......',
  '......w4w.......',
  '......w4w.......',
  '......w4w.......',
  '......555.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const CANDLE_B = [
  '................',
  '......yC........',
  '.......C........',
  '.......y........',
  '......www.......',
  '......w4w.......',
  '......w4w.......',
  '......w4w.......',
  '......555.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const BRAZIER_A = [
  '................',
  '......CcC.......',
  '.....CycyC......',
  '......cRc.......',
  '.....lllll......',
  '....l77777l.....',
  '....l7lll7l.....',
  '.....l777l......',
  '......lll.......',
  '......KKK.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const BRAZIER_B = [
  '................',
  '.....yCcCy......',
  '......cRc.......',
  '.......r........',
  '.....lllll......',
  '....l77777l.....',
  '....l7lll7l.....',
  '.....l777l......',
  '......lll.......',
  '......KKK.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const ORB_A = [
  '................',
  '......898.......',
  '.....89w98......',
  '....890w098.....',
  '.....89w98......',
  '......898.......',
  '.......v........',
  '......vvv.......',
  '.....vVVVv......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const ORB_B = [
  '................',
  '......9.9.......',
  '.....90809......',
  '....90w8w09.....',
  '.....90809......',
  '......9.9.......',
  '.......v........',
  '......vvv.......',
  '.....vVVVv......',
  '................',
  '................',
  '................',
  '................',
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

const TOAD_A = [
  '................',
  '................',
  '......2222......',
  '.....2SSSS2.....',
  '....2SwwSS2.....',
  '....2Sk.kS2.....',
  '....2SSSSS2.....',
  '...22S2SS2S22...',
  '...2222222222...',
  '....2S2..2S2....',
  '....nn....nn....',
  '....nn....nn....',
  '................',
  '................',
  '................',
  '................',
];

const TOAD_B = [
  '................',
  '................',
  '......2222......',
  '.....2SSSS2.....',
  '....2SwwSS2.....',
  '....2Sk.kS2.....',
  '....2SSSSS2.....',
  '...22S2SS2S22...',
  '...2222222222...',
  '...2S2....2S2...',
  '...nn......nn...',
  '...nn......nn...',
  '................',
  '................',
  '................',
  '................',
];

const WOLF_A = [
  '................',
  '................',
  '..nnn...........',
  '.nFFFn....nn....',
  '.nFk.kn..nFFn...',
  '.nFFFFFnnFFFn...',
  '..nFFFFFnFFn....',
  '...nnnnnnnn.....',
  '....nFFn.n......',
  '....n..n.n......',
  '....nn.nnn......',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const WOLF_B = [
  '................',
  '................',
  '..nnn...........',
  '.nFFFn....nn....',
  '.nFk.kn..nFFn...',
  '.nFFFFFnnFFFn...',
  '..nFFFFFnFFn....',
  '...nnnnnnnn.....',
  '...nFFn...n.....',
  '...n...n..n.....',
  '...nn...nnn.....',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const SKEL_A = [
  '................',
  '......www.......',
  '.....wkwkw......',
  '.....wwwww......',
  '......www.......',
  '.....4www4......',
  '....44w.w44.....',
  '....4wwwww4.....',
  '.....4w.w4......',
  '.....4...4......',
  '.....z...z......',
  '.....z...z......',
  '................',
  '................',
  '................',
  '................',
];

const SKEL_B = [
  '................',
  '......www.......',
  '.....wkwkw......',
  '.....wwwww......',
  '......www.......',
  '.....4www4......',
  '....44w.w44.....',
  '....4wwwww4.....',
  '.....4w.w4......',
  '....4.....4.....',
  '....z.....z.....',
  '....z.....z.....',
  '................',
  '................',
  '................',
  '................',
];

const ORC_A = [
  '................',
  '.....drrrd......',
  '....dRkkRrd.....',
  '....dmmmmmmd....',
  '.....dmmmd......',
  '....77rrr77.....',
  '...777777777....',
  '....7r7.7r7.....',
  '.....77.77......',
  '.....nn.nn......',
  '.....nn.nn......',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const ORC_B = [
  '................',
  '.....drrrd......',
  '....dRkkRrd.....',
  '....dmmmmmmd....',
  '.....dmmmd......',
  '....77rrr77.....',
  '...777777777....',
  '....7r7.7r7.....',
  '....77...77.....',
  '...nn.....nn....',
  '...nn.....nn....',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const IMP_A = [
  '................',
  '....9......9....',
  '.....9....9.....',
  '......vvvv......',
  '.....v9ww9v.....',
  '.....v.kk.v.....',
  '......vvvv......',
  '.....VvvvvV.....',
  '....Vvv..vvV....',
  '.....vv..vv.....',
  '......9..9......',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const IMP_B = [
  '................',
  '...9........9...',
  '....9......9....',
  '......vvvv......',
  '.....v9ww9v.....',
  '.....v.kk.v.....',
  '......vvvv......',
  '.....VvvvvV.....',
  '...VVvv..vvVV...',
  '.....vv..vv.....',
  '.....9....9.....',
  '................',
  '................',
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

const SKEETER_A = [
  '................',
  '.S............S.',
  '.2S..........S2.',
  '..2S...kk...S2..',
  '...2S.kwwk.S2...',
  '....2SkkkS2.....',
  '.....2SS2......',
  '......22.......',
  '......nn.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const SKEETER_B = [
  '................',
  'S..............S',
  '2..............2',
  '.2S....kk....S2.',
  '..2S..kwwk..S2..',
  '...2S.kkkk.S2...',
  '....2SSSS2.....',
  '......22.......',
  '......nn.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const OWL_A = [
  '................',
  '.....nnnnn......',
  '....nFFFFFn.....',
  '....nFwFwFn.....',
  '....nFFFFFn.....',
  '.....nFFFn......',
  '......nnn.......',
  '.....n...n......',
  '....nn...nn.....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const OWL_B = [
  '................',
  '.....nnnnn......',
  '...FnFFFFFnF....',
  '...FnFwFwFnF....',
  '....nFFFFFn.....',
  '.....nFFFn......',
  '......nnn.......',
  '......n.n.......',
  '......n.n.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const SKULL_A = [
  '................',
  '.....wwww.......',
  '....wkwkw.......',
  '....wwwww.......',
  '.....w..w.......',
  '....5wwww5......',
  '.....5555.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const SKULL_B = [
  '................',
  '....5wwww5......',
  '....wkwkw.......',
  '....wwwww.......',
  '.....w..w.......',
  '.....wwww.......',
  '......55........',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const GARG_A = [
  '................',
  '.7............7.',
  '.m7..........7m.',
  '..m7..dd..7m...',
  '...m7dwwd7m....',
  '....m7kk7m.....',
  '.....m77m......',
  '......mm.......',
  '......77.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const GARG_B = [
  '................',
  '7..............7',
  'm..............m',
  '.m7...dd...7m..',
  '..m7.dwwd.7m...',
  '...m7dkkd7m....',
  '....m7777m.....',
  '.....mmmm......',
  '......77.......',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const WISP_A = [
  '................',
  '......8.........',
  '.....898........',
  '....89w98.......',
  '.....898........',
  '......8.........',
  '.....9.9........',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const WISP_B = [
  '................',
  '.....9.9........',
  '......8.........',
  '.....80w08......',
  '......8.........',
  '.....898........',
  '......8.........',
  '................',
  '................',
  '................',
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

const GATE_FOREST = [
  'M.n.MnnMnnM.n.M.',
  '.MnMFFMFFMFnMn..',
  'MFFMEEEEEEEMFFM.',
  'nFEEEgGGgGEEEFn.',
  'MFEEEgGGgGEEEMF.',
  'nFEEg....gEEFn..',
  'MFEEg.nn.gEEMF.',
  'nFEEg.nn.gEEFn..',
  'MFEEg....gEEMF.',
  'nFEEEEEEEEEEFn..',
  'MFEEEnnnnEEEMF.',
  'nFEEnFEEFnEEFn..',
  'MFEEnFEEFnEEMF.',
  'nFEEnFEEFnEEFn..',
  'MFEEEnnnnEEEMF.',
  'nFEEEEEEEEEEFn..',
  'MFEEg....gEEMF.',
  'nFEEg.nn.gEEFn..',
  'MFEEg.nn.gEEMF.',
  'nFEEg....gEEFn..',
  'MFEEEgGGgGEEEMF.',
  'nFEEEgGGgGEEEFn.',
  'MFFMEEEEEEEMFFM.',
  '.MnMFFFFFFMFnMn.',
  'M.n.MnnMnnM.n.M.',
  '..n..nnnnnn..n..',
  '.nnnnnnnnnnnnn..',
  'uuuuuuuuuuuuuuuu',
  'nnnnnnnnnnnnnnnn',
  'uuuuuuuuuuuuuuuu',
  'nnnnnnnnnnnnnnnn',
  'uuuuuuuuuuuuuuuu',
];

const GATE_SPIRE = [
  'vvvV8vvvvvv8Vvvv',
  'vvV888vvvv888Vvv',
  'vV889999999988Vv',
  'V88990www09988vV',
  'vV8990www0989Vv',
  'V8899vvvvvv9988V',
  'vV899vVVVVv998Vv',
  'V8899vV88Vv9988V',
  'vV899vV88Vv998Vv',
  'V8899vVVVVv9988V',
  'vV899vvvvvv998Vv',
  'V8899vV88Vv9988V',
  'vV899vV88Vv998Vv',
  'V8899vVVVVv9988V',
  'vV899vvvvvv998Vv',
  'V88990www09988vV',
  'vV8990www0989Vv',
  'V8899vvvvvv9988V',
  'vV899vVVVVv998Vv',
  'V8899vV88Vv9988V',
  'vV899vV88Vv998Vv',
  'V8899vVVVVv9988V',
  'vV899vvvvvv998Vv',
  'V88990www09988vV',
  'vV889999999988Vv',
  'vvV888vvvv888Vvv',
  'vvvV8vvvvvv8Vvvv',
  'pppppppppppppppp',
  'vvvvvvvvvvvvvvvv',
  'pppppppppppppppp',
  'vvvvvvvvvvvvvvvv',
  'pppppppppppppppp',
];

const TILES = {
  approach: {
    '#': STONE,
    D: DIRT,
    T: GRASS,
    '=': WOOD,
    '^': SPIKE,
    '*': [TORCH_A, TORCH_B],
  },
  moat: {
    '#': STONE_MOAT,
    D: remap(DIRT, { a: '1', A: 'e', n: 'M' }),
    T: remap(GRASS, { g: '2', G: 'S', a: '1', A: 'e', n: 'M' }),
    '=': remap(WOOD, { o: '2', n: '1', u: 'e' }),
    '^': remap(SPIKE, { z: '6', i: 'J', A: 'n', a: 'A' }),
    '*': [LANTERN_A, LANTERN_B],
  },
  forest: {
    '#': STONE_FOREST,
    D: remap(DIRT, { a: 'n', A: 'u', n: 'u' }),
    T: remap(GRASS, { g: 'F', G: 'E', a: 'n', A: 'u' }),
    '=': remap(WOOD, { o: 'F', n: 'u', u: 'n' }),
    '^': remap(SPIKE, { z: 'g', i: 'e', A: 'u', a: 'n' }),
    '*': [JAR_A, JAR_B],
  },
  crypt: {
    '#': STONE_CRYPT,
    D: remap(DIRT, { a: '5', A: 'n', n: 'u' }),
    T: remap(GRASS, { g: '4', G: 'w', a: '5', A: 'n' }),
    '=': remap(WOOD, { o: '4', n: '5', u: 'n' }),
    '^': remap(SPIKE, { z: '4', i: 'w', A: 'n', a: '5' }),
    '*': [CANDLE_A, CANDLE_B],
  },
  ramparts: {
    '#': STONE_RAMPARTS,
    D: remap(DIRT, { a: '7', A: 'K', n: 'k' }),
    T: remap(GRASS, { g: 'l', G: 'm', a: '7', A: 'K', n: 'k' }),
    '=': remap(WOOD, { o: 'l', n: '7', u: 'K' }),
    '^': remap(SPIKE, { z: 'l', i: 'd', A: 'K', a: '7' }),
    '*': [BRAZIER_A, BRAZIER_B],
  },
  spire: {
    '#': STONE_SPIRE,
    D: remap(DIRT, { a: 'v', A: 'p', n: 'k' }),
    T: remap(GRASS, { g: '8', G: '9', a: 'v', A: 'p', n: 'k' }),
    '=': remap(WOOD, { o: '8', n: 'v', u: 'p' }),
    '^': remap(SPIKE, { z: '8', i: 'q', A: 'p', a: 'v' }),
    '*': [ORB_A, ORB_B],
  },
};

const WALKERS = {
  approach: [GOBLIN_A, GOBLIN_B],
  moat: [TOAD_A, TOAD_B],
  forest: [WOLF_A, WOLF_B],
  crypt: [SKEL_A, SKEL_B],
  ramparts: [ORC_A, ORC_B],
  spire: [IMP_A, IMP_B],
};

const FLYERS = {
  approach: [BAT_A, BAT_B],
  moat: [SKEETER_A, SKEETER_B],
  forest: [OWL_A, OWL_B],
  crypt: [SKULL_A, SKULL_B],
  ramparts: [GARG_A, GARG_B],
  spire: [WISP_A, WISP_B],
};

const COINS = {
  approach: [COIN_A, COIN_B],
  moat: [remap(COIN_A, { y: 'J', Y: 'c', w: 'Y' }), remap(COIN_B, { y: 'J', Y: 'c', w: 'Y' })],
  forest: [remap(COIN_A, { y: 'F', Y: 'E', w: 'Y' }), remap(COIN_B, { y: 'F', Y: 'E', w: 'Y' })],
  crypt: [remap(COIN_A, { y: '4', Y: 'w', w: 'z' }), remap(COIN_B, { y: '4', Y: 'w', w: 'z' })],
  ramparts: [remap(COIN_A, { y: 'r', Y: 'R', w: 'Y' }), remap(COIN_B, { y: 'r', Y: 'R', w: 'Y' })],
  spire: [remap(COIN_A, { y: '8', Y: '0', w: 'w' }), remap(COIN_B, { y: '8', Y: '0', w: 'w' })],
};

const GATES = {
  approach: GATE,
  moat: remap(GATE, { y: 'S', m: 'n', k: 'u', d: 'A' }),
  forest: GATE_FOREST,
  crypt: remap(GATE, { y: '4', m: '5', k: 'n', d: 'A' }),
  ramparts: remap(GATE, { y: 'l', m: '7', k: 'k', d: 'K' }),
  spire: GATE_SPIRE,
};

function themeOf(theme) {
  return TILES[theme] ? theme : 'approach';
}

export function drawTile(ctx, ch, x, y, frame = 0, theme = 'approach') {
  const t = TILES[themeOf(theme)];
  if (ch === '*') {
    const pair = t['*'];
    blit(ctx, frame % 16 < 8 ? pair[0] : pair[1], x, y);
    return;
  }
  const map = t[ch];
  if (map) blit(ctx, map, x, y);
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

export function drawGoblin(ctx, e, frame, theme = 'approach') {
  const pair = WALKERS[themeOf(theme)];
  const map = (frame >> 4) % 2 ? pair[0] : pair[1];
  blit(ctx, map, e.x - 2, e.y - 2, e.facing < 0);
}

export function drawBat(ctx, e, frame, theme = 'approach') {
  const pair = FLYERS[themeOf(theme)];
  const map = (frame >> 3) % 2 ? pair[0] : pair[1];
  blit(ctx, map, e.x - 1, e.y - 3, e.facing < 0);
}

export function drawCoin(ctx, c, frame, theme = 'approach') {
  const pair = COINS[themeOf(theme)];
  blit(ctx, (frame >> 3) % 2 ? pair[0] : pair[1], c.x, c.y);
}

export function drawGate(ctx, x, y, theme = 'approach') {
  blit(ctx, GATES[themeOf(theme)], x, y);
}

export function drawMover(ctx, m, theme = 'approach') {
  const T = TILES[themeOf(theme)];
  const MOVER = T['='];
  if (MOVER) blit(ctx, MOVER, m.x, m.y);
}

export function drawDart(ctx, d) {
  ctx.fillStyle = '#ff4444';
  ctx.fillRect(d.x, d.y, d.w, d.h);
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
  blip() { this.beep(660, 0.04, 0.03); },
  bump() { this.beep(140, 0.08, 0.05); },
  crumble() { this.beep(200, 0.12, 0.04); this.beep(150, 0.15, 0.03); },
  brick() { this.beep(180, 0.1, 0.05); this.beep(120, 0.12, 0.04); },
  dart() { this.beep(1200, 0.03, 0.02); },
  hurt() { this.beep(100, 0.2, 0.07); },
  death() { this.beep(80, 0.3, 0.08); this.beep(60, 0.4, 0.06); },
  enemyHit() { this.beep(300, 0.08, 0.04); },
  gate() { this.beep(440, 0.15); this.beep(550, 0.2); this.beep(660, 0.25); },
};
