# Restore same-lane regular enemy attacks

**Core:** CC_Prototype.js v0.9.7.7  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Feature-branch test candidate

## Why the ranged enemy range appeared to cover every lane

The unified enemy field changed regular enemy target acquisition from the previous lane eligibility check to unrestricted 2D distance. The selected-enemy preview was also drawn as a 2D capsule. As a result, a SCOUT could appear to threaten and acquire allies in every row.

## Fixed

- Regular enemies, including SCOUT, now acquire targets only in the ally lane occupied by the enemy.
- Once a target is in that lane, regular enemy attack distance is horizontal, preserving the previous row-based range behavior.
- SCOUT's preview is a forward-only straight-row band and is labeled accordingly.
- Bosses retain their larger footprint-aware threat and one-adjacent-lane exception.
- The 2D open enemy field and v0.9.7.6 collision-separation fix are preserved.

## Validation

- Updated core plugin passes JavaScript syntax compilation.
- Source-level checks confirm regular enemy target selection uses lane eligibility and the boss exception remains.
- The actual visual range and attack behavior still require a local RPG Maker MZ 1.8.0 Playtest.
