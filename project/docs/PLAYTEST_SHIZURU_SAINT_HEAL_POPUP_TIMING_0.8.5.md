# Playtest — Saint Heal popup current-frame visible bounds 0.8.5

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Status:** User-confirmed: the reported Saint Heal popup-position issue is fixed in the user's MZ test. The confirmation covers the reported case only; the broader checks below remain pending unless individually completed.

## User confirmation

- [x] User confirmed that the Saint Heal popup now appears in the corrected position in RPG Maker MZ 1.8.0 (2026-12-28).

## Files

- [ ] Replace `CC_Prototype.js` with v0.9.9.127 at plugin #1.
- [ ] Replace `CC_ActorAnimation.js` with v0.9.1.17 at optional plugin #9.
- [ ] Keep `CC_DamagePopup.js` v0.7.4 at plugin #4.
- [ ] Keep `CC_BattleVFX.js` v0.8.36 at optional plugin #20, enabled.
- [ ] Keep existing animation profiles / atlases and plugin order unchanged.

## Position checks

- [ ] Heal Rino and confirm the popup sits 28px inside the visible top of her current animation pose, not the atlas-cell top.
- [ ] Heal Saren and confirm the popup follows his visible pose while facing either direction.
- [ ] Heal Shizuru (including self-healing) and confirm the fixed-cell source atlas uses its alpha bounds rather than the full cell rectangle.
- [ ] Confirm the popup remains horizontally centered on the receiver.
- [ ] Confirm the popup follows the receiver if she moves or changes animation frame during the delay.
- [ ] Confirm there is no one-frame position jump when the receiver changes between idle / movement / result-facing poses.

## Timing and regression

- [ ] Popup still appears at tick 72 of the existing 84-tick receiver `healRise`.
- [ ] If the VFX event does not claim the queue entry, the 120-tick fallback still shows the popup using the same bounds helper.
- [ ] Healing amount, HP cap, target selection, Mana and cooldown are unchanged.
- [ ] Green HEAL label / number, popup rise and fade lifetime are unchanged.
- [ ] Ordinary damage popups are unchanged for Rino, Saren, Shizuru and enemies.
- [ ] No console errors or warnings are introduced.

## Regression boundary

Only current-frame visible-art bounds and the Saint Heal popup anchor changed. JavaScript syntax validation is not a substitute for the remaining MZ visual and regression checks.
