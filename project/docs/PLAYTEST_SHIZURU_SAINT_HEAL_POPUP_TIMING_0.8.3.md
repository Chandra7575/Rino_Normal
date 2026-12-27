# Playtest — Shizuru Saint Heal popup receiver anchor and timing 0.8.3

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Timing / artwork anchor candidate; vertical offset is refined by [popup position 0.8.4](PLAYTEST_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.4.md).

## Files

- [ ] Replace `CC_Prototype.js` with v0.9.9.126 at plugin #1.
- [ ] Replace `CC_BattleVFX.js` with v0.8.36 at optional plugin #20 and ensure it is enabled.
- [ ] Keep `CC_DamagePopup.js` v0.7.4 and existing plugin order.
- [ ] Keep `CC_BattleVFXPresets.json` unchanged.

## Expected result

1. HP recovery still applies on activation.
2. The existing Saint Heal receiver VFX plays as before.
3. The HEAL popup follows the receiving Actor's visible custom-animation artwork, with the refined vertical anchor 28px inside the visible top bound (see the 0.8.4 positioning test).
4. The popup appears at tick 72 of the existing 84-tick receiver effect, immediately after the final convergence sparkles finish fading. This is six simulation ticks earlier than v0.8.35.
5. The popup displays the actual HP restored after Max-HP capping.

## Checks

- [ ] Test with Rino as receiver.
- [ ] Test with Shizuru healing herself.
- [ ] Test with a receiver moving during the VFX; popup should still use the final live artwork bounds.
- [ ] Confirm the popup is not displaced horizontally or vertically from the receiving character.
- [ ] Confirm the popup appears after the final small convergence sparkles are removed, not over them.
- [ ] Confirm the popup appears a little earlier than the prior tick-78 timing.
- [ ] Confirm the actual restored HP number, green color, animation and lifetime are unchanged.
- [ ] Confirm Mana, cooldown, HP, queue and targeting are unchanged.
- [ ] Confirm full-HP / failed heals produce no popup.

## Fallback

If the custom actor animation artwork has not loaded, the point resolver falls back to sprite-local anchor / dimensions, then to the standard damage-popup point. If the VFX event cannot claim the pending heal, the delayed 120-tick fallback still calls the same art-aware point resolver.

## Regression boundary

Both modified plugins pass V8 syntax compilation and focused source checks. MZ visual verification is still required before acceptance.
