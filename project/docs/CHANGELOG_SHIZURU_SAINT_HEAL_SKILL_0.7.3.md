# Changelog — Saint Heal receiver facing-transition anchor fix 0.7.3

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugin:** `CC_BattleVFX.js` v0.8.28

## Reported issue

Near the end of Saint Heal, receiver particles could jump horizontally toward the enemy side as the skill animation ended.

## Root cause

The receiver renderer used `actorGroundPoint()`, which returns `animation.art.x` for actors with animation profiles. In `CC_ActorAnimation.js`, `syncAnimationPosition()` applies the compacted frame crop-center offset with a sign based on the current horizontal facing flip. Shizuru's skill and idle art use different facing flips. When the skill clip transitions back to idle, the crop-center correction can change sign; receiver VFX then inherit that horizontal change even if the tactical actor's actual position is unchanged.

## Fix

- Added `healTargetGroundPoint()` for the Saint Heal receiver only.
- Horizontal placement now uses the stable tactical actor coordinate plus the profile's fixed `artOffsetX`, not the animation crop-adjusted `art.x`.
- Vertical placement continues to use the live art-ground Y coordinate, retaining frame-specific vertical grounding.
- Applied the helper to the initial receiver anchor, five descending streaks, halo / pulse / foot-glow anchors and the eight convergence sparkles.
- The target is still sampled every update. Real actor movement continues to move the effect; only the facing / crop-induced X discontinuity is ignored.

## Preserved behavior

- Current receiver opacity: streaks 0.52, halo 0.42, pulse 0.48, sparkles 0.45.
- Receiver offsetY remains -38px; duration remains 84 ticks.
- Five falling streaks and eight sparkles remain.
- Shizuru's caster-side `healGather` emitter is unchanged.
- Target selection, animation event frames, HP, Mana, cooldown, skill behavior, other presets and plugin order are unchanged.

## Validation

- Exact plugin source parses successfully.
- Focused helper harness confirms an animation crop/facing X shift does not move the receiver anchor, while an actual tactical actor X movement is followed.
- Actual RPG Maker MZ 1.8.0 transition / moving-recipient visual test is still required.
