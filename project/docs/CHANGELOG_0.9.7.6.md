# Frame-consistent enemy collision steering

**Core:** CC_Prototype.js v0.9.7.6  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Feature-branch test candidate

## Fixed: repeated vibration during enemy collisions

- Collision decisions now use one shared snapshot of all enemy positions from the start of the frame. Enemies no longer react to a mixture of old and already-updated neighbour positions, removing update-order-dependent steering.
- When enemies are already overlapping, an enemy may continue moving toward its locked passing lane even if the group-wide separation score temporarily fluctuates.
- A lane-directed step is still rejected if it creates a new collision with an enemy that was not already overlapping.
- Existing lane locks, continuous enemy field, allied 3×3 formation, combat behavior, and optional Gale animation add-on remain unchanged.

## Validation

- The updated core plugin passes JavaScript syntax compilation.
- Simulated groups of 2, 3, and 4 enemies were tested in centered, near-top, and near-bottom collisions.
- Each scenario was run in forward and reverse enemy-processing order. The results matched, with no vertical direction reversals or final physical overlaps in these tested cases.
- These are simulated movement checks, not a live RPG Maker MZ 1.8.0 Playtest. Visual confirmation in the actual local project is still required.
