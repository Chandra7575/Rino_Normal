# M4C8 Playtest — Actor-Owned Ordered Status and Debuff Execution

> **Historical / superseded as of 2026-12-27:** this checklist predates the Skill ID migration. Skill 167 is now Saint Heal, and Skills 168 / 169 are empty. Do not run the old Arcane Nova / Guard ID checks against the current database. Use [the current Shizuru Skill ID migration checklist](PLAYTEST_SHIZURU_SKILL_ID_MIGRATION_0.1.0.md) for the active branch.

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Milestone:** M4C8  
**Status:** Awaiting actual MZ Playtest; reserved Mage definition is harness-only  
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
- Actor counts / assigned-slot counts matching the actual current project. Do not add or configure Actor 4 / Michelle merely to reproduce an older three-Actor / five-slot diagnostic snapshot.
- `issues: []` for the Actors actually configured in the current project.
- Status Effects version: `0.7.4`
- Buff / Debuff version: `0.9.2.2`

## 3. Reserved Mage definition — Arcane Nova / Skill ID 167 (NOT A CURRENT MZ TEST)

The branch contains Actor 4 / Michelle and an Arcane Nova definition, but the current playable roster has no Mage Actor. Do not attempt to assign or deploy Michelle just to run this checklist. Arcane Nova, Burn and SPD DOWN are covered by the exact-source executor harness only. Defer all in-game checks for this section until a Mage Actor is formally added to the playable roster.

Harness-verified behavior to retain for that future test: ordered damage → Burn → SPD DOWN; 125 px main damage area; separate 125 px / one-row secondary area; independent per-enemy chance rolls; existing Burn / Slow Plugin Manager values and enable switches; single Mana / cooldown commit.

## 4. Current playable pilot — Parameter-backed Power Slash / Skill ID 164

1. Activate Priscilla's Power Slash against a valid enemy.
2. Confirm direct damage is applied once.
3. With `EnableWarriorSkillBuff` ON, confirm the source Actor receives ATK UP using the configured `WarriorSkillAtkUpPercent` and `WarriorSkillBuffDuration`.
4. Temporarily change both values and confirm the Actor buff uses the new values.
5. With `EnableWarriorSkillBuff` OFF, confirm damage still works and no ATK UP is applied.
6. Confirm no duplicate Warrior ATK UP is added by the legacy class wrapper.

## 5. Legacy compatibility and existing skills

- Test an unconfigured prototype Warrior skill, where present, and confirm the legacy wrapper still operates. Mage wrapper compatibility is covered by the source harness until a Mage Actor is introduced.
- Confirm Concentration / Skill ID 162 still applies its two self-buffs, uses Slot 2 cooldown and does not damage an enemy.
- Confirm Break Arrow / Skill ID 161 keeps its frame-15 projectile, fixed trajectory and existing damage / popup / critical / chain behavior.
- Confirm Arrow Rain / Skill ID 163 keeps its ten projectiles, 3 / 3 / 4 release cadence, per-impact damage / popups, scatter, Mana and cooldown.
- Confirm Guard / Skill ID 168 remains on the existing Guard / protection path; this slice does not migrate Guard chain classification.

## 6. Battle regression

Test at least one normal battle and one boss battle. Check:
- manual targeting, queued target lock and Auto Battle;
- Critical, Skill Chain and typed damage popups;
- Existing buff / debuff indicator and timer behavior on effects available to the current playable Actors; do not expect Arcane Nova Burn / SPD DOWN from the current roster;
- Mana-on-kill, cooldown ownership and result transitions;
- defeated / entering enemies are never given a new status or debuff;
- F8 console has no errors.

## 7. Report

Send:
1. Full `CC_ActorSkillExecution.diagnostics()` output.
2. Whether Power Slash uses its configured Plugin Manager buff magnitude, duration and enable switch correctly, with no duplicate buff.
3. Whether Concentration, Break Arrow, Arrow Rain and existing Guard behavior regressions pass.
4. Whether the current Actor counts / slot mappings in diagnostics match the current project without adding a Mage.
5. Any console errors or regressions.

Passing the Power Slash and existing-Actor regression checks validates only the historical playable buff / compatibility paths; it does not accept M4C8 status / debuff migration. Keep M4C8 open for a future Mage skill with a newly approved Skill ID. Arcane Nova / Skill 167 is no longer present in current data.
