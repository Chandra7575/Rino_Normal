# Playtest — Rino Concentration Spirit Spiral VFX v0.9.3.6

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Skill:** Actor 1 / Rino / Skill ID 162 / Slot 2 — Concentration  
**Status:** PENDING — source checks pass; actual MZ visual confirmation is required.

## Installation

- [ ] Replace optional plugin #20 `js/plugins/CC_BattleVFX.js` with v0.8.13 and ensure it is ON immediately after #19 `CC_LeaderSkill.js`.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch file.
- [ ] Keep `CC_BuffDebuff.js` v0.9.3.5 and `CC_BattleSkillDefinitions.json` unchanged.
- [ ] Restart the MZ playtest and confirm diagnostics report `CC_BattleVFX.version === "0.8.13"` and `CC_BuffDebuff.version === "0.9.3.5"`.

## Concentration casting visual

- [ ] Activate Rino's Slot 2 / Concentration.
- [ ] Confirm the spirit effect begins after completed skill frame 2.
- [ ] Confirm three translucent gold / white / pale-cyan wisps weave upward around Rino from the lower body toward the head.
- [ ] Confirm the wisps travel along a loose rising spiral / side-to-side path rather than rotating around a fixed centre.
- [ ] Confirm the three wisps are staggered and read as one flowing effect, not three simultaneous stationary streaks.
- [ ] Confirm small star motes rise between the wisps and fade naturally.
- [ ] Confirm the final wisp finishes its fade slightly after the 30-frame actor animation, with no abrupt cutoff.
- [ ] Confirm the longest sequence is about 110 scene ticks from the first wisp (roughly 1.83 seconds).
- [ ] Confirm there is no vertical light curtain, arrow, floor sigil, ground ring, ellipse, persistent outline, circular ATK / CRIT badge, screen flash or screen dim.
- [ ] Confirm the effect follows Rino if her battlefield position changes during playback and does not obscure her sprite, party cards or enemy information plates.
- [ ] Confirm all motes and wisps are removed after the one-shot ends.

## Actual gameplay buffs

- [ ] Confirm ATK remains +12% for 12 seconds.
- [ ] Confirm Crit Rate remains +3 percentage points for 99 seconds.
- [ ] Confirm ordinary rectangular status-duration chips remain readable.
- [ ] Confirm Mana cost (1), Slot 2 cooldown (8 seconds) and progression scaling are unchanged.
- [ ] Confirm repeated casts refresh the same buff states without leaving duplicate VFX sequences.

## Cleanup / regression

- [ ] Interrupt the skill with nonlethal damage; confirm active wisps and motes fade / clean up without remaining stuck.
- [ ] Confirm battle result and scene termination remove all VFX sprites / particles.
- [ ] Confirm Break Arrow / Skill 161 and Arrow Rain / Skill 163 are unchanged.
- [ ] Confirm Saren's Fire Slash, Elegant Air and Sword of Phoenix presets remain unchanged.
- [ ] Check for JavaScript errors, PIXI errors, clipping and repeated-cast sprite leaks.

Record any visual timing difference, unwanted orbit-like motion, clipping, incorrect actor anchoring or overlap before accepting the effect.
