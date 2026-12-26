# Changelog — Rino Concentration Frame-Bound Buff Effect

**Date:** 2026-12-26  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Plugins:** #8 `CC_BuffDebuff.js` v0.9.3.5; #20 `CC_BattleVFX.js` v0.8.12  
**Skill:** Actor 1 / Rino / Skill ID 162 / Slot 2 — Concentration  
**Status:** Source syntax and data checks PASS; actual MZ visual playtest pending.

## Request

Keep the visual effect brief and end it with the final frame of Rino's Slot 2 skill animation. Replace the circular buff aura with a more readable, non-circular power-up effect.

## Visual design

- A tapered vertical gold-white light curtain rises behind Rino.
- A narrow upward arrow and short chevron echoes communicate increased power.
- Small gold / pale-cyan star sparks rise through the light curtain.
- No circular floor sigil, ground ring, elliptical aura, orbiting motes, or persistent outline.
- No full-screen flash, dimming, camera shake, or new external image assets.

## Timing

- Rino's Skill 2 uses the 30-frame `actor_01_skill1.png` clip at 20 FPS (about 1.5 seconds).
- The new `rino_concentration_blessing` preset starts after completed animation frame 2.
- Its 85 scene-tick lifetime spans from that callback through completed frame 30. The last 12 ticks fade the beam, and spawned sparks are capped so they cannot outlive the main effect.
- The existing `CC_BattleVFX` sequence is also cleaned when the skill animation completes or is interrupted.

## Gameplay / compatibility preserved

- Concentration still grants +12% ATK for 12 seconds and +3 percentage points Crit Rate for 99 seconds.
- Mana cost (1), Slot 2 cooldown (8 seconds), Skill Level scaling, buff stacking / refresh rules, damage formula, Critical and Skill Chain are unchanged.
- `CC_BuffDebuff.js` no longer draws the timer-driven circular aura or floating ATK / CRIT circles. Its ordinary rectangular status-duration chips remain.
- Existing VFX presets, Rino projectile effects, Saren effects, other Actor skills and plugin positions are unchanged.
- The VFX uses procedural Canvas / PIXI textures; no extra PNG is required.

## Source validation

- `CC_BattleVFX.js` JavaScript syntax compilation: PASS.
- `CC_BuffDebuff.js` JavaScript syntax compilation: PASS.
- `CC_BattleSkillDefinitions.json` parse / Skill 162 preset binding: PASS.
- `CC_BattleVFXPresets.json` parse / preset structure and timing checks: PASS.
- Actual RPG Maker MZ 1.8.0 in-engine placement, overlap, movement, interruption and final-frame visual test: PENDING.

## Files to deploy

- `js/plugins/CC_BuffDebuff.js` v0.9.3.5 (#8)
- `js/plugins/CC_BattleVFX.js` v0.8.12 (#20, must be enabled)
- `data/CC_BattleSkillDefinitions.json`
- `data/CC_BattleVFXPresets.json`

Keep plugin #20 after `CC_LeaderSkill.js` (#19). Do not move any existing plugin positions.
