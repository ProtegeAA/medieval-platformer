# Medieval Platformer

NES-style medieval side-scrolling platformer in plain HTML/CSS/JS. 256x240 internal resolution, 16x16 tiles, integer scaling.

## How to run
From inside medieval-platformer/:
  python3 -m http.server 8000
Then open http://localhost:8000

## Controls
- Move: Arrow Left/Right or A/D
- Jump: Space / W / Arrow Up
- Attack: J / X / Z
- Pause: P / Esc
- Restart: R

## Level format
See DESIGN.md — levels are string arrays in src/levels.js (one char per tile). Legend:
`#` stone, `=` wood, `D` dirt, `T` grass, `P` spawn, `G` goal, `C` coin, `g` goblin, `b` bat, `^` spikes, `*` torch, space/`.` empty.

See STATUS.md for current build status.
