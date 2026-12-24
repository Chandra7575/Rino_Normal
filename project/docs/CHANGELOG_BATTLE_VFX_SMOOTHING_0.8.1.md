# Changelog — Battle VFX smoothing and performance hardening v0.8.1

**Date:** 2026-12-24  
**Engine target:** RPG Maker MZ 1.8.0  
**Plugin:** CC_BattleVFX.js v0.8.1  
**Branch:** feature/rpgmaker-class-role-integration

## User-reported issues

- Shared battlefield tint appeared to fade unevenly / feel stuttery.
- Saren's Slot 3 Sword of Phoenix caused a noticeable frame hitch.
- A broader source review was requested for nearby VFX bugs.

## Changes

- Replaced linear alpha ramps for sceneDim, screenFlash and ultimatePulse with a smoothstep opacity envelope.
- Increased the shared battlefield dim fade-in from 4 to 12 ticks and fade-out from 18 to 24 ticks. Peak opacity (0.14), total duration (48 ticks), flash timing, source-pulse timing and all skill event frames remain unchanged.
- Corrected the dim fade-out calculation so it reaches zero on the last update before the sprite is removed.
- Converted procedural texture creation into lazy, cached factories. The engine now preloads only textures referenced by the loaded presets, moving required canvas generation / PIXI upload out of the skill activation sequence and avoiding the unused 1080×720 Phoenix flame-wave canvas in the current preset set.
- Cached the Phoenix speed-line texture by output resolution. The older path created a new full-screen Canvas / PIXI texture each time that component played.
- Fixed VFX frame dispatch so overdue preset events are executed once in order rather than being consumed and skipped when a callback arrives after the exact configured frame.
- Aligned the internal VERSION constant with the v0.8.1 plug-in header and made the textureReady diagnostic reflect actual preset-required texture preload success.

## Performance review

- Saren's unique actor_02_skill2 atlas is asynchronously loaded and synchronously compacted once per cache generation. The alpha-bound scan, 30-cell crop and canvas upload can explain a first-use hitch, but the compact atlas is retained for later casts; repeated-use stutter is not explained by repeated compaction in this source.
- Sword of Phoenix deliberately overlaps a target-anchored 2× cleave sheet, full-screen tint, source pulse, charge / burst, ground shockwave, dust and eight particles. This is the primary recurring render-load suspect; it needs actual MZ profiling to distinguish GPU fill-rate from other scene work.
- Skill 166 applies damage to every valid enemy in its 125 px AoE and creates one popup per affected target. Dense groups can increase work at the impact frame; the popup layer caps simultaneous entries at 24.
- No gameplay damage, targeting, Mana, cooldown, Actor animation profile, projectile behavior or Fire Slash preset values changed.

## Validation boundary

- Source checks cover JavaScript structural balance, preset JSON schema and new dim settings, texture dependency selection, speed-line cache use and overdue event dispatch.
- Actual RPG Maker MZ 1.8.0 visual / frame-pacing tests on Windows and Android remain pending.


## Visual-comfort follow-up — shared Slot 3 tint fade-out (preset-only)

The user reported that the battlefield returning from the dark tint was still too abrupt and uncomfortable. The shared `ultimate_activation` sceneDim now fades out over 60 ticks (about 1.00 second) instead of 24 ticks (about 0.40 seconds). Its total duration is 84 ticks, preserving the existing 12-tick fade-in and 12-tick hold before the fade-out begins. Peak overlay opacity remains 0.14. Smoothstep easing remains enabled in the existing v0.8.1 renderer.

This is a preset-data-only update. Keep `CC_BattleVFX.js` v0.8.1 unchanged; replace only `data/CC_BattleVFXPresets.json`. The source pulse, warm-white flash, Saren cleave / shockwave timing, damage, targeting, Mana and cooldown are unchanged. Confirm the return to normal battlefield brightness is comfortable during repeated Ultimate activations in MZ 1.8.0.
