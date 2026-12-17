# Saren animation ground-pivot stability — v0.9.9.61

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.61`  
**Core commit:** `219a889a266e00f6a323089d172f61b6da2d5fe4`  
**Core blob SHA:** `52b2d9e0f35937660a16a1ded6b86157a6bfa5f3`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; actual MZ 1.8.0 battle playtest still required.

## Finding

The v0.9.9.60 rendered-enemy-bottom correction was not the only ground-alignment issue. A deeper review of the two plugins found that Saren's tactical movement calculation also consumed an animation-atlas crop correction as though it were a movement pivot offset.

`CC_ActorAnimation.js` trims the transparent bounds of each animation frame and bottom-center anchors the resulting artwork. It records the trimmed crop-bottom-to-authored-pivot distance as `currentFrameAnchor.bottomY`, then applies that distance when positioning the visible artwork:

`animation.art.y = rootY + artBottomOffset + anchorY + frameArtOffsetY`

This compensation keeps the authored pivot fixed at:

`rootY + artBottomOffset + frameArtOffsetY`

The old `warriorVisualGroundOffset()` added `currentFrameAnchor.bottomY` to the tactical offset as well. That double-counted the visual crop compensation. When the active animation frame changed, Saren's calculated pursuit Y could change even though her authored ground pivot had not moved.

The attack update runs after movement-state detection and skips basic attacks while the unit is marked as moving. A frame-driven change in the pursuit target could therefore create unnecessary root movement and delay or repeatedly skip an otherwise-ready attack.

## Changes

- `warriorVisualGroundOffset()` now uses only the authored profile `artBottomOffset` plus an explicitly configured per-state `frameArtOffsetYByState`.
- It no longer reads `currentFrameAnchor.bottomY` or `lastSyncedFrameAnchor` for tactical movement.
- Explicit frame-art calibration offsets remain supported because the animation plugin also applies those offsets to the visible pivot / ground guide.
- The v0.9.9.60 `warriorEnemyVisualBottomOffset()` logic remains intact. Saren still targets the actual rendered enemy battler bottom.
- Manual and Auto Warrior pursuit, target locking, waypoint routing, collision handling, attack range, front-side restriction, minimum body gap, and attack interval were not changed.

## Validation performed

- Full `CC_Prototype.js` passed JavaScript syntax compilation.
- Production helper extraction tests compared the previous and revised ground-offset calculations over a synthetic sequence of crop-bottom values `[0, 9, 3, -5, 4, 0]`. The old calculation produced a 14px target-Y spread; the revised calculation produced no target-Y variation from those crop values.
- Explicit per-frame profile calibration offsets were verified to remain active.
- A pivot-geometry check confirmed that the animation plugin's bottom-anchor crop compensation resolves back to the fixed authored pivot.
- The actual production `updatePlayerMovementStates()` and `updatePlayerAttacks()` methods were extracted and exercised in a lightweight sprite/unit harness. Across the varying crop anchors, Saren remained stationary, the assigned front-side target stayed within range, and the basic attack resolved.
- Additional checks confirmed that rear-side and overlapping positions remain rejected and that manual / Auto pursuit still use the shared Warrior movement helper.

**Test scope:** The crop-bottom values in the isolated harness are controlled test inputs, not measurements claimed from the PNG atlas. This is not an RPG Maker MZ runtime test. The actual MZ 1.8.0 Playtest remains necessary.

## RPG Maker MZ 1.8.0 playtest

1. Replace only `project/js/plugins/CC_Prototype.js` with v0.9.9.61. Keep plugin order, `CC_ActorAnimation.js`, `CC_DatabaseBridge.js`, animation profiles and actor assets unchanged.
2. Test Saren against normal enemies with Auto Battle enabled, then repeat using manual focus on one enemy.
3. Watch her during running-to-idle transitions. Her battlefield root / ground guide should no longer bob vertically when only the trimmed animation frame changes.
4. Confirm she reaches the front-side position, stops, and performs repeated basic attacks at the expected cadence.
5. Test an enemy moving vertically, an enemy near the base boundary, and a boss. Confirm the new tactical pivot calculation does not change boss behavior or force Saren through an enemy.

## Restore point

The exact pre-change v0.9.9.60 core is preserved as `project/backups/CC_Prototype_v0.9.9.60.js` (source blob SHA `50aef1a2b4eb8bfa6ec4c24e110215b8394226d9`; backup commit `c72a3208c868328250283ba9267ca7a93bf9cc45`).