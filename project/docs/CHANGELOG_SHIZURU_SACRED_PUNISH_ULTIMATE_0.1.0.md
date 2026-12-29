# Changelog — Shizuru Sacred Punish Ultimate 0.1.0

**Date:** 2026-12-30  
**Branch:** `feature/shizuru-sacred-punish-ultimate`  
**Base:** `feature/rpgmaker-class-role-integration` @ `a0ff52909b55bf9c1b3565492aa589d018f448df`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Source implementation candidate; actual MZ playtest pending

## Design

Sacred Punish is Shizuru / Actor 3's Slot 3 Ultimate. It keeps the original identity of one strong Physical hit followed by a personal Physical damage-absorbing barrier.

| Setting | Value |
|---|---:|
| Native Skill ID | 169 |
| Actor assignment | Shizuru / Actor 3 / Slot 3 |
| Mana | 2 |
| Cooldown | 20s |
| Target | One frontmost valid enemy in Shizuru's existing strike range |
| Level 1 damage | 2.20 × Effective ATK |
| Damage growth | +10% relative per Skill Level above 1 |
| Barrier target | Shizuru only |
| Level 1 barrier | 12% of Shizuru's live Max HP |
| Barrier growth | +10% relative per Skill Level above 1 |
| Barrier duration | 10s |
| Auto Skill | Disabled |

At the current 130 Max HP baseline, the self-barrier capacity is 15 / 17 / 18 / 20 / 21 HP at Skill Levels 1–5. It replaces Shizuru's existing barrier instead of stacking; Protection barriers on other allies are unchanged. Magic and Poison / Burn ticks bypass the physical barrier.

## Data and metadata

- `Actors.json`: Shizuru receives `<CCBattleSkillSlot3:169>`; Slot 1 / 167 and Slot 2 / 168 remain unchanged.
- `Skills.json`: native Skill 169 becomes Sacred Punish. Native MP / TP costs remain zero; the custom Mana / cooldown system remains authoritative.
- `CC_BattleSkillDefinitions.json`: adds the `knightSacredPunish` definition with ordered damage then self-barrier effects, formula power, Auto Skill disabled, and `executionTiming: { mode: "skillFrame", frame: 10 }`.
- `CC_SkillDatabaseAdapter.js` v0.1.8: adds the `knightSacredPunish` metadata mapping and compact `PUNISH` label.
- `CC_SkillProgression.js` v0.3.8: adds Sacred Punish to KNIGHT active-skill progression.
- `CC_ProgressionMenu.js` v0.7.6: shows the rank-by-rank damage coefficient and self-barrier percentage for Sacred Punish; the Protection 8% capacity display remains unchanged.

## Runtime changes

- `CC_ActorSkillExecution.js` v0.5.10 adds a reusable queued frame-timed ordered-effect path for damage and protection. Mana and Slot 3 cooldown commit once at activation. The hit and personal barrier execute in the order authored at the selected callback. If the animation completes / is interrupted before the callback, pending gameplay effects are discarded; committed Mana and cooldown are not refunded.
- Damage reuses the current Effective ATK / DEF formula, variance, Critical, Skill Chain, popup and defeat path. The definition's 50.6 raw reference is a Level 1 display / compatibility baseline for 23 Effective ATK; the actual damage packet is resolved from the 2.20× formula.
- The protection validator and executor now accept `targetSelector: "source"` without a range. The existing `allAlliesWithinRange` Protection behavior remains unchanged.
- `CC_BattleSkillDefinitions.js` v0.3.4 validates source-only barriers and the optional skill-frame timing object.
- `CC_BattleVFX.js` v0.8.40 generalizes exact-barrier capture to deferred Actor-owned effects and adds a tinted ground-burst target impact on the damage callback. The persistent self-shell follows the same stable ground-pivot and durability-color path as Protection.
- `CC_BattleVFXPresets.json` adds `shizuru_sacred_punish`: short golden caster motes, a localized gold impact on frame 9 (the same callback that applies the hit before visible frame 10), then Shizuru's personal golden shell after frame 11. Existing Saint Heal / Protection presets are retained.

## Animation timing

The existing Shizuru Slot 3 clip is reused: `actor_03_skill2.png`, 30 frames, 20 FPS, existing 965×640 cell width. No animation atlas, profile or grounding values are changed.

**Frame 10 is provisional.** The executor currently queues damage and barrier at the callback immediately before visible frame 10. The MZ playtest must confirm that this aligns with the actual strike artwork. The golden shell event is authored after the subsequent animation frame. If frame 10 is not the visible impact, change the data-owned `executionTiming.frame` and document the new timing; do not add an Actor / Skill-specific hardcoded frame callback.

## Validation

- V8 syntax compilation: PASS for `CC_ActorSkillExecution.js`, `CC_BattleSkillDefinitions.js`, `CC_BattleVFX.js`, `CC_SkillDatabaseAdapter.js`, `CC_SkillProgression.js` and `CC_ProgressionMenu.js`.
- Data consistency assertions: PASS for Actor 3 slots 167 / 168 / 169, native Skill 169, nine tactical definitions, damage / barrier values, the VFX preset, adapter key and progression key.
- Extracted frame-queue / callback helper harness: **13/13 PASS**, covering visible-frame mapping (frame 10 → callback 9), ordered damage-before-barrier execution, queue consumption, exact barrier application, and invalid-target behavior (skip damage but still grant the self-barrier).
- Plugin order and Shizuru animation atlas / profile remain unchanged.
- Actual RPG Maker MZ 1.8.0 impact timing, damage, Mana / cooldown, barrier absorption / replacement, persistent shell, interruption and cross-skill regression: **PENDING**.

See [the dedicated playtest checklist](PLAYTEST_SHIZURU_SACRED_PUNISH_ULTIMATE_0.1.0.md) and [design document](SHIZURU_SACRED_PUNISH_ULTIMATE_V1.md).
