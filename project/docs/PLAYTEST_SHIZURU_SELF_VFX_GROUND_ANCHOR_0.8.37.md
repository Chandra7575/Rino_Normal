# Playtest — Shizuru self-skill VFX ground-pivot anchor (v0.8.37)

**Date added:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Plugin:** optional #20 `CC_BattleVFX.js`  
**Status:** PASS — user-confirmed in RPG Maker MZ 1.8.0 on 2026-12-28

## Setup

- [x] Replace optional plugin #20 with `CC_BattleVFX.js` v0.8.37 and restart the project.
- [x] Confirm the console reports VFX version `0.8.37`, preset state `ready`, and includes both `shizuru_saint_heal` and `shizuru_protection`.
- [x] Confirm there are no new VFX preset-load or runtime errors.

## Slot 1 — Saint Heal (Skill 167)

- [x] Injure Shizuru enough that she becomes the lowest-HP-percentage ally, then cast Saint Heal so she heals herself.
- [x] Observe the green caster motes from the beginning through the end of the cast. They should originate around her body / feet and rise through her, without appearing detached below her.
- [x] Repeat the self-heal cast after Shizuru has changed facing direction and returned from a different animation state.
- [x] Repeat with Shizuru positioned in different battlefield rows / lanes; confirm the motes stay attached to her visual position.
- [x] Cast Saint Heal when another ally is the lowest-HP target. Confirm recipient-side lightfall / convergence VFX still align with that ally and have not shifted.

## Slot 2 — Protection (Skill 168)

- [x] Cast Protection and observe Shizuru's golden caster motes during visible `skill1` frames 12–24. They should rise around her body rather than below her.
- [x] Confirm recipient shells and foot rings still appear at the stable floor pivot for Shizuru and the other affected allies.
- [x] Repeat after a facing change and in a different battlefield row / lane; confirm the caster motes remain attached to Shizuru.
- [x] Confirm the shell timing, persistence, fade-on-depletion and barrier behavior are unchanged.

## Regression checks

- [x] Confirm Rino's Concentration / Arrow Rain VFX are unchanged.
- [x] Confirm Saren's skill VFX are unchanged.
- [x] Confirm Shizuru's basic attack, movement, hit animation and idle positioning are unchanged.
- [x] Confirm Saint Heal recovery, target selection, Mana / cooldown behavior and popup timing are unchanged.
- [x] Confirm Protection Mana / cooldown, barrier application and damage handling are unchanged.

## Result

**Result — PASS (2026-12-28):** The user confirmed that the updated effects work as intended in RPG Maker MZ 1.8.0. The installed diagnostics reported version `0.8.37`, `presetState: "ready"`, all eight presets including `shizuru_saint_heal` and `shizuru_protection`, `installed: true`, `issueCount: 0`, and `textureReady: true`. The user then confirmed the visual behavior and regression cases work as intended. All checklist items are marked complete based on that confirmation.

Related: [v0.8.37 changelog](CHANGELOG_SHIZURU_SELF_VFX_GROUND_ANCHOR_0.8.37.md).
