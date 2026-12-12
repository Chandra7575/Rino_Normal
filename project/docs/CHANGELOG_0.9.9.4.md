# Changelog 0.9.9.4 — Rounded Ranged Attack Areas

Target engine: RPG Maker MZ 1.8.0  
Resolution baseline: 1280×720 (16:9)  
Branch: `feature/free-enemy-movement`

## Change

The capped ranged attack area is now a **rounded rectangle** rather than a hard-edged rectangle.

- The corner radius is `0.24 × laneHeight` (about 34px at the 720p baseline), capped further for narrow ranges.
- Horizontal reach remains full through the centre of the vertical band.
- Near the upper and lower edges, horizontal reach tapers smoothly along a quarter-circle.
- The existing vertical limit remains 0.8 lane heights beyond the target's visible body edge.

## Applied consistently

- Allied Archer / Mage normal ranged attacks and VOLLEY target checks.
- Allied ranged range preview and Auto Battle firing-position planner.
- Enemy ranged SCOUT actual attack checks and threat-range preview.
- Ranged previews draw 2px scanlines to make the curved edges smoother.

## Preserved

- Archer horizontal reach 4.5 cells; Mage 4 cells; ranged SCOUT 5 cells.
- Standard enemy and boss / boss AoE range geometry.
- Melee horizontal reach and 48px vertical alignment tolerance.
- Ally collision separation, melee approach spacing, enemy movement, entry queues, UI, animation, and plugin load order.

## Validation

- JavaScript syntax compilation passed.
- Source checks confirm the same rounded horizontal-reach calculation is used by actual ally ranged attacks, SCOUT attacks, and both range previews.
- Live RPG Maker MZ 1.8.0 Playtest is still required to confirm visual smoothness and the feel of hits near the corners.
