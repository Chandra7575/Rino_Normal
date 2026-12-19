# Changelog — Actor Skill Execution v0.1.0

**Milestone:** M4C1 — Actor-owned active-slot binding  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Status:** Source implementation and focused harness passed; actual MZ 1.8.0 Playtest pending  
**Date:** 2026-12-19

## Summary

Added optional plugin #18, `CC_ActorSkillExecution.js`, to connect each configured Database Bridge Actor ID to the three Skill ID slots resolved by `CC_ActorSkillKit.js` and the validated definition records loaded by `CC_BattleSkillDefinitions.js`.

This is the first live battle-facing bridge for the Actor-owned kits. It changes the source of slot metadata while deliberately retaining the current combat executor as a compatibility layer.

## Changes

- Reads `unit.databaseActorId` assigned by Database Bridge; does not infer identity from Class name.
- Reads the configured Actor's ordered `activeSlots` from `CC_ActorSkillKit`.
- Resolves each occupied Skill ID through `CC_BattleSkillDefinitions.getDefinition()`.
- Supplies native Skill ID, name, icon, description, Mana cost, cooldown, target type, damage value, definition effects, Auto Skill metadata and presentation metadata to the existing skill-slot consumer.
- Uses a per-Actor / per-slot / Skill-ID cache so the battle update loop does not rebuild the configured Actor index or normalized slot config each frame.
- A configured Actor's explicitly empty slot returns `null`; it does not fall back to that Actor's Class skill.
- Actors outside configured Database Bridge slots continue to use the current prototype class-based slot fallback.
- Exposes `CC_ActorSkillExecution.isReady()`, `getActorSlotConfig(actorId, zeroBasedSlot)` and `diagnostics()`.

## Compatibility boundary

This milestone does **not** yet replace the existing class-based skill effect executor. The currently configured kits intentionally retain the established compatible combinations:

- Actor 1 / ARCHER: Concentration, Arrow Rain, Break Arrow.
- Actor 2 / WARRIOR: Fire Slash.
- Actor 4 / MAGE: Arcane Nova.

Guard remains unassigned. Effect dispatch, effect-target geometry, status and buff/debuff application, Guard chain handling, generic Auto Skill evaluation, progression and save migration remain later M4/M5 work. Do not assign a skill to a different Combat Archetype until generic effect dispatch is implemented and tested.

No files in the existing plugin positions #1–#17 are modified by this milestone. The new plugin is installed at #18.

## Validation performed

- JavaScript syntax compilation passed.
- Focused mock-MZ harness: 16 assertions passed.
- Verified Actor 1 resolves IDs 162 / 163 / 161 in exact slot order.
- Verified Actor 2 resolves ID 164 and slots 2–3 remain empty.
- Verified Actor 4 resolves ID 167 and slots 2–3 remain empty.
- Verified definition Mana costs and cooldowns are read from the versioned definitions.
- Verified native Skill name, icon and description are attached.
- Verified an unconfigured Actor still receives the original prototype class fallback.
- Verified diagnostic/helper access does not contaminate cached battle UI metadata.
- Verified a missing definition fails closed for a configured Actor instead of falling back to a Class skill.
- Verified temporarily unavailable dependencies retain the legacy fallback until the resolver can initialize.
- Verified the plugin does not wrap or alter `activateSkill()`.
- Verified the slot hook is installed on the actual `Scene_CCPrototype` class, not RPG Maker's native `Scene_Battle`.
- Verified `isReady()` is false when the host scene hook is missing; diagnostics separately report dependency readiness and hook installation.
- Harness diagnostics: 3 configured Actors, 5 assigned slots, 5 resolved slots, no issues.

These are source-level harness checks, not confirmation from the user's RPG Maker MZ editor. The Playtest checklist remains required.

## Integration correction found during MZ diagnostics

The first MZ diagnostic correctly reported `scene-hook-unavailable`: the initial candidate looked for RPG Maker's native `Scene_Battle`, while this project runs its prototype battle engine through the exported `Scene_CCPrototype` class. Other battle integration plugins use that same class. The hook now wraps `Scene_CCPrototype.prototype.getSkillSlotConfig`.

The readiness API has also been tightened. `isReady()` now requires both dependencies and the scene hook to be ready. Diagnostics include `dependenciesReady`, `sceneHookInstalled` and `hookTarget`, so a loaded definition cache cannot be mistaken for an installed battle integration.

The corrected source passed 16 focused assertions, including a negative fixture where the host scene is missing. Actual RPG Maker MZ 1.8.0 validation remains pending.

## Installation

Copy `project/js/plugins/CC_ActorSkillExecution.js` to the MZ project's `js/plugins/` folder. Enable it immediately after `CC_BattleSkillDefinitions.js` #17 as optional plugin #18. Keep all existing plugin positions #1–#17 unchanged.

See [the Playtest checklist](PLAYTEST_ACTOR_SKILL_EXECUTION_0.1.0.md).
