# Playtest — Battle Skill Definitions v0.1.0

**Milestone:** M4A / M4B  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** PASS — user-confirmed in actual RPG Maker MZ 1.8.0 on 2026-12-19  
**Date prepared:** 2026-12-19

## Installation

1. Copy CC_BattleSkillDefinitions.js to js/plugins/.
2. Copy CC_BattleSkillDefinitions.json to the project's data/ directory.
3. Enable optional plugin #17 immediately after CC_ActorSkillKit.js #16. Keep positions #1–#16 unchanged.
4. Save Plugin Manager settings and start Playtest.

This is a loader / validator only. No Actor Note edits or new Skill database entries are required. Do not change the M3 Actor slot tags.

## F8 diagnostics

After the title screen/database has loaded, run:

    CC_BattleSkillDefinitions.diagnostics()

Expected values for the confirmed current project:

| Field | Expected |
|---|---:|
| state | ready |
| ready | true |
| schemaVersion | 1 |
| definitionCount | 6 |
| skillIds | [161, 162, 163, 164, 167, 168] |
| skillKitChecked | true |
| legacyMappingCount | 6 |
| legacyMappingCoverage | 6 |
| configuredAssignmentCount | 5 |
| configuredAssignmentCoverage | 5 |
| errorCount | 0 |
| warningCount | 0 |
| issues | [] |

Check representative definitions:

    CC_BattleSkillDefinitions.getDefinition(162)
    CC_BattleSkillDefinitions.getDefinition(164)
    CC_BattleSkillDefinitions.getDefinition(168)

Expected identities:
- Skill 162 = Concentration / archerVolley.
- Skill 164 = Fire Slash / warriorPowerSlash.
- Skill 168 = Guard / knightGuard; it is defined but remains unassigned.

The returned definition and nested effect records should be immutable:

    Object.isFrozen(CC_BattleSkillDefinitions.getDefinition(162))
    Object.isFrozen(CC_BattleSkillDefinitions.getDefinition(162).effects[0])

Both should return true.

## Battle non-regression check

Because the loader is read-only, current battles must continue using the old class-based execution path.

- Start a normal battle and confirm the scene loads without a new plugin error.
- Confirm the current skill buttons, Mana, cooldowns, targeting and Auto Skill still behave exactly as before.
- Confirm damage, criticals, Skill Chain, popups, Poison/Burn, Guard, ATK UP, SPD DOWN and animations are unchanged.
- Confirm the battle can finish and return to the previous scene.
- Check the console for new errors.

Do not expect the JSON definitions to execute generic effects yet. M4C1 now connects Actor-owned slot identity and tactical metadata to the existing slot consumer; generic effect execution is still a later M4 step.

## Recorded result

- Source JavaScript syntax compilation: PASS.
- Valid definition fixture: 6 / 6 definitions, 6 / 6 legacy mappings and 5 / 5 occupied Actor slots.
- Fail-closed fixtures: missing Skill record, mapping mismatch, missing Actor Skill Kit, missing assigned definition, unsupported effect type/policy, unsupported schema version and invalid Mana cost were rejected.
- Deferred database-ready validation: PASS.
- Actual RPG Maker MZ 1.8.0 test: PASS — user supplied diagnostics with state=ready, six definitions, six legacy mappings covered, five configured assignments covered, zero errors, zero warnings and issues=[].


## User-confirmed MZ result — 2026-12-19

The user supplied the complete F8 diagnostics from the actual RPG Maker MZ 1.8.0 project. All expected values matched: six Skill IDs (161, 162, 163, 164, 167, 168), Skill Kit checked, six of six legacy mappings, five of five configured assignments, zero errors, zero warnings and no issues. M4A/B is accepted. The result confirms loader / validator operation only; it does not imply the definitions are already executing combat effects.
