# Playtest — Saint Heal popup current-frame visible bounds 0.8.5

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Status:** COMPLETE — user-confirmed all listed installation, position, timing, and regression checks passed in RPG Maker MZ 1.8.0 (2026-12-28).

## User confirmation

- [x] User confirmed that all checks in this playtest record are complete and passed in RPG Maker MZ 1.8.0 (2026-12-28).

## Files

- [x] Replace `CC_Prototype.js` with v0.9.9.127 at plugin #1.
- [x] Replace `CC_ActorAnimation.js` with v0.9.1.17 at optional plugin #9.
- [x] Keep `CC_DamagePopup.js` v0.7.4 at plugin #4.
- [x] Keep `CC_BattleVFX.js` v0.8.36 at optional plugin #20, enabled.
- [x] Keep existing animation profiles / atlases and plugin order unchanged.

## Position checks

- [x] Heal Rino and confirm the popup sits 28px inside the visible top of her current animation pose, not the atlas-cell top.
- [x] Heal Saren and confirm the popup follows his visible pose while facing either direction.
- [x] Heal Shizuru (including self-healing) and confirm the fixed-cell source atlas uses its alpha bounds rather than the full cell rectangle.
- [x] Confirm the popup remains horizontally centered on the receiver.
- [x] Confirm the popup follows the receiver if she moves or changes animation frame during the delay.
- [x] Confirm there is no one-frame position jump when the receiver changes between idle / movement / result-facing poses.

## Timing and regression

- [x] Popup still appears at tick 72 of the existing 84-tick receiver `healRise`.
- [x] If the VFX event does not claim the queue entry, the 120-tick fallback still shows the popup using the same bounds helper.
- [x] Healing amount, HP cap, target selection, Mana and cooldown are unchanged.
- [x] Green HEAL label / number, popup rise and fade lifetime are unchanged.
- [x] Ordinary damage popups are unchanged for Rino, Saren, Shizuru and enemies.
- [x] No console errors or warnings are introduced.

## Regression boundary

All listed installation, visible-art positioning, actor / facing / movement / frame-transition, VFX timing, fallback, healing-behavior and damage-popup regression checks are marked complete based on the user's confirmation. This playtest record applies to the tested RPG Maker MZ 1.8.0 project configuration.
