# Playtest — single-pass enemy target selection

**Plugin:** `CC_Prototype.js` v0.9.9.94  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Source checks:** JavaScript syntax PASS; 12,000 differential cases PASS; focused target-selection checks PASS.  
**Actual MZ status:** PASS — user-confirmed in RPG Maker MZ 1.8.0 on 2026-12-22.

## Installation

Replace only plugin #1:

| Position | File | Version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | 0.9.9.94 |

Keep plugin positions #1–#18 in their existing order. Keep all other plugins, plugin parameters, database JSON, animation profiles, and assets unchanged.

## Target-selection behavior

- [x] With multiple living reachable allies, a regular enemy selects the same nearest ally as the previous build.
- [x] Confirm continuous body-distance targeting remains correct for melee enemies.
- [x] Confirm ranged enemies retain their existing target-distance calculation; their vertical attack-reach restriction remains a separate check.
- [x] When two candidates have equal priority but different distances, the closer candidate is selected.
- [x] When candidates have equal priority and equal distance, the first candidate in the party array remains selected.
- [x] For a boss, an eligible ally inside the enemy deployment is prioritized over a non-invading ally even when the non-invading ally is closer.
- [x] When two boss candidates are both invading (or both not invading), the closer candidate is selected; equal distances preserve party order.
- [x] Confirm an existing living target is retained when a new candidate is closer by less than the existing 0.35-lane retention margin.
- [x] Confirm the enemy switches to the better candidate when the distance advantage exceeds the existing retention margin.
- [x] Defeat the current target; confirm the enemy selects another eligible living ally on its next target-selection update.
- [x] Resolve a telegraphed attack that defeats an Actor while multiple enemies are being updated; later enemies in that same update must not select the defeated Actor.
- [x] With no living eligible Actors, confirm the enemy has no target and no stale target reference remains.

## Combat and movement regression

- [x] Regular enemies still move toward their selected targets and stop / attack using the existing range rules.
- [x] Ranged enemies retain their firing distance and vertical attack band.
- [x] Boss target priority, pursuit, attack patterns, and telegraphs remain unchanged.
- [x] Enemy-to-enemy and enemy-to-ally collision behavior remains unchanged.
- [x] Base breach, damage, Guard mitigation, defeat, and delayed-victory presentation remain unchanged.
- [x] Auto Battle on/off and manual ally repositioning do not cause target-selection errors.
- [x] Confirm no console exceptions occur during a full encounter.

## Completion record

- MZ version: RPG Maker MZ 1.8.0.
- Test date: 2026-12-22.
- Result: PASS — the user reported that all requested target-selection and combat checks were good and normal.
- Notes: No regression was reported. Performance feedback was qualitative; no FPS benchmark was recorded.
