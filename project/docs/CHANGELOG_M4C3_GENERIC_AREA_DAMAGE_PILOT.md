# M4C3 Changelog — Generic Area Damage Pilot

**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Date:** 2026-12-19  
**Status:** Source syntax PASS; focused harness PASS (16/16); actual MZ Playtest pending

## Scope

M4C3 extends the M4C2 generic direct-damage executor to support one flat direct-damage effect against an area around a validated primary target. The pilot is **Reid / Actor 1 / Break Arrow / native Skill ID 161 / `archerArrowStorm`**.

Two JavaScript files changed:

| Plugin position | File | Version | Change |
|---:|---|---:|---|
| #1 | `CC_Prototype.js` | v0.9.9.74 | Updates the existing opt-in handoff release version; activation call structure and legacy fallback remain unchanged. |
| #18 | `CC_ActorSkillExecution.js` | v0.3.0 | Extends generic execution to single-target and area flat-damage definitions. |

No plugin positions, database records, Actor assignments, definition JSON, save schema, or native MZ `Game_Action` behavior changed. `CC_StatusEffects.js` remains v0.7.2 from the MZ-confirmed M4C2 update.

## Area contract

The executor recognizes only the following area shape:

- `targeting.type = "multipleEnemies"`
- primary target mode `nearestValidInActorStrikeRange`
- effect-target mode `areaAroundPrimary`
- positive finite `maxDistancePx`
- optional finite nonnegative `maxRowDistance`
- exactly one effect
- effect type `damage`
- target selector `effectTargets`
- power mode `flat`
- element `source`

The current Skill ID 161 definition supplies:
- Mana cost: 2
- Cooldown: 14 seconds
- Base damage: 34
- Area distance limit: 125 px using the existing `enemyAreaDistance()` geometry
- Maximum row distance: 1 using the existing `enemyRowDistance()` geometry

This intentionally matches the legacy Arrow Storm / Break Arrow target selection. It does not invent a new distance formula, broaden manual-focus primary selection, or change the AoE boundary.

## Execution behavior

1. The core's existing activation gates validate the Actor, slot, cooldown, Mana, primary target, action lock and movement state.
2. The generic executor revalidates the primary target against the current in-range candidate set.
3. It resolves all active, living, non-entering enemies that satisfy the definition's area distance and row limits.
4. It spends Mana once for the whole skill.
5. It applies each hit through the existing `damageEnemy()` pipeline. Critical, Skill Chain, ATK / DEF scaling, typed damage popups, HP-cap accuracy, defeat handling and Mana-on-kill remain in that pipeline.
6. It sets the activated slot's cooldown once and refreshes the existing skill UI / HUD / battle result path.
7. If no hit resolves, it refunds the Mana cost and leaves cooldown unchanged.

Progression-resolved `config.damage` is used, preserving existing Skill Progression scaling just as in M4C2.

## Compatibility and fallback

- M4C2 single-target flat damage remains supported.
- Multi-effect definitions, status / buff / debuff / protection effects, unsupported area selectors, non-flat damage and other unrecognized definition shapes return `null` and retain legacy execution.
- A recognized definition with invalid runtime data or no valid target returns `false` and does not fall through to a second legacy hit.
- Other skills are not newly migrated by M4C3.

## Validation

- JavaScript syntax compilation: PASS for `CC_Prototype.js` v0.9.9.74 and `CC_ActorSkillExecution.js` v0.3.0.
- Focused extracted-helper harness: **16 / 16 assertions passed**.
- Verified: exact area distance and row bounds, dead / inactive / entering target exclusion, one Mana payment, one slot cooldown, target-count message, M4C2 single-target compatibility, progression-resolved damage, unsupported multi-effect fallback, invalid-primary safety, no-hit Mana refund, partial-hit success without duplicate fallback, and malformed-area / non-finite-distance fail-closed behavior.
- Actual RPG Maker MZ 1.8.0 Playtest: **pending**. M4C3 must not be marked complete until the dedicated Playtest passes.

See [M4C3 Playtest checklist](PLAYTEST_M4C3_GENERIC_AREA_DAMAGE_PILOT.md).
