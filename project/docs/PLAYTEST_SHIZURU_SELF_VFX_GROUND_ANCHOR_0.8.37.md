# Playtest — Shizuru self-skill VFX ground-pivot anchor (v0.8.37)

**Date added:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Plugin:** optional #20 `CC_BattleVFX.js`  
**Status:** Source candidate — MZ visual verification pending

## Setup

- [ ] Replace optional plugin #20 with `CC_BattleVFX.js` v0.8.37 and restart the project.
- [ ] Confirm the console reports VFX version `0.8.37`, preset state `ready`, and includes both `shizuru_saint_heal` and `shizuru_protection`.
- [ ] Confirm there are no new VFX preset-load or runtime errors.

## Slot 1 — Saint Heal (Skill 167)

- [ ] Injure Shizuru enough that she becomes the lowest-HP-percentage ally, then cast Saint Heal so she heals herself.
- [ ] Observe the green caster motes from the beginning through the end of the cast. They should originate around her body / feet and rise through her, without appearing detached below her.
- [ ] Repeat the self-heal cast after Shizuru has changed facing direction and returned from a different animation state.
- [ ] Repeat with Shizuru positioned in different battlefield rows / lanes; confirm the motes stay attached to her visual position.
- [ ] Cast Saint Heal when another ally is the lowest-HP target. Confirm recipient-side lightfall / convergence VFX still align with that ally and have not shifted.

## Slot 2 — Protection (Skill 168)

- [ ] Cast Protection and observe Shizuru's golden caster motes during visible `skill1` frames 12–24. They should rise around her body rather than below her.
- [ ] Confirm recipient shells and foot rings still appear at the stable floor pivot for Shizuru and the other affected allies.
- [ ] Repeat after a facing change and in a different battlefield row / lane; confirm the caster motes remain attached to Shizuru.
- [ ] Confirm the shell timing, persistence, fade-on-depletion and barrier behavior are unchanged.

## Regression checks

- [ ] Confirm Rino's Concentration / Arrow Rain VFX are unchanged.
- [ ] Confirm Saren's skill VFX are unchanged.
- [ ] Confirm Shizuru's basic attack, movement, hit animation and idle positioning are unchanged.
- [ ] Confirm Saint Heal recovery, target selection, Mana / cooldown behavior and popup timing are unchanged.
- [ ] Confirm Protection Mana / cooldown, barrier application and damage handling are unchanged.

## Result

Do not mark this checklist complete until the relevant cases have been checked in RPG Maker MZ 1.8.0. Report any remaining offset with the skill slot, battlefield row / lane, Shizuru's facing direction and whether she was the Saint Heal caster, recipient, or both.

Related: [v0.8.37 changelog](CHANGELOG_SHIZURU_SELF_VFX_GROUND_ANCHOR_0.8.37.md).
