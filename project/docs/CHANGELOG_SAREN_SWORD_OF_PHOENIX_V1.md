# Saren — Sword of Phoenix Slot 3 Changelog

**Date:** 2026-12-23  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source candidate; MZ 1.8.0 playtest pending

## Added

- Assigned native Skill ID 166 / Sword of Phoenix to Saren / Actor 2 / Slot 3.
- Registered `warriorSwordOfPhoenix` in the Skill Database Adapter with compact label `PHOENIX`.
- Added Sword of Phoenix to the WARRIOR progression list.
- Added a tactical definition for a 2-Mana / 22-second Ultimate that damages every valid enemy in Saren's forward strike range.
- Implemented linear missing-HP bonus scaling: base 2.10× ATK coefficient plus up to +1.20× based on Saren's missing-HP fraction.
- Kept the existing +10% per Skill Level above Level 1.

## Shared formula extension

- CC_BuffDebuff.js v0.9.3.3 recognizes optional `currentHpScaling` in formula damage descriptors.
- CC_BattleSkillDefinitions.js v0.2.8 validates the optional `missingHpBonus` mode and a 0–3 maximum additive ATK coefficient.
- CC_ActorSkillExecution.js v0.5.2 passes the validated descriptor into the existing formula damage path and deterministic preview.
- Other formula definitions without this optional property retain their prior damage math.

## Preserved

- Slot meanings and animation mapping remain unchanged: Slot 3 always uses `skill2`.
- No new Actor animation sheet, VFX asset, VFX preset, plugin position or native MP / TP behavior.
- Fire Slash (164), Elegant Air (165), Rino skills, Skill Chain, Critical, damage popups and queue behavior are unchanged.

## Validation

- JavaScript syntax checks passed for all five updated plugins. Actor / Skill / tactical JSON parsing, Saren's exact three-slot assignments, adapter key, WARRIOR progression key and tactical definition consistency passed.
- The tactical definition loader harness reported ready with eight definitions, eight legacy mappings covered, six configured active slots covered, zero errors and zero warnings.
- Actor Skill Execution v0.5.2 mock-scene harness resolved Skill 166 as Slot 3 / Ultimate, damaged all three valid frontline enemies, spent 2 Mana once, set only Slot 3 to 22 seconds and produced three 270-damage packets at 50% HP / 100 ATK.
- Deterministic formula curve checks passed: at 100 / 75 / 50 / 25 / 1% HP the coefficients resolve to 2.10 / 2.40 / 2.70 / 3.00 / 3.288× ATK; Level 5 at 50% HP resolves to 3.78× ATK after the existing 1.40 level factor. Formula skills without currentHpScaling retain their old damage result.
- Actual MZ 1.8.0 test of UI, animation, AoE, Mana, cooldown and current-HP scaling is pending. See [PLAYTEST_SAREN_SWORD_OF_PHOENIX_V1.md](PLAYTEST_SAREN_SWORD_OF_PHOENIX_V1.md).
