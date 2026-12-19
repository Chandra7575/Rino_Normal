# M4 Source Audit — Skill Execution and Integration Findings

**Date:** 2026-12-19  
**Branch:** feature/rpgmaker-class-role-integration  
**Scope:** Existing skill configuration, execution, targeting, Auto Skill, status/buff/debuff, chain, popup and progression hooks.

## Findings that M4C/M4D must resolve

| Priority | Finding | Source behavior | Required migration |
|---|---|---|---|
| High | Class-dependent skill identity | Core CC_Prototype.getSkillSlotConfig() retains its legacy Class fallback. M4C1.1 wraps this resolver for configured Database Bridge Actors and resolves their slot data by unit.databaseActorId. | M4C1.1 returns the Actor's own definition-backed slot; a null slot returns null and cannot inherit a Class skill. Preserve prototype fallback only for Actors outside configured Database Bridge slots. User-confirmed actual MZ 1.8.0 Playtest passed on 2026-12-19: all three configured Actors and five occupied slots resolved with no issues; tested skill slots / battle behavior worked. |
| High | Class-dependent effect dispatch | activateSkill(), skillEffectTargets() and currentSkillTarget() contain WARRIOR / KNIGHT / ARCHER / MAGE branches. | Dispatch by the validated definition's effect types and target selectors. Keep Combat Archetype for movement, range and positioning only. |
| High | Class-dependent Auto Skill AI | updateAutoSkills() searches for one unit of each Class and applies hardcoded role-specific activation thresholds. | Evaluate each living Actor's assigned active slots, cooldown and Mana against its definition's typed Auto Skill condition expression. Preserve current priorities and thresholds. |
| High | Class-dependent secondary effects | CC_StatusEffects and CC_BuffDebuff wrap activateSkill() and select Poison, Burn, ATK UP and SPD DOWN from unit.className. | Move these effects to ordered per-skill definitions. Preserve the existing Plugin Manager toggles, chances, durations, values and target geometry. |
| High | Guard chain classification | CC_SkillChain decides Guard behavior using unit.className === KNIGHT. | Detect the definition's Guard / protection effect, not the Actor's Class. Preserve the current base duration and chain-step extension. |
| High | Legacy progression ownership | CC_SkillProgression stores levels under legacy effect strings and exposes class-based skill lists. | Keep legacyBattleKey compatibility during M4. M5 migrates saved ranks to Actor-owned Skill IDs with an idempotent mapping and preserves old fields / all SP and passive ranks. |
| Medium | Class-dependent preview | Core skill preview labels and damage estimates branch by Class and use hardcoded values. | Build preview data from the native Skill identity and validated definition. Keep preview read-only and resource-free. |
| Medium | Poison behavior differs from documented identity | CC_StatusEffects currently selects Poison for any ARCHER skill activation, even though its own help text specifies Archer Volley. | During migration, attach Poison only to Concentration / Skill ID 162 (archerVolley). Do not keep the old Class-wide wrapper active beside the new handler. |
| Medium | Volley candidate set is narrowed by manual focus | skillEnemyCandidates() returns only a valid manualTargetEnemy; Archer Volley uses that candidate array as its full effect target list. Without a valid manual focus, it uses all valid enemies in strike range. | Schema v1 records manualFocusPolicy: restrictToFocusedTargetWhenValid so M4C can preserve the current target behavior. Treat widening Volley to all in-range enemies during manual focus as a separate, explicitly approved behavior change. |

## Safe audit fixes already applied

- CC_StatusEffects API version now matches its plugin version (0.7.1).
- CC_BuffDebuff API version now matches its plugin version (0.9.1.3).

These fixes only correct metadata reported by the exported APIs.

## Preserved integration requirements

Every offensive definition must continue through the established damageEnemy() pipeline. That is required to retain ATK / DEF modifiers, critical context, Skill Chain, typed damage popups, actual HP-delta display, defeat handling, mana-on-kill and battle-result checks.

Status ticks must retain their typed status popup context, remain excluded from critical / chain / direct ATK and DEF scaling, and continue to respect existing Guard mitigation on allies. Buff/debuff handlers must use the existing effect APIs. Guard must preserve its 50% mitigation and duration behavior.

## M4C1.1 confirmed slot-binding boundary

`CC_ActorSkillExecution.js` v0.1.1 (optional plugin #18) resolves a configured deployed Actor's `databaseActorId` through `CC_ActorSkillKit`, then supplies the corresponding validated `CC_BattleSkillDefinitions` record to the existing slot consumer. Occupied slots bind the native Skill ID and definition-backed Mana / cooldown / target metadata. Empty configured slots return null. Actors outside configured Database Bridge slots retain the existing prototype Class fallback. Source syntax and 16 focused harness assertions passed. The user confirmed the v0.1.1 diagnostics in actual RPG Maker MZ 1.8.0 on 2026-12-19: `ready: true`, `sceneHookInstalled: true`, `configuredActorCount: 3`, `assignedSlotCount: 5`, `resolvedSlotCount: 5`, and `issues: []`. The user also confirmed the tested skill slots / battle behavior work perfectly.

M4C1.1 does not replace the effect executor, target geometry, Auto Skill selection, status/buff wrappers or Guard chain classification. Those Class-dependent runtime hooks remain active intentionally. M4C1.1 is accepted as Actor-owned slot binding only; later M4 milestones must migrate those paths incrementally and preserve the existing damage/status/popup/critical/chain pipelines. Keep the current Actor / skill combinations unchanged until those paths have been migrated and the full MZ regression passes.

M5 remains the only milestone authorized to mutate saved skill-level ownership. No save migration is included here.
