# Medieval Platformer — Design

## Controls
- Move: Arrow Left/Right or A/D
- Jump: Space / W / Arrow Up (hold for slightly higher jump, coyote time ~6 frames)
- Attack (sword): J / X / Z (short cooldown)
- Pause: P / Esc
- Retry current level (keep score + lives): R during play
- Full restart (title): R on Game Over / Quest Complete

## Resolution & rendering
- Internal resolution: 256x240 (NES-style), scaled up with integer scaling (x3 = 768x720), `image-rendering: pixelated`.
- Tile size: 16x16 pixels. Canvas: 16x15 tiles.
- Six biomes, each with its own palette, tiles, ground/flying enemies, parallax, and goal art (`src/themes.js` + `src/sprites.js`).

## Campaign
TITLE (first load or full restart) → L1…L6. Score and lives carry between levels. Health refills on each new level. TITLE does not flash between levels.

1. Castle Approach (`approach`) — hills, goblin/bat, castle silhouette
2. Blackwater Moat (`moat`) — swamp, toad/skeeter, lanterns
3. Autumn Wood (`forest`) — woods, wolf/owl, jars
4. Bone Crypt (`crypt`) — vault, skeleton/skull, candles
5. Night Ramparts (`ramparts`) — night, orc/gargoyle, braziers
6. Star Spire (`spire`) — aurora, imp/wisp, orbs

## Level format
Levels live in `src/levels.js` as data. Each level is:
```js
{
  name: "Castle Approach",
  short: "APPR",
  theme: "approach",
  map: [ "....string....", ... ], // one char per tile
  parTime: 120,
}
```

### Legend (one char per tile)
- `#` stone brick — solid
- `=` wood platform — solid (horizontal beams)
- `D` dirt — solid
- `T` grass — solid with grass top
- `P` player spawn (empty tile, spawn point)
- `G` goal gate (empty tile, trigger)
- `C` coin (empty tile, collectible)
- `g` ground enemy spawn (goblin / toad / wolf / skeleton / orc / imp)
- `b` flying enemy spawn (bat / skeeter / owl / skull / gargoyle / wisp)
- `^` spikes (solid hazard floor — standing on them damages)
- `*` torch / lantern / jar / candle / brazier / orb (empty decorative, flickers)
- ` ` or `.` empty

Levels are built on a fixed grid; row count = level height in tiles. Camera follows player horizontally (and vertically if levels exceed 15 tiles tall). Mutate maps by column index — never delete a character from a row.

## Entities
- Player (knight): 10x14 hitbox, run/jump/attack animation frames.
- Ground enemy: 16x16, patrols horizontally, reverses at edges/walls. Defeated by sword.
- Flying enemy: 16x16, sine-wave motion. Defeated by sword.
- Coin: 8x8 bobbing, +100 score.

## Rules
- 3 lives, 5-hit health bar.
- Enemy contact or spikes: -1 health, 72 frames invulnerability + flashing.
- Pit fall: -1 health, respawn at last safe grounded position (within same level).
- Health 0: lose 1 life, health resets to 5, respawn at level start.
- Lives 0: Game Over, R to title (score/lives reset).
- Reaching goal: Level Complete, Space for next level (score carries). Last level: Quest Complete.
- Score: coin +100, ground enemy +150, flyer +200, level complete +500 + time bonus.

## File responsibilities
- `index.html` — canvas + minimal shell
- `styles.css` — layout, pixelated scaling, CRT-ish frame
- `src/config.js` — constants (resolution, tile size, physics, palette, keys)
- `src/themes.js` — six palettes + `drawBackdrop`
- `src/sprites.js` — pixel-map sprites & per-theme tile/enemy/goal art
- `src/levels.js` — six maps + metadata, `parseLevel`
- `src/entities.js` — Player, Goblin, Bat, Coin
- `src/physics.js` — tile collision (axis-separated), movement integration
- `src/render.js` — themed bg, tiles, entities, HUD, screens
- `src/main.js` — game loop (fixed timestep), state machine, input, wiring

## State machine
TITLE → PLAY ⇄ PAUSED → (GAME_OVER → TITLE | LEVEL_COMPLETE → next PLAY | QUEST_COMPLETE → TITLE)
