# Medieval Platformer

NES-style medieval side-scrolling platformer in plain HTML/CSS/JS. 256x240 internal resolution, 16x16 tiles, integer 3x scale (768x720).

Six levels, each with its own palette, tiles, enemies, parallax, and goal:
Castle Approach, Blackwater Moat, Autumn Wood, Bone Crypt, Night Ramparts, Star Spire.

## How to run
From inside medieval-platformer/:
  python3 -m http.server 8000
Then open http://localhost:8000

## Controls
- Move: Arrow Left/Right or A/D
- Jump: Space / W / Arrow Up
- Attack: J / X / Z
- Pause: P / Esc
- Retry this level (keep score): R
- Next level: Space on LEVEL COMPLETE

## Level format
See DESIGN.md — levels are string arrays in src/levels.js (one char per tile). Legend:
`#` stone, `=` wood, `D` dirt, `T` grass, `P` spawn, `G` goal, `C` coin, `g` ground enemy, `b` flyer, `^` spikes, `*` torch, space/`.` empty.

See STATUS.md for current build status.
