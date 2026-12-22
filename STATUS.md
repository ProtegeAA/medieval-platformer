# STATUS

## Done
- Phase 1: DESIGN.md, HTML/CSS shell, JS modules, repo.
- Phase 2: fixed-timestep loop, camera, coyote jump, axis-separated collision, HUD, pause/restart, title screen.
- Phase 3: Castle Approach (100x15), combat, 3 lives / 5 HP, goal + score.
- Phase 4: NES pixel-map sprites & tiles (baked), integer canvas scale, square SFX.
- Phase 5: six levels, six looks. Palettes + parallax in `themes.js`; tiles/enemies/goals in `sprites.js`; jump-legal 100x15 maps; TITLE once then L1–L6 with carry-score; Space advances, R retries current (play) or returns to title (over/complete).

## Next
- Human playtest of the six-level campaign (hard-refresh http://localhost:8000).

## Known issues
- Spikes are solid floors (DESIGN) so they work as a walkway trap rather than a pit-through tile.
- Jump reach is ~4 tiles / ~4.6 tiles high — long gaps need platforms; sealed walls need doors.
- No CRT shader (frame/border only).
- SFX is WebAudio squares — silent until first keypress.
- Autoplayer is greedy right-hold, not a human playtest.

## How to run / playtest
From inside medieval-platformer/:
  python3 -m http.server 8000
Then open http://localhost:8000
Press Space on the title card. Arrows/AD move, Space/W jump, J/X/Z sword, P pause, R retry.
