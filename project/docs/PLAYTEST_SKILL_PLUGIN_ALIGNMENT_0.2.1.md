# Playtest checklist — Skill metadata and definition validation hardening

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Plugins:** Adapter v0.1.2 / Definitions v0.2.1  
**Status:** Source regression passed; actual MZ recheck pending

## Install

Replace only:
- `js/plugins/CC_SkillDatabaseAdapter.js` with v0.1.2.
- `js/plugins/CC_BattleSkillDefinitions.js` with v0.2.1.

Keep plugin positions #1–#18, plugin parameters, native Skill IDs, Actor Note assignments, data JSON and all other plugins unchanged. The two plugins retain positions #14 and #17.

## Positive checks

1. Start MZ and open a battle. Confirm no new console errors.
2. Run:
   ```js
   CC_SkillDatabaseAdapter.diagnostics()
   CC_BattleSkillDefinitions.diagnostics()
   CC_ActorSkillKit.diagnostics()
   CC_ActorSkillExecution.diagnostics()
   ```
3. Confirm Adapter diagnostics report version `0.1.2`, six mapped keys, no duplicate keys, and no invalid Skill IDs.
4. Confirm Definitions diagnostics report version `0.2.1`, `state: "ready"`, six definitions, six of six legacy mappings covered, five of five configured assignments covered, zero errors, zero warnings and `issues: []`.
5. Confirm Reid's slot identities remain Concentration (162) / Break Arrow (161) / Arrow Rain (163). Verify compact labels, native database icons, full native Skill names and descriptions.
6. Verify Priscilla / Actor 2 Fire Slash (164) and Michelle / Actor 4 Arcane Nova (167) retain their existing presentation and behavior.
7. Confirm empty Actor slots remain empty, and the Guard definition (168) remains unassigned.
8. Complete a battle and return to the map. Confirm no changes to Mana, cooldown, target acquisition, damage, criticals, popups, status effects, progression, or Actor-sheet animation mapping.

## Source-level negative fixtures already exercised

The validator must remain not-ready for: Skill Kit readiness failure, mapping API exception, non-array mapping data, duplicate Skill ID or legacy key mapping, definition/mapping mismatch, configured-kit API exception, malformed configured Actor/slot shape, wrong declared slot number, absent assigned definition, and Actor-slot legacy-key mismatch.

The adapter must not index a database Skill record if its `id` differs from its array index. Duplicate Note-tag mappings remain rejected.

## Acceptance

Record the four diagnostics objects and verify the complete positive checklist before treating v0.1.2 / v0.2.1 as MZ-confirmed. A successful source harness or JavaScript parse does not replace this Playtest.
