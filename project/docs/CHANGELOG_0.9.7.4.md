# Stable enemy passing lanes

**Core:** CC_Prototype.js v0.9.7.4  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Feature-branch test candidate

## Fixed: enemy sprites vibrating during collisions

- The avoidance lane is no longer released merely because a single frame's movement step appears clear.
- Each enemy keeps its assigned passing partner and vertical lane until that partner is defeated or has moved behind the enemy's collision footprint.
- While an avoidance lane is active, the movement solver only considers vertical steps toward that lane (or holding position); it no longer alternates between opposite up/down corrections.
- Enemies retain forward movement whenever a safe candidate is available. The continuous enemy field and fixed allied 3×3 formation are unchanged.

## Validation

- Updated core plugin passes JavaScript syntax compilation.
- Simulated centered overlaps of 2, 3, and 4 enemies show no vertical direction reversals and no remaining physical overlaps.
- Edge-position simulations near the top and bottom boundaries also retain separate passing lanes.
- These are simulated movement checks, not a live RPG Maker MZ 1.8.0 Playtest. Please verify the visual movement in the local project before merging.
