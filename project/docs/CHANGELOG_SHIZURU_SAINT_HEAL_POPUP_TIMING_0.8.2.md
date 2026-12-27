# Changelog — Shizuru Saint Heal late popup timing 0.8.2

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Skill:** Saint Heal / native Skill 167 / Shizuru Actor 3 Slot 1

## Change

The HP recovery remains immediate on successful skill execution. Only the floating green `HEAL` number is delayed so it appears near the end of the receiver-side healing VFX, rather than appearing on the same instant as the HP value changes.

- `CC_Prototype.js` v0.9.9.124 now queues the actual restored amount, target and source from `healPlayer()`; it no longer creates the popup immediately.
- `CC_BattleVFX.js` v0.8.35 claims the matching queued heal when the target-anchored `healRise` event starts.
- The VFX engine calculates the popup point from the existing heal-rise schedule. With the current 84-tick receiver effect, the final convergence sparkles fade first; the popup is shown at tick 78, six ticks before the visual lifetime ends.
- If the preset, animation event or shared VFX engine cannot claim the queued popup, the core shows it through a delayed 120-tick fallback. It is never displayed immediately.
- The popup still uses the actual HP restored (including the Max-HP cap), remains anchored to the receiving Actor and uses the existing subdued green HEAL style.

## Preserved

No change to healing amount, Effective ATK, Skill Level scaling, lowest-HP target selection, Mana cost, cooldown, HP update timing, caster particles, receiver anchor, receiver brightness, VFX component values, animation event frames, or 84-tick VFX lifetime. No preset JSON modification is required.

## Files changed

- `project/js/plugins/CC_Prototype.js`
- `project/js/plugins/CC_BattleVFX.js`
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/VERSION.txt`
- `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.8.1.md`
- `project/docs/CHANGELOG_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.2.md`
- `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.2.md`

## Source validation

Both modified plugins compile in V8 after the change. The existing 84-tick VFX preset was inspected and not modified. This is a source candidate: actual MZ visual timing still requires a playtest.

