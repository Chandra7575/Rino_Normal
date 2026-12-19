# M4C3 Playtest — Generic Area Damage Pilot

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Milestone:** M4C3  
**Status:** Awaiting actual MZ Playtest  
**Date:** 2026-12-19

## 1. Replace two plugin files

Replace these files from the development branch:

| Position | Plugin | Required version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | v0.9.9.74 |
| #18 | `CC_ActorSkillExecution.js` | v0.3.0 |

Keep `CC_StatusEffects.js` v0.7.2 from the confirmed M4C2 test. Keep all other plugins, plugin positions, `data/CC_BattleSkillDefinitions.json`, database records, Actor assignments, and save data unchanged.

Plugin order remains exactly the same. Do not disable the legacy executor or change skill definitions / note tags.

## 2. F8 readiness diagnostics

Run:

```js
CC_ActorSkillExecution.version
CC_ActorSkillExecution.isReady()
CC_ActorSkillExecution.diagnostics()
```

Expected:
- `version: "0.3.0"`
- `ready: true`
- `dependenciesReady: true`
- `sceneHookInstalled: true`
- `executionHookInstalled: true`
- `hookTarget: "Scene_CCPrototype.getSkillSlotConfig"`
- `executionHookTarget: "Scene_CCPrototype.executeActorOwnedSkillDefinition"`
- `genericExecutionMode: "singleAndAreaFlatDamage"`
- `configuredActorCount: 3`
- `assignedSlotCount: 5`
- `resolvedSlotCount: 5`
- `issues: []`

Expected Actor assignments remain Reid / Actor 1 (3/3), Priscilla / Actor 2 (1/1), Michelle / Actor 4 (1/1).

## 3. Primary pilot — Reid / Break Arrow

Break Arrow is Reid / Actor 1's **third skill slot** (zero-based slot index 2), native Skill ID 161.

Its existing definition is authoritative:
- Mana: 2
- Cooldown: 14 seconds
- Base power: 34 flat damage
- Primary: nearest valid enemy in Reid's strike range
- Effect area: within 125 px of that primary target using the existing `enemyAreaDistance()` calculation, and no more than one row away using `enemyRowDistance()`

Test in battle with a cluster containing several enemies:

1. Activate Break Arrow manually.
2. Confirm the selected primary enemy and the affected group match the old Break Arrow / Arrow Storm area behavior.
3. Confirm enemies outside the 125 px area limit are not hit.
4. Confirm enemies more than one row away are not hit, even if they are horizontally close.
5. Confirm dead, inactive and entering enemies are excluded.
6. Confirm each eligible target receives one hit of the expected progression-resolved damage.
7. Confirm Mana is spent once for the whole cast, not once per target.
8. Confirm the activated slot receives a 14-second cooldown.
9. Confirm the normal Actor Animation skill clip plays.
10. Confirm normal damage popups and the existing Critical / Skill Chain / ATK / DEF / defeat / Mana-on-kill path continue to work.

The schema base power is 34. Actor skill level / passive ATK may increase resolved damage; Critical and Chain can also alter actual damage. Use surviving targets to inspect the base Mana cost because kills may grant Mana through the existing Mana-on-kill behavior.

## 4. Manual target and Auto Skill

- With a valid manual focus target, confirm that target is used as the area center while other enemies are evaluated against the same area boundaries.
- Without manual focus, confirm the nearest valid in-range enemy is selected as the area center.
- The existing class-based Auto Skill logic remains unchanged. When its Arrow Storm / Break Arrow threshold selects slot 3, the cast should use the same generic area executor.
- Confirm that Auto Skill does not make a second legacy damage pass after generic execution succeeds.

## 5. Existing M4C2 single-target regression

Re-test Arrow Rain / Skill ID 163 (Reid's second slot):
- one primary enemy is hit once;
- one Mana is spent;
- cooldown remains 10 seconds;
- damage scaling and popup behavior remain correct;
- the generic single-target path remains active.

## 6. Legacy fallback regression

These skills are still expected to use the legacy executor:
- Concentration / Skill ID 162
- Priscilla's Fire Slash / Skill ID 164
- Michelle's Arcane Nova / Skill ID 167
- Unassigned KNIGHT prototype Guard fallback / Skill ID 168

Check target selection, Mana, cooldowns, damage, Poison / Burn, ATK UP, SPD DOWN, Guard, Skill Chain, popups and animation.

Arrow Rain and Break Arrow must not receive Poison merely because Reid is an ARCHER. Concentration remains Poison-eligible and Arcane Nova remains Burn-eligible from the M4C2 status-key correction.

## 7. Battle regression

Test at least one normal battle and one boss battle. Check:
- manual targeting and target lock;
- Auto Battle and Auto Skill;
- movement / action locks and Saren's melee pursuit;
- Critical and Skill Chain;
- per-target damage popups;
- status effects and buff/debuff effects;
- Guard / damage mitigation;
- Mana-on-kill and battle-result transitions;
- F8 console for errors.

## 8. Report

Send:
1. Full `CC_ActorSkillExecution.diagnostics()` output.
2. Whether Break Arrow hits the expected enemies with the 125 px / one-row limits.
3. Whether Mana is spent once and the cooldown is 14 seconds.
4. Whether Arrow Rain still works as the M4C2 single-target pilot.
5. Any console errors or regressions in the legacy skills.

M4C3 remains pending until the user confirms the actual MZ test.
