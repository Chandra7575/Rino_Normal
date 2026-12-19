# Playtest — Actor Skill Execution v0.1.0

**Milestone:** M4C1 — Actor-owned active-slot binding  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Status:** Awaiting user Playtest  
**Required plugin position:** #18, after `CC_BattleSkillDefinitions.js` #17

## 1. Install

1. Keep the current confirmed plugin positions #1–#17 unchanged.
2. Copy `CC_ActorSkillExecution.js` into the project's `js/plugins/` directory.
3. Enable it immediately after `CC_BattleSkillDefinitions.js` #17.
4. Keep `CC_ActorSkillKit.js` #16 and `CC_BattleSkillDefinitions.js` #17 enabled.
5. Keep `data/CC_BattleSkillDefinitions.json` in the project's `data/` directory.
6. Launch a battle and open F8 after the database has loaded.

## 2. F8 diagnostics

Run:

```js
CC_ActorSkillExecution.isReady()
CC_ActorSkillExecution.diagnostics()
CC_ActorSkillExecution.getActorSlotConfig(1, 0)
CC_ActorSkillExecution.getActorSlotConfig(1, 1)
CC_ActorSkillExecution.getActorSlotConfig(1, 2)
CC_ActorSkillExecution.getActorSlotConfig(2, 0)
CC_ActorSkillExecution.getActorSlotConfig(2, 1)
CC_ActorSkillExecution.getActorSlotConfig(4, 0)
```

Expected diagnostics:

- `ready: true`
- `dependenciesReady: true`
- `sceneHookInstalled: true`
- `hookTarget: "Scene_CCPrototype.getSkillSlotConfig"`
- `configuredActorCount: 3`
- `assignedSlotCount: 5`
- `resolvedSlotCount: 5`
- Actor 1 has three assigned and three resolved slots.
- Actor 2 has one assigned and one resolved slot.
- Actor 4 has one assigned and one resolved slot.
- `issues: []`

Expected slot identities and tactical values:

| Actor / slot | Skill ID | Native Skill | Mana | Cooldown |
|---|---:|---|---:|---:|
| Actor 1 / 1 | 162 | Concentration | 1 | 8s |
| Actor 1 / 2 | 163 | Arrow Rain | 1 | 10s |
| Actor 1 / 3 | 161 | Break Arrow | 2 | 14s |
| Actor 2 / 1 | 164 | Fire Slash | 1 | 7s |
| Actor 4 / 1 | 167 | Arcane Nova | 1 | 10s |

Actor 2 slots 2–3 and Actor 4 slots 2–3 must return `null`. An empty slot must not display or inherit a Class default.

The corrected plugin binds to the project's actual prototype battle scene, `Scene_CCPrototype`. If `sceneHookInstalled` is false or `issues` contains `scene-hook-unavailable`, the Actor-owned slot override is not installed; do not accept the milestone.

## 3. In-battle regression

Test the existing assigned Actors:

- Reid / Actor 1 / ARCHER: verify the three buttons still correspond to Concentration, Arrow Rain and Break Arrow. Confirm target acquisition, focused-target behavior, Mana spending, individual cooldowns and damage.
- Priscilla / Actor 2 / WARRIOR: verify Fire Slash remains available and applies its existing direct damage / ATK Up behavior.
- Michelle / Actor 4 / MAGE: verify Arcane Nova retains its existing target area, direct damage, Burn and SPD Down behavior.
- Verify all five-hit melee stun resistance, Saren's movement/action locks, animation and damage popups remain unchanged.
- Verify normal enemy, boss, victory and defeat paths.
- Verify an unconfigured prototype KNIGHT still retains the legacy Guard fallback.

## 4. Scope boundary

This release binds Actor-owned slot data to the existing slot consumer. It does not yet make the effect executor independent of Combat Archetype. Keep the configured Actor / skill combinations unchanged during this test. Do not test a cross-archetype Skill assignment yet.

Generic effect dispatch, generic status/buff handling, Guard-by-effect handling and generic Auto Skill conditions are later M4 slices. Progression/save migration remains M5.

## 5. Report

Send the complete output of:

```js
CC_ActorSkillExecution.diagnostics()
```

Also report whether all five assigned skill buttons and the existing battle regression work. The current candidate expects 16 focused mock-MZ source-harness assertions to pass; those checks do not substitute for this Playtest. A zero-error diagnostic does not replace the in-battle checks.
