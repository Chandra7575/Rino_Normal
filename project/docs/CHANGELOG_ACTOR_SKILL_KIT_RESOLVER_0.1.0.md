# Actor Skill Kit Resolver — v0.1.0

**Plugin:** `CC_ActorSkillKit.js` v0.1.0  
**Milestone:** M3 — read-only Actor-owned Skill Kit resolution  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source implementation complete; actual MZ 1.8.0 Playtest and local Actor Skill Slot assignments pending.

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

These harness checks do not replace the actual RPG Maker MZ 1.8.0 Playtest.

## Next boundary

The local database is not included in the repository snapshot, so Skill IDs must be read from the user's actual MZ database. Use `CC_ActorSkillKit.getLegacySkillMappings()` to retrieve the six existing key-to-ID pairs before assigning `CCBattleSkillSlot1-3` tags to Reid, Priscilla and Michelle.

After M3 passes, M4 will define and validate tactical skill definitions and connect Actor-owned slots to the existing runtime while preserving current combat behavior.


## Local RPG Maker Skill ID mapping supplied by the user — 2026-12-19

The user provided the live `CC_ActorSkillKit.getLegacySkillMappings()` output:

| Skill ID | Legacy battle key |
|---:|---|
| 164 | `warriorPowerSlash` |
| 168 | `knightGuard` |
| 162 | `archerVolley` |
| 163 | `archerPiercingShot` |
| 161 | `archerArrowStorm` |
| 167 | `mageNova` |

Prepared Actor Note assignments:
- Reid / Actor 1: `<CCBattleSkillSlot1:162>`, `<CCBattleSkillSlot2:163>`, `<CCBattleSkillSlot3:161>`.
- Priscilla / Actor 2: `<CCBattleSkillSlot1:164>`.
- Michelle / Actor 4: `<CCBattleSkillSlot1:167>`.
- Guard / Skill ID 168 remains unassigned while the KNIGHT prototype has no configured database Actor.

The user must apply these tags to their local MZ Actor records and restart Playtest. The repository does not contain the local RPG Maker database JSON; no Actor Notes were modified by this documentation update.
