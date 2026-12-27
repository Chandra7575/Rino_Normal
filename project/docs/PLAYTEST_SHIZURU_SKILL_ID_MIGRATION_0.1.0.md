# Playtest — Shizuru Skill ID migration 0.1.0

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Source / JSON candidate; real MZ regression not yet confirmed.

## 1. Install the coordinated migration

Back up the project, then replace these files from the active branch:

| Destination | Required version / change |
|---|---|
| `js/plugins/CC_Prototype.js` | v0.9.9.120 |
| `js/plugins/CC_StatusEffects.js` | v0.7.5 |
| `js/plugins/CC_BuffDebuff.js` | v0.9.3.6 |
| `js/plugins/CC_SkillProgression.js` | v0.3.6 |
| `js/plugins/CC_ProgressionMenu.js` | v0.7.3 |
| `js/plugins/CC_SkillDatabaseAdapter.js` | v0.1.6 |
| `data/Actors.json` | Shizuru Slot 1 = 167; remove Michelle's old 167 assignment |
| `data/Skills.json` | Skill 167 = Saint Heal; 168 / 169 = null |
| `data/CC_BattleSkillDefinitions.json` | Saint Heal definition key 167; remove keys 168 / 169 |

Keep Plugin Manager positions unchanged. Do not replace `CC_BattleSkillDefinitions.js`, `CC_ActorSkillExecution.js`, `CC_CharacterRegistry.js`, `CC_ActorSkillKit.js`, the Actor animation profile, `CC_BattleVFX.js`, or `CC_BattleVFXPresets.json` for this migration.

Restart RPG Maker MZ after copying the files.

## 2. Database and resolver checks

- [ ] In the Skills database, record 167 is named **Saint Heal** and has the existing lowest-HP description and single-ally scope.
- [ ] Skills 168 and 169 are empty records (`null` in the project JSON); Skill 170 and all later records retain their original IDs.
- [ ] Actor 3 / Shizuru Note contains `<CCBattleSkillSlot1:167>`.
- [ ] Actor 4 / Michelle no longer contains `<CCBattleSkillSlot1:167>` or another active skill-slot tag.
- [ ] `CC_CharacterRegistry` and `CC_ActorSkillKit` resolve Shizuru Slot 1 to native Skill 167.
- [ ] The Battle Skill Definitions diagnostic exposes seven definitions, IDs 161–167, with no orphan / duplicate IDs.
- [ ] The metadata adapter maps `knightSaintHeal` to Skill 167 and reports seven active keys.
- [ ] Plugin diagnostics report Prototype 0.9.9.120, Status Effects 0.7.5, Buff / Debuff 0.9.3.6, Skill Progression 0.3.6, Progression Menu 0.7.3 and Skill Database Adapter 0.1.6.
- [ ] No schema / cross-validation errors or missing-skill warnings appear.

## 3. Saint Heal target and queue behavior

- [ ] Only Shizuru's Slot 1 button activates Saint Heal.
- [ ] Recipient is selected by lowest current HP percentage (current HP / maximum HP), not lowest absolute HP.
- [ ] Shizuru herself is eligible if she has the lowest HP percentage.
- [ ] Defeated and entering allies are excluded.
- [ ] Equal HP percentages retain deployed-party order.
- [ ] If the queue waits, the recipient is recalculated before activation.
- [ ] No manual ally click is required.
- [ ] Saint Heal still has its temporary 0 Mana / 0 cooldown preview values.
- [ ] Saint Heal remains visual-only: recipient HP does not increase.

## 4. Retired skills / class fallback regression

- [ ] KNIGHT / Shizuru no longer receives a default Guard skill from class fallback.
- [ ] MAGE no longer receives a default Arcane Nova skill from class fallback.
- [ ] The removed Guard / Arcane Nova Auto Skill branches do not activate Shizuru's Slot 1 or consume Mana / cooldown unexpectedly.
- [ ] Progression UI does not list Guard or Arcane Nova as active skills.
- [ ] The removed MageBurnChance / MageSkillSlow Plugin Manager parameters are no longer exposed by these plugins.
- [ ] Generic status APIs, generic Actor-owned status / debuff execution and shared Guard damage mitigation remain intact.
- [ ] The current Protection skill remains planned / unassigned; do not treat legacy Guard as its implementation.

## 5. Existing Actor skill regression

- [ ] Rino / Actor 1: Break Arrow (161), Concentration (162) and Arrow Rain (163) still load and execute.
- [ ] Saren / Actor 2: Fire Slash (164), Elegant Air (165) and Sword of Phoenix (166) still load and execute.
- [ ] Existing Mana costs, cooldowns, targeting, damage, criticals, Skill Chain, projectiles, buff durations and Auto Skill conditions remain unchanged.
- [ ] No new Mage skill is present or assigned.

## 6. Saint Heal visual preservation

- [ ] Shizuru still plays `actor_03_skill0.png`.
- [ ] The caster motes and receiver effects remain unchanged from accepted Saint Heal v0.7.4.
- [ ] The receiver stays at its accepted lower position and follows the recipient without a skill-to-idle facing jump.
- [ ] The sequence remains 84 ticks and cleans up after completion / defeat / interruption.
- [ ] Current receiver brightness remains the v0.7.4 setting; the small planned brightness increase belongs to a later separate VFX update.

## 7. Result

- [ ] Database migration PASS.
- [ ] Registry / kit / adapter / definition validation PASS.
- [ ] Saint Heal target and queue PASS.
- [ ] Retired Guard / Arcane Nova fallback removal PASS.
- [ ] Rino / Saren regression PASS.
- [ ] Saint Heal visual preservation PASS.
- [ ] No new console errors or warnings.

**Acceptance boundary:** leave this checklist pending until the coordinated migration is exercised in RPG Maker MZ 1.8.0.
