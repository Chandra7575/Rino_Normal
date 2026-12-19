# Changelog — Skill metadata and definition validation hardening

**Date:** 2026-12-20  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Plugins:** `CC_SkillDatabaseAdapter.js` v0.1.2 / `CC_BattleSkillDefinitions.js` v0.2.1  
**Validation:** Source regression harness and JavaScript syntax checks; actual MZ recheck pending

## CC_SkillDatabaseAdapter v0.1.2

- Updated the plugin help text and displayed version to match the runtime version.
- Resolves compact labels through `legacyBattleKey`, with `effect` retained as the legacy fallback. This keeps labels stable if callers supply both fields.
- Rejects a database Skill record when its `id` is invalid or differs from its `$dataSkills` array index. A malformed record can no longer be exposed as a different Skill ID through its Note tag.
- Installs the metadata wrapper only once, preventing duplicate wrapper chains if the plugin is accidentally loaded twice.
- Adds the runtime version to adapter diagnostics.
- Keeps all six legacy Note-tag keys and the current compact labels: Concentration / CONC, Break Arrow / BREAK, Arrow Rain / RAIN, Fire Slash / SLASH, Guard / GUARD, and Arcane Nova / NOVA.
- Remains a read-only metadata adapter. Actor-owned definitions read native Skill identity directly through `CC_ActorSkillExecution.js` #18; this adapter remains the metadata bridge for legacy/class fallback configurations.

## CC_BattleSkillDefinitions v0.2.1

- Corrected the plugin help/version metadata to v0.2.1.
- Requires `CC_ActorSkillKit.isReady()` to succeed before cross-validation can complete.
- Treats exceptions and invalid return values from legacy-mapping and configured-kit APIs as errors, rather than warnings that could still leave the loader in `ready` state.
- Enforces one-to-one legacy mapping identity: a Skill ID cannot have duplicate mapping records and a legacy battle key cannot belong to multiple Skill IDs.
- Verifies each mapping against the corresponding tactical definition in both directions.
- Verifies each configured Actor entry contains exactly three slot positions; occupied slots must have valid Skill IDs, matching slot numbers and the definition's matching `legacyBattleKey`.
- Preserves schemaVersion 1, all six current definitions, the existing API, immutable definition records, and the existing plugin positions.
- Does not add new effect execution. Plugin #18 remains responsible for runtime execution. Its current generic handler supports ordered flat damage and literal timed `atk_up` / `crit_rate_up` buffs; parameter-backed and other effect families remain on their established compatible legacy paths.

## Regression results

- Valid current data: six definitions, six unique legacy mappings, and five configured Actor assignments.
- Valid cross-check fixture: expected 6/6 mapping coverage and 5/5 assignment coverage.
- Negative fixtures: Actor Skill Kit not ready, readiness exception, mapping read exception, non-array mappings, duplicate Skill ID mapping, duplicate legacy key mapping, mapping/definition mismatch, configured-kit read exception, malformed configured-kit array, wrong declared slot number, missing assigned definition, and Actor-slot legacy-key mismatch.
- Adapter fixtures: all six current Note-tag mappings, current compact labels, `legacyBattleKey`-based lookup, duplicate mappings, multiple keys on one Skill record and Skill ID/index mismatch.
- Both updated JavaScript plugins passed syntax parsing before publication.

## Compatibility

- No slot count, slot meaning, Actor ownership, animation-sheet mapping, class role, Mana/cooldown, damage formula, status tuning or plugin ordering changes.
- The universal contract remains Slot 1 = Normal Skill 1, Slot 2 = Normal Skill 2, Slot 3 = Ultimate; Actor animation remains `skill0`, `skill1`, `skill2`.
- The actual RPG Maker MZ 1.8.0 regression must be rerun with these two updated plugins before runtime acceptance.
