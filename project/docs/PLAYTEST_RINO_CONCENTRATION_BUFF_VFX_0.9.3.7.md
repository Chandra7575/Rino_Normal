# Playtest — Rino Concentration Red Spirit Spiral VFX v0.9.3.7

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Skill:** Actor 1 / Rino / Skill ID 162 / Slot 2 — Concentration  
**Status:** PENDING — source checks pass; actual MZ visual confirmation is required.

## Installation

- [ ] Replace optional plugin #20 `js/plugins/CC_BattleVFX.js` with v0.8.14; keep it enabled after #19 `CC_LeaderSkill.js`.
- [ ] Keep `data/CC_BattleVFXPresets.json`, `CC_BattleSkillDefinitions.json` and `CC_BuffDebuff.js` v0.9.3.5 unchanged.
- [ ] Restart the MZ playtest and confirm `CC_BattleVFX.version === "0.8.14"`.

## Red spirit spiral appearance

- [ ] Activate Rino's Slot 2 / Concentration.
- [ ] Confirm three deep-crimson / scarlet / rose-red spirit wisps weave upward from the lower body toward the head.
- [ ] Confirm the inner thread remains a pale hot-red / pink highlight, not gold or cyan.
- [ ] Confirm all 24 sparkle motes use the red family: bright red centres, scarlet halos and dark-crimson falloff.
- [ ] Confirm there are no remaining gold or cyan elements in the Concentration spirit effect.
- [ ] Confirm the existing loose rising helix motion is unchanged and does not become a fixed circular orbit.
- [ ] Confirm the effect still follows Rino and remains readable against different battlefield backgrounds.
- [ ] Confirm the final staggered wisp fades at about 110 ticks after the first wisp, with no residual particles.

## Gameplay and regression

- [ ] Confirm ATK remains +12% for 12 seconds and Crit Rate +3 percentage points for 99 seconds.
- [ ] Confirm Mana cost (1), Slot 2 cooldown (8 seconds) and progression scaling are unchanged.
- [ ] Confirm rectangular status-duration chips remain readable.
- [ ] Confirm Break Arrow, Arrow Rain and all Saren VFX presets remain unchanged.
- [ ] Interrupt the skill and finish the battle; confirm all red wisps and motes clean up.
- [ ] Check for console errors and repeated-cast sprite leaks.

Record any colour readability, clipping, actor-follow, timing or cleanup issues before accepting the red variant.
