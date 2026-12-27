# Playtest — Shizuru Saint Heal late popup timing 0.8.2

**Date:** 2026-12-27  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Superseded by [receiver-anchor and timing 0.8.3](PLAYTEST_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.3.md).

## Files

- [ ] Replace `CC_Prototype.js` with v0.9.9.125 at plugin #1.
- [ ] Replace `CC_BattleVFX.js` with v0.8.36 at optional plugin #20 and ensure it is enabled.
- [ ] Keep `CC_DamagePopup.js` v0.7.4 at #4 and preserve the existing plugin order.
- [ ] Keep `data/CC_BattleVFXPresets.json` and `data/CC_BattleSkillDefinitions.json` from the current branch. No preset JSON edit is required.

## Expected sequence

1. Activate Saint Heal on an injured deployed ally.
2. HP is restored immediately and the existing caster / receiver VFX begins on its existing animation events.
3. The green `HEAL` popup does **not** appear with the HP update.
4. The falling receiver lights converge, the convergence sparkles finish fading, and the chest glow enters its final fade.
5. The popup appears directly above the receiving Actor's visible animated artwork immediately after the final convergence sparkles finish fading. It shows the actual HP restored, not the uncapped formula amount.

At the current preset values, the popup is scheduled 72 ticks after the receiver `healRise` component starts (six ticks earlier than v0.8.35). The receiver's visible artwork bounds provide the popup anchor; this avoids positioning relative to the compact party-card sprite. The five falling streaks, halo, pulse, eight sparkles, receiver anchor and brightness remain unchanged.

## Checks

- [ ] Popup is not visible immediately when the HP value changes.
- [ ] Popup appears directly above the receiving Actor's visible character art, not over the compact party-card sprite position.
- [ ] Popup appears at tick 72, immediately after the final convergence sparkles are removed, without overlapping their fade.
- [ ] Popup text equals actual restored HP after Max-HP capping.
- [ ] The popup remains the subdued green `HEAL` type and does not appear over Shizuru unless she is the recipient.
- [ ] Mana cost, 10-second cooldown and skill queue behavior remain unchanged.
- [ ] Existing caster motes still start / stop on the same animation frames.
- [ ] Existing receiver VFX lifetime, anchor, opacity and brightness remain unchanged.
- [ ] No popup is emitted for a full-HP target or failed heal.

## Fallback

If the VFX plugin / preset event is unavailable, the core holds the popup and emits it after 120 battle updates (approximately 2 seconds at the prototype's fixed 60-Hz step). Confirm this fallback is delayed rather than immediate. With the normal enabled v0.8.36 VFX path, the receiver-timed event should claim the queued popup first.

## Regression boundary

Source syntax is checked for both modified plugins. Actual timing, popup position and visible overlap with the receiver's final VFX fade must be verified in RPG Maker MZ 1.8.0. Do not mark the visual timing accepted from source inspection alone.
