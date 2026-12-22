# STATUS

## Done
- Phase 1: DESIGN.md, HTML/CSS shell, JS modules, repo.
- Phase 2: fixed-timestep loop, camera, coyote jump, axis-separated collision, HUD, pause/restart, title screen.
- Phase 3: Castle Approach (100x15), goblins/bats/coins/spikes/pits, 3 lives / 5 HP, goal + score.
- Phase 4: NES pixel-map sprites & tiles (baked), parallax hills + castle silhouette, square SFX, integer canvas scale.

## Next
- Playtest Level 1 (castle now has a 3-tile door); do not add Level 2 until this one is approved.

## Known issues
- Spikes are solid floors (DESIGN updated) so they work as a walkway trap rather than a pit-through tile.
- Jump reach is ~4 tiles / ~4.6 tiles high — long gaps need platforms; sealed walls need doors.
- No CRT shader (frame/border only).
- SFX is WebAudio squares — fine in-browser, silent until first keypress.

## How to run / playtest
From inside medieval-platformer/:
  python3 -m http.server 8000
Then open http://localhost:8000
Press Space on the title card. Arrows/AD move, Space/W jump, J/X/Z sword, P pause, R restart.
