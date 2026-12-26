# Playtest — Rino Concentration Frame-Bound Buff Effect v0.9.3.5

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Skill:** Actor 1 / Rino / Skill ID 162 / Slot 2 — Concentration  
**Status:** PENDING — source checks pass; actual MZ visual confirmation is required.

## Installation

- [ ] Replace plugin #8 `js/plugins/CC_BuffDebuff.js` with v0.9.3.5.
- [ ] Replace plugin #20 `js/plugins/CC_BattleVFX.js` with v0.8.12 and ensure it is ON immediately after #19 `CC_LeaderSkill.js`.
- [ ] Replace `data/CC_BattleSkillDefinitions.json` and `data/CC_BattleVFXPresets.json` with matching branch files.
- [ ] Restart the MZ playtest and confirm diagnostics report `CC_BattleVFX.version === "0.8.12"` and `CC_BuffDebuff.version === "0.9.3.5"`.

## Concentration casting visual

- [ ] Activate Rino's Slot 2 / Concentration.
- [ ] Confirm the effect begins around completed skill frame 2.
- [ ] Confirm a vertical gold-white light curtain, upward arrow and small gold / pale-cyan sparks appear around / behind Rino.
- [ ] Confirm there is no circle, floor sigil, ring, elliptical aura, orbiting particle loop or floating circular ATK / CRIT badges.
- [ ] Confirm the main visual fades out on completed frame 30, not 12 seconds or 99 seconds later.
- [ ] Confirm no particles remain after the final skill frame.
- [ ] Confirm the actor sprite remains readable and the cue does not obstruct the bottom party cards or enemy information plates.

## Actual gameplay buffs

- [ ] Confirm ATK remains +12% for 12 seconds.
- [ ] Confirm Crit Rate remains +3 percentage points for 99 seconds.
- [ ] Confirm ordinary rectangular status-duration chips remain readable while their effects are active.
- [ ] Confirm Mana cost (1), Slot 2 cooldown (8 seconds) and progression scaling are unchanged.
- [ ] Confirm repeated casts refresh the same buff states without creating an extra VFX loop.

## Cleanup / regression

- [ ] Interrupt the skill with nonlethal damage; confirm the one-shot VFX is cancelled cleanly.
- [ ] Confirm battle result and scene termination remove all VFX sprites / particles.
- [ ] Confirm Break Arrow / Skill 161 and Arrow Rain / Skill 163 are unchanged.
- [ ] Confirm Saren's Fire Slash, Elegant Air and Sword of Phoenix presets remain unchanged.
- [ ] Check for JavaScript errors and repeated-cast texture / sprite leaks.

Record any timing difference from the final visible frame, clipping, incorrect anchor or visual overlap before accepting the effect.
