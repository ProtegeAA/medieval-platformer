# Medieval Platformer — Design

## Controls
- Move: Arrow Left/Right or A/D
- Jump: Space / W / Arrow Up (hold for slightly higher jump, coyote time ~6 frames)
- Attack (sword): J / X / Z (short cooldown)
- Pause: P / Esc
- Restart: R

## Resolution & rendering
- Internal resolution: 256x240 (NES-style), scaled up with integer scaling (x3 or x4), `image-rendering: pixelated`.
- Tile size: 16x16 pixels. Canvas: 16x15 tiles.
- NES-style palette, dithering for ground, simple parallax background (hills + castle silhouette).

## Level format
Levels live in `src/levels.js` as data. Each level is:
```js
{
  name: "Castle Approach",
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
- `g` goblin spawn (enemy, ground patrol)
- `b` bat spawn (enemy, flying sine patrol)
- `^` spikes (solid hazard floor — standing on them damages)
- `*` torch (empty decorative tile, flickers)
- ` ` or `.` empty

Levels are built on a fixed grid; row count = level height in tiles. Camera follows player horizontally (and vertically if levels exceed 15 tiles tall).

## Entities
- Player (knight): 14x16ish hitbox, run/jump/attack animation frames.
- Goblin: 16x16, patrols horizontally, reverses at edges/walls. Defeated by sword.
- Bat: 16x16, flies with sine wave motion, crosses level. Defeated by sword.
- Coin: 8x8 bobbing, +100 score.

## Rules
- 3 lives, 5-hit health bar.
- Enemy contact or spikes: -1 health, ~1s invulnerability + flashing.
- Pit fall: -1 health, respawn at last safe grounded position (within same level segment).
- Health 0: lose 1 life, health resets to 5, respawn at level start (spawn point).
- Lives 0: Game Over screen, R to restart from level start (lives reset).
- Reaching goal: Level Complete screen with score and time.
- Score: coin +100, goblin +150, bat +200, level complete bonus +500 + time bonus.

## File responsibilities
- `index.html` — canvas + minimal shell
- `styles.css` — layout, pixelated scaling, CRT-ish frame
- `src/config.js` — constants (resolution, tile size, physics, palette, keys)
- `src/sprites.js` — pixel-map sprites & tile art, procedural draw functions
- `src/levels.js` — level data (array of strings + metadata), legend
- `src/entities.js` — Player, Goblin, Bat, Coin, SwordHitbox classes
- `src/physics.js` — tile collision (axis-separated), movement integration
- `src/render.js` — parallax bg, tiles, entities, HUD, screens (game over/complete)
- `src/main.js` — game loop (fixed timestep), state machine, input, wiring

## State machine
TITLE → PLAYING → PAUSED → (GAME_OVER | LEVEL_COMPLETE) → next level / restart
