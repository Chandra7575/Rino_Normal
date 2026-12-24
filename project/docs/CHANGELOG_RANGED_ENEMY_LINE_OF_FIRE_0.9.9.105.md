# Changelog — ranged enemy line-of-fire blocker awareness v0.9.9.105

**Plugin:** `CC_Prototype.js`  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Reported failure

A ranged enemy could select an Archer / rear Actor through an intervening melee enemy. Its attack-range check considered only horizontal / vertical reach and did not test the shot path. Once in range, the enemy entered `holdingAttackPosition`, stopped advancing and continued attacking the screened Actor. When that Actor died, target selection changed and the ranged enemy could start advancing again. This reproduced the reported "Archer dies, then the enemy moves again" sequence.

The enemy-to-enemy collision solver does not directly freeze every ally. Source comparison against v0.9.9.104 also confirms that Auto Battle movement, formation planning, manual target movement, ally collision resolution, ally attack handling and movement-state tracking are unchanged. Allies can remain stationary at their assigned combat / firing positions while the ranged enemy is incorrectly holding an attack position.

## Changes

- Add a ranged shot-path test against intervening living enemy body rectangles. The check uses the same frame-start enemy positions as the movement solver, so its decision is not affected by enemy update order.
- Use the full enemy body geometry for projectile occlusion; the smaller ground-footing ellipse remains reserved for physical movement collision.
- When at least one clear-shot target exists, ranged target selection prefers clear-shot candidates over an Actor screened by another enemy.
- If every target is screened, retain the normal target identity and target-priority rules, but reject the attack. The ranged enemy therefore does not enter stationary attack mode and continues advancing / routing around its melee ally.
- As soon as the blocker is no longer between shooter and target, the existing range check succeeds and the ranged enemy can resume its normal attack cadence.
- Keep melee enemy attacks unchanged. Keep Actor movement / Auto Battle logic, ranged attack range, target priority among unblocked candidates, ground-footing collision, persistent crowd routes, forward-only movement and spawn queue unchanged.

## Source verification

- Exact plugin JavaScript syntax: PASS.
- Extracted production target / attack methods: PASS — blocked ranged shot rejected; blocked target retained if no clear alternative; clear alternate target preferred; clear alternate shot allowed; dead / behind-shooter / beyond-target blockers ignored.
- Extracted production movement-method harness: PASS — ranged Scout behind a melee enemy does not consume its attack timer while screened, continues forward and uses the crowd route; once the blocker is behind it, the shot becomes clear and the attack timer begins.
- Melee attack eligibility regression: PASS.
- Source comparison against v0.9.9.104: `updateAutoBattle`, `planAutoFormation`, `updateManualTargetOrders`, `resolveAllyCollisions`, `updatePlayerAttacks` and `updatePlayerMovementStates` are unchanged.

These are source / harness tests, not an RPG Maker MZ 1.8.0 playtest. Actual enemy ordering, projectile feel, party movement and Archer survivability remain pending. See [the MZ playtest checklist](PLAYTEST_RANGED_ENEMY_LINE_OF_FIRE_0.9.9.105.md).
