# Superseded — Shizuru Saint Heal Skill 169 visual preview 0.1.0

**Superseded by:** [Saint Heal auto-target and VFX 0.2.0](PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.2.0.md). The earlier 0.1.0 checklist required a manual ally click. Use the 0.2.0 checklist for current deployment and acceptance.

---

# Historical checklist — Shizuru Saint Heal Skill 169 visual preview 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Database / schema checks and focused source harnesses PASS. Actual in-engine click and visual testing is pending.

## Install

- [ ] Replace `data/Skills.json`.
- [ ] Replace `data/Actors.json`.
- [ ] Replace `data/CC_BattleSkillDefinitions.json`.
- [ ] Replace `js/plugins/CC_Prototype.js` with v0.9.9.117 (#1).
- [ ] Replace `js/plugins/CC_SkillDatabaseAdapter.js` with v0.1.5 (#14).
- [ ] Replace `js/plugins/CC_BattleSkillDefinitions.js` with v0.3.0 (#17).
- [ ] Replace `js/plugins/CC_ActorSkillExecution.js` with v0.5.6 (#18).
- [ ] Keep `CC_BattleVFX.js` v0.8.20 enabled at optional #20 and copy the matching seven-preset JSON.
- [ ] Keep plugin positions unchanged; restart MZ after database / plugin replacement.

## Data / diagnostics

- [ ] Confirm database Skill 169 is named `Saint Heal`, with Note `<CCBattleSkill:knightSaintHeal>`.
- [ ] Confirm Actor 3 Shizuru Note includes `<CCBattleSkillSlot1:169>`; preserve her existing attack-range Note.
- [ ] Confirm Character Registry reports Actor 3 `activeSkillIds[0] === 169`.
- [ ] Confirm Actor Skill Kit resolves Skill 169 / `knightSaintHeal` to Shizuru Slot 1.
- [ ] Confirm Skill Database Adapter reports `knightSaintHeal` as mapped and no duplicate key.
- [ ] Confirm Battle Skill Definitions is ready with nine definitions and no Skill 169 validation / cross-mapping issue.
- [ ] Confirm Actor Skill Execution resolves Actor 3 Slot 1 to Skill 169.
- [ ] Confirm Battle VFX diagnostics report v0.8.20, seven presets and zero loader issues.

## Interaction / targeting

- [ ] Click Shizuru's Slot 1 button; confirm the queue waits for a living ally instead of choosing an enemy.
- [ ] Click a living deployed ally on the battlefield; confirm the queued skill locks that exact Actor.
- [ ] Confirm invalid / defeated / entering units cannot be selected.
- [ ] Confirm clicking an enemy while waiting for an ally does not convert the skill into an enemy-target action.
- [ ] Test selecting Shizuru herself and another living ally.
- [ ] Confirm the preview spends 0 Mana and assigns 0 cooldown; repeat the activation.

## Animation / VFX

- [ ] Confirm Shizuru plays `actor_03_skill0.png`.
- [ ] Confirm target green-white glow / rising wisps begin after completed `skill0` frame 10 and follow the selected ally.
- [ ] Confirm small green-white motes emit around Shizuru after completed frame 11.
- [ ] Confirm caster motes stop emitting after completed frame 25; already emitted motes fade naturally.
- [ ] Confirm caster particles follow Shizuru, not the selected ally.
- [ ] Confirm neither target nor caster effect creates a broad screen flash, floor ring or permanent aura.

## Gameplay boundary / regression

- [ ] Confirm the target's HP is unchanged after Saint Heal preview; do not mark it as a working heal.
- [ ] Confirm Mana and cooldown remain zero only for this visual test definition.
- [ ] Confirm Break Arrow / Rino offensive targeting and other enemy skill queue behavior are unchanged.
- [ ] Regression-test Rino Concentration, Fire Slash, Sword of Phoenix and the existing Rino projectile skills.
- [ ] Interrupt the preview and confirm the queue, actor animation and all VFX sprites clean up.
- [ ] Check battle result / scene termination cleanup.
- [ ] Check at 1280×720 on Windows and the intended Android device.

## Result

- [ ] Skill 169 database / Actor slot / adapter mapping PASS.
- [ ] Selected-ally queue and target locking PASS.
- [ ] Skill 0 animation / target VFX / caster motes PASS.
- [ ] Zero HP / Mana / cooldown changes confirmed.
- [ ] Existing skill targeting and VFX regression PASS.

**Acceptance boundary:** passing source harnesses do not establish RPG Maker MZ 1.8.0 UI / visual acceptance. Saint Heal remains preview-only until its actual HP restoration and balance values are designed.
