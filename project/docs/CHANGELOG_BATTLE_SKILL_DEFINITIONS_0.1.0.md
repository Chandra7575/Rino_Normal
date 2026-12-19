# Changelog — Battle Skill Definitions v0.1.0

**Milestone:** M4A / M4B — definition data and loader  
**Date:** 2026-12-19  
**Branch:** feature/rpgmaker-class-role-integration  
**Status:** Source implementation and focused harness passed; actual MZ 1.8.0 Playtest pending

## Added

- project/data/CC_BattleSkillDefinitions.json, schema v1, with six definitions keyed by confirmed local RPG Maker Skill IDs: 161, 162, 163, 164, 167 and 168.
- project/js/plugins/CC_BattleSkillDefinitions.js v0.1.0, optional plugin #17, immediately after CC_ActorSkillKit.js #16.
- Read-only API: isReady(), getDefinition(), getDefinitions() and diagnostics().
- Fail-closed validation for schema version, definition-set identity, canonical Skill ID keys, native database records, Mana/cooldown values, targeting geometry, ordered effect types, parameter references, Auto Skill condition trees, duplicate legacy keys, M3 legacy mappings and configured Actor slots.
- Deferred validation when the custom JSON arrives before the RPG Maker Skill database is ready.
- Deep-frozen definitions. Invalid definitions are not exposed as ready data.
- Explicit Plugin Manager parameter references, preserving the existing tuning controls for ATK UP, SPD DOWN, Poison, Burn and Guard chain duration.

## Confirmed source-level behavior

The valid fixture loaded six definitions, matched all six current legacy mappings, matched all five occupied configured Actor slots and returned zero warnings/errors. Focused negative fixtures rejected a missing native Skill record, a legacy mapping mismatch, a missing Actor Skill Kit dependency, a missing assigned definition, an unsupported effect roll policy, an unsupported schema version and an invalid negative Mana cost. Deferred validation succeeded once the Skill database became ready. JavaScript syntax compilation passed.

## Audit fixes

- CC_StatusEffects.js exposed API version 0.7.0 despite the plug-in being v0.7.1. The API version now reports 0.7.1.
- CC_BuffDebuff.js exposed API version 0.9.1.2 despite the plug-in being v0.9.1.3. The API version now reports 0.9.1.3.

These are version-reporting fixes only; no status, buff, debuff, damage or timing behavior was changed.

## Important migration finding

The old Status Effects plugin applies its Archer Poison check based on the Actor's ARCHER class, so it currently runs after all three Archer skill slots. The documented skill identity assigns Poison to Archer Volley only. Schema v1 encodes Poison on Skill ID 162 / archerVolley only. This is a known runtime discrepancy to correct as the old class-based status wrapper is replaced during M4C/M4D; the new definition file does not change live combat by itself.

The source audit also found that core execution, target geometry, Auto Skill selection, class-specific buff/debuff hooks and Guard chain classification still depend on tactical Class checks. Those are explicit M4C/M4D tasks, not silently changed in this data-only milestone.

The current Archer Volley target set is also narrowed to the valid manual-focus enemy when one exists, because the legacy candidate helper returns only that enemy. Schema v1 records this with manualFocusPolicy: restrictToFocusedTargetWhenValid rather than silently widening the live skill's manual-focus behavior.

## Compatibility boundary

- No changes to CC_Prototype.js or the current battle execution path.
- No changes to Mana, cooldowns, current targets, damage, Guard, status effects, chain timing, popups, progression or save data.
- No native MZ Game_Action, MP/TP, scope, formula, learning or occasion behavior enabled.
- Plugin positions #1–#16 remain unchanged; #17 is appended.
- M5 still owns saved progression migration from legacy keys to Actor ID + Skill ID.
