# Saren Auto Battle direct-path interception — v0.9.9.48

## Reported behavior

The user tested v0.9.9.47 and reported that the behavior was unchanged; Saren could still circle around enemies.

## Root cause

The v0.9.9.44–0.9.9.47 attempts tried to solve a target-selection issue with moving-enemy path detours. Auto Battle could select an enemy behind another enemy, even when the nearer enemy physically blocked the approach. Because enemies actively move toward Saren, a bypass waypoint derived from a moving blocker could move with that blocker and create a chase loop. Locking the bypass side did not solve the underlying targeting decision.

## Changes in v0.9.9.48

- Remove the moving-enemy bypass waypoint system entirely.
- After the Auto Battle planner has completed, test Saren's direct movement segment to her current regular-enemy approach point against every active, living, non-entering enemy except her assigned target.
- When another enemy intersects that segment, make the nearest blocking enemy Saren's new pursuit target.
- Reset her regular-pursuit offsets for that new target and approach its base-facing/front edge using the existing Warrior destination clamp.
- Exclude her assigned target from obstacle checks so she engages it directly rather than navigating around the enemy she is meant to attack.
- After the blocking enemy is defeated, the existing target-loss flow causes Auto Battle to plan the next target.

## Validation performed

- Full `CC_Prototype.js` JavaScript syntax compilation passed.
- Seven targeted headless checks passed: nearest blocker selection, assigned-target exclusion, off-path enemy exclusion, nearest-first ordering, entering-enemy exclusion, stable target commitment when the blocker moves, and selection of the next blocker after defeat.
- An integration-order check confirmed that interception runs after `planAutoFormation()` and before the movement step, so a fresh planner pass cannot overwrite the interception in that frame.
- These are code-level/headless tests, not an RPG Maker MZ runtime test. The candidate still requires playtesting in the user's MZ 1.8.0 project.
