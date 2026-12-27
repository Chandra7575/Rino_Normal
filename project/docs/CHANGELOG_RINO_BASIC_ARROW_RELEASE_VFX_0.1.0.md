# Changelog — Rino basic arrow-release VFX 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Actor:** Rino / Actor 1 / ARCHER  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Change

- Added the `rino_basic_arrow_release` one-shot VFX preset.
- Rino receives a small pale-cyan / white flash at the bow when the normal arrow launches after completed attack frame 20.
- The release flash uses the shared cached `precisionBurst` texture: one sprite, 9 scene ticks, no particle emitter, projectile trail, or persistent effect.
- The effect follows the target side through the source-anchored preset's directional X offset.
- Added `Options > Basic Attack VFX`, persisted through MZ `ConfigManager`, default ON. OFF skips creation of basic-attack VFX sequences and sprites.
- Basic-attack sequences have a bounded pool separate from skill VFX sequences; normal-attack bursts cannot evict skill effects.
- The effect is invoked only after successful normal-arrow launch and only for the Rino profile. The compatibility completion fallback invokes the same effect only if the frame callback was not used.

## Preserved behavior

- Normal Archer arrow release remains completed attack frame 20, and projectile speed / homing / impact remain unchanged.
- Break Arrow remains frame 15; Arrow Rain remains frames 11 / 12 / 13.
- Skill VFX, Concentration, Saren effects, damage, popups, critical / chain behavior, target selection and attack cadence are unchanged.
- The option controls basic-attack presentation only.

## Source validation

- Both modified plugins parse as JavaScript.
- The VFX preset JSON parses and passes the existing schema constraints.
- Source checks confirm the option defaults ON, persists through config save / load, and returns ON for older configs without the new key.
- The Rino release call is inside the normal attack frame-20 launch-success path and completion fallback; no skill release branch is changed.
- The basic-attack VFX pool is separate from the skill sequence pool and both pools are cleaned up on results / scene termination.
- RPG Maker MZ 1.8.0 visual / option persistence playtest remains required.
