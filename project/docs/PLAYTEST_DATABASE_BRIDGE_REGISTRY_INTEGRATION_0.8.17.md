# Playtest — Database Bridge registry integration v0.8.17

**Plugin:** `CC_DatabaseBridge.js` v0.8.17  
**Optional dependency:** `CC_CharacterRegistry.js` v0.1.0, plugin #15  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** User-confirmed live registry-consumption check passed in actual RPG Maker MZ 1.8.0 on 2026-12-19. The broader gameplay regression list remains a standing check for future execution changes.

## 1. Installation

1. Back up the local RPG Maker MZ project.
2. Replace only `CC_DatabaseBridge.js` with v0.8.17.
3. Keep Database Bridge at plugin #7.
4. Keep Character Registry enabled as optional plugin #15, immediately after `CC_SkillDatabaseAdapter.js` #14.
5. Keep all other plugin files, plugin parameters, Actor Notes, Class Notes, Skill Notes, and animation assets unchanged for the first run.
6. Save Plugin Manager settings and launch Playtest.

No Class Note migration is required. Existing legacy tags remain supported.

## 2. F8 checks

After the title screen/database load, run:

```js
CC_CharacterRegistry.isReady()
CC_CharacterRegistry.diagnostics()
CC_CharacterRegistry.getConfiguredActors()
CC_CharacterRegistry.getActor(1)
CC_CharacterRegistry.getActor(2)
CC_CharacterRegistry.getActor(4)
CC_DatabaseBridge.version
```

Expected:
- Registry is ready.
- Database Bridge version is `"0.8.17"`.
- Configured slots remain WARRIOR → Actor 2, ARCHER → Actor 1, MAGE → Actor 4.
- Actor 1 resolves ARCHER; Actor 2 resolves WARRIOR; Actor 4 resolves MAGE.
- Attribute / Strategic Role fallbacks remain NEUTRAL / UNASSIGNED until deliberately assigned.
- Active skill slots remain empty until the Actor-owned Skill Kit milestone.
- No database-load, registry, or plugin-order error appears.

While the prototype battle is open, run this additional F8 check:

```js
SceneManager._scene._players.map(unit => ({
  actorId: unit.databaseActorId,
  classId: unit.databaseClassId,
  className: unit.databaseClassName,
  tacticalArchetype: unit.className,
  archetypeSource: unit.databaseClassRoleSource,
  registryUsed: unit.databaseClassRoleRegistryUsed
}))
```

Expected for the current database:
- Actor 1 / Hunter: ARCHER, source `legacy-class-note`, `registryUsed: true`.
- Actor 2 / Swordsman: WARRIOR, source `legacy-class-note`, `registryUsed: true`.
- Actor 4 / Sorcerer: MAGE, source `legacy-class-note`, `registryUsed: true`.

This verifies that the live Database Bridge is consuming the registry's normalized result, not merely that plugin #15 initialized.

## 3. Live battle regression

Start the existing prototype battle and verify:
- Reid / Actor 1 remains ARCHER.
- Priscilla / Actor 2 remains WARRIOR.
- Michelle / Actor 4 remains MAGE.
- The unassigned Knight prototype remains on its existing fallback and does not create an extra database Actor.
- Actor names, Class display and Actor-ID-owned animation profiles remain correct.
- Auto Battle, manual targeting, movement, collision, attack cadence, skills, Mana, cooldowns, criticals, damage popups and status effects remain unchanged.
- Progression UI, Rino's arrow projectile, Saren's normal attack and frame-12 damage timing remain unchanged.
- No repeated errors or warnings appear during battle updates.

## 4. Canonical tag compatibility check

Perform this only in a backed-up project, using a temporary test Class or a disposable copy of the project. Do not permanently change the current production Class Notes until the result is confirmed.

Test the following cases through a configured Actor assigned to the temporary Class:

| Class Note setup | Expected archetype | Expected source |
|---|---|---|
| `<CCBattleArchetype:ARCHER>` | ARCHER | canonical |
| `<CCBattleRole:WARRIOR>` | WARRIOR | legacy |
| `<CCBattleArchetype:KNIGHT>` + `<CCBattleRole:ARCHER>` | KNIGHT | canonical wins |
| Invalid canonical + valid legacy ARCHER | ARCHER | legacy fallback |
| Neither valid tag | Original prototype-slot role | prototype fallback |

Restart Playtest after changing database Notes. The registry caches the database metadata after loading, so editing a Note during an already-running Playtest does not refresh its normalized record.

The Registry diagnostics should report a conflict warning when two valid canonical/legacy tags disagree, and should not prevent battle startup.

## 5. Optional dependency fallback

In a separate backed-up test run, disable Character Registry #15 while leaving Database Bridge #7 enabled.

Expected:
- Existing legacy Class Notes still resolve correctly.
- Canonical `CCBattleArchetype` Notes also resolve correctly through the Bridge's local compatibility parser.
- Missing / invalid Class metadata retains the original prototype-slot role.
- Battle starts normally.

Re-enable #15 after this optional test.

## Result to report

Please provide:
- Whether the game boots and battle starts.
- The output of the six F8 commands in section 2.
- Whether all existing battle regression checks pass.
- Any F8 errors, unexpected warnings, or role/animation mismatches.
- Results of the canonical compatibility and optional-dependency tests, if performed.

Do not mark M2.1 complete until the actual MZ 1.8.0 Playtest passes. Source syntax and helper tests are not a substitute for this check.


## Result — user-confirmed MZ 1.8.0 registry-consumption check (2026-12-19)

The user ran the live battle-unit diagnostic after installing Database Bridge v0.8.17. Results:

| Actor / unit | Tactical archetype | Resolver source | Registry used |
|---|---|---|---|
| Actor 1 | ARCHER | `legacy-class-note` | `true` |
| Unassigned prototype | KNIGHT | `prototype-fallback` | `false` |
| Actor 4 | MAGE | `legacy-class-note` | `true` |
| Actor 2 | WARRIOR | `legacy-class-note` | `true` |

**M2.1 integration acceptance: PASS.** The three configured Actors are being resolved by the Character Registry in the live battle scene. The unassigned Knight correctly retains its original prototype fallback and does not require a database Actor. Existing legacy Class Note tags remain intact.

This confirms the intended M2.1 resolver integration. It does not by itself certify every combat subsystem for a future skill-execution rewrite; those checks remain required at M4/M5.
