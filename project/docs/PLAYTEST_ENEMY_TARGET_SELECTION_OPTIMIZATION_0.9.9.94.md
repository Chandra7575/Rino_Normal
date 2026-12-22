# Playtest — single-pass enemy target selection

**Plugin:** `CC_Prototype.js` v0.9.9.94  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Source checks:** JavaScript syntax PASS; 12,000 differential cases PASS; focused target-selection checks PASS.  
**Actual MZ status:** Pending. Do not mark these checks passed until tested in MZ.

## Installation

Replace only plugin #1:

| Position | File | Version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | 0.9.9.94 |

Keep plugin positions #1–#18 in their existing order. Keep all other plugins, plugin parameters, database JSON, animation profiles, and assets unchanged.

## Target-selection behavior

- [ ] With multiple living reachable allies, a regular enemy selects the same nearest ally as the previous build.
- [ ] Confirm continuous body-distance targeting remains correct for melee enemies.
- [ ] Confirm ranged enemies retain their existing target-distance calculation; their vertical attack-reach restriction remains a separate check.
- [ ] When two candidates have equal priority but different distances, the closer candidate is selected.
- [ ] When candidates have equal priority and equal distance, the first candidate in the party array remains selected.
- [ ] For a boss, an eligible ally inside the enemy deployment is prioritized over a non-invading ally even when the non-invading ally is closer.
- [ ] When two boss candidates are both invading (or both not invading), the closer candidate is selected; equal distances preserve party order.
- [ ] Confirm an existing living target is retained when a new candidate is closer by less than the existing 0.35-lane retention margin.
- [ ] Confirm the enemy switches to the better candidate when the distance advantage exceeds the existing retention margin.
- [ ] Defeat the current target; confirm the enemy selects another eligible living ally on its next target-selection update.
- [ ] Resolve a telegraphed attack that defeats an Actor while multiple enemies are being updated; later enemies in that same update must not select the defeated Actor.
- [ ] With no living eligible Actors, confirm the enemy has no target and no stale target reference remains.

## Combat and movement regression

- [ ] Regular enemies still move toward their selected targets and stop / attack using the existing range rules.
- [ ] Ranged enemies retain their firing distance and vertical attack band.
- [ ] Boss target priority, pursuit, attack patterns, and telegraphs remain unchanged.
- [ ] Enemy-to-enemy and enemy-to-ally collision behavior remains unchanged.
- [ ] Base breach, damage, Guard mitigation, defeat, and delayed-victory presentation remain unchanged.
- [ ] Auto Battle on/off and manual ally repositioning do not cause target-selection errors.
- [ ] Confirm no console exceptions occur during a full encounter.

## Completion record

- MZ version:
- Test date:
- Result:
- Notes:
