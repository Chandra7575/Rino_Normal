# Saren runtime pivot alignment and step-level collision — v0.9.9.58

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.58`  
**Core commit:** `ebd55c9b59cf1d823a51d83348d982bf1221b700`  
**Core blob SHA:** `ca74831aaab79a0d36ee3cb93bd0f15ce83bfae3`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; actual MZ Playtest pending.

## User report after v0.9.9.57

The user reported that Saren still passed through enemies and sometimes appeared to attack around the enemy's head. The preceding version's source tests were too isolated: they tested the waypoint function but did not validate the actual movement step through the engine's normalized animation profile or its collision check.

## Confirmed source defects

1. `CC_ActorAnimation.js` v0.9.1.2 does not expose the raw manifest keys `profile.anchor` or `profile.artOffset` on its runtime profile. In `createActorProfile()`, it creates `profile.pivot`, `profile.artBottomOffset`, `profile.frameArtOffsetYByState` and the normalized grounding configuration. The v0.9.9.57 core checked `profile.anchor` and `profile.artOffset`, so its ground-pivot path never became active for Saren. It therefore continued to align from the enemy center rather than the rendered ground line.
2. The v0.9.9.57 detour used a two-pixel Y tolerance to start the horizontal crossing. The actual swept collision rectangle could still include that last diagonal movement step, causing it to enter the enemy body or be rejected by a later guard.
3. The waypoint was the only Saren movement barrier. A final collision test on the exact proposed movement step was needed to reject unsafe motion even when the route target was stale or otherwise invalid.

## Changes

- `warriorVisualGroundOffset()` now reads the normalized runtime profile fields: `pivot.type`, `artBottomOffset`, `currentFrameAnchor.bottomY`, and the active state's `frameArtOffsetYByState` value for the current animation frame.
- `meleePursuitTargetYForUnit()` and enemy target alignment now use `profile.pivot.type === "ground"` rather than the nonexistent runtime `profile.anchor.type` field.
- Added `warriorCanMoveAlongSegment()` as a final swept collision barrier. It checks the exact proposed movement segment against every active, non-entering enemy body.
- Both `updateManualTargetOrders()` and `updateAutoBattle()` now calculate a candidate position, validate the movement step, then commit it. A blocked step leaves Saren at her previous position. Boss pursuit keeps its separate positioning logic.
- `warriorSegmentEnemyEntry()` now allows an already-overlapping Saren to move only when normalized body separation increases. Crossing horizontally through the enemy centerline remains forbidden.
- The detour waits until within 0.05px of its bypass Y before starting the horizontal movement, ensuring the full expanded enemy body height has been cleared.
- The v0.9.9.57 stationary-only basic attack gate and v0.9.9.55 front-side / minimum-gap attack rules remain active. No animation assets, `CC_ActorAnimation.js`, plugin order, or one-enemy-per-cell rules changed.

## Validation performed

- The full modified core passes JavaScript syntax compilation.
- A focused test using the actual normalized runtime profile shape verifies the ground offset equals `artBottomOffset + frameAnchor.bottomY + current frame state offset`. The synthetic input used explicit test values to prove the helper reads each field; these are test values, not new profile settings.
- The ground target calculation uses the enemy sprite's rendered half-height minus the resolved Saren ground offset.
- A swept direct rear-to-front movement is rejected.
- Production waypoint and final-step helpers were simulated from both (a) outside the enemy expanded body and (b) already overlapping behind it. Both routes reached the front-side target without any rejected movement step; the already-overlapping start was allowed to increase separation but a horizontal crossing through the enemy centerline was rejected.
- Static checks confirm the final guard is wired into both manual-focus and Auto Battle movement and basic attacks still wait until Saren is stationary.
- No RPG Maker MZ runtime is available in this source-edit session. A new actual MZ 1.8.0 Playtest remains required; synthetic tests do not prove the runtime visual result.

## RPG Maker MZ 1.8.0 Playtest

1. Replace only `CC_Prototype.js` with v0.9.9.58. Do not replace `CC_ActorAnimation.js` or the animation profile JSON; keep the plugin order unchanged.
2. Test normal enemies with Auto Battle and manual focus, including a case where Saren starts on the wrong side and must route around an enemy.
3. Test a case where the enemy has already overlapped Saren. Confirm she separates without crossing through the enemy's horizontal centerline.
4. Confirm Saren's feet / ground pivot align with the enemy's ground line throughout idle, run and attack frames; her basic attack should start only after movement stops.
5. Check the base-side boundary, an enemy that changes rows, a ranged SCOUT and a boss to verify existing behavior is retained.

## Restore point

The exact v0.9.9.57 core is preserved as `project/backups/CC_Prototype_v0.9.9.57.js` (blob SHA `233617cb19409ae8cda73f2a562eaebd91c8af92`). Older intermediate and fallback backups remain indexed in `project/backups/README.md`.
