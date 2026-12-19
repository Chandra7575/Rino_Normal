# M4C2 Changelog — Generic Single-Target Damage Pilot

**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Date:** 2026-12-19  
**Status:** Source syntax PASS; focused harness PASS (13/13); user-confirmed working in actual MZ 1.8.0 (2026-12-19)

## Scope

M4C2 introduces the first generic Actor-owned effect execution path without replacing the existing class-based battle executor wholesale.

Three JavaScript files changed:

| Plugin position | File | Version | Change |
|---:|---|---:|---|
| #1 | `CC_Prototype.js` | v0.9.9.73 | Adds the opt-in generic execution handoff inside the original `activateSkill()` method. |
| #6 | `CC_StatusEffects.js` | v0.7.2 | Selects Poison / Burn eligibility by resolved skill key rather than broad Class. |
| #18 | `CC_ActorSkillExecution.js` | v0.2.0 | Adds a generic single-target flat-damage executor while retaining Actor-owned slot binding. |

Plugin positions #1–#18 are unchanged. No database, definition JSON, Actor assignment, save schema, or native MZ `Game_Action` behavior changed.

## 1. Core activation handoff — CC_Prototype v0.9.9.73

The core now checks for `config.actorOwnedDefinition === true` after its existing activation gates:
- battle result / unit alive,
- valid slot and action lock,
- slot configuration / passive validation,
- overlap restrictions,
- cooldown and Mana availability,
- valid primary target,
- movement / action restrictions.

It then calls `Scene_CCPrototype.executeActorOwnedSkillDefinition()` when the optional hook is installed.

Return contract:
- `true`: handled successfully; the legacy executor must not run.
- `false`: handled but failed; the legacy executor must not run.
- `null` / `undefined`: unsupported definition; continue through the existing legacy executor.

The callback is inside the original core method. It does not replace `activateSkill()`, so wrappers already installed by Skill Chain, Critical, Damage Popup, Status Effects, Buff/Debuff, Skill Progression and Actor Animation remain in their existing activation call sequence.

## 2. Generic execution pilot — CC_ActorSkillExecution v0.2.0

The generic handler currently accepts only this exact effect shape:

- `targeting.type = "singleEnemy"`
- primary target mode `nearestValidInActorStrikeRange`
- effect target mode `primaryTarget`
- exactly one effect
- effect type `damage`
- target selector `primaryTarget`
- power mode `flat`
- element `source`

The current configured definition matching this contract is **Reid / Actor 1 / Arrow Rain / Skill ID 163 / `archerPiercingShot`**.

Execution behavior:
1. Revalidates the selected target against the scene's current in-range enemy candidate set.
2. Uses the resolved config damage. This intentionally preserves Skill Progression #11's current skill-level and passive-ATK scaling rather than overwriting it with the base schema power.
3. Spends the definition Mana cost exactly once.
4. Calls the existing `Scene_CCPrototype.damageEnemy()` pipeline.
5. Refunds Mana and leaves cooldown unchanged if damage resolution returns false.
6. Sets only the activated slot's cooldown and refreshes the existing skill UI, HUD and battle-result checks.

Because damage goes through `damageEnemy()`, it remains inside the existing ATK / DEF, critical, chain, popup, defeat and Mana-on-kill integrations.

Unsupported definitions return `null` and retain legacy execution. That includes all current AoE / multiple-effect / status / buff / debuff / protection definitions and preserves their behavior until their own migration slices.

Readiness diagnostics now additionally expose:
- `executionHookInstalled`
- `executionHookTarget: "Scene_CCPrototype.executeActorOwnedSkillDefinition"`
- `genericExecutionMode: "singleTargetFlatDamage"`

## 3. Skill-key status eligibility — CC_StatusEffects v0.7.2

The previous Status Effects wrapper selected Poison for every ARCHER skill, even though Poison is intended for Archer Volley / Concentration only.

The wrapper now reads `config.legacyBattleKey` (falling back to `config.effect` for legacy configs):
- `archerVolley`: Poison eligibility.
- `mageNova`: Burn eligibility.
- Other skill keys: no inherited Class-wide Poison / Burn.

This prevents Arrow Rain and Break Arrow from receiving Poison merely because their owner is an ARCHER. Concentration and Arcane Nova retain their configured chance / duration / tick parameters and target geometry.

This is a key-based compatibility correction, not yet a full ordered-definition status executor. The generic Status Effect family migration remains future M4 work.

## 4. Explicitly deferred

This slice does not implement:
- generic AoE / multiple-target target geometry,
- ordered multi-effect composition,
- generic Poison / Burn / buff / debuff dispatch from definition effect arrays,
- generic Guard / protection and Skill Chain classification,
- generic Auto Skill condition evaluation or priorities,
- generic preview rendering,
- Skill Progression save ownership migration (M5),
- cross-archetype assignment testing or new roster Actors.

The existing Auto Skill decision logic is still class-oriented. When its existing Archer execute threshold chooses Arrow Rain, the call to `activateSkill()` reaches the new generic executor; the AI decision itself is not migrated.

## Validation

- JavaScript syntax compilation: PASS for all three changed files.
- Focused extracted-helper harness: **13 / 13 assertions passed**.
- Verified generic single-target damage, one-time Mana cost, slot-specific cooldown, existing damageEnemy handoff, UI / result refresh, progression-scaled damage retention, unsupported multi-effect and AoE fallback, invalid-target resource safety, failed-damage Mana refund, and skill-key Poison / Burn eligibility.
- Actual RPG Maker MZ 1.8.0: **user-confirmed working on 2026-12-19**. The user reported that the M4C2 changes worked in the actual project. No full diagnostics dump or item-by-item checklist results accompanied the confirmation, so this changelog records the user-confirmed outcome without inventing individual measurements.

See [M4C2 Playtest record](PLAYTEST_M4C2_GENERIC_DAMAGE_PILOT.md), including the user's 2026-12-19 confirmation.
