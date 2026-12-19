# Changelog — Actor Skill Execution v0.1.1

**Milestone:** M4C1.1 — Host scene hook correction  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Status:** Source syntax and harness PASS; actual MZ 1.8.0 Playtest pending  
**Date:** 2026-12-19

## Why this patch exists

The user's MZ diagnostics for v0.1.0 showed that the Actor Skill Kit and battle definitions resolved five assigned slots, but the plugin reported:

`scene-hook-unavailable: Scene_Battle.getSkillSlotConfig is unavailable`

Inspection of the actual project core showed that the prototype battle engine is exported as `Scene_CCPrototype`, a `Scene_Base` child. It is not RPG Maker's native `Scene_Battle`. Existing battle integration plugins also attach to `Scene_CCPrototype.prototype`.

## Changes from v0.1.0

- Replaced the incorrect `window.Scene_Battle` target with `window.Scene_CCPrototype`.
- Installs the wrapper on `Scene_CCPrototype.prototype.getSkillSlotConfig`.
- Leaves native RPG Maker `Scene_Battle` untouched.
- Adds explicit `sceneHookInstalled`, `dependenciesReady` and `hookTarget` diagnostics.
- Tightens `isReady()`: it returns true only when both data dependencies are ready and the real prototype-battle scene hook is installed.
- Keeps `CC_Prototype.js`, Actor Skill Kit, Battle Skill Definitions, the existing effect executor and plugin positions #1–#17 unchanged.

## Validation

- JavaScript syntax compilation: PASS.
- Focused mock-MZ harness: **16 / 16 assertions passed**.
- Verified the new hook is on `Scene_CCPrototype` and not native `Scene_Battle`.
- Verified readiness is false when the host scene is missing, while dependency readiness is reported separately.
- Verified Actor 1 slot order 162 / 163 / 161, Actor 2 slot 164, Actor 4 slot 167.
- Verified the five assigned definitions resolve with the correct native Skill identity, Mana costs and cooldowns.
- Verified configured empty slots remain empty.
- Verified an unconfigured KNIGHT keeps the existing prototype Guard fallback.
- Verified missing definitions fail closed and the original `activateSkill()` path is untouched.
- Final harness diagnostic: three configured Actors, five assigned slots, five resolved slots, scene hook installed, no issues.

These are source/harness checks only. Actual RPG Maker MZ 1.8.0 runtime validation is pending.

## Install

Replace `CC_ActorSkillExecution.js` with v0.1.1 in `js/plugins/`. Keep it at plugin #18, immediately after Battle Skill Definitions #17. Do not reorder plugins #1–#17.

See [Playtest checklist v0.1.1](PLAYTEST_ACTOR_SKILL_EXECUTION_0.1.1.md).
