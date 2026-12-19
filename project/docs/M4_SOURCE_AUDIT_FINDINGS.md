# M4 Source Audit — Skill Execution and Integration Findings

**Date:** 2026-12-19  
**Branch:** feature/rpgmaker-class-role-integration  
**Scope:** Existing skill configuration, execution, targeting, Auto Skill, status/buff/debuff, chain, popup and progression hooks.

## Findings that M4C/M4D must resolve

| Priority | Finding | Source behavior | Required migration |
|---|---|---|---|
| High | Class-dependent skill identity | Core CC_Prototype.getSkillSlotConfig() retains its legacy Class fallback. M4C1.1 wraps this resolver for configured Database Bridge Actors and resolves their slot data by unit.databaseActorId. | M4C1.1 returns the Actor's own definition-backed slot; a null slot returns null and cannot inherit a Class skill. Preserve prototype fallback only for Actors outside configured Database Bridge slots. User-confirmed actual MZ 1.8.0 Playtest passed on 2026-12-19: all three configured Actors and five occupied slots resolved with no issues; tested skill slots / battle behavior worked. |
| High | Class-dependent effect dispatch | Legacy branches remain in activateSkill() and skillEffectTargets(). M4C2 adds an opt-in definition callback inside the original activateSkill() path and currently handles one flat single-target damage effect. | Expand the executor by validated definition effect type / selector, one family at a time. Keep Combat Archetype for movement, strike range and positioning only. Preserve legacy fallback for any definition shape not yet migrated. |
| High | Class-dependent Auto Skill AI | updateAutoSkills() searches for one unit of each Class and applies hardcoded role-specific activation thresholds. | Evaluate each living Actor's assigned active slots, cooldown and Mana against its definition's typed Auto Skill condition expression. Preserve current priorities and thresholds. |
| High | Class-dependent secondary effects | CC_StatusEffects v0.7.2 now selects Poison / Burn by resolved skill key (archerVolley / mageNova). CC_BuffDebuff still selects Warrior ATK UP and Mage SPD DOWN from unit.className. | Migrate status, buff and debuff effects to ordered per-skill definitions. Preserve Plugin Manager toggles, chances, durations, values and target geometry; keep legacy handlers only for not-yet-migrated skills. |
| High | Guard chain classification | CC_SkillChain decides Guard behavior using unit.className === KNIGHT. | Detect the definition's Guard / protection effect, not the Actor's Class. Preserve the current base duration and chain-step extension. |
| High | Legacy progression ownership | CC_SkillProgression stores levels under legacy effect strings and exposes class-based skill lists. | Keep legacyBattleKey compatibility during M4. M5 migrates saved ranks to Actor-owned Skill IDs with an idempotent mapping and preserves old fields / all SP and passive ranks. |
| Medium | Class-dependent preview | Core skill preview labels and damage estimates branch by Class and use hardcoded values. | Build preview data from the native Skill identity and validated definition. Keep preview read-only and resource-free. |
| Medium | Poison behavior differs from documented identity | Resolved in CC_StatusEffects v0.7.2: status eligibility is now determined by the resolved skill key, not ARCHER Class. | Keep Poison attached only to Concentration / Skill ID 162 (archerVolley). The MZ Playtest must confirm Arrow Rain / Break Arrow do not inherit Poison and Concentration retains its configured chance. |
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

## M4C2 generic single-target direct-damage pilot boundary

- Core v0.9.9.73 adds a callback seam after the original common activation gates and before Mana is spent. The callback runs inside the original core method, not as a replacement for `activateSkill()`; therefore the already-installed Skill Chain, Critical, popup, status, buff/debuff, progression and Actor Animation wrappers remain in the call chain.
- Actor Skill Execution v0.2.0 handles only a configured definition with `targeting.type = singleEnemy`, a nearest-valid-in-range primary target, effect target `primaryTarget`, and exactly one `damage` effect with flat power / source element. The current matching pilot is Skill ID 163 / Arrow Rain / `archerPiercingShot`.
- The generic executor validates the chosen target, calls the scene's existing `damageEnemy()`, uses the resolved config damage value, spends Mana once, updates the activated slot's cooldown, refreshes the existing UI / battle result path, and refunds Mana when damage resolution returns false.
- The adapter retains the damage value already scaled by the existing Skill Progression #11 wrapper. The JSON definition remains the base-power source; the legacy key remains the transitional progression lookup key. M5 still owns persistent progression migration.
- Any unsupported definition returns null, explicitly allowing the old class-based executor to handle that skill. Current AoE, multiple-effect, status, buff, debuff and protection definitions are not migrated by this pilot.
- Status Effects v0.7.2 selects Poison and Burn using `legacyBattleKey` / `effect`: Archer Volley / Concentration remains Poison-eligible; Arrow Rain and Break Arrow are not; Mage Nova remains Burn-eligible. This corrects the previous class-wide Poison leakage but is still a compatibility wrapper, not a full ordered-definition status executor.
- Source syntax passed for `CC_Prototype.js` v0.9.9.73, `CC_StatusEffects.js` v0.7.2 and `CC_ActorSkillExecution.js` v0.2.0. A focused harness extracted the actual generic helper and passed 13/13 checks. The user confirmed the pilot worked in actual MZ 1.8.0 on 2026-12-19. No full diagnostic dump or per-test report was supplied; see the playtest record.
- M4C2 is accepted as the first working generic single-target direct-damage pilot. Existing class-based Auto Skill decision logic, target selection outside this single-target shape, Buff/Debuff effect selection, Guard chain classification, and save/progression ownership remain later migration work.

