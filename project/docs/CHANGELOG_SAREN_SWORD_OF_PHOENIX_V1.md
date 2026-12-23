# Saren — Sword of Phoenix Slot 3 Changelog

**Date:** 2026-12-23  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source candidate; MZ 1.8.0 playtest pending

## Added

- Assigned native Skill ID 166 / Sword of Phoenix to Saren / Actor 2 / Slot 3.
- Registered `warriorSwordOfPhoenix` in the Skill Database Adapter with compact label `PHOENIX`.
- Added Sword of Phoenix to the WARRIOR progression list.
- Added a tactical definition for a 2-Mana / 22-second Ultimate with a primary target in Saren's melee strike range and a 125 px target-centered damage AoE.
- Implemented linear missing-HP bonus scaling: base 2.10× ATK coefficient plus up to +1.20× based on Saren's missing-HP fraction.
- Kept the existing +10% per Skill Level above Level 1.

## AoE range adjustment

- Sword of Phoenix now uses `areaAroundPrimary` with `maxDistancePx: 125`, matching the existing direct-AoE radius used by Mage Nova.
- The primary enemy is still acquired through Saren's normal front-side WARRIOR strike-range check (42 px default). The selected target becomes the center of the 125 px AoE.
- Secondary targets are resolved using the existing `enemyAreaDistance` 2D footprint-gap metric, without a row restriction. Manual focus selects the center but does not suppress other enemies in the radius.
- PriConne's original 700 range is not interpreted as 700 pixels; 125 px is the local battlefield-scale equivalent chosen from the project's established AoE geometry.
- No JavaScript changes are required: `CC_ActorSkillExecution.js` already supports `areaAroundPrimary`.

## Frame-synchronized damage

- Updated `CC_ActorSkillExecution.js` to v0.5.3.
- Fire Slash / Skill 164 / Slot 1 now resolves its damage packet and popup on visible skill frame 18 (after completed callback frame 17).
- Sword of Phoenix / Skill 166 / Slot 3 now resolves its damage packet and popup on visible skill frame 20 (after completed callback frame 19).
- Mana and cooldown are still committed at activation. Formula damage, Critical / Skill Chain processing, damage popups and Sword of Phoenix's 125 px impact-time AoE resolution remain on the existing shared pipeline.
- The pending hit is cleared if the Actor Animation clip is interrupted before impact. The immediate-damage compatibility path remains when Saren's Actor Animation runtime is unavailable.
- Actual MZ 1.8.0 visual timing test is pending.

## Translucent AoE range marker

- Updated CC_ActorSkillExecution.js to v0.5.4.
- A successful Saren / Actor 2 / Skill 166 / Slot 3 activation draws a translucent orange 125 px circle around the selected primary target.
- The fill alpha (0.13), outline alpha (0.72), 3 px outline, overall alpha (0.9), 2.4-second fade and enemy-field clipping match the existing Rino Arrow Rain marker.
- The marker follows its target and reuses the existing Arrow Rain marker update / cleanup lifecycle.
- It is presentation-only; Sword of Phoenix damage targeting and enemyAreaDistance remain unchanged.
- Focused marker harness passed for radius, colors, mask, target-follow, fade / removal and Actor 2 / Skill 166 isolation. Actual MZ 1.8.0 visual playtest is pending.

## Shared formula extension

- CC_BuffDebuff.js v0.9.3.3 recognizes optional `currentHpScaling` in formula damage descriptors.
- CC_BattleSkillDefinitions.js v0.2.8 validates the optional `missingHpBonus` mode and a 0–3 maximum additive ATK coefficient.
- CC_ActorSkillExecution.js v0.5.4 passes the validated descriptor into the formula damage path / deterministic preview, synchronizes Saren's impact frames, and displays the Sword of Phoenix AoE marker.
- Other formula definitions without this optional property retain their prior damage math.

## Preserved

- Slot meanings and animation mapping remain unchanged: Slot 3 always uses `skill2`.
- No new Actor animation sheet, VFX asset, VFX preset, plugin position or native MP / TP behavior; the range marker reuses the Arrow Rain graphics / lifecycle.
- Elegant Air (165), Rino skills, Skill Chain, Critical, queue behavior and all non-Saren frame-damage paths are unchanged. Fire Slash's damage timing is intentionally moved to visible frame 18; Sword of Phoenix uses visible frame 20.

## Validation

- JavaScript syntax checks passed for all five updated plugins. Actor / Skill / tactical JSON parsing, Saren's exact three-slot assignments, adapter key, WARRIOR progression key and tactical definition consistency passed.
- The tactical definition loader harness reported ready with eight definitions, eight legacy mappings covered, six configured active slots covered, zero errors and zero warnings.
- Actor Skill Execution v0.5.2 mock-scene harness resolved Skill 166 as Slot 3 / Ultimate, damaged all three valid frontline enemies, spent 2 Mana once, set only Slot 3 to 22 seconds and produced three 270-damage packets at 50% HP / 100 ATK.
- Deterministic formula curve checks passed: at 100 / 75 / 50 / 25 / 1% HP the coefficients resolve to 2.10 / 2.40 / 2.70 / 3.00 / 3.288× ATK; Level 5 at 50% HP resolves to 3.78× ATK after the existing 1.40 level factor. Formula skills without currentHpScaling retain their old damage result.
- Actual MZ 1.8.0 test of UI, animation, AoE marker visibility / clipping / fade, Mana, cooldown and current-HP scaling is pending. See [PLAYTEST_SAREN_SWORD_OF_PHOENIX_V1.md](PLAYTEST_SAREN_SWORD_OF_PHOENIX_V1.md).
