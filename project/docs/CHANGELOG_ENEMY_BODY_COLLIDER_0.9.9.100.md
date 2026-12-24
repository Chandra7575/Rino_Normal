# Changelog — shared enemy body collider

**Plugin:** `CC_Prototype.js` v0.9.9.100  
**Date:** 2026-12-24  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Exact-source JavaScript syntax and structural checks PASS; actual MZ collision playtest pending.

## Summary

Centralizes the enemy's physical body dimensions so movement collision, melee approach and enemy separation no longer use several slightly different AABB sizes.

## Canonical body dimensions

The physical body collider is a world-space axis-aligned rectangle centered on the enemy tactical root:

- Half-width: **44% of the logical enemy footprint width**.
- Half-height: **40% of the logical enemy footprint height**.

The dimensions scale with the enemy's configured footprint, including multi-cell bosses. They are calculated by `enemyBodyHalfWidth(enemy)` and `enemyBodyHalfHeight(enemy)`.

This is a logical gameplay collider, not pixel-perfect sprite collision. It is intentionally independent of the artwork-aware pointer / touch selection hitbox introduced in v0.9.9.99.

## Updated use sites

- Melee enemy-to-ally body-gap distance and Warrior / Knight approach geometry.
- Obstacle-aware melee swept-path checks and bypass clearance.
- Enemy row-overlap classification used by the spawn queue.
- Enemy-to-enemy frame-start blocker detection and cluster adjacency / passing lanes.
- Swept enemy-to-enemy and enemy-to-ally collision checks.
- Enemy vertical movement clamping and boss melee alignment / candidate checks.
- Enemy body extent in the range-preview vertical band.

Ranged and melee enemies now use the same physical body dimensions. Ranged enemies still exclude their selected target from the swept body-obstacle list to preserve their established firing standoff; their attack range and target-distance formulas are not replaced by the body collider.

## Scope deliberately unchanged

- The artwork pointer / touch selection rectangle from v0.9.9.99.
- The entering-enemy movement branch and its direct horizontal entry step.
- Spawn warning timing, wave scheduling, enemy queue order and boss scheduling.
- Ranged firing reach, target priorities, attack patterns, damage, skills and battle results.
- Ally-versus-ally collision dimensions and player collider profiles.
- Plugin order, DatabaseBridge artwork dimensions and visual scaling.

**Spawn-entry collision protection is still a separate follow-up.** Entering enemies can still move through allied bodies because the entry branch continues before the normal movement collision solver. This release does not claim to fix that behavior.

## Source validation

- [x] Plugin description and release header report v0.9.9.100.
- [x] Shared half-width / half-height helpers are present.
- [x] Enemy-to-enemy and enemy-to-ally movement collision paths call the shared helpers.
- [x] Former 0.38 / 0.36 enemy-body dimensions are removed from movement collision code.
- [x] Ranged and melee movers use the same body helper dimensions.
- [x] Artwork selection helper remains separate.
- [x] Exact-source JavaScript syntax parse passes.
- [ ] RPG Maker MZ 1.8.0 crowd, boss and ally-contact playtest.

## Installation

Replace only plugin **#1 `CC_Prototype.js`** with v0.9.9.100. Keep plugin positions #2–#20, Plugin Manager parameters, database records, assets and all other files unchanged.

See [the MZ playtest checklist](PLAYTEST_ENEMY_BODY_COLLIDER_0.9.9.100.md).
