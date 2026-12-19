# Battle Skill Definition Schema v1

**Milestone:** M4A / M4B  
**Engine:** RPG Maker MZ 1.8.0  
**Branch:** feature/rpgmaker-class-role-integration  
**Status:** Source implementation and focused loader harness passed; actual MZ Playtest pending  
**Revision:** 2026-12-19

## Purpose and ownership

The custom definition file is the tactical behavior source for a native RPG Maker Skill ID. It does not replace the native Skill record.

- RPG Maker $dataSkills owns the native Skill ID, name, icon and description.
- Actor Notes assign Skill IDs to three fixed active slots.
- This file defines tactical Mana, cooldown, targeting, ordered effects, Auto Skill policy and presentation cues.
- Combat Archetype continues to own movement, position, range and animation compatibility. It does not select a Skill's effect.
- Strategic Role and Attribute do not implicitly unlock or rewrite a skill.

The file is data/CC_BattleSkillDefinitions.json, stored in the repository at project/data/CC_BattleSkillDefinitions.json. Definitions are keyed by the actual local RPG Maker Skill ID. Display names and descriptions are not duplicated.

## Root schema

schemaVersion is currently 1. definitionSet must be cc-battle-skill-definitions. skills is an object whose keys are canonical positive decimal Skill IDs. A definition requires:

- legacyBattleKey: temporary compatibility key for the existing class-based skill and progression code.
- manaCost: non-negative integer using the custom universal Mana pool.
- cooldownSeconds: non-negative seconds, independently tracked by Actor slot.
- targeting: target type, primary-target acquisition and effect-target geometry.
- effects: ordered list of registered effect types.
- autoUse: enable flag, priority and a validated condition expression.
- presentation: optional action cue; schema v1 currently accepts the existing skill cue.

The definition loader does not read or activate native MP / TP costs, damage formulas, scopes, occasions, learned-skill restrictions or Game_Action.

## Targeting

Supported target types: self, singleEnemy, multipleEnemies, singleAlly, allAllies.

Primary target modes in schema v1:

- source: the acting unit itself, for self-targeting effects.
- nearestValidInActorStrikeRange: current manual-focus target when valid, otherwise the existing nearest legal target inside the Actor's strike range.

Effect target modes:

- primaryTarget: only the selected primary target.
- allValidInActorStrikeRange: all legal targets returned by the Actor's existing strike-range query. Optional manualFocusPolicy can preserve the current behavior of restricting the set to a valid manual-focus target; the Volley definition uses restrictToFocusedTargetWhenValid.
- areaAroundPrimary: a geometric area around the selected primary enemy. maxDistancePx is measured in battlefield pixels; optional maxRowDistance constrains row distance.
- allAlliesInSameLane: every living ally in the acting unit's lane, including the source.

An effect may use a selector independent of the general damage selector. Mage Nova demonstrates this: its damage area uses a 125-pixel radius without a row restriction, while Burn and SPD DOWN use the same radius with a one-row restriction. This records the existing difference between the damage and secondary-effect geometry.

## Ordered effects

Schema v1 registers these effect families:

| Type | Current contract |
|---|---|
| damage | Flat custom damage, applied through the existing damage pipeline; element defaults to source. |
| status | Poison or Burn with per-target chance, duration, tick interval and max-HP damage rate. |
| buff | Existing supported ATK UP effect. |
| debuff | Existing supported SPD DOWN effect. |
| protection | Existing same-lane Guard behavior and chain-duration rule. |

Effects execute in their declared order in the future executor. skipIfBattleResult: true records existing behavior where a secondary effect is not applied after the damage effect has already ended the battle. rollMode: independentPerTarget records that each eligible target receives its own chance roll.

Status damage rates are fractions of maximum HP: 0.03 means 3%. Plugin Manager overrides are preserved using explicit parameter references. A percentToFraction transform converts the existing whole-percent status parameter into the fraction expected by the status API. Other parameter references read their named Plugin Manager setting without changing the stored fallback.

