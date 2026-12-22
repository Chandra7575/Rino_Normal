# Elegant Air Ultimate Cooldown Support v1

**Date:** 2026-12-23  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0  
**Status:** User-confirmed working normally in RPG Maker MZ 1.8.0 (2026-12-23)

## Locked effect

Saren / Actor 2 has Elegant Air (native Skill ID 165) assigned to Slot 2 / Normal Skill 2.

| Setting | Value |
|---|---:|
| Mana cost | 0 |
| Saren Slot 2 cooldown | 18 seconds |
| Cooldown reduction | Up to 4 seconds |
| Target | Nearest eligible other deployed ally |
| Target slot | Ultimate / Slot 3 only |
| Auto Skill | Disabled |

The reduction is clamped at the ally's current remaining Slot 3 cooldown. An Ultimate with 2 seconds remaining becomes ready immediately; there is no carry-over to another cooldown. Slots 1 and 2 are untouched.

## Target eligibility and tie-breaking

A candidate must be a different deployed ally, alive, not entering, with an assigned non-passive Slot 3 skill and a positive Slot 3 cooldown. The nearest candidate is selected by Euclidean distance between current battlefield coordinates. Stable deployed-party array order breaks exact distance ties.

If no candidate qualifies, a manual activation is rejected immediately: no Mana is spent and Saren's Slot 2 cooldown is not started. If an existing queued command loses its candidate before execution, it remains waiting rather than consuming its activation-retry allowance. Elegant Air remains manual-only.

## Source changes

- `CC_SkillDatabaseAdapter.js` v0.1.3 registers `warriorElegantAir`.
- `CC_BattleSkillDefinitions.js` v0.2.6 validates `cooldownReduction`, its exact nearest-eligible-ally selector and a positive reduction up to 10 seconds.
- `CC_ActorSkillExecution.js` v0.5.1 resolves the nearest eligible ally, reduces only `skillCooldowns[2]`, clamps at zero, updates the skill-card display, gates no-target activation and includes the eligible ally / reduction in the preview and status message.
- `data/Actors.json` assigns Skill 165 to Saren's Slot 2.
- `data/Skills.json` gives Skill 165 its matching adapter Note tag and updated description.
- `data/CC_BattleSkillDefinitions.json` stores the zero-Mana / 18-second / 4-second definition.

No changes are made to `CC_Prototype.js`, plugin order, universal Mana rules, Saren's Slot 1 placeholder or Slot 3 assignment.

## Validation status

Source syntax / JSON parse / schema-shape and focused nearest-target / tie-break / no-target / cooldown-clamp / slot-isolation assertions pass. This does not substitute for actual RPG Maker MZ 1.8.0 playtesting. Use [PLAYTEST_ELEGANT_AIR_V1.md](PLAYTEST_ELEGANT_AIR_V1.md).


## MZ 1.8.0 playtest confirmation

On 2026-12-23, the user reported that Elegant Air works normally in the deployed RPG Maker MZ 1.8.0 project. This confirms the feature's overall operation. The individual scenario checklist is intentionally not marked complete because the user did not provide separate results for each case. No implementation change was required after this confirmation.
