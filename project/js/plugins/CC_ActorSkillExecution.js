/*:
 * @target MZ
 * @plugindesc v0.4.6 Actor-owned skills with data-configured projectile impact areas (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_ActorSkillExecution.js
 * ---------------------------------------------------------------------------
 * M4C7 - IMPACT-DEFERRED 10-ARROW RAIN BARRAGE
 * - Queue Reid / Actor 1, Skill ID 163 in Slot 3 through CC_ArrowProjectile.
 * - Commit Mana and Slot 3 cooldown once on activation; defer each of the ten
 *   per-arrow damage / popup events until its individual projectile impacts.
 * - Preserve the normal all-valid-enemies-in-front-range targeting contract.
 *
 * M4C6 - IMPACT-DEFERRED BREAK ARROW
 * - Queue only Reid / Actor 1, Skill ID 161 in Slot 1 through CC_ArrowProjectile.
 * - Commit Mana and Slot 1 cooldown on activation; apply the configured, progression-resolved damage only when the arrow hits.
 * - Preserve the existing immediate-damage path when the projectile add-on / Actor Animation is unavailable.
 *
 * M4C5 - PROGRESSION-AWARE SKILL CONFIG CACHE
 * - Include current Skill Level and progression/passive-scaled damage in the
 *   cache signature so upgrades take effect without restarting the game.
 * - Resolve the progression-adjusted legacy slot config before cache lookup.
 *
 * M4C4 - NATIVE RPG MAKER SKILL PRESENTATION PILOT
 * - Use the native Skill record's name, description, icon and animation ID.
 * - Display the full native Skill name in the compact slot button (fitted to
 *   its available width) and in the existing skill preview.
 * - Play the native MZ database animation on the skill's resolved target
 *   sprites after a successful activation; preserve Actor skill-atlas clips.
 * - Keep tactical damage, status, Mana, cooldown and targeting rules owned by
 *   the validated custom definition / legacy compatibility execution.
 *
 * M4C3 - GENERIC AREA DAMAGE PILOT
 * Target engine: RPG Maker MZ 1.8.0.
 *
 * INSTALLATION
 * Load after CC_BattleSkillDefinitions.js #17 as optional plugin #18.
 * Keep all existing plugin positions #1-#17 unchanged.
 *
 * This plugin connects each deployed Database Bridge Actor ID to the three
 * Actor-owned native RPG Maker Skill ID slots resolved by CC_ActorSkillKit.
 * Each Skill ID is then paired with its validated definition from
 * data/CC_BattleSkillDefinitions.json.
 *
 * EXECUTION SCOPE
 * - Actor-owned slots and empty-slot isolation remain unchanged.
 * - The generic executor handles ordered flat direct-damage and timed ally-buff
 *   effects, including self-targeted skills and all-enemy front-strike-range
 *   targeting. Unsupported status, debuff, protection and parameter-driven
 *   effects continue through their established legacy handlers.
 * - Generic damage calls Scene_CCPrototype.damageEnemy, preserving Critical,
 *   Skill Chain, popups, Mana-on-kill, defeat handling and Actor context.
 * - Slot identity is universal: slots 1-2 are normal skills, slot 3 is the
 *   ultimate; slot index 0-2 maps directly to actor animation skill0-skill2.
 * - Legacy damage is reused only when its legacy skill key matches the
 *   definition, preventing swapped Actor slots from inheriting wrong damage.
 * - A queued manual skill may execute against its first locked target even if
 *   the Actor's manual-focus selection changes while the command is waiting.
 * - Literal Actor-owned buff magnitudes scale by the same +10% relative amount
 *   per Skill Level used by the existing direct-damage progression model.
 * - Actors outside configured Database Bridge slots retain prototype
 *   class-based fallback. No save data or native MZ Game_Action is changed.
 *
 * API
 *   CC_ActorSkillExecution.isReady()
 *   CC_ActorSkillExecution.getActorSlotConfig(actorId, zeroBasedSlot)
 *   CC_ActorSkillExecution.diagnostics()
 *
 * The API is read-only. It does not write to RPG Maker database records,
 * Actor Notes, unit.skillSlots, or save data.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_ActorSkillExecution";
    const VERSION = "0.4.6";
    const kitApi = window.CC_ActorSkillKit;
    const definitionApi = window.CC_BattleSkillDefinitions;
    // The prototype battle engine is Scene_CCPrototype (Scene_Base child),
    // not RPG Maker's native Scene_Battle. Match the host class used by every
    // other CC battle integration plugin.
    const SceneClass = window.Scene_CCPrototype;
    const proto = SceneClass && SceneClass.prototype;

    const issues = [];
    const configuredKits = new Map();
    const configCache = new Map();
    let runtimeReady = false;
    let sceneHookInstalled = false;
    let executionHookInstalled = false;
    let dependencyWarningShown = false;

    function addIssue(code, message, actorId = 0, skillId = 0, slot = 0) {
        const key = [code, actorId, skillId, slot].join(":");
        if (issues.some(entry => entry.key === key)) return;
        issues.push(Object.freeze({ code, message, actorId, skillId, slot }));
    }

    function positiveId(value) {
        const number = Number(value);
        return Number.isSafeInteger(number) && number > 0 ? number : 0;
    }

    function refreshConfiguredKits() {
        if (runtimeReady) return true;
        if (!kitApi || typeof kitApi.isReady !== "function" ||
            typeof kitApi.getConfiguredKits !== "function" ||
            !definitionApi || typeof definitionApi.isReady !== "function" ||
            typeof definitionApi.getDefinition !== "function") {
            runtimeReady = false;
            if (!dependencyWarningShown) {
                dependencyWarningShown = true;
                console.warn("[" + PLUGIN_NAME +
                    "] CC_ActorSkillKit #16 and CC_BattleSkillDefinitions #17 are required; " +
                    "legacy class-based slot resolution remains active.");
            }
            return false;
        }

        try {
            if (!kitApi.isReady() || !definitionApi.isReady()) {
                runtimeReady = false;
                return false;
            }

            const entries = kitApi.getConfiguredKits();
            if (!Array.isArray(entries)) {
                runtimeReady = false;
                addIssue("configured-kit-list-invalid",
                    "Actor Skill Kit returned an invalid configured-kit list.");
                return false;
            }

            const next = new Map();
            for (const entry of entries) {
                const actorId = positiveId(entry && entry.actorId);
                if (!actorId) continue;
                const kit = entry && entry.kit ? entry.kit : null;
                if (!kit || !Array.isArray(kit.activeSlots)) {
                    addIssue("configured-kit-invalid",
                        "Configured Actor " + actorId + " has no valid three-slot Skill Kit.",
                        actorId);
                    next.set(actorId, null);
                    continue;
                }
                next.set(actorId, kit);
            }

            configuredKits.clear();
            for (const [actorId, kit] of next) configuredKits.set(actorId, kit);
            runtimeReady = true;
            return true;
        } catch (error) {
            runtimeReady = false;
            addIssue("runtime-index-failed",
                String(error && error.message || error));
            console.error("[" + PLUGIN_NAME + "] Could not index configured Actor Skill Kits.", error);
            return false;
        }
    }

    function buildDefinitionConfig(actorId, slotIndex, kit, legacyConfig = null, cacheResult = true) {
        if (!runtimeReady || !kit || !Array.isArray(kit.activeSlots) ||
            !Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex > 2) return null;

        const slotRecord = kit.activeSlots[slotIndex];
        if (!slotRecord) return null;

        const skillId = positiveId(slotRecord.skillId);
        if (!skillId) {
            addIssue("slot-skill-id-invalid",
                "Actor " + actorId + " slot " + (slotIndex + 1) + " has an invalid Skill ID.",
                actorId, 0, slotIndex + 1);
            return null;
        }

        const definition = definitionApi.getDefinition(skillId);
        if (!definition) {
            addIssue("definition-missing",
                "Actor " + actorId + " slot " + (slotIndex + 1) +
                " references Skill ID " + skillId + " without a validated definition.",
                actorId, skillId, slotIndex + 1);
            return null;
        }

        const skillData = Array.isArray(window.$dataSkills) ? window.$dataSkills[skillId] : null;
        const damageEffect = Array.isArray(definition.effects)
            ? definition.effects.find(effect => effect && effect.type === "damage") : null;
        const definitionDamage = damageEffect && damageEffect.power &&
            damageEffect.power.mode === "flat"
            ? Math.max(0, Number(damageEffect.power.value) || 0)
            : 0;
        // CC_SkillProgression #11 resolves skill-level and passive ATK
        // scaling in the legacy slot config before this adapter runs.
        // Preserve that runtime result; use schema power only when there is
        // no finite legacy-derived damage value.
        const legacyConfigKey = String(legacyConfig &&
            (legacyConfig.legacyBattleKey || legacyConfig.effect) || "");
        const legacyDamage = legacyConfigKey === String(definition.legacyBattleKey || "")
            ? Number(legacyConfig.damage) : NaN;
        const damage = Number.isFinite(legacyDamage)
            ? Math.max(0, legacyDamage) : definitionDamage;

        const progression = window.CC_SkillProgression;
        const progressionLevel = progression &&
            typeof progression.getSkillLevel === "function"
            ? Math.max(1, Math.min(5, Math.floor(Number(
                progression.getSkillLevel(actorId, definition.legacyBattleKey)
            ) || 1)))
            : 1;
        // Damage already includes the current Skill Level and ATK passive
        // multiplier from the CC_SkillProgression wrapped legacy slot config.
        // Literal buff potency is keyed by the same current Skill Level.
        const cacheKey = [actorId, slotIndex, skillId, progressionLevel, damage].join(":");
        if (cacheResult && configCache.has(cacheKey)) return configCache.get(cacheKey);

        const buffLevelMultiplier = 1 + (progressionLevel - 1) * 0.10;
        const resolvedEffects = (Array.isArray(definition.effects) ? definition.effects : [])
            .map(effect => {
                if (!effect || effect.type !== "buff" ||
                    !Number.isFinite(Number(effect.percent)) ||
                    effect.percentParameter !== undefined) return effect;
                return Object.assign({}, effect, {
                    percent: Math.round(Number(effect.percent) * buffLevelMultiplier * 10) / 10
                });
            });
        const nativeSkillName = String(skillData && skillData.name || slotRecord.name ||
            legacyConfig && legacyConfig.name || ("SKILL " + skillId));
        const nativeAnimationId = Math.max(0, Math.floor(Number(
            skillData && skillData.animationId
        ) || 0));
        const config = Object.assign({}, legacyConfig || {}, {
            actorId,
            slotIndex,
            slot: slotIndex + 1,
            slotType: slotIndex === 2 ? "ultimate" : "normal",
            isUltimateSkill: slotIndex === 2,
            skillId,
            name: nativeSkillName,
            shortName: nativeSkillName,
            databaseAnimationId: nativeAnimationId,
            iconIndex: Math.max(0, Math.floor(Number(
                skillData && skillData.iconIndex !== undefined
                    ? skillData.iconIndex : slotRecord.iconIndex) || 0)),
            description: String(skillData && skillData.description ||
                slotRecord.description || legacyConfig && legacyConfig.description || ""),
            cost: Math.max(0, Math.floor(Number(definition.manaCost) || 0)),
            cooldown: Math.max(0, Number(definition.cooldownSeconds) || 0),
            skillLevel: progressionLevel,
            targetType: String(definition.targeting && definition.targeting.type || ""),
            effect: String(definition.legacyBattleKey || slotRecord.legacyBattleKey || ""),
            legacyBattleKey: String(definition.legacyBattleKey || slotRecord.legacyBattleKey || ""),
            damage,
            passive: false,
            definition,
            targeting: definition.targeting,
            effects: resolvedEffects,
            autoUse: definition.autoUse || null,
            presentation: definition.presentation || null,
            actorOwnedDefinition: true
        });

        const frozenConfig = Object.freeze(config);
        if (cacheResult) configCache.set(cacheKey, frozenConfig);
        return frozenConfig;
    }

    function actorSlotConfig(actorId, slotIndex) {
        if (!refreshConfiguredKits()) return null;
        const id = positiveId(actorId);
        if (!id || !configuredKits.has(id)) return null;
        return buildDefinitionConfig(id, slotIndex, configuredKits.get(id), null, false);
    }

    function executeDefinitionEffects(scene, unit, primaryTarget, slotIndex, config) {
        if (!config || config.actorOwnedDefinition !== true) return null;
        const definition = config.definition;
        const targeting = definition && definition.targeting;
        const effects = config.effects || (definition && definition.effects);
        if (!definition || !targeting || !targeting.primaryTarget ||
            !targeting.effectTargets || !Array.isArray(effects) || effects.length === 0) {
            return null;
        }

        // This pilot handles ordered flat damage + timed ally buffs. Status,
        // debuff, protection and parameter-driven legacy effects intentionally
        // remain on their established handlers until their own migration slice.
        const supported = effects.every(effect => {
            if (!effect || typeof effect !== "object") return false;
            if (effect.type === "damage") {
                return (effect.targetSelector === "primaryTarget" ||
                        effect.targetSelector === "effectTargets") &&
                    effect.power && effect.power.mode === "flat" &&
                    effect.element === "source";
            }
            if (effect.type === "buff") {
                return ["atk_up", "crit_rate_up"].includes(effect.buffKey) &&
                    ["source", "primaryTarget", "effectTargets"].includes(effect.targetSelector) &&
                    Number.isFinite(Number(effect.percent)) && Number(effect.percent) > 0 &&
                    Number.isFinite(Number(effect.durationSeconds)) && Number(effect.durationSeconds) > 0 &&
                    effect.percentParameter === undefined &&
                    effect.durationParameter === undefined &&
                    effect.enabledParameters === undefined;
            }
            return false;
        });
        if (!supported) return null;

        const isSelf = targeting.type === "self";
        let resolvedPrimary = null;
        let effectTargets = [];

        if (isSelf) {
            if (targeting.primaryTarget.mode !== "source") return null;
            resolvedPrimary = unit;
            effectTargets = [unit];
        } else {
            if (targeting.primaryTarget.mode !== "nearestValidInActorStrikeRange" ||
                !primaryTarget || Array.isArray(primaryTarget) ||
                !Array.isArray(scene._enemies) ||
                !scene._enemies.includes(primaryTarget) ||
                !primaryTarget.active || !primaryTarget.alive || primaryTarget.isEntering ||
                typeof scene.skillEnemyCandidates !== "function" ||
                (!scene.skillEnemyCandidates(unit).includes(primaryTarget) &&
                    !(scene._ccProcessingSkillQueue === true &&
                      scene._ccQueuedSkillTargetOverride === primaryTarget &&
                      typeof scene.enemiesInPlayerRange === "function" &&
                      scene.enemiesInPlayerRange(unit, true).includes(primaryTarget)))) {
                return false;
            }
            resolvedPrimary = primaryTarget;

            if (targeting.type === "singleEnemy" &&
                targeting.effectTargets.mode === "primaryTarget") {
                effectTargets = [resolvedPrimary];
            } else if (targeting.type === "multipleEnemies" &&
                targeting.effectTargets.mode === "allValidInActorStrikeRange") {
                if (typeof scene.enemiesInPlayerRange !== "function") return false;
                // Arrow Rain deliberately ignores a single manual focus target:
                // its contract is every valid enemy in the Actor's front strike range.
                effectTargets = scene.enemiesInPlayerRange(unit, true).filter(enemy =>
                    enemy && enemy.active && enemy.alive && !enemy.isEntering);
            } else if (targeting.type === "multipleEnemies" &&
                targeting.effectTargets.mode === "areaAroundPrimary") {
                const maxDistance = Number(targeting.effectTargets.maxDistancePx);
                const maxRowDistance = targeting.effectTargets.maxRowDistance === undefined
                    ? null : Number(targeting.effectTargets.maxRowDistance);
                if (!Number.isFinite(maxDistance) || maxDistance <= 0 ||
                    typeof scene.enemyAreaDistance !== "function" ||
                    (maxRowDistance !== null &&
                        (!Number.isFinite(maxRowDistance) || maxRowDistance < 0 ||
                         typeof scene.enemyRowDistance !== "function"))) {
                    return false;
                }
                effectTargets = scene._enemies.filter(enemy => {
                    if (!enemy || !enemy.active || !enemy.alive || enemy.isEntering) return false;
                    const distance = Number(scene.enemyAreaDistance(enemy, resolvedPrimary));
                    if (!Number.isFinite(distance) || distance > maxDistance) return false;
                    if (maxRowDistance !== null) {
                        const rowDistance = Number(scene.enemyRowDistance(enemy, resolvedPrimary));
                        if (!Number.isFinite(rowDistance) || rowDistance > maxRowDistance) return false;
                    }
                    return true;
                });
            } else {
                return null;
            }
        }

        const targetsForSelector = selector => {
            if (selector === "source") return [unit];
            if (selector === "primaryTarget") return resolvedPrimary ? [resolvedPrimary] : [];
            if (selector === "effectTargets") return effectTargets.slice();
            return [];
        };

        const effectActions = [];
        for (const effect of effects) {
            const targets = targetsForSelector(effect.targetSelector);
            if (targets.length === 0) return false;
            if (effect.type === "damage") {
                const power = Number(effect.power.value);
                const configDamage = Number(config.damage);
                const damage = Number.isFinite(configDamage) && configDamage > 0
                    ? configDamage : power;
                if (!Number.isFinite(damage) || damage <= 0 ||
                    targets.some(target => !Array.isArray(scene._enemies) ||
                        !scene._enemies.includes(target))) {
                    return false;
                }
                effectActions.push({ type: "damage", targets, damage });
            } else {
                if (targets.some(target => !Array.isArray(scene._players) ||
                    !scene._players.includes(target) ||
                    typeof scene.canApplyBuffDebuff !== "function" ||
                    !scene.canApplyBuffDebuff(target, effect.buffKey))) {
                    return false;
                }
                effectActions.push({
                    type: "buff",
                    targets,
                    key: effect.buffKey,
                    percent: Number(effect.percent),
                    duration: Number(effect.durationSeconds)
                });
            }
        }

        const cost = Number(config.cost);
        const cooldown = Number(config.cooldown);
        if (!unit || !unit.alive || !Number.isFinite(cost) || cost < 0 ||
            !Number.isFinite(cooldown) || cooldown < 0 ||
            typeof scene.spendMana !== "function" ||
            typeof scene.damageEnemy !== "function" ||
            typeof scene.ensureSkillCooldowns !== "function" ||
            (effectActions.some(action => action.type === "buff") &&
                typeof scene.applyBuffDebuff !== "function")) {
            return false;
        }

        const cooldowns = scene.ensureSkillCooldowns(unit);
        if (!Array.isArray(cooldowns) || slotIndex < 0 || slotIndex > 2 ||
            !scene.spendMana(cost)) {
            return false;
        }

        let damageHitCount = 0;
        let deferredDamageCount = 0;
        let buffCount = 0;
        const messages = [];

        // Execute effects in the exact order authored in the tactical definition.
        // All targets and APIs were preflighted above, before Mana was spent.
        const damageActionCount = effectActions.filter(action => action.type === "damage").length;
        const isBreakArrowSkill =
            Number(unit && unit.databaseActorId) === 1 &&
            slotIndex === 0 &&
            Number(config.skillId) === 161 &&
            String(definition.legacyBattleKey || "") === "archerArrowStorm" &&
            targeting.type === "singleEnemy" &&
            damageActionCount === 1 &&
            effectActions.filter(action => action.type === "damage")
                .every(action => action.targets.length === 1) &&
            typeof scene.queueBreakArrowSkillProjectile === "function";

        const damageActions = effectActions.filter(action => action.type === "damage");
        const isArrowRainBarrage =
            Number(unit && unit.databaseActorId) === 1 &&
            slotIndex === 2 &&
            Number(config.skillId) === 163 &&
            String(definition.legacyBattleKey || "") === "archerPiercingShot" &&
            targeting.type === "multipleEnemies" &&
            targeting.effectTargets &&
            targeting.effectTargets.mode === "allValidInActorStrikeRange" &&
            damageActions.length === 1 &&
            effects.filter(effect => effect && effect.type === "damage")[0].targetSelector === "effectTargets" &&
            damageActions[0].targets.length > 0 &&
            typeof scene.queueArrowRainSkillBarrage === "function";

        for (const action of effectActions) {
            if (action.type === "damage") {
                let actionHitCount = 0;
                let actionDeferredCount = 0;

                if (isArrowRainBarrage &&
                    action === damageActions[0] &&
                    scene.queueArrowRainSkillBarrage(
                        unit, action.targets, action.damage, definition.impactArea
                    ) === true) {
                    // The ten impacts resolve independently from the projectile
                    // update loop. Mana and the Slot 3 cooldown are still committed
                    // once below, when the skill activation itself succeeds.
                    deferredDamageCount += 10;
                    actionDeferredCount += 10;
                    messages.push("ARROW RAIN RELEASED · 10 ARROWS");
                    continue;
                }

                for (const target of action.targets) {
                    if (!target || !target.active || !target.alive || target.isEntering) continue;
                    if (isBreakArrowSkill && action.targets.length === 1 &&
                        target === resolvedPrimary &&
                        scene.queueBreakArrowSkillProjectile(unit, target, action.damage) === true) {
                        actionHitCount++;
                        actionDeferredCount++;
                        deferredDamageCount++;
                        continue;
                    }
                    if (scene.damageEnemy(target, action.damage) !== false) {
                        actionHitCount++;
                        damageHitCount++;
                    }
                }
                if (actionDeferredCount > 0) {
                    messages.push("BREAK ARROW RELEASED");
                } else if (actionHitCount > 0) {
                    const isSingleDamage = damageActionCount === 1 && action.targets.length === 1;
                    messages.push(isSingleDamage
                        ? String(action.targets[0] && action.targets[0].name || "TARGET") +
                            " -" + action.damage + " HP"
                        : actionHitCount + " ENEMY(IES) HIT");
                }
                continue;
            }

            let actionBuffCount = 0;
            for (const target of action.targets) {
                if (scene.applyBuffDebuff(target, action.key, {
                    duration: action.duration,
                    percent: action.percent
                })) {
                    actionBuffCount++;
                    buffCount++;
                }
            }
            if (actionBuffCount > 0) {
                if (action.key === "atk_up") {
                    messages.push("PHYSICAL ATK UP " + action.percent + "%");
                } else if (action.key === "crit_rate_up") {
                    messages.push("PHYSICAL CRIT RATE +" + action.percent + "pp");
                }
            }
        }

        if (damageHitCount <= 0 && deferredDamageCount <= 0 && buffCount <= 0) {
            // Defensive rollback: no effect resolved, so restore the Mana and
            // leave this slot's cooldown untouched.
            const currentMana = Math.max(0, Number(scene._mana) || 0);
            const maxMana = Math.max(0, Number(scene._manaMax) || 0);
            scene._mana = Math.min(maxMana, currentMana + cost);
            scene._skillUiSignature = "";
            return false;
        }

        cooldowns[slotIndex] = cooldown;
        unit.skillCooldown = cooldowns[0] || 0;
        const skillName = String(config.name || "SKILL");
        const detail = messages.length ? messages.join(" · ") : "EFFECT APPLIED";
        if (typeof scene.showStatusMessage === "function") {
            scene.showStatusMessage(skillName + "! " + detail);
        }
        scene._skillUiSignature = "";
        if (typeof scene.refreshSkillButtons === "function") scene.refreshSkillButtons();
        if (typeof scene.refreshHud === "function") scene.refreshHud();
        if (typeof scene.checkBattleResult === "function") scene.checkBattleResult();
        return true;
    }

    if (!proto || typeof proto.getSkillSlotConfig !== "function") {
        addIssue("scene-hook-unavailable",
            "Scene_CCPrototype.getSkillSlotConfig is unavailable; Actor-owned slot binding was not installed.");
        console.error("[" + PLUGIN_NAME + "] " + issues[0].message);
    } else {
        const originalGetSkillSlotConfig = proto.getSkillSlotConfig;
        proto.getSkillSlotConfig = function(unit, slotIndex) {
            const actorId = positiveId(unit && unit.databaseActorId);
            if (!actorId || !refreshConfiguredKits() || !configuredKits.has(actorId)) {
                return originalGetSkillSlotConfig.call(this, unit, slotIndex);
            }

            // A configured Actor is authoritative even when its slot is empty.
            // Never fall through to class-based defaults for that Actor.
            const kit = configuredKits.get(actorId);
            const slotRecord = kit && Array.isArray(kit.activeSlots)
                ? kit.activeSlots[slotIndex] : null;
            if (!slotRecord) return null;
            const skillId = positiveId(slotRecord.skillId);
            // Always resolve the wrapped legacy config first. Plugin #11 applies
            // the current Skill Level and ATK passive rank here; #18 then uses
            // those live values to select the correct immutable cache entry.
            return buildDefinitionConfig(
                actorId,
                slotIndex,
                kit,
                originalGetSkillSlotConfig.call(this, unit, slotIndex)
            );
        };
        sceneHookInstalled = true;
    }

    if (proto && typeof proto.executeActorOwnedSkillDefinition !== "function") {
        proto.executeActorOwnedSkillDefinition = function(unit, primaryTarget, slotIndex, config) {
            return executeDefinitionEffects(this, unit, primaryTarget, slotIndex, config);
        };
        executionHookInstalled = true;
    } else if (proto) {
        addIssue("execution-hook-conflict",
            "Scene_CCPrototype.executeActorOwnedSkillDefinition already exists; generic executor hook was not replaced.");
    }

    // Native MZ skill animations are presentation-only. They are read from
    // the same RPG Maker Skill record as name / description / icon, and play
    // only after the existing activation chain reports success.
    let nativeSkillAnimationHookInstalled = false;
    const warnedAnimationIds = new Set();

    function skillAnimationTargetUnits(scene, unit, chosenTarget, config) {
        if (!scene || !unit || !config) return [];
        if (config.targetType === "self") return [unit];
        if (config.targetType === "allAllies") {
            return (scene._players || []).filter(ally => ally && ally.alive);
        }
        if (typeof scene.skillEffectTargets === "function") {
            const targets = scene.skillEffectTargets(unit, config, chosenTarget);
            return Array.isArray(targets) ? targets.filter(Boolean) : [];
        }
        const target = chosenTarget ||
            (typeof scene.currentSkillTarget === "function"
                ? scene.currentSkillTarget(unit, config) : null);
        return target ? [target] : [];
    }

    function skillAnimationTargetSprites(scene, units) {
        const sprites = [];
        const seen = new Set();
        for (const target of units) {
            if (!target) continue;
            const animation = target._ccActorAnimation;
            const sprite = target.isEnemyUnit
                ? (target._ccDatabaseBattlerSprite || target.sprite)
                : (animation && animation.art && animation.art.parent
                    ? animation.art : target.sprite);
            if (!sprite || seen.has(sprite)) continue;
            seen.add(sprite);
            sprites.push(sprite);
        }
        return sprites;
    }

    function topSceneChild(scene, sprite) {
        let current = sprite;
        while (current && current.parent && current.parent !== scene) {
            current = current.parent;
        }
        return current && current.parent === scene ? current : null;
    }

    function removeCompletedNativeSkillAnimations(scene, force = false) {
        const active = scene && scene._ccNativeSkillAnimationSprites;
        if (!Array.isArray(active)) return;
        for (let index = active.length - 1; index >= 0; index--) {
            const sprite = active[index];
            const playing = sprite && typeof sprite.isPlaying === "function"
                ? sprite.isPlaying() : false;
            if (!force && playing) continue;
            if (sprite && sprite.parent && typeof sprite.parent.removeChild === "function") {
                sprite.parent.removeChild(sprite);
            }
            if (sprite && typeof sprite.destroy === "function") {
                try { sprite.destroy(); } catch (error) {
                    console.warn("[" + PLUGIN_NAME + "] Could not destroy a completed native skill animation.", error);
                }
            }
            active.splice(index, 1);
        }
    }

    function playNativeSkillAnimation(scene, animationId, targetSprites) {
        const id = positiveId(animationId);
        const animationData = Array.isArray(window.$dataAnimations)
            ? window.$dataAnimations[id] : null;
        if (!id || !animationData || !Array.isArray(targetSprites) ||
            targetSprites.length === 0) return false;

        // MZ's Effekseer animation and the retained MV-cell animation use
        // separate native Sprite classes, but both accept an array of target
        // sprites. No Game_Action / Scene_Battle dependency is introduced.
        const isMvAnimation = !String(animationData.effectName || "").trim();
        const SpriteClass = isMvAnimation
            ? window.Sprite_AnimationMV : window.Sprite_Animation;
        if (typeof SpriteClass !== "function") {
            if (!warnedAnimationIds.has(id)) {
                warnedAnimationIds.add(id);
                console.warn("[" + PLUGIN_NAME + "] Animation ID " + id +
                    " has no compatible RPG Maker animation Sprite class; keeping the Actor skill clip only.");
            }
            return false;
        }

        let sprite;
        try {
            sprite = new SpriteClass();
            if (!sprite || typeof sprite.setup !== "function") {
                throw new Error("Native animation Sprite has no setup() method.");
            }
            sprite.setup(targetSprites, animationData, false, 0);
        } catch (error) {
            if (sprite && typeof sprite.destroy === "function") {
                try { sprite.destroy(); } catch (_) {}
            }
            if (!warnedAnimationIds.has(id)) {
                warnedAnimationIds.add(id);
                console.warn("[" + PLUGIN_NAME + "] Could not start native skill animation ID " + id + ".", error);
            }
            return false;
        }

        if (!Array.isArray(scene._ccNativeSkillAnimationSprites)) {
            scene._ccNativeSkillAnimationSprites = [];
        }
        const sceneChildren = Array.isArray(scene.children) ? scene.children : [];
        const topChildren = targetSprites
            .map(target => topSceneChild(scene, target))
            .filter(Boolean);
        const insertionIndex = topChildren.length
            ? Math.min(sceneChildren.length,
                Math.max(...topChildren.map(child => sceneChildren.indexOf(child))) + 1)
            : sceneChildren.length;
        if (typeof scene.addChildAt === "function") {
            scene.addChildAt(sprite, insertionIndex);
        } else if (typeof scene.addChild === "function") {
            scene.addChild(sprite);
        } else {
            if (typeof sprite.destroy === "function") sprite.destroy();
            return false;
        }
        scene._ccNativeSkillAnimationSprites.push(sprite);
        return true;
    }

    const originalActivateSkillForNativePresentation = proto &&
        typeof proto.activateSkill === "function" ? proto.activateSkill : null;
    if (originalActivateSkillForNativePresentation) {
        proto.activateSkill = function(unit, chosenTarget = null, slotIndex = 0) {
            let animationId = 0;
            let targetSprites = [];
            if (unit && Number.isInteger(slotIndex) && slotIndex >= 0 && slotIndex <= 2 &&
                typeof this.getSkillSlotConfig === "function") {
                const config = this.getSkillSlotConfig(unit, slotIndex);
                animationId = positiveId(config && config.databaseAnimationId);
                if (animationId > 0) {
                    const targetUnits = skillAnimationTargetUnits(this, unit, chosenTarget, config);
                    targetSprites = skillAnimationTargetSprites(this, targetUnits);
                }
            }

            const result = originalActivateSkillForNativePresentation.apply(this, arguments);
            if (result && animationId > 0 && targetSprites.length > 0) {
                playNativeSkillAnimation(this, animationId, targetSprites);
            }
            return result;
        };
        nativeSkillAnimationHookInstalled = true;
    }

    const originalUpdateForNativePresentation = proto &&
        typeof proto.update === "function" ? proto.update : null;
    if (originalUpdateForNativePresentation) {
        proto.update = function() {
            const result = originalUpdateForNativePresentation.apply(this, arguments);
            removeCompletedNativeSkillAnimations(this, false);
            return result;
        };
    }

    const originalTerminateForNativePresentation = proto &&
        typeof proto.terminate === "function" ? proto.terminate : null;
    if (originalTerminateForNativePresentation) {
        proto.terminate = function() {
            removeCompletedNativeSkillAnimations(this, true);
            return originalTerminateForNativePresentation.apply(this, arguments);
        };
    }

    window.CC_ActorSkillExecution = Object.freeze({
        version: VERSION,
        isReady() {
            return sceneHookInstalled && executionHookInstalled && refreshConfiguredKits();
        },
        getActorSlotConfig(actorId, zeroBasedSlot) {
            return actorSlotConfig(actorId, zeroBasedSlot);
        },
        diagnostics() {
            const dependenciesReady = refreshConfiguredKits();
            const ready = sceneHookInstalled && executionHookInstalled && dependenciesReady;
            let assignedSlotCount = 0;
            let resolvedSlotCount = 0;
            const actors = [];

            if (dependenciesReady) {
                for (const [actorId, kit] of configuredKits) {
                    let actorAssigned = 0;
                    let actorResolved = 0;
                    for (let slot = 0; slot < 3; slot++) {
                        if (kit && kit.activeSlots[slot]) {
                            actorAssigned++;
                            assignedSlotCount++;
                            if (buildDefinitionConfig(actorId, slot, kit, null, false)) {
                                actorResolved++;
                                resolvedSlotCount++;
                            }
                        }
                    }
                    actors.push(Object.freeze({
                        actorId,
                        name: kit ? kit.name : "",
                        assignedSlotCount: actorAssigned,
                        resolvedSlotCount: actorResolved
                    }));
                }
            }

            return Object.freeze({
                version: VERSION,
                ready,
                dependenciesReady,
                sceneHookInstalled,
                executionHookInstalled,
                nativeSkillAnimationHookInstalled,
                hookTarget: "Scene_CCPrototype.getSkillSlotConfig",
                executionHookTarget: "Scene_CCPrototype.executeActorOwnedSkillDefinition",
                genericExecutionMode: "singleAndAreaFlatDamage",
                nativePresentationMode: "databaseSkillNameDescriptionIconAndAnimation",
                configuredActorCount: dependenciesReady ? configuredKits.size : 0,
                assignedSlotCount,
                resolvedSlotCount,
                actors: Object.freeze(actors),
                issues: Object.freeze(issues.slice())
            });
        }
    });

    console.info("[" + PLUGIN_NAME + "] v" + VERSION +
        " installed; slot hook=" + (sceneHookInstalled ? "ready" : "missing") +
        "; execution hook=" + (executionHookInstalled ? "ready" : "missing") +
        "; native animation hook=" + (nativeSkillAnimationHookInstalled ? "ready" : "missing") +
        "; generic mode=singleAndAreaFlatDamage.");
})();
