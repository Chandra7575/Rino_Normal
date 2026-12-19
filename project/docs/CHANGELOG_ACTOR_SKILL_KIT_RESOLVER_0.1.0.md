# Actor Skill Kit Resolver — v0.1.0

**Plugin:** `CC_ActorSkillKit.js` v0.1.0  
**Milestone:** M3 — read-only Actor-owned Skill Kit resolution  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** COMPLETE — user-confirmed actual RPG Maker MZ 1.8.0 resolver test and protected battle regression on 2026-12-19.

## Purpose

Adds optional plugin #16, loaded immediately after `CC_CharacterRegistry.js` #15. The plugin resolves Actor-owned Skill IDs from the Character Registry into immutable records backed by the local RPG Maker Skills database.

This milestone separates Skill ownership from the current Combat Archetype / class-based skill configuration. It does not yet connect those assignments to the three combat buttons or execute them. M4 owns that runtime integration.

## Resolver output

For each Actor, the API exposes:

- Actor ID, name, RPG Maker Class, Attribute, Strategic Role and resolved Combat Archetype.
- Exactly three ordered `activeSlots`; an unassigned slot stays `null` and later slots never shift.
- Native Skill ID, name, icon index and description from `$dataSkills`.
- `legacyBattleKey` when the Skill ID has a unique existing `<CCBattleSkill:...>` mapping through `CC_SkillDatabaseAdapter`.
- `executionStatus: "not-connected-m4"` so a resolved identity is not mistaken for an executable battle skill.
- An optional `battlePassive` record kept separate from the active three-slot array. Its runtime execution remains reserved.

Configured Actors reuse the same prototype-slot archetype fallback as Database Bridge. The resolver also supports unconfigured valid Actor IDs.

## Public API

```js
CC_ActorSkillKit.isReady()
CC_ActorSkillKit.getActorKit(actorId)
CC_ActorSkillKit.getConfiguredKits()
CC_ActorSkillKit.getLegacyBattleKey(skillId)
CC_ActorSkillKit.getLegacySkillMappings()
CC_ActorSkillKit.diagnostics()
```

## Compatibility and safety

- Read-only: no database, battle unit, skill button, targeting, Auto Battle, Mana, cooldown, damage, status, progression, save or animation changes.
- Does not parse Note tags itself; uses the cached `CC_CharacterRegistry` result.
- Uses the existing adapter's six legacy keys only to identify old progression mappings. It does not hardcode local RPG Maker Skill IDs.
- A new Skill ID without an existing legacy key still resolves its native identity; its tactical definition is marked as pending M4.
- Missing optional adapter data does not prevent identity resolution.
- Native MZ MP / TP costs, damage formulas, scopes, effects, occasions, learned-skill restrictions and `Game_Action` are not enabled.
- No custom `CC_BattleSkillDefinitions.json` file is introduced in M3.

## Source checks

Full source syntax compilation and 17 focused resolver assertions passed. Coverage includes:

- Waiting for registry readiness and building after database readiness.
- Three fixed slot positions and empty-slot preservation.
- Native Skill metadata resolution.
- Legacy Skill key lookup by actual Skill ID.
- A new/unbound Skill identity remaining valid without a fabricated execution mapping.
- Separate battle-passive identity.
- Configured prototype-slot fallback.
- Configured Actor kit lookup.
- Frozen records and stable caching.
- Missing Registry / optional adapter handling, plus per-slot diagnostics for a missing Skill record.
- Legacy migration mapping exposure and diagnostics counts.

These source checks were supplemented by the actual MZ 1.8.0 resolver and protected battle regression recorded below.

## Next boundary

M3 is complete. The local database is not included in the repository snapshot, so the confirmed local Skill IDs and Actor Note assignments below are recorded from the user's actual MZ project rather than inferred from repository data.

M4 will define and validate tactical skill definitions and connect Actor-owned slots to the existing runtime while preserving current combat behavior. M3 itself does not activate native MZ `Game_Action`, MP/TP costs, scopes, damage formulas, or learned-skill restrictions.


## Local RPG Maker Skill ID mapping supplied by the user — 2026-12-19

The user provided the live `CC_ActorSkillKit.getLegacySkillMappings()` output:

| Skill ID | Local RPG Maker Skill name | Legacy battle key |
|---:|---|---|
| 164 | Fire Slash | `warriorPowerSlash` |
| 168 | Guard | `knightGuard` |
| 162 | Concentration | `archerVolley` |
| 163 | Arrow Rain | `archerPiercingShot` |
| 161 | Break Arrow | `archerArrowStorm` |
| 167 | Arcane Nova | `mageNova` |

Prepared Actor Note assignments:
- Reid / Actor 1: `<CCBattleSkillSlot1:162>`, `<CCBattleSkillSlot2:163>`, `<CCBattleSkillSlot3:161>`.
- Priscilla / Actor 2: `<CCBattleSkillSlot1:164>`.
- Michelle / Actor 4: `<CCBattleSkillSlot1:167>`.
- Guard / Skill ID 168 remains unassigned while the KNIGHT prototype has no configured database Actor.

The user applied these tags to the local MZ Actor records, restarted Playtest, and confirmed that the resolver produces the expected kits. The repository does not contain the local RPG Maker database JSON; these local Actor Notes were not modified through GitHub.


## Actual RPG Maker MZ 1.8.0 verification — PASS (2026-12-19)

The user confirmed all M3 checks in the live project:

- `CC_ActorSkillKit.isReady()` returned `true`; `diagnostics().ready` was `true` and `buildError` was empty.
- Registry and adapter versions both resolved as `0.1.0`; all eight database Actors were recognized.
- Three Actors had assigned kits containing five occupied active slots. All five mapped uniquely to legacy battle keys; no assigned slot was unmapped.
- Diagnostics reported `passiveAssignmentCount: 0`, `legacyMappedSlotCount: 5`, `legacyUnmappedSlotCount: 0`, and `issues: []`.
- Reid / Actor 1 / ARCHER resolved Concentration (162), Arrow Rain (163), and Break Arrow (161) in Slots 1–3.
- Priscilla / Actor 2 / WARRIOR resolved Fire Slash (164) in Slot 1; Slots 2–3 remained `null`.
- Michelle / Actor 4 / MAGE resolved Arcane Nova (167) in Slot 1; Slots 2–3 remained `null`.
- All occupied slots retained `executionStatus: "not-connected-m4"`. The KNIGHT Guard mapping (168) remained unassigned, and no Actor-owned battle passive was assigned.
- The user confirmed the protected battle regression passed: current class-based combat skills and existing Mana, cooldown, targeting, Auto Battle, damage, critical, chain, popup, status, animation and progression behavior all continue working.

**Acceptance:** M3 is complete. No JavaScript change was required for acceptance; plugin #16 remains the read-only resolver. M4 is the next milestone.
