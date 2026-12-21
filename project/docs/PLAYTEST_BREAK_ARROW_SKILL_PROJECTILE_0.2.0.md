# Playtest — Break Arrow skill projectile v0.2.0

**Target:** RPG Maker MZ 1.8.0  
**Skill:** Reid / Actor 1 — Break Arrow, Skill ID 161, Slot 1  
**Plugin order:** Existing positions #1–#18; do not reorder.

## Install

Replace these three files from the active branch:

1. `js/plugins/CC_ActorAnimation.js` — v0.9.1.10
2. `js/plugins/CC_ArrowProjectile.js` — v0.2.0
3. `js/plugins/CC_ActorSkillExecution.js` — v0.4.4

No image asset replacement is required. Keep `img/projectiles/arrow_steel_blue.png` in place.

## Break Arrow test

- [ ] Start a battle with Reid / Actor 1 and a living enemy in valid skill range.
- [ ] Confirm Break Arrow (Skill ID 161) is assigned to Slot 1, has no cooldown, and at least 1 Mana is available.
- [ ] Activate Break Arrow and confirm Reid plays the Slot 1 animation sheet (`actor_01_skill0`).
- [ ] Confirm no enemy HP loss and no damage popup occur before the projectile impact.
- [ ] Confirm the arrow is released after skill frame 15 has completed its visible frame duration.
- [ ] Confirm the projectile is visibly about 1.3× the normal Archer arrow size.
- [ ] Confirm the projectile follows a straight, fixed trajectory and does not curve or home toward a moving target.
- [ ] Confirm the projectile hits the originally assigned enemy and applies the configured, progression-resolved damage exactly once on impact.
- [ ] Confirm one impact popup appears at the enemy, labelled as skill damage (or CRITICAL when the existing critical system rolls a critical).
- [ ] Confirm the originating Actor's critical passive context is used.
- [ ] Activate Break Arrow during a Skill Chain and confirm the captured chain multiplier is included in the final impact damage and popup classification.
- [ ] Confirm Mana decreases by 1 and Slot 1 cooldown begins at 10 seconds on successful activation.
- [ ] Confirm an invalid target before launch or a target defeated before impact does not produce damage or a popup.
- [ ] Confirm no duplicate damage is applied by the Actor-owned executor and projectile impact.
- [ ] Use Break Arrow to defeat the final living enemy in one hit; confirm the damage popup appears over the battlefield first, rises / fades, and the VICTORY panel appears only after the default 1.20-second delay.
- [ ] Confirm the battle pauses during the victory delay: no new attacks, skill activations, pointer commands or queued-skill execution occur before VICTORY appears.
- [ ] Confirm a non-final one-hit kill still displays its damage popup without triggering the victory delay.
- [ ] Confirm a target killed by another ally before Break Arrow impact still causes the in-flight projectile to be removed without a second hit or popup.
- [ ] Repeat the final-enemy kill with a basic attack and a different skill; confirm the same final-popup-first / delayed-VICTORY sequence.
- [ ] Confirm defeat remains immediate and is not delayed.
- [ ] Set Victory Result Delay to 0 in Plugin Manager; confirm VICTORY appears immediately for a final kill.

## Regression checks

- [ ] Normal Archer basic attacks still release at attack frame 20, follow a moving target, and damage only on impact.
- [ ] The normal basic-attack arrow keeps its existing display size.
- [ ] Concentration (Skill ID 162, Slot 2) still applies its self-buffs and does not damage an enemy.
- [ ] Arrow Rain (Skill ID 163, Slot 3) still applies its existing area damage without using the Break Arrow projectile.
- [ ] Non-Archer basic attacks and skills remain unchanged.
- [ ] Plugin order #1–#18 remains unchanged; no duplicate plugin entries or console exceptions appear.

## Result recording

The source-level victory-popup retention test passed with `CC_DamagePopup.js` v0.7.3. Actual MZ validation is pending. Mark each item only after testing in the user's RPG Maker MZ 1.8.0 project. Report any frame offset, trajectory mismatch, target miss, popup duplication, or cooldown/Mana discrepancy before treating this candidate as complete.
