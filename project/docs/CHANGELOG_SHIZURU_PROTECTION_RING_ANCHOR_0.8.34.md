# Shizuru Protection ring ground-anchor correction — CC_BattleVFX.js v0.8.34

## Root cause

The persistent Protection shell was positioned with `healTargetGroundPoint()`. That helper intentionally uses a stable horizontal actor pivot but keeps the visible cropped artwork's live `art.y`. In `CC_ActorAnimation.js`, `art.y` includes the current frame's `frameAnchor.bottomY` crop compensation. The actor animation's actual logical ground pivot instead remains at the battler root plus `artBottomOffset` and the authored `frameArtOffsetYByState` correction. As the crop changed between animation frames, the shell's foot ring could move above or away from the ally.

The four short-lived Protection motes used the same anchor, so they could drift too.

## Fix

- Added a Protection-only ground-point resolver that mirrors the stable pivot used by `CC_ActorAnimation.syncGroundGuides()`.
- Shell creation, per-frame shell tracking and the four attached motes now use that same logical floor pivot.
- The resolver still follows live ally movement and reads the current state's authored frame correction.
- Units without an Actor Animation profile retain the previous fallback anchor.
- Saint Heal and all other VFX keep their original anchor logic.

## Preserved behavior

No changes to Protection's range, 8%–11.2% barrier capacity, Mana cost, cooldown, 12-second barrier duration, exact barrier-object association, recipient capture, shell scale / opacity / fade timing, or break / expiry / replacement lifecycle.

## Source validation

- JavaScript source parses in V8.
- Focused helper checks confirm that changing the artwork crop-bottom anchor does not move the Protection ground point.
- The resolver includes the current authored frame correction and profile art offsets.
- Protection preset JSON parses, and all three Protection anchor call sites use the new helper.
- Actual RPG Maker MZ 1.8.0 visual regression is pending; use the companion checklist before marking this fix accepted.
