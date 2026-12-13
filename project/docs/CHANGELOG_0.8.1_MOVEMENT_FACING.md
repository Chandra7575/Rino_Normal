# Actor animation v0.8.1 — movement-aware facing

**Branch:** `feature/animation-standard-v1`  
**Target:** RPG Maker MZ 1.8.0  
**Base checkpoint:** user-confirmed animation v0.8.0

## Changes

- Added movement-aware horizontal facing for manifest-driven ally profiles.
- Preserved the existing `FlipAllAllyAnimations` Plugin Manager parameter key; it now defines the normal enemy-facing orientation.
- Profiles use `sourceFacing` to resolve their normal horizontal travel direction and may disable movement mirroring with `allowMovementFlip: false`.
- Rino and Saren explicitly enable movement mirroring in `data/CC_AnimationProfiles.json`.
- Backward horizontal movement mirrors only the animated artwork; forward movement restores normal facing.
- Vertical-only movement does not change facing, and a stationary actor retains its last orientation.
- Normal attacks and skills restore the normal enemy-facing orientation.
- The crop-anchor compensation follows the facing transform so the fixed battlefield pivot remains stationary.
- Preserved the legacy `allyAnimationsFlipped` API property and added `allyDefaultFacingFlipped`.

## Non-changes

- No changes to battle movement, targeting, attack cadence, cooldowns, damage, skills, projectile travel, shadows, actor cards, HP/status UI, damage popups, atlas assets or plugin load order.
- `CC_ActorAnimation.js` remains optional plugin 9; `CC_ArrowProjectile.js` remains plugin 10.
- The change transforms only the animated artwork sprite, not the battlefield root or projectile sprites.

## Validation

- JavaScript syntax compilation passed.
- Manifest JSON parsing passed.
- Direction-resolution checks passed for forward, backward, direction reversal, left-facing source artwork, profile opt-out and the movement dead zone.
- RPG Maker MZ 1.8.0 playtest is still required for visual pivot stability, both actors, attack/skill facing, Rino's projectile, vertical movement and shadow/UI layering.
