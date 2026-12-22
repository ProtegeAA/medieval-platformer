# STATUS

## Done
- Phase 1: DESIGN.md, HTML/CSS shell, placeholder JS modules (config, sprites, levels, entities, physics, render, main), STATUS.md — all in medieval-platformer/.

## Next
- Phase 2: core engine — fixed-timestep loop, camera, player movement + coyote time, axis-separated tile collision, HUD (lives, 5-hit health bar, score, level name), pause/restart.

## Known issues
- None yet. Placeholders are intentionally not playable.

## How to run / playtest
From inside medieval-platformer/:
  python3 -m http.server 8000
Then open http://localhost:8000
(Phase 1: game is a shell only — no gameplay yet.)
