# Battle Skill Definition Schema v1

**Milestone:** M4A / M4B  
**Engine:** RPG Maker MZ 1.8.0  
**Branch:** feature/rpgmaker-class-role-integration  
**Status:** Source implementation and focused loader harness passed; actual MZ Playtest pending  
**Revision:** 2026-12-19

## Purpose and ownership

The custom definition file is the tactical behavior source for a native RPG Maker Skill ID. It does not replace the native Skill record.

- RPG Maker $dataSkills owns the native Skill ID, name, icon and description.
- Actor Notes assign Skill IDs to three fixed active slots.
- This file defines tactical Mana, cooldown, targeting, ordered effects, Auto Skill policy and presentation cues.
- Combat Archetype continues to own movement, position, range and animation compatibility. It does not select a Skill's effect.
- Strategic Role and Attribute do not implicitly unlock or rewrite a skill.

The file is data/CC_BattleSkillDefinitions.json, stored in the repository at project/data/CC_BattleSkillDefinitions.json. Definitions are keyed by the actual local RPG Maker Skill ID. Display names and descriptions are not duplicated.

## Root schema

schemaVersion is currently 1. definitionSet must be cc-battle-skill-definitions. skills is an object whose keys are canonical positive decimal Skill IDs. A definition requires:

- legacyBattleKey: temporary compatibility key for the existing class-based skill and progression code.
- manaCost: non-negative integer using the custom universal Mana pool.
- cooldownSeconds: non-negative seconds, independently tracked by Actor slot.
- targeting: target type, primary-target acquisition and effect-target geometry.
- impactArea: optional projectile impact behavior (spreadOnly or damageArea); this does not replace targeting or direct-effect AoE selection.
- executionTiming: optional ordered-effect callback timing. Schema v1 currently accepts `{ mode: "skillFrame", frame: integer }` for damage / protection effect sequences.
- effects: ordered list of registered effect types.
- autoUse: enable flag, priority and a validated condition expression.
- presentation: optional action cue plus an optional vfxPreset identifier. The VFX engine resolves the identifier against data/CC_BattleVFXPresets.json; presentation changes are visual-only and do not alter ordered gameplay effects.

### Visual effect presets

presentation.vfxPreset is an optional identifier for the shared CC_BattleVFX.js renderer. The ID must match the form /^[A-Za-z][A-Za-z0-9_]*$/ and resolve to a preset in data/CC_BattleVFXPresets.json. The skill-definition validator checks identifier shape; the VFX engine loads and validates the preset library at runtime.

A preset defines reusable visual components and an ordered list of completed animation-frame events. Supported event actions are start, stop and play. Events fire once after the corresponding attack / skill frame has remained visible for its full configured duration. A skill without vfxPreset creates no VFX. The presentation layer does not change target selection, damage, buffs, Mana, cooldowns, skill execution or the selective projectile release callbacks.

Fire Slash / Skill ID 164 is the first preset consumer: its presentation.vfxPreset is fiery_slash. Charge, slash and impact event frames are stored in the preset JSON, not in Actor-specific JavaScript.

The definition loader does not read or activate native MP / TP costs, damage formulas, scopes, occasions, learned-skill restrictions or Game_Action.

## Targeting

Supported target types: self, singleEnemy, multipleEnemies, singleAlly, allAllies.

Primary target modes in schema v1:

- source: the acting unit itself, for self-targeting effects.
- frontmostValidInActorStrikeRange: current manual-focus target when valid; otherwise the eligible enemy furthest toward the allied base (greatest leading edge) inside the Actor's strike range. Equal forward progress is broken by Actor-to-enemy distance, then stable enemy-array order.
- nearestValidInActorStrikeRange: legacy-compatible selector retained for older definitions; current automatic target acquisition uses the frontmost policy.
- selectedAlly: waits for the player to click a living deployed ally; the queue locks that exact Actor and does not acquire an enemy or silently substitute another ally.
- lowestHpAlly: automatically selects the living deployed ally with the lowest current HP value (`hp`). The acting Actor is included in the candidate set. Equal current-HP values keep deployed-party order; defeated, entering, or invalid-HP units are ignored. The queue re-evaluates the recipient before activation, so HP changes while queued can change the selected ally.

Manual focus and a locked queued command remain higher priority than automatic acquisition. Multi-target effects still receive the complete valid target set; only primary target and projectile assignment order change.

Effect target modes:

