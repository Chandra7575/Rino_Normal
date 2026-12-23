# Saren — Sword of Phoenix v1 Playtest

**Status:** Source candidate; actual RPG Maker MZ 1.8.0 playtest pending  
**Branch:** `feature/rpgmaker-class-role-integration`
**Source checks:** Actor Skill Execution v0.5.4 syntax PASS; impact helper harness PASS; Sword of Phoenix AoE marker lifecycle / style harness PASS; data JSON parsing PASS; adapter / Skill Kit / tactical-definition loader harness PASS with eight definitions, eight legacy mappings, six assigned slots, zero errors / warnings; deterministic HP-scaling formula curve PASS. Actual MZ 1.8.0 playtest pending. A focused Actor Skill Execution mock-scene also resolved Skill 166 as Slot 3, hit three valid enemies, spent 2 Mana once, applied a 22-second Slot 3 cooldown and returned 270 damage per target at 50% HP / 100 ATK before mitigation and rolls.

## Install

Replace the files listed under “Installing Saren's Sword of Phoenix Ultimate” in [INSTALL.md](INSTALL.md), including Actor Skill Execution #18 v0.5.4. Keep plugin positions #1–#20 unchanged. Copy the updated `Actors.json`, `Skills.json` and `CC_BattleSkillDefinitions.json` into the project's `data/` folder.

## Loader and assignment

- [ ] Battle boots with no Actor registry, Skill Kit, adapter, tactical definition or formula errors.
- [ ] Actor 2 / Saren reports three occupied slots: 164 / 165 / 166.
- [ ] Slot 1 displays Fire Slash, Slot 2 displays Elegant Air, Slot 3 displays Sword of Phoenix.
- [ ] Skill 166 resolves the legacy key `warriorSwordOfPhoenix`.
- [ ] Slot 3 uses `actor_02_skill2.png`; Skill 166 does not play `skill0` or `skill1`.
- [ ] Saren remains WARRIOR / BOOSTER.
- [ ] WARRIOR progression UI lists Sword of Phoenix and the stored Skill Level is 1–5.

## Ultimate gameplay

- [ ] Sword of Phoenix is manual-usable with a legal target and at least 2 Mana.
- [ ] A successful activation spends exactly 2 Mana and starts only Slot 3's 22-second cooldown.
- [ ] Slot 1 and Slot 2 cooldowns remain unchanged.
- [ ] Saren can acquire the primary target using her existing 42 px default front-side melee strike reach.
- [ ] Every valid enemy within 125 px of the selected primary target receives one damage packet, including the primary target.
- [ ] Confirm the radius uses the existing 2D enemy-footprint distance: clustered enemies in adjacent lanes can be hit when within 125 px.
- [ ] Enemies outside the 125 px AoE, defeated enemies and entering enemies receive no damage.
- [ ] Manual focus chooses the AoE center but does not restrict the damage to that one enemy.
- [ ] A primary target outside Saren's legal melee strike reach cannot be used to start the Ultimate.
- [ ] Damage popups, Critical, Skill Chain and Mana-on-kill behavior remain on the existing shared pipeline.
- [ ] Failed activation for no valid targets / insufficient Mana spends no Mana and starts no cooldown.

## AoE range marker

- [ ] A successful Sword of Phoenix activation shows one translucent orange circle centered on the selected primary enemy.
- [ ] Marker radius is 125 px, sourced from Skill 166's maxDistancePx definition value.
- [ ] Marker uses the same transparency / outline style as Rino's Arrow Rain, follows the selected enemy and fades over 2.4 seconds.
- [ ] Marker is clipped to the enemy battlefield half and does not tint the allied formation or HUD.
- [ ] The marker is visual-only; actual damage still uses enemyAreaDistance and the configured 125 px footprint-gap test.
- [ ] Fire Slash, Elegant Air, Arrow Rain and other skills do not show this Saren-only marker.

## Saren skill impact timing

- [ ] Fire Slash / Slot 1 applies damage and creates its popup on visible skill frame 18, not on activation or an earlier frame.
- [ ] Sword of Phoenix / Slot 3 applies damage and creates its popup on visible skill frame 20.
- [ ] Confirm the callback threshold is after completed frame 17 for Slot 1 and after completed frame 19 for Slot 3; the next visible frame is the impact frame.
- [ ] Mana and the relevant cooldown are committed once on activation, not again at impact.
- [ ] Sword of Phoenix uses Saren's current HP at visible frame 20 when resolving its formula.
- [ ] Sword of Phoenix rechecks living, non-entering enemies within 125 px of the selected primary target at impact.
- [ ] Interrupt Saren's skill before the impact frame and confirm no delayed damage is applied afterward.
- [ ] Elegant Air / Slot 2 and Reid's projectile skills retain their existing timing.

## Current-HP coefficient

For a deterministic check, temporarily set Saren to each HP ratio while holding his Effective ATK, enemy DEF, Skill Level and damage modifiers constant. The coefficients below are before DEF, variance, Critical and Skill Chain:

- [ ] 100% HP => 2.10× Effective ATK.
- [ ] 75% HP => 2.40× Effective ATK.
- [ ] 50% HP => 2.70× Effective ATK.
- [ ] 25% HP => 3.00× Effective ATK.
- [ ] As HP approaches 0%, coefficient approaches 3.30× Effective ATK.
- [ ] Skill Level 5 applies the existing 1.40× Skill Level factor after the HP-scaled coefficient.
- [ ] The HP coefficient reads live HP when damage resolves, not only the HP value when the skill command was queued.

## Auto Skill

- [ ] Auto Skill does not activate without 2 Mana or a valid primary target.
- [ ] A boss in range can satisfy the target condition.
- [ ] Three or more valid enemies satisfy the existing forward strike-range Auto Skill group condition.
- [ ] Aggressive strategy with two valid enemies satisfies that same group condition.
- [ ] The 125 px secondary AoE may hit more enemies than are counted by the Auto Skill trigger; this is expected.
- [ ] Balanced strategy with exactly two non-boss enemies does not activate solely because there are two targets.
- [ ] Slot 3 remains an Ultimate and manual commands retain normal queue / target lock behavior.

## Regression

- [ ] Fire Slash (164) still plays its approved 18-frame spritesheet / Slot 1 `skill0` timing and retains its approved size / offset / rotation settings.
- [ ] Elegant Air (165) still reduces only the nearest eligible ally's Slot 3 cooldown and retains 0 Mana / 18-second cooldown.
- [ ] Rino's Break Arrow, Concentration and Arrow Rain remain unchanged.
- [ ] Mana cap, queue FIFO, Leader Skill HUD, buff indicators, damage popups, target priority and Actor movement remain unchanged.
- [ ] Saren's existing `actor_02_skill2.png` frames play to completion without visual clipping or interruption.

Record the deployed versions and the observed damage / HP / cooldown values. Do not mark this checklist complete from source harness results alone.
