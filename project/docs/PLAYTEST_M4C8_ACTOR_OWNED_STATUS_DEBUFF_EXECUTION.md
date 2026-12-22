# M4C8 Playtest — Actor-Owned Ordered Status and Debuff Execution

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Milestone:** M4C8  
**Status:** Awaiting actual MZ Playtest  
**Date:** 2026-12-22

## 1. Replace three plugin files

Replace only these files in the deployed project's `js/plugins/` folder:

| Position | Plugin | Required version |
|---:|---|---:|
| #6 | `CC_StatusEffects.js` | v0.7.4 |
| #8 | `CC_BuffDebuff.js` | v0.9.2.2 |
| #18 | `CC_ActorSkillExecution.js` | v0.4.7 |

Keep all other plugin files, Plugin Manager parameters, plugin positions, `data/CC_BattleSkillDefinitions.json`, Actor Notes, Skill records, database data, save data, animation profiles and projectile assets unchanged. Do not reorder or disable the legacy plugins.

## 2. Readiness diagnostics

Run:

```js
CC_ActorSkillExecution.version
CC_ActorSkillExecution.isReady()
CC_ActorSkillExecution.diagnostics()
CC_StatusEffects.version
CC_BuffDebuff.version
```

Expected:
- Actor Skill Execution version: `0.4.7`
- `ready: true`, `dependenciesReady: true`
- `sceneHookInstalled: true`, `executionHookInstalled: true`
- `genericExecutionMode: "orderedDamageBuffStatusDebuff"`
- Three configured Actors, five assigned and resolved occupied slots
- `issues: []`
- Status Effects version: `0.7.4`
- Buff / Debuff version: `0.9.2.2`

## 3. Primary pilot — Michelle / Arcane Nova / Skill ID 167

Use a cluster with enemies inside the 125 px main damage area and both inside and outside the one-row secondary-effect band.

1. Activate Arcane Nova manually and confirm the selected primary target remains the area center.
2. Confirm the main direct-damage area retains its 125 px limit and damages each eligible enemy once.
3. Confirm Burn and SPD DOWN use the narrower 125 px plus maximum one-row area; enemies outside that row band must not receive either secondary effect.
4. Confirm each eligible enemy rolls Burn chance and SPD DOWN chance independently. Do not expect every target to proc at the default 25% chance.
5. Confirm Burn uses the current `MageBurnChance`, `BurnDuration`, `BurnTickInterval`, and `BurnDamageRate` Plugin Manager values.
6. Confirm SPD DOWN uses the current `MageSkillSlowChance`, `MageSkillSlowPercent`, and `MageSkillSlowDuration` values.
7. Change the Burn and Slow values temporarily in Plugin Manager and confirm the runtime effects follow the configured values rather than the JSON fallback values.
8. Confirm Mana is paid once, the active slot receives one cooldown, and the usual status message / HUD refresh occurs.
9. Confirm a chance miss does not cancel direct damage, refund Mana or prevent the slot cooldown.

## 4. Plugin Manager switches

Test each toggle independently:
- Disable `EnableStatusEffects`: Arcane Nova still damages enemies; Burn is not applied.
- Re-enable status effects, disable `EnableMageSkillSlow`: direct damage and Burn still work; SPD DOWN is not applied.
- Disable the Buff / Debuff master switch: direct damage and enabled Burn remain; SPD DOWN is not applied.
- Restore all switches to their original values after testing.

## 5. Parameter-backed Power Slash / Skill ID 164

1. Activate Priscilla's Power Slash against a valid enemy.
2. Confirm direct damage is applied once.
3. With `EnableWarriorSkillBuff` ON, confirm the source Actor receives ATK UP using the configured `WarriorSkillAtkUpPercent` and `WarriorSkillBuffDuration`.
4. Temporarily change both values and confirm the Actor buff uses the new values.
5. With `EnableWarriorSkillBuff` OFF, confirm damage still works and no ATK UP is applied.
6. Confirm no duplicate Warrior ATK UP is added by the legacy class wrapper.

## 6. Legacy compatibility and existing skills

- Test an unconfigured prototype Mage / Warrior skill, where present, and confirm the legacy wrappers still operate.
- Confirm Concentration / Skill ID 162 still applies its two self-buffs, uses Slot 2 cooldown and does not damage an enemy.
- Confirm Break Arrow / Skill ID 161 keeps its frame-15 projectile, fixed trajectory and existing damage / popup / critical / chain behavior.
- Confirm Arrow Rain / Skill ID 163 keeps its ten projectiles, 3 / 3 / 4 release cadence, per-impact damage / popups, scatter, Mana and cooldown.
- Confirm Guard / Skill ID 168 remains on the existing Guard / protection path; this slice does not migrate Guard chain classification.

## 7. Battle regression

Test at least one normal battle and one boss battle. Check:
- manual targeting, queued target lock and Auto Battle;
- Critical, Skill Chain and typed damage popups;
- Burn ticks, SPD DOWN movement / attack-speed reduction and effect indicators;
- Mana-on-kill, cooldown ownership and result transitions;
- defeated / entering enemies are never given a new status or debuff;
- F8 console has no errors.

## 8. Report

Send:
1. Full `CC_ActorSkillExecution.diagnostics()` output.
2. Whether Arcane Nova applies damage to the main area and Burn / SPD DOWN only inside the one-row secondary area.
3. Whether the Plugin Manager values and switches work as expected.
4. Whether Power Slash uses its configured buff magnitude / duration with no duplicate buff.
5. Whether Concentration, Break Arrow, Arrow Rain and Guard regressions pass.
6. Any console errors or regressions.

M4C8 remains pending until the actual MZ 1.8.0 Playtest is confirmed.
