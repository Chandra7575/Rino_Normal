# Changelog — CC_Prototype v0.9.9.112

## Reported behavior

Saren intermittently stopped during pursuit. When she did not resume, the enemy continued advancing and could pass her without being attacked.

## Source finding

The pursuit waypoint planner intentionally excludes Saren's assigned target from its obstacle list: that enemy is the destination, not an obstacle to route around. However, after selecting a waypoint, `moveWarriorPursuitStep` performs a second swept-segment collision check through `warriorCanMoveAlongSegment`. That helper previously checked every active enemy, including the assigned target.

When Saren's approach / vertical alignment segment intersected the assigned target's body envelope, the final guard rejected the movement and reset the proposed step to Saren's current position. This was inconsistent with the planner and could leave her stuck while the target continued moving.

## Fix

- Added an optional `ignoredEnemy` argument to `warriorCanMoveAlongSegment`.
- The helper skips only that exact enemy when checking the movement segment.
- `moveWarriorPursuitStep` now passes its assigned target as `ignoredEnemy` for regular enemy pursuit.
- Every other active enemy remains a blocker; hit tests and unrelated ally evasion / Auto Battle movement calls retain their previous behavior because the optional argument defaults to `null`.
- Saren's front-side requirement and computed attack-safe target point remain unchanged. This does not allow her to cross through the target's horizontal centerline or use an unsafe rear-side attack position.

## Preserved behavior

- v0.9.9.111 committed-target enemy acquisition across Saren's ground-pivot root offset.
- v0.9.9.110 same-lane acquisition for unrelated regular enemies and Scout lane-change requirement.
- Boss cross-lane targeting.
- v0.9.9.109 anchor-side wait/retry and formation-lane group entry.
- Existing enemy marching, enemy-only crowd collision, persistent bypass, forward-only movement and spawn queue.

## Validation

- Full plugin JavaScript syntax check: PASS.
- Focused movement-guard test: assigned target alone is ignored by the pursuit segment guard: PASS.
- Focused movement-guard test: unrelated active enemy still blocks the segment: PASS.
- Focused movement-guard test: an enemy remains a blocker when it is not passed as the assigned target: PASS.
- Actual RPG Maker MZ 1.8.0 playtest: PENDING.
- Frame-time comparison against v0.9.9.111: PENDING.

