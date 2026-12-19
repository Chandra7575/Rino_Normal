# Database Bridge — Character Registry archetype integration v0.8.17

**Plugin:** `CC_DatabaseBridge.js` v0.8.17  
**Milestone:** M2.1 — consume the normalized Character Registry archetype  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source integration committed; actual MZ 1.8.0 validation pending.

## Purpose

Connect the already-tested, read-only `CC_CharacterRegistry.js` to the live tactical-role binding in `CC_DatabaseBridge.js`. The registry becomes the preferred source of normalized Class Combat Archetype metadata, while the existing prototype-slot fallback remains available.

This is a compatibility integration only. It does not change any Actor assignment, Class assignment, skill configuration, battle tuning, animation profile, progression data, or plugin position.

## Resolution rules

1. When `CC_CharacterRegistry` is installed and ready, Database Bridge consumes `getActor(actorId, prototypeSlotFallback)`.
2. A valid canonical `<CCBattleArchetype:...>` value wins.
3. If the canonical tag is missing or invalid, a valid legacy `<CCBattleRole:...>` value remains supported.
4. If neither tag is valid, the original prototype-slot archetype remains active and the existing one-time configuration warning is retained.
5. If plugin #15 is disabled, missing, not ready, or throws during lookup, Database Bridge uses its own canonical-first / legacy-compatible Note parser. Battle startup is never made dependent on the optional registry.
6. The selected database Actor remains tied to its original prototype slot. The Actor's RPG Maker Class still determines the effective Combat Archetype.
7. The resolved source is exposed on the bound battle unit as `databaseClassRoleSource` for diagnostics.

## Protected behavior

- Existing `<CCBattleRole:...>` Class Notes continue working without edits.
- No Plugin Manager positions change; Database Bridge remains #7 and Character Registry remains optional #15.
- Actor-ID-owned animation resolution is unchanged.
- Character Info continues to display the RPG Maker Class name separately from the resolved tactical archetype.
- Existing movement, targeting, Auto Battle, collision, attacks, skills, Mana, cooldowns, damage, status effects, popups and progression are unchanged.
- Missing or invalid Class metadata never prevents battle startup.
- No new Attribute, Strategic Role, or Skill Slot tags are required.

## Source validation scope

The implementation must be checked for:
- Canonical-only tag.
- Legacy-only tag.
- Both valid tags with conflicting values (canonical wins).
- Invalid canonical tag with valid legacy fallback.
- Missing / invalid metadata (prototype-slot fallback).
- Registry unavailable / disabled (local resolver still works).
- Existing Actor 1 / ARCHER, Actor 2 / WARRIOR, Actor 4 / MAGE mappings.
- No duplicate plugin order or new runtime dependency.

Source-level checks do not replace the actual RPG Maker MZ 1.8.0 Playtest. See [PLAYTEST_DATABASE_BRIDGE_REGISTRY_INTEGRATION_0.8.17.md](PLAYTEST_DATABASE_BRIDGE_REGISTRY_INTEGRATION_0.8.17.md).
