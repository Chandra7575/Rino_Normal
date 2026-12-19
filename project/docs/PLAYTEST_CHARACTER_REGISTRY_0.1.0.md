# Playtest — Character Data Registry v0.1.0

**Plugin:** `CC_CharacterRegistry.js` optional #15  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Dependencies / order:** Keep #1–#14 unchanged; load this plugin immediately after `CC_SkillDatabaseAdapter.js` #14.  
**Current status:** User-confirmed in the actual RPG Maker MZ 1.8.0 Playtest on 2026-12-19; registry initialization and the reported existing-battle regression passed.

## 1. Installation

1. Back up the local RPG Maker MZ project.
2. Copy `project/js/plugins/CC_CharacterRegistry.js` into the game's `js/plugins/` folder.
3. Enable `CC_CharacterRegistry` as optional plugin #15, immediately after `CC_SkillDatabaseAdapter` #14.
4. Keep stable plugin positions #1–#8 and optional positions #9–#14 unchanged.
5. Do not change Actor Notes, Class Notes, Skill Notes, Actor IDs, or any existing skill assignments for this initial Playtest.
6. Save Plugin Manager settings and run Playtest.

No new database tags are required for this first check. This avoids assigning Attribute or Strategic Role identities before those choices are finalized.

## 2. F8 diagnostics

After the title screen / database load, open the F8 developer console and run:

```js
CC_CharacterRegistry.isReady()
CC_CharacterRegistry.diagnostics()
CC_CharacterRegistry.getConfiguredActors()
CC_CharacterRegistry.getActor(1)
CC_CharacterRegistry.getActor(2)
CC_CharacterRegistry.getActor(4)
```

Expected:
- `isReady()` returns `true`.
- `diagnostics().ready` is `true`.
- `actorCount` matches the number of valid Actor records in the local database.
- Configured slots reflect the existing Database Bridge parameters: WARRIOR → Actor 2, ARCHER → Actor 1, MAGE → Actor 4. KNIGHT remains absent while `KnightActorId = 0`.
- Actor 1 resolves ARCHER from its existing Class legacy tag; Actor 2 resolves WARRIOR; Actor 4 resolves MAGE.
- Because no Attribute / Strategic Role values have been assigned yet, those fields should safely return `NEUTRAL` and `UNASSIGNED`.
- Because the new Actor Skill Slot tags have not been adopted yet, `activeSkillIds` should be `[null, null, null]`.
- No registry construction error should appear. Missing Attribute / Strategic Role warnings are expected until those fields are deliberately assigned.

## 3. Existing battle regression

Start the existing prototype battle and verify:

- Battle starts normally.
- Reid / Actor 1 remains ARCHER; Priscilla / Actor 2 remains WARRIOR; Michelle / Actor 4 remains MAGE.
- Knight slot remains unassigned and no extra Actor appears.
- Auto Battle, manual targeting, movement, enemy collision, skill buttons, Mana, cooldowns, damage, criticals, status effects, and damage popups behave as before.
- Existing animation profiles, Rino arrow projectile, progression UI, and skill database metadata display are unchanged.
- No new repeated warnings or errors appear during battle updates.

The registry is read-only, so any battle behavior change indicates an unintended integration or load-order problem.

## 4. Optional metadata parser spot-check

This is not required for the initial regression run. When convenient, use a temporary test Actor/Class in a backed-up project to verify tags without assigning permanent identities to Reid, Priscilla, or Michelle.

Example temporary Actor Note values (Skill IDs must exist in your own database):

```text
<CCBattleAttribute:WATER>
<CCBattleStrategicRole:BREAKER>
<CCBattleSkillSlot1:17>
<CCBattleSkillSlot3:19>
```

Example Class Note values:

```text
<CCBattleArchetype:KNIGHT>
```

Expected:
- Attribute = WATER.
- Strategic Role = BREAKER.
- Combat Archetype = KNIGHT.
- Active Skill IDs = `[17, null, 19]`; the empty second slot remains empty.
- An invalid or missing Skill ID is rejected only from its slot and reported in diagnostics.
- Do not use these example IDs unless they refer to valid Skills in the local database.
- Remove temporary tags after the check unless you intentionally want those assignments.

## 5. Troubleshooting

If `isReady()` is false, first confirm the plugin is enabled and the title screen/database load has completed.

If a configured Actor is missing, check the saved `CC_DatabaseBridge` Plugin Manager Actor ID parameters. Existing saved parameter values can override source defaults.

If the Combat Archetype is wrong, inspect that Actor's `classId`, then the corresponding RPG Maker Class Note. Existing `<CCBattleRole:...>` remains supported. The new canonical `<CCBattleArchetype:...>` is read by this registry, but the live Database Bridge has not yet been switched to consume it; do not replace current Class tags during this Playtest.

If the registry reports missing Attribute / Strategic Role, this is expected until the values are assigned. Do not choose permanent values just to silence the warning.

## Result to report

Please provide:
- Whether the game boots and battle starts.
- The output of `CC_CharacterRegistry.diagnostics()`.
- Whether Reid, Priscilla, and Michelle resolve to their existing archetypes.
- Any F8 errors or unexpected behavior.

Actual MZ confirmation will be recorded only after these checks pass in the local project.


## 6. User-confirmed RPG Maker MZ 1.8.0 result — 2026-12-19

The user reported the following F8 diagnostic result from the actual project:

- `CC_CharacterRegistry.isReady()` returned `true`.
- `diagnostics().ready` was `true`.
- `buildAttempted` was `true`.
- `buildError` was empty.
- `actorCount` was 8.
- Three configured slots were returned: WARRIOR → Actor 2, ARCHER → Actor 1, MAGE → Actor 4.
- The 19 reported issues were expected metadata fallbacks: eight missing Attributes (NEUTRAL), eight unassigned Strategic Roles (UNASSIGNED), and three missing Class archetype tags for unconfigured Actors 3, 7 and 8.
- No registry construction error was reported.
- The user reported that the existing battle regression worked. No Actor, Class, Skill or plugin-order changes were needed for the M2 check.

**M2 acceptance:** The registry initialization, configured Actor mapping and reported battle regression passed in the user's MZ 1.8.0 project. The fallback warnings remain intentionally visible until character metadata is assigned. They are not runtime failures and should not be silenced by inventing metadata.
