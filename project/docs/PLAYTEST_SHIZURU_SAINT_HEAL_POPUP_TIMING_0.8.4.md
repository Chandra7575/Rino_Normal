# Playtest — Shizuru Saint Heal popup vertical position 0.8.4

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate; visual confirmation required.

## Files

- [ ] Replace `CC_Prototype.js` with v0.9.9.126 at plugin #1.
- [ ] Keep `CC_BattleVFX.js` v0.8.36 at optional plugin #20, enabled.
- [ ] Keep `CC_DamagePopup.js` v0.7.4.
- [ ] No preset JSON replacement is needed.

## Expected placement

The popup still uses the receiving Actor's visible animation-art bounds. Its vertical anchor is now 28px below the top of those bounds, instead of 8px above them (36px lower than v0.9.9.125). The popup should sit around the head / upper-body area instead of floating well above the Actor.

## Checks

- [ ] Test Rino as the receiver.
- [ ] Test Shizuru healing herself.
- [ ] Confirm the HEAL label / number is visibly closer to the character, not detached overhead.
- [ ] Confirm it stays centered over the receiver while the receiver moves or changes facing.
- [ ] Confirm popup timing remains tick 72 of the 84-tick receiver effect.
- [ ] Confirm amount, green style, popup animation and lifetime are unchanged.
- [ ] Confirm other damage popups are unaffected.

## Regression boundary

Only the Saint Heal popup vertical point is changed. JavaScript syntax validation is not a substitute for an MZ visual check.