- primaryTarget: only the selected primary target.
- allValidInActorStrikeRange: all legal targets returned by the Actor's existing strike-range query. Optional manualFocusPolicy can preserve the current behavior of restricting the set to a valid manual-focus target; the Volley definition uses restrictToFocusedTargetWhenValid.
- areaAroundPrimary: a geometric area around the selected primary enemy. maxDistancePx is measured in battlefield pixels; optional maxRowDistance constrains row distance.
- allAlliesInSameLane: every living ally in the acting unit's lane, including the source.
- allAlliesWithinRange: every living, non-entering deployed ally within the effect's `rangePx` of the acting unit; includes the source if in range.

An effect may use a selector independent of the general damage selector. Mage Nova demonstrates this: its damage area uses a 125-pixel radius without a row restriction, while Burn and SPD DOWN use the same radius with a one-row restriction. This records the existing difference between the damage and secondary-effect geometry. Sword of Phoenix / Skill ID 166 now uses that same 125 px `areaAroundPrimary` damage geometry; its primary target must still be acquired through Saren's WARRIOR strike range.

### Protection / physical barrier effect

Schema v1 supports the `protection` effect for Shizuru's finite-capacity `physicalBarrier` mode. The target selector may be either:

- `allAlliesWithinRange` with a positive `rangePx`: every living deployed ally inside the source's range, including the source if in range. This is used by Protection / Skill 168.
- `source` without `rangePx`: only the acting Actor. This is used by Sacred Punish / Skill 169.

Both forms require `durationSeconds` and `barrier: { mode: "sourceMaxHpPercent", basePercent, skillLevelBonusPercent }`. Capacity is `source Max HP × basePercent × [1 + (Skill Level − 1) × skillLevelBonusPercent / 100]`. Each target stores its own capacity and remaining duration. Reapplication replaces / refreshes rather than stacks. Physical hits consume capacity after DEF / DMG RES processing; magical hits and Poison / Burn ticks bypass it. Skill Chain does not change barrier capacity or duration.

## Projectile impact areas

The optional top-level `impactArea` property configures projectile scatter and per-impact damage. It is additive to schemaVersion 1 and is validated by `CC_BattleSkillDefinitions.js` v0.2.3. Skills without this property retain their existing behavior.

Supported modes:

- `spreadOnly`: `shape: "ellipse"`; `radiusX` and `radiusY` define maximum horizontal / vertical visual scatter in battlefield pixels. Optional footprint scaling derives each radius from the assigned enemy's dimensions. The projectile damages only its assigned target.
- `damageArea`: each projectile impact independently checks all valid enemy footprints against its configured circle / ellipse. `shape: "circle"` requires a positive `radiusPx`; `shape: "ellipse"` requires positive `radiusX` and `radiusY`. `targetPolicy`, when present, must be `allValidEnemies`. Each enemy hit by an impact receives one normal damage event and popup; separate arrows can hit the same enemy again.
- Circular damage areas may also specify `scatterRadiusCells`. This distributes projectile landing points inside a circular disk around each assigned target, with a radius equal to `scatterRadiusCells × scene._layout.cellWidth`. It is independent of `radiusPx`, which remains the collision radius around each individual landing point.

The modes are mutually exclusive within one `impactArea` object. A future projectile skill can select either mode in its own definition and pass that definition to `Scene_CCPrototype.launchArrowProjectile(..., { impactArea: definition.impactArea })`. A projectile skill that uses the actor-skill execution queue must pass the same optional configuration into its queue method. The runtime resolves area damage against currently active, living, non-entering enemies; it does not change the projectile's original assigned target or cause a projectile with an invalid assigned target to retarget.

**Current Arrow Rain configuration:** Skill ID 163 uses `damageArea` / circle with `scatterRadiusCells: 1.5` and `radiusPx: 26`. The 10 arrows are distributed around each round-robin assigned target inside a disk whose radius is 1.5 live battlefield cell widths. A translucent orange circle shows that scatter disk. When an arrow lands, each valid enemy whose visible footprint intersects its 26-pixel impact circle receives one 34-damage event and popup. If multiple arrows hit the same enemy, each impact is counted separately.

This projectile impact setting is distinct from direct damage targeting. For a non-projectile skill, `targeting.effectTargets.mode: "areaAroundPrimary"` continues to define the set of enemies receiving a direct AoE effect through `maxDistancePx` and optional `maxRowDistance`.

### Formula-owned current HP scaling

A formula damage power may optionally include `skillLevelScaling: false` when level growth is handled elsewhere. When omitted or true, the current formula level factor is 1 + 0.10 × (Skill Level − 1).

Formula powers may also include optional `currentHpScaling: { mode: "missingHpBonus", maxBonusAtkMultiplier: number }` (maximum coefficient bonus 0–3). The runtime adds `maxBonusAtkMultiplier × (1 − currentHP / maxHP)` to the formula's base `atkMultiplier`. The term is recalculated from the source Actor's current HP for each damage packet; definitions without this property retain the standard formula. Sword of Phoenix / Skill ID 166 is the first consumer.