The loader validates plugin/name references but does not yet resolve or execute them. Runtime resolution belongs to the M4 effect executor.

## Auto Skill policy

autoUse is data-owned per skill. Its condition expression supports nested non-empty all and any groups and the following typed leaves:

- manaAtLeast, hasPrimaryTarget, targetCountAtLeast
- autoStrategyIs (balanced or aggressive)
- bossInActorStrikeRange
- targetHpAtMost, targetHpFractionAtMost
- targetWithinBaseDistancePx
- pendingTelegraphThreatensSourceLane
- threatenedAllyGuardRemainingAtMostSeconds
- allyGuardRemainingAtMostSeconds
- enemyThreatensSourceLane

Conditions are declarative data only. No JSON condition can execute JavaScript or evaluate arbitrary formulas. The loader validates the condition tree and value types; the M4 Auto Skill executor will interpret it.

## Current six definitions

These IDs and native names were read from the user's actual RPG Maker database and confirmed during M3:

| Skill ID | Native Skill name | Legacy key | Mana | Cooldown |
|---:|---|---|---:|---:|
| 161 | Break Arrow | archerArrowStorm | 2 | 14s |
| 162 | Concentration | archerVolley | 1 | 8s |
| 163 | Arrow Rain | archerPiercingShot | 1 | 10s |
| 164 | Fire Slash | warriorPowerSlash | 1 | 7s |
| 167 | Arcane Nova | mageNova | 1 | 10s |
| 168 | Guard | knightGuard | 1 | 12s |

Guard is defined but remains unassigned while the KNIGHT prototype has no configured database Actor. No new Actor or Actor Note assignment is required for this milestone.

### Legacy effect contract captured

- Fire Slash: 52 flat single-target damage, followed by ATK UP using existing Plugin Manager settings (default 20% for 4 seconds).
- Guard: 50% same-lane damage reduction for 5 seconds; the existing chain step adds the configured extra Guard duration (default 0.5 seconds per subsequent chain step).
- Concentration: 26 flat damage to all valid enemies in Actor strike range; 25% independent per-target Poison chance.
- Arrow Rain: 52 flat single-target damage.
- Break Arrow: 34 flat damage to targets within 125 pixels of the primary target and at most one row away.
- Arcane Nova: 38 flat damage within 125 pixels of the primary target. Burn and SPD DOWN each roll independently at 25% by default against the narrower one-row secondary-effect area. Existing Plugin Manager values remain authoritative overrides.

**Poison behavior note:** the old Status Effects wrapper currently checks only unit.className === ARCHER, so it can apply Poison after any of the three Archer skills. The documentation and intended skill identity specify Volley / Concentration only. Schema v1 encodes Poison on Skill ID 162 only. The live behavior remains unchanged until the M4 execution migration; M4C/M4D must remove the old class-based secondary-effect hook when the data-driven effect handler replaces it.

## Loader and validation

Optional plugin #17, CC_BattleSkillDefinitions.js, loads this file and exposes:

- CC_BattleSkillDefinitions.isReady()
- CC_BattleSkillDefinitions.getDefinition(skillId)
- CC_BattleSkillDefinitions.getDefinitions()
- CC_BattleSkillDefinitions.diagnostics()

Validation includes schema version, canonical ID keys, native $dataSkills records, costs, cooldowns, target modes, effect fields, plugin parameter references, Auto Skill condition trees, duplicate legacy keys, six legacy mappings and every occupied configured Actor slot. Definitions are deeply frozen after validation.

If the file, a database record, a mapping or a configured-slot definition is invalid, the loader reports errors and exposes no ready definition set. It does not block boot or modify current battle execution.

## Current implementation boundary

M4A definitions and M4B loader/validator are implemented in source. The focused harness passed valid loading and fail-closed cases. Actual RPG Maker MZ 1.8.0 Playtest remains pending. The new file is not connected to CC_Prototype.activateSkill() yet; the old class-based execution continues to run until M4C is separately implemented and tested.
