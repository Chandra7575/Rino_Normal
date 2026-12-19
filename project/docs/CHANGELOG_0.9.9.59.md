# Shared WARRIOR pursuit and enemy collision stability — v0.9.9.59

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.59`  
**Core commit:** `ef630dc0f694fc479af92e4cd23e8d0408cc21e5`  
**Core blob SHA:** `3033680d9dc0ab0784fe1fd1f13cef9652530652`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; actual MZ Playtest pending.

## User-reported symptoms

- Auto Battle still made Saren / WARRIOR behave differently from manual focus pursuit and continued to show the previous obstacle / collision problem.
- Two enemies that collided could visually vibrate while both stopped making progress.

## Source-level causes identified

1. Auto Battle had an additional WARRIOR interception system that searched the straight route for the first blocking enemy and reassigned Saren to that blocker. Manual focus did not use this retargeting layer; it retained the chosen enemy and used the obstacle waypoint helper. As a result, Auto Battle could chase a different enemy rather than route toward the planner's assigned target.
2. The enemy update returned immediately when a normal enemy entered attack range. That bypassed the enemy-to-enemy body-collision solver for the rest of the frame. Enemies that had already crowded into one another while attacking could remain overlapped instead of separating.

## Changes

- Added `moveWarriorPursuitStep()` as the shared movement path for Saren / WARRIOR in manual focus and Auto Battle. It calculates the same front/rear approach point, animation-ground Y target, obstacle waypoint, movement step and final swept-body collision guard for both modes. Their configured movement speeds remain distinct.
- Removed the extra Auto Battle blocker-interception retarget layer. The Auto Battle planner's selected target stays locked while the shared waypoint logic handles other enemies that block the route.
- Normal enemies that are already able to attack now hold their forward movement but continue through the existing body-collision solver. This lets colliding enemies move apart vertically while retaining their attack behavior.
- Non-WARRIOR manual boss pursuit retains its existing vertical-first staging.
- No animation assets, `CC_ActorAnimation.js`, animation profile data, plugin order, or one-enemy-per-cell rules were changed.

## Validation

- Full `CC_Prototype.js` syntax compilation passed after the change.
- A focused helper test produced identical Saren coordinates for manual and Auto movement when target, initial position and speed were the same.
- The actual modified enemy-update method was simulated with two overlapping enemy bodies already in normal attack range. After 90 fixed 60Hz steps, the synthetic pair moved to stable separate vertical lanes and did not continue vibrating in place. The exact Y coordinates in that simulation are test geometry, not game configuration.
- A source check confirms the separate Auto Battle interceptor methods and call are no longer present.
- No RPG Maker MZ runtime is available in this editing environment. The actual MZ 1.8.0 Playtest remains necessary; the synthetic simulations do not prove the in-game visual result.

## Installation and playtest

1. Replace only `project/js/plugins/CC_Prototype.js` with v0.9.9.59.
2. Keep the existing plugin order, `CC_ActorAnimation.js` v0.9.1.2, `CC_AnimationProfiles.json` schema v2, and all animation assets unchanged.
3. With Auto Battle enabled, place another enemy between Saren and the enemy chosen by the planner. Check that Saren routes around the blocker and continues toward the assigned target instead of switching targets.
4. Repeat the same setup with manual focus on a specific enemy. Compare the route behavior, accounting for the different configured movement speeds.
5. Test two enemies that collide while both are in normal attack range. Confirm that their bodies separate without visible vibration or an indefinite stop.
6. Recheck a normal wave, a base-boundary case, boss melee approach staging, and the one-enemy-per-cell rule.

## Restore point

The exact v0.9.9.58 core is preserved as `project/backups/CC_Prototype_v0.9.9.58.js` (blob SHA `ca74831aaab79a0d36ee3cb93bd0f15ce83bfae3`; backup commit `52de9673717aa11e60433e7da711471e07c9a1e5`). It can be restored over `project/js/plugins/CC_Prototype.js` if the candidate causes a regression.
