/*:
 * @target MZ
 * @plugindesc v0.3.1 Actor-owned skills use native RPG Maker names, descriptions and animations (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_ActorSkillExecution.js
 * ---------------------------------------------------------------------------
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
 * - The generic executor handles two direct-damage shapes: one flat effect
 *   against a single primary enemy, or one flat effect against an area around
 *   a validated primary enemy using definition-owned distance / row limits.
 * - Multi-effect, status, buff, debuff, protection and other unsupported
 *   definitions return "not handled" and continue through the legacy path.
 * - Generic direct damage calls the existing Scene_CCPrototype.damageEnemy
 *   pipeline, preserving damage scaling, Critical, Skill Chain, popups,
 *   Mana-on-kill, defeat handling and the outer Actor Animation wrapper.
 * - The legacy config's resolved damage is retained so current Actor-owned
 *   Skill Progression multipliers are not overwritten by schema base power.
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
    const VERSION = "0.3.1";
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

        const cacheKey = actorId + ":" + slotIndex + ":" + skillId;
        if (cacheResult && configCache.has(cacheKey)) return configCache.get(cacheKey);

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
        const legacyDamage = legacyConfig ? Number(legacyConfig.damage) : NaN;
        const damage = Number.isFinite(legacyDamage)
            ? Math.max(0, legacyDamage) : definitionDamage;

        const nativeSkillName = String(skillData && skillData.name || slotRecord.name ||
            legacyConfig && legacyConfig.name || ("SKILL " + skillId));
        const nativeAnimationId = Math.max(0, Math.floor(Number(
            skillData && skillData.animationId
        ) || 0));
        const config = Object.assign({}, legacyConfig || {}, {
            actorId,
            slotIndex,
            slot: slotIndex + 1,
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
            targetType: String(definition.targeting && definition.targeting.type || ""),
            effect: String(definition.legacyBattleKey || slotRecord.legacyBattleKey || ""),
            legacyBattleKey: String(definition.legacyBattleKey || slotRecord.legacyBattleKey || ""),
            damage,
            passive: false,
            definition,
            targeting: definition.targeting,
            effects: definition.effects,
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

    function executeDefinitionDamage(scene, unit, primaryTarget, slotIndex, config) {
        if (!config || config.actorOwnedDefinition !== true) return null;
        const definition = config.definition;
        const targeting = definition && definition.targeting;
        const effects = definition && definition.effects;
        if (!definition || !targeting || !targeting.primaryTarget ||
            targeting.primaryTarget.mode !== "nearestValidInActorStrikeRange" ||
            !targeting.effectTargets || !Array.isArray(effects) || effects.length !== 1) {
            return null;
        }

        let mode = "";
        let areaMaxDistance = 0;
        let areaMaxRowDistance = null;
        if (targeting.type === "singleEnemy" &&
            targeting.effectTargets.mode === "primaryTarget") {
            mode = "single";
        } else if (targeting.type === "multipleEnemies" &&
            targeting.effectTargets.mode === "areaAroundPrimary") {
            mode = "area";
            areaMaxDistance = Number(targeting.effectTargets.maxDistancePx);
            if (!Number.isFinite(areaMaxDistance) || areaMaxDistance <= 0) return false;
            if (targeting.effectTargets.maxRowDistance !== undefined) {
                areaMaxRowDistance = Number(targeting.effectTargets.maxRowDistance);
                if (!Number.isFinite(areaMaxRowDistance) || areaMaxRowDistance < 0 ||
                    typeof scene.enemyRowDistance !== "function") return false;
            }
            if (typeof scene.enemyAreaDistance !== "function") return false;
        } else {
            return null;
        }

        const effect = effects[0];
        const expectedSelector = mode === "single" ? "primaryTarget" : "effectTargets";
        if (!effect || effect.type !== "damage" ||
            effect.targetSelector !== expectedSelector ||
            !effect.power || effect.power.mode !== "flat" ||
            effect.element !== "source") {
            return null;
        }

        const basePower = Number(effect.power.value);
        const damage = Number(config.damage);
        const cost = Number(config.cost);
        const cooldown = Number(config.cooldown);
        if (!Number.isFinite(basePower) || basePower <= 0 ||
            !Number.isFinite(damage) || damage <= 0 ||
            !Number.isFinite(cost) || cost < 0 ||
            !Number.isFinite(cooldown) || cooldown < 0) {
            return false;
        }

        if (!unit || !unit.alive || !primaryTarget || Array.isArray(primaryTarget) ||
            !primaryTarget.active || !primaryTarget.alive || primaryTarget.isEntering ||
            !Array.isArray(scene._enemies) || !scene._enemies.includes(primaryTarget) ||
            typeof scene.skillEnemyCandidates !== "function" ||
            !scene.skillEnemyCandidates(unit).includes(primaryTarget) ||
            typeof scene.spendMana !== "function" ||
            typeof scene.damageEnemy !== "function" ||
            typeof scene.ensureSkillCooldowns !== "function") {
            return false;
        }

        let targets;
        if (mode === "single") {
            targets = [primaryTarget];
        } else {
            targets = scene._enemies.filter(enemy => {
                if (!enemy || !enemy.active || !enemy.alive || enemy.isEntering) return false;
                const areaDistance = Number(scene.enemyAreaDistance(enemy, primaryTarget));
                if (!Number.isFinite(areaDistance) || areaDistance > areaMaxDistance) return false;
                if (areaMaxRowDistance !== null) {
                    const rowDistance = Number(scene.enemyRowDistance(enemy, primaryTarget));
                    if (!Number.isFinite(rowDistance) || rowDistance > areaMaxRowDistance) return false;
                }
                return true;
            });
        }
        if (targets.length <= 0) return false;

        const cooldowns = scene.ensureSkillCooldowns(unit);
        if (!Array.isArray(cooldowns) || slotIndex < 0 || slotIndex > 2) return false;
        if (!scene.spendMana(cost)) return false;

        let damagedCount = 0;
        for (const target of targets) {
            if (!target || !target.active || !target.alive || target.isEntering) continue;
            const damaged = scene.damageEnemy(target, damage);
            if (damaged !== false) damagedCount++;
        }

        if (damagedCount <= 0) {
            // No hit resolved: refund Mana and leave the slot cooldown untouched.
            const currentMana = Math.max(0, Number(scene._mana) || 0);
            const maxMana = Math.max(0, Number(scene._manaMax) || 0);
            scene._mana = Math.min(maxMana, currentMana + cost);
            scene._skillUiSignature = "";
            return false;
        }

        cooldowns[slotIndex] = cooldown;
        unit.skillCooldown = cooldowns[0] || 0;
        const skillName = String(config.name || "SKILL");
        const message = mode === "single"
            ? skillName + "! " + String(primaryTarget.name || "TARGET") + " -" + damage + " HP"
            : skillName + "! " + damagedCount + " ENEMY(IES) HIT";
        scene.showStatusMessage(message);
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
            const cacheKey = actorId + ":" + slotIndex + ":" + skillId;
            if (configCache.has(cacheKey)) return configCache.get(cacheKey);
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
            return executeDefinitionDamage(this, unit, primaryTarget, slotIndex, config);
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
