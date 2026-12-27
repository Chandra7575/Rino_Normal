# Changelog — Shizuru Saint Heal Skill 169 visual-preview integration 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Database and Actor assignment

- Registered native RPG Maker Skill ID `169` as `Saint Heal` in `data/Skills.json`.
- Added the unique database Note key `<CCBattleSkill:knightSaintHeal>`.
- Set native scope to one ally (battle), with zero native MP / TP cost and no native damage or effects.
- Assigned Shizuru / Actor 3 Slot 1 through `<CCBattleSkillSlot1:169>` in `data/Actors.json`.
- Added Skill 169 to `data/CC_BattleSkillDefinitions.json` with `singleAlly` targeting, `selectedAlly` primary selection and `presentation.vfxPreset: "shizuru_saint_heal"`.

## Runtime support

- `CC_SkillDatabaseAdapter.js` v0.1.5 registers `knightSaintHeal` and displays the compact `HEAL` label.
- `CC_BattleSkillDefinitions.js` v0.3.0 validates the `selectedAlly` primary target and a restricted `visualOnly / castingPreview` effect.
- `CC_ActorSkillExecution.js` v0.5.6 resolves a selected living Actor and completes the preview action without changing HP.
- `CC_Prototype.js` v0.9.9.117 lets the queue wait for an ally click, locks the selected living Actor and routes animation / VFX to that target.
- The existing `CC_BattleVFX.js` v0.8.20 and `shizuru_saint_heal` preset are reused unchanged: target healing visual after completed `skill0` frame 10, and Shizuru's green casting motes from completed frame 11 through 25.

## Explicit gameplay boundary

Saint Heal is currently **activatable as a visual preview**, not a completed healing skill. Its tactical placeholders are 0 Mana and 0 cooldown solely to make repeated presentation tests possible. The `visualOnly` effect does not restore HP or apply another combat effect. No heal amount, Mana cost, cooldown or finalized target-selection policy has been invented. Replace the preview effect when those mechanics are approved.

## Source validation

- `Skills.json`, `Actors.json` and `CC_BattleSkillDefinitions.json` parse successfully.
- All changed JavaScript sources compile.
- Skill 169 passes the current definition validator with no issues.
- Focused executor harness confirms the action succeeds without calling damage or modifying target HP; Mana and cooldown remain zero.
- Focused queue / target harness confirms a selected living ally can be locked and accepted; the native animation target resolves to that ally.
- Actual RPG Maker MZ 1.8.0 UI click, animation and VFX visual verification remains pending.
