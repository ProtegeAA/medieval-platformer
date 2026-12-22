// tools/autoplayer.mjs — headless verification: runs the real game modules,
// drives the player through all six levels, reports reachability + errors.
// Usage: node tools/autoplayer.mjs [levelIndex]
import { LEVELS, parseLevel } from '../src/levels.js';
import { Player, Goblin, Bat, Coin, updatePlayer, updateGoblin, updateBat } from '../src/entities.js';
import {
  tickMovers, tickTraps, tickCrumble, tickVanish, hitBreakables, touchesHazard, aabbOverlap,
} from '../src/physics.js';
import { TILE } from '../src/config.js';

const NEUTRAL = { left: false, right: false, jump: false, jumpPressed: false, attackPressed: false };

function runLevel(index, maxFrames = 60 * 240) {
  const def = LEVELS[index];
  const level = parseLevel(def);
  const player = new Player(level.spawn.x, level.spawn.y);
  const enemies = level.enemies.map((e) => (e.kind === 'bat' ? new Bat(e.x, e.y) : new Goblin(e.x, e.y)));
  const coins = level.coins.map((c) => new Coin(c.x, c.y));
  let frame = 0;
  let deaths = 0;
  let won = false;
  let stuckAt = { x: player.x, frame: 0 };
  let maxX = player.x;

  while (frame < maxFrames && !won) {
    frame++;
    // Greedy bot: run right; jump when blocked ahead, over a gap, or on a timer.
    const input = { ...NEUTRAL };
    input.right = true;
    const aheadSolid = touchesHazard(level, player.x + player.w + 2, player.y, 4, player.h);
    const gapAhead = !touchesSolidBelow(level, player.x + player.w + 6, player.y + player.h + 4);
    const jumpTimer = frame % 45 === 0;
    if ((aheadSolid || gapAhead || jumpTimer) && player.onGround) input.jumpPressed = true;
    if (frame % 30 === 0) input.attackPressed = true;

    // --- mirror main.js update() ---
    const ev = updatePlayer(player, input, level);
    tickMovers(level);
    tickTraps(level);
    for (const d of level.darts) {
      if (aabbOverlap(player.x, player.y, player.w, player.h, d.x, d.y, d.w, d.h)) hurt(player, 'dart');
    }
    tickCrumble(level, player);
    hitBreakables(player, level);
    tickVanish(level);
    if (player.ride) { /* riding handled inside updatePlayer */ }

    for (const e of enemies) {
      if (e.dead) continue;
      if (e.type === 'bat') updateBat(e, level);
      else updateGoblin(e, level);
      const box = player.swordBox();
      if (box && aabbOverlap(box.x, box.y, box.w, box.h, e.x, e.y, e.w, e.h)) {
        e.dead = true;
      } else if (aabbOverlap(player.x, player.y, player.w, player.h, e.x, e.y, e.w, e.h)) {
        hurt(player, 'enemy');
      }
    }
    for (const c of coins) {
      if (!c.dead && aabbOverlap(player.x, player.y, player.w, player.h, c.x, c.y, c.w, c.h)) c.dead = true;
    }
    if (touchesHazard(level, player.x, player.y, player.w, player.h)) hurt(player, 'spike');
    if (player.y > level.height * TILE + 8) hurt(player, 'pit');

    const g = level.goal;
    if (g && aabbOverlap(player.x, player.y, player.w, player.h, g.x, g.y, g.w, g.h)) won = true;

    if (player.x > maxX) { maxX = player.x; stuckAt = { x: player.x, frame }; }
    if (frame - stuckAt.frame > 60 * 30) break; // 30s without progress = stuck
  }

  function hurt(p, reason) {
    if (reason !== 'pit' && p.invuln > 0) return;
    p.health -= 1;
    p.invuln = 72;
    if (reason === 'pit') { p.x = p.safeX; p.y = p.safeY; p.vx = 0; p.vy = 0; }
    if (p.health <= 0) {
      p.health = 5;
      p.lives -= 1;
      deaths++;
      if (p.lives <= 0) { p.x = level.spawn.x; p.y = level.spawn.y; p.lives = 1; } // bot persists
      p.x = level.spawn.x; p.y = level.spawn.y; p.vx = 0; p.vy = 0;
    }
  }

  return { name: def.name, won, frames: frame, seconds: +(frame / 60).toFixed(1), deaths, maxX, levelWidth: level.width * TILE };
}

function touchesSolidBelow(level, x, y) {
  // crude ground probe for the bot
  const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  const ch = level.tiles[ty] ? level.tiles[ty][tx] : '.';
  return '#DT^B~%='.includes(ch);
}

const only = process.argv[2] ? [parseInt(process.argv[2], 10)] : LEVELS.map((_, i) => i);
let allWon = true;
for (const i of only) {
  try {
    const r = runLevel(i);
    console.log(`L${i + 1} ${r.name.padEnd(22)} ${r.won ? 'WON ' : 'FAIL'} frames=${r.frames} (${r.seconds}s) deaths=${r.deaths} maxX=${Math.round(r.maxX)}/${r.levelWidth}`);
    if (!r.won) allWon = false;
  } catch (err) {
    console.log(`L${i + 1} CRASH: ${err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err}`);
    allWon = false;
  }
}
console.log(allWon ? 'ALL LEVELS WON' : 'SOME LEVELS FAILED');