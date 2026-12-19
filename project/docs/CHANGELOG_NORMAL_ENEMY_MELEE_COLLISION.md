# Normal-enemy melee pursuit — persistent collision corrections

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.41`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; in-editor MZ Playtest pending.

## Problem

The ally collision resolver could move melee units away from one another during normal-enemy pursuit. The next frame's normal pursuit movement recomputed the original lane / approach point and discarded that correction, causing the same collision and push-away to repeat.

Boss melee pursuit already retains collision offsets in its target position. Normal-enemy pursuit did not.

## Change

- Added per-target regular-enemy pursuit collision offsets for X and Y.
- Collision corrections are now carried into the normal-enemy pursuit target for both Auto Battle and manual focus.
- Horizontal fallback corrections are retained too, preventing a repeated backwards shove when the battlefield edge leaves insufficient vertical room.
- Offset values are bounded by the unit's collision footprint.
- Offsets reset when the pursuit target changes or is lost.
- Boss-specific vertical separation, hold fallback, and persistent boss offset logic remain unchanged.
- Saren's enemy-front-edge preference and v0.9.9.40 nearest-enemy manual follow-up remain unchanged.
- No attack cadence, damage, skills, animation assets, pivot calibration, plugin order, or single-enemy-per-cell behavior was changed.

## RPG Maker MZ 1.8.0 Playtest checklist

1. Auto Battle with Saren and another melee ally attacking the same normal enemy.
2. Manual focus with Saren and another melee ally near the same normal enemy.
3. Test at the top and bottom lanes, where horizontal collision fallback may be used.
4. Confirm Saren stays on the enemy's front edge and no longer repeatedly gets pushed away by an ally.
5. Defeat the focused enemy and confirm v0.9.9.40 nearest-enemy follow-up still works.
6. Re-run a boss fight and confirm the previous boss spacing / anti-bump behavior remains unchanged.

V8 syntax and targeted source checks are required before considering this candidate ready; user runtime validation remains pending.
