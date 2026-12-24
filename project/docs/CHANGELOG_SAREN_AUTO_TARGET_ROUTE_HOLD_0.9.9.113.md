# Changelog — CC_Prototype v0.9.9.113

## Reported behavior

Saren's pursuit problem persisted after v0.9.9.112. She could stop when another enemy blocked the current bypass corridor, then the assigned enemy continued marching and passed her without engaging.

## Source finding

The previous build fixed one movement-stage inconsistency: the final swept-segment guard no longer treated Saren's assigned target as an obstacle.

A separate earlier decision could still prevent that movement code from running against a committed target:

- `planAutoFormation()` selected Saren's Auto target from `rowTargets`.
- That candidate filter called `warriorCanContinueAfterTargetLoss()`.
- The helper evaluated the current waypoint and returned false when `warriorPursuitWaypoint()` had no immediately clear bypass corridor.
- The candidate was therefore rejected and `autoPursuitEnemy` remained unset.
- Without the exact committed target, the v0.9.9.111 exception in `enemyCanAcquirePlayer()` could not activate. A regular enemy could then fail the lane check against Saren's ground-pivot root and continue marching past her.

This explains why v0.9.9.112 had little visible effect: its fix applied only after an Auto / manual target had already been committed.

## Fix

- A WARRIOR target is now considered a valid pursuit continuation when the enemy is active, alive, not entering, and still on Saren's forward side.
- Do not discard that target merely because the current frame has no clear bypass corridor.
- Keep the exact Auto target committed while the waypoint solver retries as enemy positions and engagement anchors change.
- This preserves the exact-target enemy engagement exception, allowing the assigned enemy to acquire Saren across her ground-pivot root offset rather than marching past due to a lane mismatch.
- Keep the route-reachability check for KNIGHT / other obstacle-aware melee classes.
- Keep the v0.9.9.112 rule that excludes only the exact assigned target from Saren's final segment blocker check. All unrelated active enemies remain blockers.

## Preserved behavior

- Saren remains front-side only; no rear-side pursuit or centerline crossing is introduced.
- Manual target identity, normal attack range, attack cadence, and skill behavior are unchanged.
- Regular enemies unrelated to Saren's exact committed target remain lane-bound.
- Scouts retain their lane-change requirement before acquiring an Actor in another lane.
- Boss cross-lane acquisition and dedicated boss pursuit remain unchanged.
- The waypoint solver still retries against the live enemy arrangement; this change does not force movement through a blocked enemy collider.

## Validation

- Exact-source structural check: Auto Warrior target commitment no longer depends on current waypoint reachability.
- Exact-source structural check: front-side validation remains required.
- Exact-source structural check: KNIGHT route-reachability filter remains present.
- Exact-source structural check: v0.9.9.111 committed-target enemy acquisition and v0.9.9.112 assigned-target collision exclusion remain present.
- Focused exact-source harness: WARRIOR retains a forward-side target while no immediate route exists; WARRIOR rejects a target behind her; KNIGHT still rejects the same no-route candidate: PASS.
- Focused exact-source engagement harness: exact committed Auto target can acquire Saren across the root-lane mismatch; unrelated adjacent-lane enemy and target behind Saren are rejected: PASS.
- JavaScript syntax check: PASS (full source parsed successfully).
- Actual RPG Maker MZ 1.8.0 playtest: PASS for the reported Saren solo-melee Auto Battle pursuit failure; user confirmed v0.9.9.113 fixed it on 2026-12-25.
- Broader lane / mixed-party regression coverage and frame-time comparison: PENDING.
- Frame-time comparison: PENDING.
