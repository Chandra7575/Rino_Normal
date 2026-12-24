# Changelog — Saren post-kill pursuit recovery and forward-only enemy movement

**Plugin:** `CC_Prototype.js` v0.9.9.101  
**Date:** 2026-12-24  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Exact-source JavaScript syntax and focused pursuit / movement harness checks PASS; actual MZ playtest pending.

## Reported issues

After testing v0.9.9.100, the user reported:
1. Saren sometimes remains idle on the enemy side after defeating her current target.
2. Enemies sometimes move backward toward their spawn position.

## Saren — continuation and Auto Battle target reachability

### Root causes

- Manual target-loss continuation sorted remaining active enemies by distance, but did not reject a regular enemy that had already crossed behind Saren. The Warrior movement routine intentionally refuses to circle behind such an enemy, so the newly assigned manual target could leave her stationary.
- `warriorPursuitWaypoint` returns Saren's current position when neither legal bypass corridor is clear. The post-kill continuation loop previously treated that as a valid assignment, even though the new target had no currently legal route.

### Changes

- Add `warriorCanContinueAfterTargetLoss(unit, enemy)` as a shared eligibility check.
- For WARRIOR / Saren, reject regular enemies that have passed to her rear.
- For regular targets, accept a target if it is already in basic-attack range or if the obstacle-aware waypoint produces a real movement point.
- When a candidate is blocked, try the next nearest candidate instead of assigning the blocked enemy.
- Apply the same forward-side and route-reachability check when Auto Battle chooses a regular target for WARRIOR / Saren.
- Clear the defeated target's stored blocker / bypass state before candidate evaluation, and clear any rejected route if no candidate is accepted.
- Preserve the user's manual-focus lock while its target remains alive; this change only affects target acquisition after target loss and Auto Battle's own target selection.

If no reachable continuation exists, Saren returns to the normal formation-return path when Auto Battle is off; with Auto Battle on, the normal formation planner can select another valid forward target.

## Enemy movement — prevent retreat toward spawn

### Root cause

During `isEntering`, the queue destination is recalculated each update using current enemy row-overlap. If a previously unrelated enemy begins to overlap the entering enemy's lane, `findEnemyEntryX` can return a smaller X than the entering enemy has already reached. The old `Math.min(desiredX, enemy.x + entryStep)` then assigned that smaller destination directly, moving the enemy backward.

### Changes

- Recalculate the queue destination as before, but clamp it to at least the enemy's current X and the X required to put its full logical footprint inside the arena.
- Keep the normal entry step moving toward the clamped destination.
- Clamp normal movement speed to zero or greater.
- Add a final non-decreasing X guard when the normal enemy movement solver commits its destination.

These changes do not force a fixed queue formation or alter spawn timing. An entering enemy may complete entry at its current position if the recalculated queue point has moved behind it; the regular collision solver then takes over on subsequent updates.

## Scope deliberately unchanged

- Enemy physical collider dimensions: 44% footprint width and 40% footprint height per side.
- Artwork-aware pointer / touch selection hitbox.
- Enemy spawn warning timing, wave schedules, queue order and boss scheduling.
- Enemy attack reach, target priority, telegraphs, damage, status effects and base breach behavior.
- Saren's front-side rule, basic attack cadence, damage, skills, animation frames, manual-focus lock while the target remains alive, and boss staged approach.
- Plugin order, DatabaseBridge visuals and tactical footprint sizing.

## Validation performed

- [x] Exact-source JavaScript syntax parse passes.
- [x] Post-kill continuation rejects a regular enemy behind WARRIOR / Saren.
- [x] Post-kill continuation rejects a regular enemy whose bypass helper returns the current position while she is not already in range.
- [x] Post-kill continuation accepts a reachable regular target and skips earlier unreachable candidates.
- [x] A recalculated entry destination smaller than current X does not reduce current X.
- [x] Negative normal enemy speed cannot produce a negative X step.
- [x] Normal enemy movement commit cannot reduce X.
- [ ] RPG Maker MZ 1.8.0 playtest: Saren manual focus, Auto Battle, crowd bypass, wave entry and enemy movement.

## Installation

Replace only plugin **#1 `CC_Prototype.js`** with v0.9.9.101. Keep plugin positions #2–#20, Plugin Manager parameters, database records, assets and all other files unchanged.

See [the MZ playtest checklist](PLAYTEST_SAREN_POST_KILL_PURSUIT_AND_ENEMY_FORWARD_PROGRESS_0.9.9.101.md).
