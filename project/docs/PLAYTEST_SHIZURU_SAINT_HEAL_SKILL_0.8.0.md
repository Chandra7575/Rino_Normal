# Playtest — Shizuru Saint Heal ATK-scaled recovery 0.8.0

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Source candidate; actual gameplay validation pending.

## Install

- [ ] Replace `CC_Prototype.js` with v0.9.9.122 at plugin #1.
- [ ] Replace `CC_DamagePopup.js` with v0.7.4 at plugin #4.
- [ ] Replace `CC_BuffDebuff.js` with v0.9.3.8 at plugin #8.
- [ ] Replace `CC_BattleSkillDefinitions.js` with v0.3.3 at plugin #17.
- [ ] Replace `CC_ActorSkillExecution.js` with v0.5.9 at plugin #18.
- [ ] Replace `data/Skills.json` and `data/CC_BattleSkillDefinitions.json`.
- [ ] Keep Plugin Manager order, Shizuru Actor 3 Slot 1 = 167 / Slot 2 = 168, and optional Battle VFX plugin #20 unchanged.
- [ ] Restart MZ; confirm Skill 167 remains Saint Heal and Skill 168 remains Protection.

## Definition and resource behavior

- [ ] Loader reports eight definitions / active mappings (161–168), with no duplicate IDs or validation issues.
- [ ] Saint Heal consumes exactly 1 Mana and starts a 10-second Slot 1 cooldown after successful recovery.
- [ ] Protection still costs 1 Mana, has a 12-second cooldown and grants its existing 8%–11.2% physical barrier.
- [ ] Auto Skill does not activate Saint Heal or Protection.

## Targeting

- [ ] Saint Heal selects the living deployed ally with the lowest HP percentage.
- [ ] Shizuru is eligible as a recipient.
- [ ] Equal HP percentages preserve deployed-party order.
- [ ] The queued target is re-evaluated before activation.
- [ ] Defeated / entering allies are not selected.
- [ ] No new skill range limit is introduced.

## Healing amount

Test with Shizuru at level 1, current Cestus loadout, no ATK passive ranks and no active ATK buff (Effective ATK 23).

- [ ] Skill Level 1 restores 23 HP.
- [ ] Skill Level 2 restores 25 HP.
- [ ] Skill Level 3 restores 27 HP.
- [ ] Skill Level 4 restores 29 HP.
- [ ] Skill Level 5 restores 32 HP.
- [ ] Different equipped ATK gear changes healing through live Effective ATK.
- [ ] ATK passive ranks and active ATK buffs increase the heal.
- [ ] Healing never exceeds the target's Max HP.
- [ ] Defeated allies are not revived.
- [ ] A full-HP target causes no Mana spend and no cooldown start.
- [ ] Recovery is unaffected by DEF, damage variance, Critical or Skill Chain.

## Presentation and regression

- [ ] HP bars / Actor visuals update immediately.
- [ ] A subdued green HEAL popup shows the actual HP restored, not the requested heal amount.
- [ ] Existing caster particles and recipient VFX still play at their existing animation frames.
- [ ] Receiver VFX still follow moving allies and retain the accepted stable anchor / placement / brightness.
- [ ] Damage popups for other skills are unchanged.
- [ ] Rino, Saren, Protection barriers, damage formulas, Mana gain, Auto Battle and result handling show no regressions.

## Result

- [ ] Definition loader / Actor slot mapping PASS.
- [ ] Mana / cooldown PASS.
- [ ] Automatic lowest-HP-percentage targeting PASS.
- [ ] Level 1–5 healing values PASS.
- [ ] Heal cap / no-revive / no-waste-cast PASS.
- [ ] Popup and Saint Heal VFX PASS.
- [ ] Full battle regression PASS.

**Acceptance boundary:** source tests do not count as an MZ playtest. Record only checks actually completed in RPG Maker MZ 1.8.0.
