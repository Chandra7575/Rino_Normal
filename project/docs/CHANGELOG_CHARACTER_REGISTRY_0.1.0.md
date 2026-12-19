# Character Data Registry — v0.1.0

**Plugin:** `CC_CharacterRegistry.js`  
**Milestone:** M2 — read-only Character Data Registry  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source implementation and focused harness checks passed; actual RPG Maker MZ 1.8.0 Playtest pending.

## Scope

Adds optional plugin #15, loaded after `CC_SkillDatabaseAdapter.js` #14. It creates a read-only, cached registry for RPG Maker Actor, Class, and Skill metadata.

The plugin does not modify `$dataActors`, `$dataClasses`, `$dataSkills`, `Game_Actor`, battle units, saves, skill execution, damage, targeting, movement, progression, animation, or existing plugin hooks other than wrapping `DataManager.isDatabaseLoaded()` to build after the original loader returns true. The wrapper preserves the original return value and does not block boot if registry construction fails.

## Metadata resolution

Actor Note fields:
- `<CCBattleAttribute:...>` — FIRE, WATER, WIND, LIGHT, DARK, NEUTRAL.
- `<CCBattleStrategicRole:...>` — ATTACKER, BREAKER, BUFFER, DEBUFFER, BOOSTER, HEALER, TANK, JAMMER.
- `<CCBattleSkillSlot1:17>`, `<CCBattleSkillSlot2:18>`, `<CCBattleSkillSlot3:19>` — optional numeric RPG Maker Skill IDs.
- `<CCBattleBattlePassive:42>` — reserved optional battle-start passive Skill ID; no passive execution is implemented.

Class Note fields:
- Canonical `<CCBattleArchetype:...>`.
- Legacy `<CCBattleRole:...>`, retained for current project compatibility.

Canonical Class archetype wins when both valid tags disagree. If the canonical tag is missing or invalid, a valid legacy tag is used. If neither is valid, callers may supply an original prototype-slot fallback.

## Fallbacks and validation

- Missing / invalid Attribute resolves to NEUTRAL.
- Missing / invalid Strategic Role resolves to UNASSIGNED.
- Missing / invalid Class archetype resolves to a caller-provided valid archetype or null.
- Missing active slots remain null and preserve slot positions.
- Skill IDs must be positive integers and refer to an existing `$dataSkills[id]` entry.
- A Skill ID duplicated across active slots of the same Actor is rejected from the later slot.
- Different Actors may share a Skill ID.
- Invalid metadata is reported through diagnostics and must not prevent boot or battle startup.
- Duplicate configured Actor IDs across prototype slots are reported.
- If Database Bridge is absent and has no registered parameters, configured prototype slots remain empty rather than inventing default Actor assignments; generic Actor lookup still works.

## Public API

```js
CC_CharacterRegistry.isReady()
CC_CharacterRegistry.getActor(actorId, fallbackArchetype?)
CC_CharacterRegistry.getConfiguredActors()
CC_CharacterRegistry.diagnostics()
```

Normalized Actor records are frozen and expose Actor ID/name, Class ID/name, Attribute, Strategic Role, resolved Combat Archetype and its source, the three ordered active Skill IDs, and the optional battle-passive Skill ID.

## Performance and compatibility

- Waits until the original MZ `DataManager.isDatabaseLoaded()` returns true.
- Parses all valid Actor records once and caches normalized data for the session.
- Does not parse Notes or scan databases in the per-frame battle update.
- Uses stable Actor/Class/Skill IDs; never uses display names as identifiers.
- Keeps stable plugin positions #1–#8 and optional positions #9–#14 unchanged.
- Uses RPG Maker MZ 1.8.0-compatible JavaScript APIs and no external library.

## Source checks

The plugin passed JavaScript syntax compilation and 33 focused harness assertions across two test groups. Coverage includes:

- No registry build before MZ confirms database loading, including when database arrays already exist.
- Legacy Class tag resolution and canonical-over-legacy precedence.
- Invalid canonical tag falling back to a valid legacy tag.
- Attribute / Strategic Role parsing and Neutral / Unassigned fallbacks.
- Three-slot ordering, empty-slot preservation, invalid / missing Skill ID handling, and duplicate slot rejection.
- Optional battle-passive Skill ID resolution.
- Prototype-slot archetype fallback and configured Database Bridge Actor mapping.
- Duplicate configured Actor and disabled Database Bridge scenarios.
- Frozen return records, stable cached data after database mutation, and no runtime harness errors.

These checks do not replace an in-editor MZ Playtest.

## Known boundaries

- This is a read-only metadata layer. Existing `CC_DatabaseBridge.js` remains the live tactical-role resolver.
- The registry does not yet supply the values to combat behavior or UI.
- Actor-owned Skill ID slots are parsed but not yet used to execute skills; M3 builds the Actor Skill Kit resolver.
- The legacy six-skill adapter remains unchanged.
- No new Attribute/Strategic Role tags need to be entered for this Playtest. Existing Actors will safely resolve to NEUTRAL / UNASSIGNED until those identities are deliberately assigned.
- No new Knight Actor, Mage projectile, or elemental damage rules are included.
