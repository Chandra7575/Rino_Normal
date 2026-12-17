# Saren front-only Auto pursuit and ally attack spacing — v0.9.9.64

**Branch:** `checkpoint/0.9.9.35`  
**Baseline branch HEAD:** `c686b28b94515a15965077c1fe20c47f3fa647c1`  
**Core plugin:** `CC_Prototype.js v0.9.9.64`  
**Baseline core blob SHA:** `9c488e7e984b85ba8b54e024e6531786f6210340`  
**Backup:** `project/backups/CC_Prototype_v0.9.9.63.js`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; RPG Maker MZ runtime playtest required.

## Reported runtime problems

The user reported that manual Saren pursuit looked good, but Auto Battle still had unstable movement, Saren could end up attacking from the enemy's rear, and allies could overlap during attack animations.

## Confirmed source causes

1. **Boss side was not actually locked to the front.** The boss Auto planner initially requested Saren's front side, but `warriorPursuitSideFor()` subsequently recalculated the boss side from her current X coordinate. In addition, `warriorCanAttackEnemyFromFront()` explicitly bypassed the front-side test for bosses.
2. **Auto could keep a target after it crossed behind Saren.** The normal Auto pursuit target stayed locked while alive, and the pursuit waypoint could route around the assigned enemy's body. That allowed an unnecessary vertical/back-side detour instead of rejecting a target that was no longer in front.
3. **Auto did not count Saren's already-reserved attack side.** Active Saren pursuit is treated as fixed and removed from the new assignment loop, but the local `pursuitCounts` map was empty. A second melee ally could therefore see the front slot as unoccupied and be sent into the same attack position.
4. **Attack collision was only resolved after movement.** `resolveAllyCollisions()` intentionally skips a pair when both actors are action-locked. Basic attacks and offensive skills had no overlap check before starting those locked animations.

## Changes

- Saren's Warrior pursuit side is now always the base-facing front side, including bosses.
- The front-side and minimum body-gap attack gate now applies to bosses as well as regular enemies.
- Saren's boss approach target includes her actual animated collision half-width, preventing the nominal target point from sitting inside the boss body.
- Auto drops its assigned target when that enemy crosses to Saren's rear, clears the stale bypass state, and replans only against enemies still ahead of her. Boss planning also excludes a Warrior who is already behind the boss.
- Auto uses a direct approach for Saren. If an unrelated enemy blocks the segment, the swept enemy-body guard makes her hold; Auto no longer sends her above/below that blocker to reach the target. Manual focus keeps its previously working obstacle-bypass movement.
- The manual bypass helper also excludes the assigned target itself from its obstacle list.
- The Auto planner now seeds front/rear slot usage from fixed/manual/current melee pursuit orders. A second melee ally is therefore assigned to the other side or a subsequent slot instead of colliding with Saren's front position.
- Added a body-overlap test shared by basic attacks and offensive skills. An attack remains ready but does not start until the ally collision footprints separate. Knight Guard remains available as a defensive skill during overlap.
- No changes were made to `CC_ActorAnimation.js`, `CC_DatabaseBridge.js`, animation profiles, actor images, or plugin order.

## Validation performed

- Full `CC_Prototype.js` passed JavaScript syntax compilation.
- Extracted production-method harness verified:
  - Saren resolves to the front side for normal enemies and bosses even when the old preferred side is rear.
  - Saren can pass the front-side attack gate on the front side for both enemy types.
  - Rear-side basic attacks are rejected for both normal enemies and bosses.
  - Ally-body overlap is detected, while separated allies are not flagged.
- Static checks verified Auto direct-route selection, target-passed release, front-only acquisition, fixed pursuit-side seeding, and target exclusion from the manual bypass obstacle set.

**Test scope:** These are source syntax, extracted production-method, and static contract checks. They do not reproduce a live RPG Maker MZ battle, frame-to-frame collision timing, or actual actor animation playback.

## RPG Maker MZ 1.8.0 playtest

1. Replace only `project/js/plugins/CC_Prototype.js` with v0.9.9.64. Keep the current plugin order and animation/database assets unchanged.
2. **Normal wave / Auto:** Let Saren acquire an enemy. Confirm she approaches on the base-facing front side and does not circle around that assigned enemy or move above/below it to reach the attack point.
3. **Blocked approach:** Put another enemy between Saren and her assigned target. Confirm Saren holds her current lane rather than detouring around the blocker. She should continue once the direct segment becomes clear.
4. **Enemy passes Saren:** Let the assigned enemy cross to her rear. Confirm Auto releases it and selects another enemy only if that enemy is still ahead. Saren must not attack the passed enemy from behind.
5. **Boss:** Repeat with a boss. Confirm Saren remains on the base-facing front side, keeps a visible body gap, and never switches to the rear side.
6. **Two melee allies / same target:** Confirm Saren keeps the front slot and the other melee ally does not enter the same body space.
7. **Attack overlap:** Arrange a brief ally overlap or allow two allies to converge. Confirm neither starts a new basic/offensive-skill animation while their collision footprints overlap; after they separate, the ready attack should start normally. Knight Guard should remain available.
8. **Manual regression:** Disable Auto and manually focus Saren on the same normal enemy. Confirm the existing manual obstacle-bypass movement still behaves as before.
9. Repeat with Auto Skills enabled to verify offensive skills wait safely instead of locking overlapping allies.

If another enemy blocks Saren's Auto route, the intended new behavior is to hold until the direct path clears; she will no longer use the old vertical detour for Auto pursuit.