## Ordered effects

Schema v1 registers these effect families:

| Type | Current contract |
|---|---|
| damage | Flat custom damage, applied through the existing damage pipeline; element defaults to source. |
| status | Poison or Burn with per-target chance, duration, tick interval and max-HP damage rate. |
| buff | Existing supported ATK UP effect. |
| debuff | Existing supported SPD DOWN effect. |
| cooldownReduction | Reduce a deployed ally's remaining Ultimate (Slot 3) cooldown by a fixed number of seconds. |
| protection | Actor-owned finite-capacity physical barrier with duration and source-Max-HP scaling. |
| heal | Single-target HP recovery from a bounded Effective-ATK formula, with optional Skill Level scaling. |
| visualOnly | Presentation-only success action for an explicit `castingPreview`; it does not run a damage / healing operation or mutate HP. |

A `heal` effect uses `targetSelector: "primaryTarget"` and a `power` object with `mode: "formula"`, bounded `atkMultiplier` (0–3), non-negative `flatPower` (0–10,000), and optional boolean `skillLevelScaling`. The runtime uses the shared Effective ATK calculation; it does not apply enemy DEF, damage variance, Critical or Skill Chain. Recovery caps at target Max HP and cannot revive defeated allies. A target already at Max HP is rejected before Mana / cooldown is committed.

Effects execute in their declared order in the current executor. skipIfBattleResult: true records existing behavior where a secondary effect is not applied after the damage effect has already ended the battle. rollMode: independentPerTarget records that each eligible target receives its own chance roll.

Status damage rates are fractions of maximum HP: 0.03 means 3%. Plugin Manager overrides are preserved using explicit parameter references. A percentToFraction transform converts the existing whole-percent status parameter into the fraction expected by the status API. Other parameter references read their named Plugin Manager setting without changing the stored fallback.

The loader validates plugin/name references but does not yet resolve or execute them. Runtime resolution belongs to the M4 effect executor.

### Cooldown reduction target selector

`nearestAllyWithUltimateCooldown` selects the nearest other living, deployed ally who has an active non-passive Slot 3 skill with a positive remaining cooldown. Distance uses current battlefield coordinates; stable deployed-party order breaks exact ties. The selector returns no target when no ally qualifies, so activation fails without spending Mana or starting the skill cooldown.

A `cooldownReduction` effect requires `targetSelector: "nearestAllyWithUltimateCooldown"` and a positive `seconds` value no greater than 10. The executor clamps the target's Slot 3 timer to zero; Slots 1 and 2 are never changed.

## Auto Skill policy

autoUse is data-owned per skill. Its condition expression supports nested non-empty all and any groups and the following typed leaves:

- manaAtLeast, hasPrimaryTarget, targetCountAtLeast
- autoStrategyIs (balanced or aggressive)
- bossInActorStrikeRange
- targetHpAtMost, targetHpFractionAtMost
- targetWithinBaseDistancePx
- pendingTelegraphThreatensSourceLane
- threatenedAllyGuardRemainingAtMostSeconds
- allyGuardRemainingAtMostSeconds
- enemyThreatensSourceLane

Conditions are declarative data only. No JSON condition can execute JavaScript or evaluate arbitrary formulas. The loader validates the condition tree and value types; the M4 Auto Skill executor will interpret it.

## Historical initial definition set — superseded by the current Actor-owned mappings

These IDs and native names were read from the user's actual RPG Maker database and confirmed during M3:

| Skill ID | Native Skill name | Legacy key | Mana | Cooldown |
|---:|---|---|---:|---:|
| 161 | Break Arrow | archerArrowStorm | 2 | 14s |
| 162 | Concentration | archerVolley | 1 | 8s |
| 163 | Arrow Rain | archerPiercingShot | 1 | 10s |
| 164 | Fire Slash | warriorPowerSlash | 1 | 7s |
| 165 | Elegant Air | warriorElegantAir | 0 | 18s |
| 166 | Sword of Phoenix | warriorSwordOfPhoenix | 2 | 22s |
| 167 | Arcane Nova | mageNova | 1 | 10s |
| 168 | Guard | knightGuard | 1 | 12s |
| 169 | Saint Heal | knightSaintHeal | Preview only | Preview only |

Historical state only: Guard / Skill ID 168 and Saint Heal / Skill ID 169 were the initial assignments. The accepted Skill ID migration moved Saint Heal to 167; the current Protection candidate now uses Skill 168. Its recipient is selected automatically with `lowestHpAlly`; the preview does not restore HP, and its zero Mana / cooldown values are temporary activation-test placeholders. Sword of Phoenix / Skill ID 166 remains assigned to Saren / Actor 2 / Slot 3 through the checked-in Actor Note.

