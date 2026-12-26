# Changelog — Break Arrow Charged Precision Presentation

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Presentation plugin:** `CC_BattleVFX.js` v0.8.4  
**Skill:** Actor 1 / Skill ID 161 / Slot 1 — Break Arrow  
**Status:** Source checks PASS; in-engine visual playtest pending.

## Request

Give Rino's Break Arrow a clear charge-up presentation without changing any other skill or combat behavior.

## Visual sequence

- After skill animation frame 5 completes, a clearly visible cyan / white precision-energy effect appears near the drawn arrow.
- From frames 5–14, the glow gradually intensifies while small cool-toned particles spiral inward toward the charge point.
- After frame 14 completes, the charge effect fades.
- After frame 15 completes, a larger, brighter cyan-white ring / release burst appears around the bow area.
- No screen dim, full-screen flash, target explosion or extra damage event is added.

## Implementation

- Added the reusable `precisionGather` and `precisionBurst` presentation components to `CC_BattleVFX.js` v0.8.4.
- Added the isolated `break_arrow_charged_precision` preset in `CC_BattleVFXPresets.json`.
- Attached that preset only to Skill ID 161 in `CC_BattleSkillDefinitions.json`.
- Kept the skill's existing action cue, damage definition, targeting, Mana cost, cooldown, progression behavior and skill-slot identity unchanged.
- Kept `CC_ActorAnimation.js`, `CC_AnimationProfiles.json`, the Rino skill atlas, `CC_ArrowProjectile.js` and `CC_Prototype.js` unchanged.
- Keep positions #1–#19 unchanged and ensure optional plugin #20 `CC_BattleVFX.js` is enabled immediately after `CC_LeaderSkill.js` (#19). No new image assets are required.

## Visibility refinement (2026-12-26)

- Increased the charge texture scale from 0.66× to 1.25× and particle scale from 0.14× to 0.22×.
- Increased the release ring from 0.74× / 0.60× to 1.35× / 1.05× and opacity from 0.74 to 0.90.
- Kept the charge and release offsets, frame 5 / 14 / 15 event timing, fade durations, component types and cyan-white palette unchanged.
- This is a preset-only visibility adjustment; no plugin JavaScript, actor animation atlas, projectile or gameplay behavior changed.

## Preserved Break Arrow behavior

- Projectile still launches after the completed 15th frame of Slot 1's skill clip.
- Existing 1.30x projectile scale, straight-line trajectory and conditional target-death continuation remain unchanged.
- Existing hit detection, damage / popup / critical / Skill Chain context, resource spending and cooldown timing remain unchanged.
- Concentration (Skill 162), Arrow Rain (Skill 163), normal Archer arrows and Saren VFX are not assigned the new preset.

## Source checks

- JavaScript syntax compilation: **PASS**.
- Preset and skill-definition JSON parsing: **PASS**.
- Preset event order validation: **PASS** — frame 5 start, frame 14 stop, frame 15 release.
- Skill binding check: **PASS** — Skill 161 references the new preset; Skills 162 and 163 do not.
- Actual RPG Maker MZ 1.8.0 visual / regression playtest of the enlarged effects: **PENDING**.

## Installation

Update these three files on the active branch, then enable `CC_BattleVFX.js` in RPG Maker's Plugin Manager at position #20:

1. `project/js/plugins/CC_BattleVFX.js`
2. `project/data/CC_BattleVFXPresets.json`
3. `project/data/CC_BattleSkillDefinitions.json`

Keep the existing plugin order and all other files unchanged.

## Source links

- [CC_BattleVFX.js](https://github.com/Chandra7575/Rino_Normal/blob/feature/rpgmaker-class-role-integration/project/js/plugins/CC_BattleVFX.js)
- [CC_BattleVFXPresets.json](https://github.com/Chandra7575/Rino_Normal/blob/feature/rpgmaker-class-role-integration/project/data/CC_BattleVFXPresets.json)
- [CC_BattleSkillDefinitions.json](https://github.com/Chandra7575/Rino_Normal/blob/feature/rpgmaker-class-role-integration/project/data/CC_BattleSkillDefinitions.json)
