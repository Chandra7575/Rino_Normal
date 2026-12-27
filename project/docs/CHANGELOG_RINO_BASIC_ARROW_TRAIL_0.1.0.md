# Changelog — Rino basic-arrow red trail 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Actor:** Rino / Actor 1 / ARCHER  
**Plugin:** `CC_ArrowProjectile.js` v0.3.25  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Change

- Added a small red trail to Rino's normal basic-attack arrow only.
- The trail begins when the existing frame-20 callback successfully launches the normal arrow and follows that arrow during flight.
- Uses one PIXI Graphics object per active Rino normal arrow, with a 0.12-second sample lifetime, 5px sample spacing and a maximum of 9 trail points.
- Draws a narrow, fading deep-red outer line and brighter red inner line. No blur filter, bitmap allocation, looping emitter or extra particle sprites are used.
- Reuses the existing `Options > Basic Attack VFX` setting. When OFF, neither the release flash nor this basic-arrow trail is created.

## Preserved behavior

- Rino's normal arrow still releases after completed attack frame 20; its speed, homing, target tracking, impact, damage and popup remain unchanged.
- Break Arrow retains its existing thicker red skill trail and frame-15 release.
- Arrow Rain retains its pale-cyan airflow trail, three release waves, arc and impact behavior.
- Saren, Shizuru and other Archer profiles do not receive this Rino-only trail.
- Skill VFX are not controlled by the Basic Attack VFX option.
- No changes to `CC_BattleVFX.js`, the VFX preset JSON, actor animation profiles, or plugin order are required for this trail addition.

## Source validation

- `CC_ArrowProjectile.js` parses successfully with V8.
- Source checks confirm the new style is selected only for Rino normal arrows when `isSkill !== true` and `Options > Basic Attack VFX` is ON.
- OFF / absent VFX API does not create the trail graphics; the projectile launch path is unchanged.
- The basic trail has its own shorter lifetime, sample spacing and point cap; the Break Arrow and Arrow Rain drawing branches remain intact.
- Follow-up v0.3.26 source checks confirm Actor 1 identity fallback and unconditional Rino normal-projectile trail selection. RPG Maker MZ 1.8.0 visual / Options persistence playtesting remains required.