### Legacy effect contract captured

- Fire Slash: 52 flat single-target damage, followed by ATK UP using existing Plugin Manager settings (default 20% for 4 seconds).
- Guard: 50% same-lane damage reduction for 5 seconds; the existing chain step adds the configured extra Guard duration (default 0.5 seconds per subsequent chain step).
- Concentration: 26 flat damage to all valid enemies in Actor strike range; 25% independent per-target Poison chance.
- Arrow Rain: 52 flat single-target damage.
- Break Arrow: 34 flat damage to targets within 125 pixels of the primary target and at most one row away.
- Arcane Nova: 38 flat damage within 125 pixels of the primary target. Burn and SPD DOWN each roll independently at 25% by default against the narrower one-row secondary-effect area. Existing Plugin Manager values remain authoritative overrides.

**Poison behavior note:** the old Status Effects wrapper currently checks only unit.className === ARCHER, so it can apply Poison after any of the three Archer skills. The documentation and intended skill identity specify Volley / Concentration only. Schema v1 encodes Poison on Skill ID 162 only. The live behavior remains unchanged until the M4 execution migration; M4C/M4D must remove the old class-based secondary-effect hook when the data-driven effect handler replaces it.

## Loader and validation

Optional plugin #17, CC_BattleSkillDefinitions.js, loads this file and exposes:

- CC_BattleSkillDefinitions.isReady()
- CC_BattleSkillDefinitions.getDefinition(skillId)
- CC_BattleSkillDefinitions.getDefinitions()
- CC_BattleSkillDefinitions.diagnostics()

Validation includes schema version, canonical ID keys, native $dataSkills records, costs, cooldowns, target modes, effect fields, plugin parameter references, Auto Skill condition trees, duplicate legacy keys, six legacy mappings and every occupied configured Actor slot. Definitions are deeply frozen after validation.

If the file, a database record, a mapping or a configured-slot definition is invalid, the loader reports errors and exposes no ready definition set. It does not block boot or modify current battle execution.

## Frame-timed ordered effects

An optional `executionTiming` object supports `{ mode: "skillFrame", frame: N }`, where `N` is a one-based Actor skill animation frame (1–60). The executor queues the skill's validated damage and protection actions as one ordered impact group, then dispatches them through the shared completed-frame callback. The configured frame is the visible frame associated with the hit; the callback threshold is the preceding completed frame, so damage is committed immediately before the configured frame appears. Mana and the slot cooldown are committed once on activation. If the skill clip completes or is interrupted before the callback, the pending group is discarded and the committed resources are not refunded. If an Actor animation queue cannot be established, the executor retains its immediate-effect compatibility path. VFX frame events remain separate from gameplay timing.

## Current Shizuru definitions

| Skill ID | Actor / Slot | Name | Mana | Cooldown | Ordered effect contract |
|---:|---|---|---:|---:|---|
| 167 | Shizuru / Slot 1 | Saint Heal | 1 | 10s | ATK-scaled healing to the living deployed ally with the lowest HP percentage |
| 168 | Shizuru / Slot 2 | Protection | 1 | 12s | 8% source Max HP physical barriers to living allies within 150px for 12s; +10% relative potency per level |
| 169 | Shizuru / Slot 3 | Sacred Punish | 2 | 20s | 2.20× Effective ATK physical damage to one frontmost valid enemy, then a 12% source Max HP barrier on Shizuru for 10s; +10% relative growth per level |

Sacred Punish uses `executionTiming: { mode: "skillFrame", frame: 10 }` as the initial source candidate. Its Slot 3 atlas has 30 frames; frame 10 must be confirmed as the correct impact frame in RPG Maker MZ 1.8.0. Its personal barrier uses `targetSelector: "source"` and replaces Shizuru's current barrier; Protection barriers on other allies remain untouched.

## Current implementation boundary

The current definition set contains Skill IDs 161–169 (nine definitions). Loader v0.3.4 validates source-only and ranged physical barriers plus the optional `executionTiming` metadata. Actor Skill Execution v0.5.10 supports frame-timed ordered damage / protection actions. Actual RPG Maker MZ 1.8.0 visual, timing, damage, barrier lifecycle and regression acceptance remains pending.

## Historical M4A / M4B implementation boundary

M4A definitions and M4B loader/validator are implemented in source. The focused harness passed valid loading and fail-closed cases. Actual RPG Maker MZ 1.8.0 Playtest remains pending. The new file is not connected to CC_Prototype.activateSkill() yet; the old class-based execution continues to run until M4C is separately implemented and tested.
