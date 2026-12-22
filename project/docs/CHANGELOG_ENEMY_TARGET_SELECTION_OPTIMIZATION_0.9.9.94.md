# Changelog — single-pass enemy target selection

**Version:** `CC_Prototype.js` v0.9.9.94  
**Date:** 2026-12-22  
**Engine target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source checks PASS; user-confirmed RPG Maker MZ 1.8.0 playtest PASS on 2026-12-22.

## Summary

This update optimizes the enemy target-selection section of `updateEnemyAttacksAndMovement()`. It changes only plugin #1, `CC_Prototype.js`.

The former implementation created a living-player array for every enemy, then created filtered / mapped candidate arrays, sorted them, and searched the sorted list for the current target. The replacement selects the best target in one pass over the live `this._players` array. It avoids those temporary ranking arrays, per-enemy sorting, and the separate current-target search.

## Behavior preserved

- Every enemy still evaluates the same currently living Actors through `enemyCanAcquirePlayer()`.
- Non-finite combat distances are still excluded.
- Regular enemies still select the nearest eligible Actor by the same continuous body-distance calculation.
- Bosses still prioritize Actors inside the enemy deployment before comparing distance.
- Equal-priority, equal-distance candidates still preserve original party-array order (the same tie result as the former stable sort).
- The existing current-target retention margin remains `0.35 * laneHeight`. The current target is retained when it remains eligible and within that distance margin of the best candidate.
- The candidate's exact combat distance is passed onward to the unchanged attack / movement logic.
- Player alive state is checked during each enemy iteration. No shared living-player snapshot is cached across enemies, because an earlier telegraph can defeat an Actor before a later enemy selects its target in the same update.

## Scope deliberately unchanged

No changes were made to enemy movement, collision resolution, ranged attack vertical reach, melee body-gap calculations, telegraph generation / resolution, damage, Guard mitigation, target acquisition eligibility, Actor movement, skill logic, projectile behavior, or plugin order.

## Validation

- JavaScript syntax parsing: PASS.
- Differential comparison against the former stable-sort selection logic: 12,000 generated cases PASS.
- Focused checks: boss invasion priority, stable party-order ties, current-target retention, and same-update Actor death handling PASS.
- Actual RPG Maker MZ 1.8.0 runtime playtest: PASS — on 2026-12-22 the user reported all requested target-selection and combat checks were good and normal. The detailed checklist records the confirmed result.

## Installation

Replace only plugin **#1 `CC_Prototype.js`** with v0.9.9.94. Keep plugin positions #1–#18 and all other plugin files, parameters, database records, and assets unchanged.

See [PLAYTEST_ENEMY_TARGET_SELECTION_OPTIMIZATION_0.9.9.94.md](PLAYTEST_ENEMY_TARGET_SELECTION_OPTIMIZATION_0.9.9.94.md).
