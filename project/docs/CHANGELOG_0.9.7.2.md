# Forward-progress enemy collision steering

**Core:** CC_Prototype.js v0.9.7.2  
**Optional add-on:** CC_ActorAnimation.js v0.1.8  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Feature-branch test candidate

## Fixed: enemies pausing when they collide

- Replaced temporary horizontal slot assignments with distinct vertical passing paths, so enemies no longer brake or reverse to arrange themselves into columns.
- Movement now tries to keep its forward step while moving toward the assigned passing height.
- When the diagonal step is blocked, an enemy can sidestep vertically at its current X position, then resume moving forward once the next step is clear.
- Avoidance is retained or released using the immediate next movement step, rather than checking only the distant target point.
- The enemy field remains continuous and open; the allied 3×3 formation, combat rules, boss footprints, and Gale animation add-on are unchanged.

## Validation

- The updated core plugin passes JavaScript syntax compilation.
- Simulated centered collision groups of 2, 3, and 4 enemies continue advancing without a full-stop frame and separate without residual overlap.
- These are simulated movement checks, not a live RPG Maker MZ 1.8.0 Playtest. Please pay particular attention to groups colliding near the top or bottom of the field in the local Playtest.
