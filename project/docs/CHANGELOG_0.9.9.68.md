# Warrior close-range strike correction — v0.9.9.68

**Branch:** `checkpoint/0.9.9.35`  
**Parent checkpoint:** `7cb579483448009c1b00778b3cce1c22e0ebc819` (v0.9.9.67)  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Source candidate; RPG Maker MZ Playtest required.

## User request

Correct Gale's (WARRIOR role, using Saren's `actor_02` animation) basic attacks starting while he is visibly too far from enemies. Audit related attack behavior for another possible issue.

## Findings

1. WARRIOR used `range: 185` both as a broad engagement / pursuit value and as the maximum hit distance. For a manually or automatically assigned regular enemy, the attack distance was body-to-body gap, so 185px allowed the attack animation to start from far away.
2. A second inconsistency existed in `playerAttackDistanceToEnemy()`: when a WARRIOR had an active pursuit order it measured body-to-body gap, but without a manual / Auto pursuit order it switched to enemy centre / edge distance. Identical positions could therefore have different strike eligibility depending on targeting state.
3. Power Slash used the same general `unit.range` candidate filter, so it could also be selected at engagement distance rather than close melee distance.

## Changes

- Added a separate WARRIOR `basicAttackRange`, defaulting to **42px of remaining body-to-body gap**.
- Unified all WARRIOR target distance calculations on the same body-gap metric, independent of manual target, Auto Battle pursuit, boss target, or free target acquisition. The existing front-side rule, 18–24px minimum separation gate and vertical melee tolerance remain in place.
- Applied the new close strike limit to normal basic-attack target selection and the permission to begin an attack while moving.
- Applied the same close strike limit to Power Slash target candidates and its moving-skill start gate.
- Corrected the boss approach fallback check so a melee unit is considered already able to attack only when inside its actual strike reach, not merely inside its engagement range.
- Kept WARRIOR `range: 185` for AI engagement scoring, pursuit planning, target spacing and the broad range preview. The preview label now distinguishes `HIT GAP` from `ENGAGE`.
- Added optional Actor note `<CCBattleAttackRange:42>` to tune WARRIOR basic / Power Slash reach. Accepted range is 1–300px. Existing `<CCBattleRange>` and `<CCBattleRangeCells>` continue to control the broader engagement / pursuit value.
- KNIGHT, ARCHER and MAGE range behavior is unchanged. Existing pathfinding, collision, evasion and role ownership remain unchanged.

## Files changed

- `project/js/plugins/CC_Prototype.js` — v0.9.9.68.
- `project/js/plugins/CC_DatabaseBridge.js` — v0.8.14.
- `project/backups/CC_Prototype_v0.9.9.66.js` — exact pre-change core source.
- `project/backups/CC_DatabaseBridge_v0.8.13.js` — exact pre-change DatabaseBridge source.
- `project/backups/README.md` — backup provenance and restore points.
- `project/docs/CHANGELOG_0.9.9.68.md` — this record.

## Validation performed

- JavaScript syntax compilation passed for both modified plugins; neither plugin was executed outside RPG Maker MZ.
- Static contract checks confirm all WARRIOR basic-attack start / target gates use the 42px strike-range helper.
- Body-gap simulations confirm that 185px is no longer attackable, 42px is attackable, gaps below the existing minimum are rejected, and out-of-band vertical positions remain rejected.
- Target-state simulations confirm manual, Auto-pursuit, boss and free-target WARRIOR calculations all use the same body-gap distance.
- Skill-path checks confirm Power Slash candidate selection and moving-skill permission use the close strike limit.
- KNIGHT's old assigned-target body-gap calculation and non-pursuit distance / vertical behavior remain unchanged.
- Other non-WARRIOR roles still resolve their action range to their original `unit.range`.
- Backup contents match the exact parent-checkpoint source blobs recorded above.
- These are source and harness checks only, not a live RPG Maker MZ integration test.

## RPG Maker MZ playtest

1. Replace `CC_Prototype.js` and `CC_DatabaseBridge.js` with the v0.9.9.68 / v0.8.14 versions. Keep the established plugin order unchanged.
2. Confirm Gale is assigned to the WARRIOR role and that `WarriorActorId` still points to Gale's actual Actor ID.
3. With no Actor note override, confirm Gale approaches enemies and only starts his basic attack near them (42px maximum remaining body gap).
4. Confirm Power Slash also waits until a valid close-range target exists; it must not hit an enemy from the broad 185px engagement range.
5. Repeat with a manual target, Auto Battle, a boss and an enemy that is not under a pursuit order. Attack distance should be consistent across all four situations.
6. Confirm the existing 18–24px minimum body separation prevents attacks while the visible bodies are overlapping, and verify vertical lane alignment still works.
7. Verify Saren / KNIGHT, Rino / ARCHER and MAGE retain their previous attack ranges, skills and movement behavior.
8. Optional tuning: add `<CCBattleAttackRange:50>` to Gale's Actor Notes and confirm the strike reach changes while `CCBattleRange` / `CCBattleRangeCells` remain independent.

## Restore points

- `project/backups/CC_Prototype_v0.9.9.66.js`: exact core before v0.9.9.68.
- `project/backups/CC_DatabaseBridge_v0.8.13.js`: exact DatabaseBridge before v0.8.14.
