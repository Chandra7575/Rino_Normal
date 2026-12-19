# Changelog — Universal Skill Slot Lock and Reid Skill Kit

**Candidate:** `CC_Prototype.js` v0.9.9.78 / `CC_ActorSkillExecution.js` v0.4.1  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Validation:** source syntax and data validation passed; actual MZ Playtest pending

## Architecture

- Locked the universal ally slot contract: Slot 1 / Slot 2 = Normal Skills; Slot 3 = Ultimate.
- Confirmed and documented the existing slot-index Actor-sheet mapping: Slot 1 `skill0`, Slot 2 `skill1`, Slot 3 `skill2`.
- Added slot role metadata (`slotType`, `isUltimateSkill`) to resolved Actor-owned configurations and the core class-fallback configuration path.
- Preserved plugin order #1–#18.

## Reid skill corrections

- Skill ID 162 / `archerVolley` is now Concentration: self-targeted ATK UP + Physical Crit Rate UP. It no longer damages or poisons enemies.
- Skill ID 161 / `archerArrowStorm` is now Break Arrow: one enemy in valid front strike range.
- Skill ID 163 / `archerPiercingShot` is now Arrow Rain: every enemy in valid front strike range, ignoring a single manual-focus restriction.
- Retained existing native Skill IDs and legacy progression keys to avoid unnecessary database-ID migration.

## Generic execution and bug fixes

- Expanded the Actor-owned executor from one flat-damage effect to ordered combinations of flat direct damage and supported timed ally buffs; effects resolve in the definition's authored order.
- Added `crit_rate_up` to the validated tactical buff key set.
- Added timed Physical Crit Rate UP to CC_BuffDebuff, with a dedicated status indicator and percentage-point messaging.
- Critical hit chance now includes an active temporary Physical Crit Rate buff, alongside existing base chance and passive ranks.
- Removed the legacy `archerVolley` Poison application path. Mage Nova's existing Burn path remains unchanged.
- Added preflight checks for supported buff targets before Mana is spent.
- Prevented an unconfigured legacy Archer Concentration from falling through to the old zero-damage Volley path and spending Mana without applying buffs.
- Fixed legacy damage inheritance: a slot may reuse legacy-config damage only when its legacy skill key matches the Actor-owned definition. This prevents a reordered skill from inheriting another skill's damage.
- Concentration's buff magnitudes scale by +10% relative potency per Skill Level after Level 1, matching the existing skill-damage progression step. Duration does not scale.

## Reid initial tuning (provisional)

| Skill | Initial effect | Mana | Cooldown |
|---|---|---:|---:|
| Concentration | +20% Physical ATK and +10 percentage points Physical Crit Rate for 5s | 1 | 8s |
| Break Arrow | 52 direct damage to one enemy | 1 | 10s |
| Arrow Rain | 34 direct damage to each enemy in front range | 2 | 14s |

These values translate the requested qualitative "Medium" effects into a starting prototype baseline. They remain balance-tunable.

## Auto Skill

- Arrow Rain (Slot 3) is selected for a sufficiently dense front-range group, aggressive strategy, or boss opportunity.
- Break Arrow (Slot 2) is selected for an execution target or aggressive boss focus.
- Concentration (Slot 1) is refreshed when either of its paired buffs is missing or expired, after higher-priority offensive skill checks.

## Files changed in this candidate

- `CC_Prototype.js` v0.9.9.78
- `CC_ActorSkillExecution.js` v0.4.1
- `CC_BattleSkillDefinitions.js` v0.2.0
- `CC_BattleSkillDefinitions.json`
- `CC_BuffDebuff.js` v0.9.2.0
- `CC_Critical.js` v0.7.2
- `CC_StatusEffects.js` v0.7.3
- `CC_SkillDatabaseAdapter.js` v0.1.1
- `CC_SkillProgression.js` v0.3.4
- `CC_ProgressionUI.js` v0.2.1
- `CC_ProgressionMenu.js` v0.7.2

## Validation

- JavaScript parser checks passed for all ten changed JavaScript files.
- Tactical definition JSON parses successfully.
- Existing Actor-sheet plugin already selects the skill sheet by zero-based slot index. No modification to `CC_ActorAnimation.js` was necessary.
- Focused extracted-helper execution harness: 12/12 assertions passed, covering self-only Concentration buffs, single-target Break Arrow, all-front-range Arrow Rain despite manual focus, Mana / cooldown accounting, invalid-target safety, unavailable buff preflight, unsupported status fallback, declared effect ordering, and the legacy Concentration fail-closed guard. Actual MZ 1.8.0 Playtest remains required before runtime acceptance.

## Subsequent tuning — Concentration duration, 2026-12-20

- The original 5-second starting duration is superseded. Current Skill ID 162 (`archerVolley`) now applies both self-targeted buffs for 12 seconds.
- Physical ATK remains +20%; Physical Crit Rate remains +10 percentage points.
- Mana remains 1 and Slot 2 cooldown remains 8 seconds.
- Skill Level continues to increase both magnitudes by +10% relative potency per level after Level 1. Duration remains 12 seconds at every level.
- Both `atk_up` and `crit_rate_up` effect records in `data/CC_BattleSkillDefinitions.json` now declare `durationSeconds: 12`.
