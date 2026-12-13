# Unified enemy field collision stability fix

**Core:** CC_Prototype.js v0.9.7.1  
**Optional add-on:** CC_ActorAnimation.js v0.1.8  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Feature-branch test candidate

## Fixed: enemies pushing each other up and down

- Collision avoidance no longer chooses a fresh up/down direction on every frame.
- When enemies overlap, the local group receives deterministic positions in a compact two-column spread.
- Already-overlapping enemies can move gradually away from their neighbours; the collision guard compares separation against the whole nearby group.
- The avoidance position remains stable while the enemy returns to safe spacing. Temporary horizontal positioning is released after reaching its slot, and forward movement continues.
- The system keeps the enemy field free-form; these slots are temporary collision avoidance positions, not a reintroduced enemy grid.
- The ally 3×3 formation and existing combat / boss rules are unchanged.

## Validation

- All nine plugin files pass JavaScript syntax compilation.
- Simulated movement tests cover overlapping groups of 2, 3, and 4 enemies in the middle, near the top, and near the bottom of the field.
- Tests confirm no repeated vertical-direction reversals, no remaining physical overlap, and forward movement resumes after spacing is established.
- These are simulated-engine tests, not a live RPG Maker MZ 1.8.0 Playtest. The actual local project still needs a visual Playtest before merging.
