# M4C2 Playtest — Generic Single-Target Damage Pilot

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Milestone:** M4C2  
**Status:** User-confirmed working in actual RPG Maker MZ 1.8.0  
**Date:** 2026-12-19

## 1. Replace three plugin files

Replace these files from the development branch:

| Position | Plugin | Required version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | v0.9.9.73 |
| #6 | `CC_StatusEffects.js` | v0.7.2 |
| #18 | `CC_ActorSkillExecution.js` | v0.2.0 |

Keep every other plugin, plugin position, `data/CC_BattleSkillDefinitions.json`, Actor / Class / Skill database record, and save file unchanged. Keep Actor Skill Kit #16 and Battle Skill Definitions #17 enabled as before.

Do not remove the legacy class-based executor. This pilot is opt-in and unsupported definitions must continue through that path.

## 2. F8 readiness diagnostics

Run:

```js
CC_ActorSkillExecution.version
CC_ActorSkillExecution.isReady()
CC_ActorSkillExecution.diagnostics()
```

Expected:
- `version: "0.2.0"`
- `ready: true`
- `dependenciesReady: true`
- `sceneHookInstalled: true`
- `executionHookInstalled: true`
- `hookTarget: "Scene_CCPrototype.getSkillSlotConfig"`
- `executionHookTarget: "Scene_CCPrototype.executeActorOwnedSkillDefinition"`
- `genericExecutionMode: "singleTargetFlatDamage"`
- `configuredActorCount: 3`
- `assignedSlotCount: 5`
- `resolvedSlotCount: 5`
- `issues: []`

The resolved Actors should remain Reid / Actor 1 (3/3), Priscilla / Actor 2 (1/1), and Michelle / Actor 4 (1/1).

## 3. Primary pilot — Reid / Arrow Rain

Arrow Rain is Reid / Actor 1's **second skill slot** (zero-based slot index 1), native Skill ID 163.

1. Enter a normal battle with at least one valid enemy in Reid's strike range.
2. Select Reid and activate Arrow Rain manually.
3. Confirm exactly one enemy receives one skill hit.
4. Confirm one Mana is spent when the target survives; the slot cooldown becomes 10 seconds.
5. Confirm the normal Actor Animation skill clip plays.
6. Confirm the hit still uses the standard damage pipeline: ATK / DEF modifiers, Critical, Skill Chain, actual HP-delta damage popup, enemy defeat, Mana-on-kill and battle-result handling.
7. Repeat with an active Skill Chain and, where practical, a critical hit. Final popup damage may exceed the base power due to chain / critical / progression scaling.
8. If the current skill level is above 1 or Reid has passive ATK ranks, expect the existing progression-resolved damage value. The definition's base power is 52; the executor must not overwrite the resolved progression-scaled value.

Use an enemy with enough HP to survive the hit when checking the one-Mana cost. A kill correctly triggers the existing Mana-on-kill reward and changes the net Mana result.

## 4. Target and failure safety

- With no valid target in range, verify the skill waits for a valid target and does not spend Mana or start cooldown.
- If a target becomes invalid before resolution, verify the handler fails without consuming Mana or cooldown.
- Verify the core does not execute a second legacy hit after the generic handler returns true.
- Verify a handled failure does not fall through to legacy execution.

## 5. Status eligibility regression

- Arrow Rain / Skill ID 163 must **not** apply Poison.
- Break Arrow / Skill ID 161 must **not** apply Poison.
- Concentration / Skill ID 162 remains Poison-eligible with the existing configured independent per-target chance, duration, interval and damage rate. A 25% chance means a failed roll is normal.
- Arcane Nova / Skill ID 167 remains Burn-eligible with its existing parameters.
- Other skills must not inherit Poison / Burn solely because their owner is ARCHER / MAGE.

## 6. Legacy fallback regression

These definitions are not supported by the generic pilot and must continue through the legacy executor:

| Actor | Skill | Expected path |
|---|---|---|
| Reid | Concentration (162) | Legacy |
| Reid | Break Arrow (161) | Legacy |
| Priscilla | Fire Slash (164) | Legacy |
| Michelle | Arcane Nova (167) | Legacy |
| Unassigned KNIGHT prototype | Guard fallback | Legacy |

Check their existing target behavior, Mana, cooldown, damage, status, buff / debuff, popup, chain and animation behavior.

## 7. Auto Skill and battle regression

The existing class-based Auto Skill decision logic is not migrated in this milestone. However, when its existing Archer execute condition selects Arrow Rain, that activation should run through the same generic single-target executor as manual activation.

Test at least one normal battle and one boss battle. Confirm no console errors and no regressions to manual targeting, Auto Battle, movement locks, Saren action / movement, criticals, Skill Chain, damage popups, status effects, Guard, and battle result handling.

## 8. Report

Send:
1. Full `CC_ActorSkillExecution.diagnostics()` output.
2. Whether Arrow Rain executes once, spends the correct Mana, applies cooldown and retains the normal animation / damage popup.
3. Whether Arrow Rain and Break Arrow avoid Poison while Concentration and Arcane Nova retain their existing status eligibility.
4. Any console errors or differences in the other four legacy skills.

A passing source harness is not a substitute for an actual MZ Playtest. The user subsequently confirmed that this M4C2 pilot worked in the actual project on 2026-12-19; see the confirmed result above.


## 9. User-confirmed result — 2026-12-19

The user tested the M4C2 source candidate in the actual project and reported: **"worked."** M4C2 is accepted as working in the user's RPG Maker MZ 1.8.0 project.

The confirmation was brief. No full `CC_ActorSkillExecution.diagnostics()` dump or item-by-item checklist results were supplied in the reply, so this record does not assert specific measured damage, critical / chain test outcomes, or a zero-console-error result beyond what was explicitly reported. The source validation record remains 13/13 focused assertions and syntax PASS for all three changed JavaScript files.

M4C2 is accepted as the first working generic single-target flat-damage pilot. The acceptance does not mean the remaining effect families, generic Auto Skill, Guard classification, or progression/save migration are complete.
