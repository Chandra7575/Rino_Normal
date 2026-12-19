# Playtest — Actor Skill Execution v0.1.1

**Milestone:** M4C1.1 — Host scene hook correction  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Status:** Passed — user-confirmed in actual RPG Maker MZ 1.8.0 on 2026-12-19  
**Required plugin position:** #18, after `CC_BattleSkillDefinitions.js` #17

## 1. Install the corrected file

1. Replace the old `CC_ActorSkillExecution.js` with v0.1.1.
2. Enable it at plugin position #18, immediately after `CC_BattleSkillDefinitions.js` #17.
3. Keep plugin positions #1–#17 unchanged.
4. Keep `CC_ActorSkillKit.js` #16, `CC_BattleSkillDefinitions.js` #17 and `data/CC_BattleSkillDefinitions.json` unchanged.
5. Save Plugin Manager settings and restart Playtest.

The plugin description should now show **v0.1.1**. The corrected host hook is `Scene_CCPrototype.getSkillSlotConfig`, not native `Scene_Battle`.

## 2. F8 diagnostics

Run:

```js
CC_ActorSkillExecution.version
CC_ActorSkillExecution.isReady()
CC_ActorSkillExecution.diagnostics()
```

Expected values:

- `version: "0.1.1"`
- `ready: true`
- `dependenciesReady: true`
- `sceneHookInstalled: true`
- `hookTarget: "Scene_CCPrototype.getSkillSlotConfig"`
- `configuredActorCount: 3`
- `assignedSlotCount: 5`
- `resolvedSlotCount: 5`
- `issues: []`

Actor slot checks:

```js
CC_ActorSkillExecution.getActorSlotConfig(1, 0)
CC_ActorSkillExecution.getActorSlotConfig(1, 1)
CC_ActorSkillExecution.getActorSlotConfig(1, 2)
CC_ActorSkillExecution.getActorSlotConfig(2, 0)
CC_ActorSkillExecution.getActorSlotConfig(2, 1)
CC_ActorSkillExecution.getActorSlotConfig(4, 0)
```

Expected assigned IDs: Actor 1 = 162 / 163 / 161, Actor 2 = 164, Actor 4 = 167. Actor 2's second slot and Actor 4's second slot must return null.

## 3. In-battle regression

- Reid / Actor 1: verify Concentration, Arrow Rain and Break Arrow appear in the expected slots.
- Priscilla / Actor 2: verify Fire Slash appears in slot 1, with slots 2–3 empty.
- Michelle / Actor 4: verify Arcane Nova appears in slot 1, with slots 2–3 empty.
- Check Mana costs, individual cooldowns, target acquisition and existing skill behavior.
- Verify Poison, Burn, ATK UP and SPD DOWN are unchanged.
- Verify criticals, Skill Chain, damage popups, five-hit melee stun resistance, Saren movement/action locks and animation.
- Verify an unconfigured prototype KNIGHT retains the legacy Guard fallback.
- Complete a normal battle and a boss battle; confirm victory/defeat handling and no new console errors.

Do not test cross-archetype skill assignment yet. Generic effect dispatch and generic Auto Skill remain later M4 work.

## 4. Confirmed result — 2026-12-19

The user confirmed that the v0.1.1 integration and in-battle skill behavior work correctly in the actual RPG Maker MZ 1.8.0 project.

Reported diagnostics:
- `version: "0.1.1"`
- `ready: true`
- `dependenciesReady: true`
- `sceneHookInstalled: true`
- `hookTarget: "Scene_CCPrototype.getSkillSlotConfig"`
- `configuredActorCount: 3`
- `assignedSlotCount: 5`
- `resolvedSlotCount: 5`
- `issues: []`

The three resolved Actors were Priscilla / Actor 2 (1/1 slots), Reid / Actor 1 (3/3 slots), and Michelle / Actor 4 (1/1 slots). The diagnostic array order is not significant.

The user reported that all tested skill slots and battle behavior work perfectly. No regression or console error was reported. M4C1.1 is accepted.

This confirms Actor-owned slot binding and its tested integration with the existing battle UI/execution path. It does **not** mean the remaining Class-based effect dispatch, Auto Skill, status/buff/debuff, Guard-chain, preview, or progression paths have already been migrated; those remain later M4/M5 work.
