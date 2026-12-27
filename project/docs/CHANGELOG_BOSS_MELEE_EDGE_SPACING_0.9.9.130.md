# Changelog — Boss melee edge-spacing fallback 0.9.9.130

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**File:** `project/js/plugins/CC_Prototype.js`

## Problem

During a one-row boss encounter, Saren / WARRIOR and Shizuru / KNIGHT could receive approach points that were too close horizontally to separate their actor footprints. The boss stabilizer tried only two symmetric Y positions around the boss center. If the boss was near the battlefield's top or bottom boundary, those exact pairs could fall outside the legal allied battlefield area or outside the boss's melee attack band. The fallback then marked one melee ally with `_ccBossPursuitHoldPosition`, and Auto Battle skipped that ally's movement.

## Change

- When two boss melee approach points overlap, calculate each ally's complete legal Y interval using the battlefield bounds and the same vertical attack reach used by melee hit validation.
- Search preferred positions, interval edges and asymmetric positions offset from the other ally. This includes positions on the same side of the boss centerline.
- Prefer a pair with full collision clearance (`combined collision half-heights + 2px`) whenever one exists.
- If the boss is near an edge and full separation is mathematically unavailable, select the pair with the largest legal vertical separation, then the least movement. Both target positions remain inside the melee attack band.
- For the small unavoidable overlap at an edge, allow two allies pursuing the same boss to retain their positions and attack once both are individually inside that boss's strike range. This exception is inactive while either ally is approaching, out of range, or pursuing another target; normal overlap handling resumes.
- Preserve the existing boss target, approach side, horizontal stopping point, strike-range calculation, Saren front-side rule and melee attack validation.
- Retain the v0.9.9.129 Rino / ARCHER boss firing-cell reservation correction and all earlier core behavior.

## Validation

- Full `CC_Prototype.js` source passes V8 syntax compilation.
- Extracted actual `stabilizeBossMeleePursuitTargets()` harness: centered boss achieves 112px spacing; top- and bottom-edge bosses use 100px maximum legal spacing; both allies remain within the tested melee attack band; neither ally is marked to hold.
- Extracted attack-overlap helper / gate checks: two same-boss pursuers both in strike range are not shoved apart or attack-blocked; if either is out of range or the units pursue different bosses, normal overlap blocking remains active.
- RPG Maker MZ 1.8.0 playtest is pending. The source harness does not establish in-engine movement / animation behavior.

## Installation boundary

Replace only plugin #1 `js/plugins/CC_Prototype.js` with v0.9.9.130. No other plugin, plugin order, Plugin Manager parameter, database record, skill, animation profile, asset, or save-data change is required.
