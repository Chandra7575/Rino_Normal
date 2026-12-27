# Changelog — Saint Heal runtime preview and diagnostics 0.8.1

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0

## Investigation

The v0.8.0 exact-source executor harness reproduces a successful activation: with Effective ATK 23 and an injured ally, it restores 23 HP, spends 1 Mana and sets the 10-second cooldown. The all-full-HP case correctly fails before spending resources. This does not prove that the user's local MZ plugin set is loaded correctly, so this revision adds visibility into runtime dependencies and target state instead of claiming an unverified MZ fix.

## Changes

- `CC_Prototype.js` v0.9.9.123 displays `EXPECTED HEAL: N HP · Ally` in the long-press Skill 167 preview, capped to the current target's missing HP.
- A full-HP recipient displays `NO ALLY NEEDS HEALING`; activation remains a free no-op.
- Failed execution distinguishes a full-HP no-op from a missing recovery / Effective ATK API. The console object includes target HP, target Max HP, Effective ATK and API availability.
- `CC_DamagePopup.js` public runtime metadata now correctly reports v0.7.4 and includes the already-implemented `heal` popup type.
- `CC_ActorSkillExecution.js` diagnostics now report healing as part of the generic ordered execution mode.

## Validation

- Exact-source executor harness: injured target receives 23 HP; Mana decreases from 5 to 4; Slot 1 cooldown becomes 10 seconds.
- Exact-source executor harness: full-HP target returns false without spending Mana or starting cooldown.
- Relevant plugin sources parse with V8; existing skill data is unchanged.
- Actual RPG Maker MZ 1.8.0 local runtime result is **not yet confirmed**. This revision makes the expected heal visible and local failure conditions distinguishable.
