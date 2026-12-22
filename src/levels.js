// src/levels.js — level data (array of strings + metadata).
// Add a new level by appending one { name, parTime, map } object.
// Spawn is 'P', goal is 'G'. Do not add Level 2 until Level 1 is approved.

import { TILE } from './config.js';

// Castle Approach — 100x15 tiles. Legend in DESIGN.md / README.md.
// Left castle wall (col 84) is open at rows 9–11 so the gate is reachable.
const LEVEL1_MAP = [
  '....................................................................................................',
  '....................................................................................................',
  '....................................................................................................',
  '....................................................................................................',
  '....................................................................................................',
  '...........................................................b........................#.#.#.#.#.#.#...',
  '....................................b.....CC..............................b.........#############...',
  '.........................................====.............C.C.......................#...........#...',
  '............................C.C..........................=====..........C...........#.....b.....#...',
  '...........................====*.....................CC.........C.......##......................#...',
  '............C.......................................====.......===.....##....*.......*.........*#...',
  '....P...C...#........C...g........C.g........C..g.................g..C##....##..C.......C.G.C..##...',
  'TTTTTTTTTTTTTTTTT..TTTTTTTTTTTTTTTTTTT^^^^^TTTTTTTTT............TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'DDDDDDDDDDDDDDDDD..DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD............DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
  'DDDDDDDDDDDDDDDDD..DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD............DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
];

export const LEVELS = [
  {
    name: 'Castle Approach',
    parTime: 120,
    map: LEVEL1_MAP,
  },
];

export function parseLevel(def) {
  const tiles = def.map.map((row) => row.replace(/ /g, '.').split(''));
  const height = tiles.length;
  const width = tiles[0].length;
  for (let i = 0; i < height; i++) {
    if (tiles[i].length !== width) {
      throw new Error(`Level "${def.name}" row ${i} width ${tiles[i].length} != ${width}`);
    }
  }

  const coins = [];
  const enemies = [];
  let spawn = { x: TILE + 3, y: TILE + 2 };
  let goal = { x: 0, y: 0, w: TILE, h: TILE * 2 };

  for (let ty = 0; ty < height; ty++) {
    for (let tx = 0; tx < width; tx++) {
      const ch = tiles[ty][tx];
      const px = tx * TILE;
      const py = ty * TILE;
      if (ch === 'P') {
        spawn = { x: px + 3, y: py + 2 };
        tiles[ty][tx] = '.';
      } else if (ch === 'G') {
        goal = { x: px, y: py - TILE, w: TILE, h: TILE * 2 };
        tiles[ty][tx] = '.';
      } else if (ch === 'C') {
        coins.push({ x: px + 4, y: py + 4 });
        tiles[ty][tx] = '.';
      } else if (ch === 'g') {
        enemies.push({ kind: 'goblin', x: px + 2, y: py + 2 });
        tiles[ty][tx] = '.';
      } else if (ch === 'b') {
        enemies.push({ kind: 'bat', x: px + 1, y: py + 3 });
        tiles[ty][tx] = '.';
      }
    }
  }

  return {
    name: def.name,
    parTime: def.parTime || 120,
    tiles: tiles.map((r) => r.join('')),
    width,
    height,
    spawn,
    goal,
    coins,
    enemies,
  };
}
