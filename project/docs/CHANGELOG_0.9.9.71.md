# WARRIOR collision-offset and 2D strike-range correction — v0.9.9.71

**Branch:** `checkpoint/0.9.9.35`  
**Parent checkpoint:** `b6b9954040953146de366e3592dc83a3858bdca3` (v0.9.9.70)  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Source candidate; RPG Maker MZ Playtest required.

## User report

After v0.9.9.70, Priscilla / WARRIOR attacked occasionally but still failed to attack in most encounters.

## Root cause confirmed by source review

The v0.9.9.70 approach calculation corrected the original 34px stopping-distance mismatch, but the final WARRIOR destination still added the persistent `_ccRegularPursuitOffsetX` produced by ally-collision separation. That correction was then clamped only to the battlefield's broad legal X interval, not to the attackable interval. A positive offset could therefore move Priscilla a few pixels or much farther away from a target and leave her outside the 42px strike range.

The previous calculation also budgeted for the horizontal enemy-footprint difference but did not subtract any vertical body-gap component from the 2D strike-range budget. The actual combat check uses the Euclidean body gap, so vertical separation can reduce the horizontal distance still available for a basic attack.

## Changes

### `CC_Prototype.js` — v0.9.9.71

- Added `warriorFrontAttackableXBounds()`, using the same enemy / ally collision footprints as the live basic-attack distance check.
- Calculate the horizontal attackable interval from the remaining 2D range after accounting for vertical body separation and the 48px vertical reach rule.
- Keep a three-pixel tolerance below the configured strike range and a two-pixel margin above the minimum safe body gap.
- Clamp the final WARRIOR pursuit X after applying persistent collision offsets. Positive offsets can no longer leave the actor beyond the far edge of basic-attack range; negative offsets cannot cross the minimum safe body gap.
- When vertical alignment is still being corrected, preserve the minimum safe horizontal gap while pursuit moves toward its Y target.
- Preserve the base-facing side restriction, obstacle-aware route handling, 42px default strike range, broader engagement range, and all non-WARRIOR movement / attack behavior.

## Related audit

- Rechecked Auto target persistence, manual target priority, regular-enemy and boss target-point generation, visual-ground Y alignment, ally-collision corrections, final swept movement checks, the minimum-gap rule, and the basic-attack resolver.
- Found that the previous horizontal-only budget was insufficient for the core's 2D `Math.hypot(horizontalGap, verticalGap)` attack distance; this is corrected in the shared bounds helper.
- The earlier separate runtime-version reporting defect in `CC_ActorAnimation.js` was already corrected in v0.9.9.70 and is not modified here.
- Rook's `KnightActorId=0` remains a local RPG Maker database configuration issue, not a source defect.

## Validation performed

- JavaScript syntax parsing passed for `CC_Prototype.js`.
- Geometry tests exercised positive and negative persistent collision corrections (-159, -20, 0, +8.15 and +159px) with vertical body gaps of 0, 12, 20 and 30px. All tested attackable destinations remained within the 42px strike range and above the 26px minimum-safe body gap.
- Static checks confirm the new helper uses the same 44% enemy half-width, player collision half-width / half-height, 40% enemy half-height, configured strike range, and vertical reach limit as the live attack rules.
- These are source-level / geometry checks, not an actual RPG Maker MZ Playtest.

## RPG Maker MZ Playtest

1. Replace only `CC_Prototype.js`; keep the current plugin order and retain `CC_ActorAnimation.js` v0.9.1.6.
2. Test Priscilla against several normal enemy types while other allies are near her, creating collision-separation pressure.
3. Confirm she continues attacking after ally collisions and does not stand just outside her attack range.
4. Test a boss encounter and manual focus. Confirm front-side-only movement and minimum no-contact spacing.
5. Confirm ARCHER / Rino, KNIGHT / Rook and MAGE behavior remains unchanged.

## Restore point

- `project/backups/CC_Prototype_v0.9.9.70.js`: exact core source from parent v0.9.9.70 before the collision-offset / 2D-range correction.
