/*:
 * @target MZ
 * @plugindesc v0.2.0 Actor-owned skill slot resolver and generic single-target damage executor (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_ActorSkillExecution.js
 * ---------------------------------------------------------------------------
 * M4C2 - GENERIC SINGLE-TARGET DAMAGE PILOT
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
 * - The generic executor currently handles exactly one effect shape:
 *   one flat direct-damage effect targeting a single primary enemy.
 * - Multi-target, status, buff, debuff, protection and other unsupported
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
    const VERSION = "0.2.0";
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

        const config = Object.assign({}, legacyConfig || {}, {
            actorId,
            slotIndex,
            slot: slotIndex + 1,
            skillId,
            name: String(skillData && skillData.name || slotRecord.name ||
                legacyConfig && legacyConfig.name || ("SKILL " + skillId)),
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

    function executeSimpleDefinitionDamage(scene, unit, primaryTarget, slotIndex, config) {
        if (!config || config.actorOwnedDefinition !== true) return null;
        const definition = config.definition;
        const targeting = definition && definition.targeting;
        const effects = definition && definition.effects;

        // Return null only for a definition shape not yet migrated. This is
        // the explicit compatibility signal that lets the core keep using
        // its legacy class-based executor for the other skills.
        if (!definition || !targeting || targeting.type !== "singleEnemy" ||
            !targeting.primaryTarget || targeting.primaryTarget.mode !== "nearestValidInActorStrikeRange" ||
            !targeting.effectTargets || targeting.effectTargets.mode !== "primaryTarget" ||
            !Array.isArray(effects) || effects.length !== 1) {
            return null;
        }

        const effect = effects[0];
        if (!effect || effect.type !== "damage" ||
            effect.targetSelector !== "primaryTarget" ||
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

        const cooldowns = scene.ensureSkillCooldowns(unit);
        if (!Array.isArray(cooldowns) || slotIndex < 0 || slotIndex > 2) return false;
        if (!scene.spendMana(cost)) return false;

        const damaged = scene.damageEnemy(primaryTarget, damage);
        if (damaged === false) {
            // The target can become invalid between selection and resolution.
            // Refund the resource and leave cooldowns untouched on failure.
            const currentMana = Math.max(0, Number(scene._mana) || 0);
            const maxMana = Math.max(0, Number(scene._manaMax) || 0);
            scene._mana = Math.min(maxMana, currentMana + cost);
            scene._skillUiSignature = "";
            return false;
        }

        cooldowns[slotIndex] = cooldown;
        unit.skillCooldown = cooldowns[0] || 0;
        const skillName = String(config.name || "SKILL");
        const targetName = String(primaryTarget.name || "TARGET");
        scene.showStatusMessage(skillName + "! " + targetName + " -" + damage + " HP");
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
            return executeSimpleDefinitionDamage(this, unit, primaryTarget, slotIndex, config);
        };
        executionHookInstalled = true;
    } else if (proto) {
        addIssue("execution-hook-conflict",
            "Scene_CCPrototype.executeActorOwnedSkillDefinition already exists; generic executor hook was not replaced.");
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
                hookTarget: "Scene_CCPrototype.getSkillSlotConfig",
                executionHookTarget: "Scene_CCPrototype.executeActorOwnedSkillDefinition",
                genericExecutionMode: "singleTargetFlatDamage",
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
        "; generic mode=singleTargetFlatDamage.");
})();
