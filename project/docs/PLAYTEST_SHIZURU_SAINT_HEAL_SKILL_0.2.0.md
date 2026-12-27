# Playtest — Shizuru Saint Heal Skill 169 auto-target and VFX 0.2.0

**Superseded:** use [the 0.3.0 checklist](PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.3.0.md) for the current HP-ratio targeting and ground-up healing animation.

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source syntax, JSON, skill-definition / Actor-kit validation and focused target / VFX harnesses PASS. Actual in-engine testing remains pending.

## Install

- [ ] Replace `data/Skills.json`.
- [ ] Replace `data/Actors.json`.
- [ ] Replace `data/CC_BattleSkillDefinitions.json`.
- [ ] Replace `data/CC_BattleVFXPresets.json`.
- [ ] Replace `js/plugins/CC_Prototype.js` with v0.9.9.118 (#1).
- [ ] Keep `js/plugins/CC_SkillDatabaseAdapter.js` at v0.1.5 (#14).
- [ ] Replace `js/plugins/CC_BattleSkillDefinitions.js` with v0.3.1 (#17).
- [ ] Replace `js/plugins/CC_ActorSkillExecution.js` with v0.5.7 (#18).
- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.21 and keep it enabled at optional #20.
- [ ] Keep existing plugin positions unchanged; restart MZ after copying the database / plugins.

## Database / diagnostics

- [ ] Confirm Skill ID 169 is named `Saint Heal` and its description says it automatically selects the living ally with the lowest current HP value.
- [ ] Confirm Skill 169 Note remains `<CCBattleSkill:knightSaintHeal>`.
- [ ] Confirm Shizuru / Actor 3 still has `<CCBattleSkillSlot1:169>` and keeps her existing `<CCBattleAttackRange:42>` note.
- [ ] Confirm Actor Skill Kit resolves Skill 169 to Shizuru Slot 1.
- [ ] Confirm definition target mode is `singleAlly / lowestHpAlly`.
- [ ] Confirm definition loader is ready with nine definitions and no Skill 169 validation / mapping errors.
- [ ] Confirm VFX diagnostics report v0.8.21, seven preset IDs and zero loader issues.

## Automatic recipient targeting

- [ ] Click only Shizuru's Slot 1 button. Do not click an ally or enemy after it.
- [ ] Confirm the queued skill does not open manual ally-target mode and does not wait for a manual battlefield click.
- [ ] Prepare allies with different max HP values so the lowest raw HP is not the same as the lowest current HP value; confirm the lowest current HP value is chosen.
- [ ] Confirm Shizuru herself is eligible when she has the lowest current HP value.
- [ ] Confirm defeated and entering allies are excluded.
- [ ] Confirm equal current HP values preserve deployed-party order.
- [ ] Queue Saint Heal while another ally's HP is lower, then change ally HP while the command is waiting; confirm the recipient is recalculated before activation.
- [ ] Confirm existing enemy-target and manual-selected-ally skills retain their previous behavior.

## Caster and recipient VFX

- [ ] Confirm Shizuru plays her `actor_03_skill0.png` Slot 1 animation.
- [ ] After completed `skill0` frame 10, confirm one centered pale-green / white vertical bloom appears on the automatically selected ally.
- [ ] Confirm the bloom follows the recipient's live animation ground point if the ally moves.
- [ ] Confirm the effect has a soft glow and visible rising motes, with no three twisting ribbons.
- [ ] After completed frame 11, confirm Shizuru emits clearly visible, larger green-white motes around her body.
- [ ] Confirm caster emission stops after completed frame 25; already-emitted motes finish their fade.
- [ ] Confirm the caster emitter follows Shizuru, not the recipient.
- [ ] Confirm no full-screen flash, permanent aura or floor ring appears.

## Gameplay boundary / regression

- [ ] Confirm the preview spends 0 Mana and assigns 0 cooldown only as temporary test values.
- [ ] Confirm recipient HP does not change; Saint Heal is still not a gameplay heal.
- [ ] Confirm Rino Concentration, Fire Slash, Sword of Phoenix, Break Arrow and Arrow Rain are unaffected.
- [ ] Confirm interrupted skill / battle result / scene termination removes all emitter, particle and beam sprites.
- [ ] Check readability and frame pacing at 1280×720 on Windows and the intended Android device.

## Result

- [ ] Lowest current-HP recipient / party-order tie behavior PASS.
- [ ] No manual target click required PASS.
- [ ] Recipient vertical bloom / rising motes PASS.
- [ ] Shizuru caster mote readability / frame-25 stop PASS.
- [ ] No HP / Mana / cooldown changes beyond documented preview placeholders PASS.
- [ ] Existing targeting and VFX regression PASS.

**Acceptance boundary:** source harnesses do not establish in-engine acceptance. Do not mark the visual test complete until inspected in RPG Maker MZ 1.8.0.