## M4C3 generic area direct-damage pilot boundary

- Core v0.9.9.74 retains the original in-method execution callback and its tri-state contract. The generic handler still executes inside the original `activateSkill()` call chain, preserving the outer Critical, Skill Chain, Damage Popup, Status Effects, Buff/Debuff, progression and Actor Animation wrappers.
- Actor Skill Execution v0.3.0 adds a second supported direct-damage shape: `multipleEnemies` with primary `nearestValidInActorStrikeRange` and `effectTargets.mode = areaAroundPrimary`, one flat `damage` effect, and `effectTargets` selector.
- The current pilot is Skill ID 161 / Break Arrow / `archerArrowStorm`, with 125 px from the existing `enemyAreaDistance()` helper and `maxRowDistance = 1` from `enemyRowDistance()`. This reuses the old core's area geometry rather than introducing a new formula.
- The handler resolves the target set once, excludes dead / inactive / entering enemies and invalid distance results, spends Mana once, calls `damageEnemy()` per eligible target, sets the active slot cooldown once, and refunds Mana if no target hit resolves. Existing per-hit critical / chain / popup and Mana-on-kill layers remain active.
- M4C2 single-target direct damage remains supported. Any multi-effect, status, buff, debuff, protection or other unsupported definition still returns null for legacy execution.
- Source syntax passed for core v0.9.9.74 and Actor Skill Execution v0.3.0. The focused extracted-helper harness passed 16/16 assertions, including area bounds / row bounds, target exclusions, resource accounting, progression damage preservation and fallback safety. Actual MZ 1.8.0 Playtest is pending.
- Existing Auto Skill decision logic remains Class-based. It may select Break Arrow using its existing class-specific thresholds, but the generic condition-tree evaluator is not implemented.

## M4C4 native Skill presentation pilot boundary

- Core v0.9.9.76 retains the native MZ party-membership integration and now uses the resolved Archer database Skill name in activation feedback instead of fixed legacy labels.
- Actor Skill Execution v0.3.1 resolves native `$dataSkills[skillId]` name, description, iconIndex and animationId for each configured Actor-owned slot. The native full name is also used as the compact slot's shortName; the existing hold preview continues to display the resolved description.
- On successful `activateSkill()`, the presentation hook plays the native animation on target Sprites resolved from the existing `skillEffectTargets()` result. AoE animations apply to the exact existing effect target set. Modern MZ Effekseer uses `Sprite_Animation`; legacy cell-based data uses `Sprite_AnimationMV`.
- Target Sprite references are captured before the original activation / damage call, preserving the animation's target set if a hit defeats and removes an enemy. Completed animation Sprites are cleaned during scene update and remaining instances are removed during scene termination.
- The Actor's existing slot-specific animation atlas is preserved. Native database animation is an additional target-side presentation, not a replacement for the Actor clip.
- The native MZ animation is read-only Skill presentation. Native MZ `Game_Action`, formulas, scope, effects, MP/TP costs, occasions, and learned-skill restrictions are still not imported into custom battle execution.
- Concentration / Skill ID 162 retains its current tactical AoE / manual-focus policy, damage, Poison wrapper, Mana cost and cooldown. Its multi-effect definition remains on the legacy-compatible effect executor; this pilot does not claim generic damage + Poison composition support.
- JavaScript syntax passed for core v0.9.9.76 and Actor Skill Execution v0.3.1. Focused host harness: 20/20 assertions passed, including native metadata resolution, modern / MV animation selection, multi-target AoE sprites, Actor clip preservation, update / terminate cleanup, and failed-activation safety. Actual MZ 1.8.0 Playtest is pending. The actual animation to play is controlled by the local native Skill record's Animation field; Animation=None / ID 0 intentionally omits the target-side animation.
- See [M4C4 changelog](CHANGELOG_NATIVE_SKILL_PRESENTATION_0.3.1.md) and [MZ Playtest checklist](PLAYTEST_NATIVE_SKILL_PRESENTATION_0.3.1.md).

M5 remains the only milestone authorized to mutate saved skill-level ownership. No save migration is included here.
