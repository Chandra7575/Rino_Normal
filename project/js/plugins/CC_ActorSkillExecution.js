/*:
 * @target MZ
 * @plugindesc v0.5.10 Executes data-driven animation-frame ordered skill effects (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_ActorSkillExecution.js v0.5.10
 * ---------------------------------------------------------------------------
 * M4C13 - DATA-DRIVEN FRAME-TIMED ORDERED EFFECTS
 * - Queue ordered damage / physical-barrier effects on a definition-owned
 *   skill animation frame instead of applying those effects at activation.
 * - Commit Mana and Slot cooldown once; discard pending effects if the clip is
 *   interrupted or ends before its configured impact callback.
 * - Reuse the shared damage formula, Critical, Skill Chain, popup and barrier APIs.
 * ---------------------------------------------------------------------------
 * M4C12 - SELECTED-ALLY VISUAL-ONLY CASTING PREVIEW
 * - Resolve singleAlly primary targets from the living Actor selected by the player.
 * - Execute the schema-bounded visualOnly / castingPreview action without HP mutation.
 * - Route native skill animation and shared VFX to the selected ally.
 * - Keep unapproved healing amounts, Mana and cooldown values out of this preview.
 * ---------------------------------------------------------------------------
 * M4C12 - ACTOR-OWNED SINGLE-ALLY HEALING
 * - Execute validated ATK-scaled healing using the shared Effective ATK resolver.
 * - Apply current Skill Level scaling, cap recovery at target Max HP, and reject full-HP casts before Mana / cooldown.
 *
 * M4C11 - REFERENCE-TIMED SWORD OF PHOENIX IMPACT
 * - Align Saren / Skill 166 damage and popup with visible skill frame 29.
 * - Preserve the current-HP damage formula, 125px AoE, Mana and cooldown.
 *
 * M4C10 - PRICONNE-STYLE PRIMARY TARGET POLICY
 * - Accept frontmostValidInActorStrikeRange for primary-target acquisition.
 * - Preserve manual focus, queued target locks and all-in-range multi-target sets.
 *
 * M4C9.1 - FORMULA-AWARE SKILL PREVIEW
 * - Estimate formula-mode per-hit damage from live Actor ATK and target DEF.
 * - Preview is deterministic and excludes variance, Critical and Skill Chain.
 *
 * M4C9 - DAMAGE FORMULA V1 INTEGRATION
 * - Carry validated ATK coefficient / flat power / DEF penetration, Skill
 *   Level and optional current-HP coefficient scaling through damage packets.
 * - Keep the existing Mana, cooldown, target, effect-order and projectile rules.
 *
 * M4C8 - PARAMETER-BACKED ORDERED EFFECT EXECUTION
 * - Execute data-defined direct damage, buffs, status effects, debuffs and
 *   nearest-ally Ultimate cooldown reduction in authored order.
 * - Preserve independent per-target Burn / SPD Down rolls, the configured
 *   125px / one-row secondary-effect area and each plugin existing settings.
 * - Keep legacy class wrappers for non-Actor-owned prototype skills only.
 *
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
 * - The generic executor handles ordered flat / formula damage, timed ally buffs,
 *   status effects, enemy debuffs and fixed-time ally Ultimate cooldown
 *   reduction, including Plugin Manager parameter overrides and per-effect
 *   enable switches. Protection barriers retain their established application
 *   API and can also be grouped with damage in frame-timed ordered effects.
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
    const VERSION = "0.5.10";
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
    let frameDamageHookInstalled = false;
    let sarenAoEPreviewHookInstalled = false;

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
        const damagePower = damageEffect && damageEffect.power;
        const definitionDamage = damagePower && damagePower.mode === "flat"
            ? Math.max(0, Number(damagePower.value) || 0)
            : (damagePower && damagePower.mode === "formula"
                ? Math.max(0, Number(damagePower.referenceDamage) || Number(damagePower.flatPower) || 0)
                : 0);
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

    function pluginParameterValue(reference) {
        if (!reference || typeof reference !== "object") return undefined;
        const pluginName = String(reference.plugin || "");
        const parameterName = String(reference.name || "");
        if (!pluginName || !parameterName ||
            typeof PluginManager === "undefined" ||
            typeof PluginManager.parameters !== "function") return undefined;
        let parameters = null;
        try {
            parameters = PluginManager.parameters(pluginName);
        } catch (error) {
            return undefined;
        }
        if (!parameters || !Object.prototype.hasOwnProperty.call(parameters, parameterName)) {
            return undefined;
        }
        const raw = parameters[parameterName];
        return raw === undefined || raw === null || raw === "" ? undefined : raw;
    }

    function resolveEffectNumber(effect, valueKey, parameterKey) {
        const fallback = Number(effect && effect[valueKey]);
        let value = fallback;
        let usedParameter = false;
        const reference = effect && effect[parameterKey];
        const raw = pluginParameterValue(reference);
        if (raw !== undefined) {
            const configured = Number(raw);
            if (Number.isFinite(configured)) {
                value = configured;
                usedParameter = true;
            }
        }
        if (usedParameter && reference && reference.transform === "percentToFraction") {
            value /= 100;
        }
        return value;
    }

    function isEffectEnabled(effect) {
        const references = Array.isArray(effect && effect.enabledParameters)
            ? effect.enabledParameters : [];
        for (const reference of references) {
            const raw = pluginParameterValue(reference);
            if (raw !== undefined && String(raw).trim().toLowerCase() === "false") {
                return false;
            }
        }
        if (effect && effect.type === "status" &&
            window.CC_StatusEffects && window.CC_StatusEffects.enabled === false) {
            return false;
        }
        if (effect && (effect.type === "buff" || effect.type === "debuff") &&
            window.CC_BuffDebuff && window.CC_BuffDebuff.enabled === false) {
            return false;
        }
        return true;
    }

    function resolveAreaTargets(scene, primaryTarget, shape) {
        if (!shape || shape.mode !== "areaAroundPrimary" || !primaryTarget ||
            !Array.isArray(scene._enemies)) return null;

        const hasCircleRadius = shape.maxDistancePx !== undefined;
        const hasEllipseRadius = shape.maxDistanceXPx !== undefined ||
            shape.maxDistanceYPx !== undefined;
        if (hasCircleRadius === hasEllipseRadius) return null;

        const maxDistance = hasCircleRadius ? Number(shape.maxDistancePx) : null;
        const radiusX = hasEllipseRadius ? Number(shape.maxDistanceXPx) : null;
        const radiusY = hasEllipseRadius ? Number(shape.maxDistanceYPx) : null;
        const maxRowDistance = shape.maxRowDistance === undefined
            ? null : Number(shape.maxRowDistance);

        if (hasCircleRadius &&
            (!Number.isFinite(maxDistance) || maxDistance <= 0 ||
             typeof scene.enemyAreaDistance !== "function")) return null;
        if (hasEllipseRadius &&
            (!Number.isFinite(radiusX) || radiusX <= 0 ||
             !Number.isFinite(radiusY) || radiusY <= 0 ||
             typeof scene.enemyWidthPx !== "function" ||
             typeof scene.enemyHeightPx !== "function")) return null;
        if (maxRowDistance !== null &&
            (!Number.isFinite(maxRowDistance) || maxRowDistance < 0 ||
             typeof scene.enemyRowDistance !== "function")) return null;

        const primaryX = Number(primaryTarget.x);
        const primaryY = Number(primaryTarget.y);
        const primaryWidth = hasEllipseRadius
            ? Number(scene.enemyWidthPx(primaryTarget)) : 0;
        const primaryHeight = hasEllipseRadius
            ? Number(scene.enemyHeightPx(primaryTarget)) : 0;
        if (hasEllipseRadius &&
            (![primaryX, primaryY, primaryWidth, primaryHeight].every(Number.isFinite) ||
             primaryWidth <= 0 || primaryHeight <= 0)) return null;

        return scene._enemies.filter(enemy => {
            if (!enemy || !enemy.active || !enemy.alive || enemy.isEntering) return false;

            if (hasCircleRadius) {
                const distance = Number(scene.enemyAreaDistance(enemy, primaryTarget));
                if (!Number.isFinite(distance) || distance > maxDistance) return false;
            } else {
                const enemyX = Number(enemy.x);
                const enemyY = Number(enemy.y);
                const enemyWidth = Number(scene.enemyWidthPx(enemy));
                const enemyHeight = Number(scene.enemyHeightPx(enemy));
                if (![enemyX, enemyY, enemyWidth, enemyHeight].every(Number.isFinite) ||
                    enemyWidth <= 0 || enemyHeight <= 0) return false;

                // Match enemyAreaDistance's 0.42 footprint inset on each axis,
                // then apply the configured horizontal ellipse to the remaining gap.
                const horizontalGap = Math.max(0,
                    Math.abs(enemyX - primaryX) -
                    (enemyWidth + primaryWidth) * 0.42);
                const verticalGap = Math.max(0,
                    Math.abs(enemyY - primaryY) -
                    (enemyHeight + primaryHeight) * 0.42);
                const normalizedDistance =
                    Math.pow(horizontalGap / radiusX, 2) +
                    Math.pow(verticalGap / radiusY, 2);
                if (!Number.isFinite(normalizedDistance) || normalizedDistance > 1) return false;
            }

            if (maxRowDistance !== null) {
                const rowDistance = Number(scene.enemyRowDistance(enemy, primaryTarget));
                if (!Number.isFinite(rowDistance) || rowDistance > maxRowDistance) return false;
            }
            return true;
        });
    }

    // Saren's actor-sheet clips resolve one-based visible frame numbers.
    // onActorAnimationFrame reports the frame that just completed immediately
    // before applying the following visible frame, so the callback threshold
    // is one less than the requested impact frame.
    const SAREN_FRAME_DAMAGE_RULES = Object.freeze({
        "164": Object.freeze({ slotIndex: 0, visibleFrame: 18 }),
        "166": Object.freeze({ slotIndex: 2, visibleFrame: 29 })
    });

    function sarenFrameDamageRule(unit, config, slotIndex, damageActionCount) {
        if (positiveId(unit && unit.databaseActorId) !== 2 ||
            !config || damageActionCount !== 1) return null;
        const rule = SAREN_FRAME_DAMAGE_RULES[String(positiveId(config.skillId))];
        if (!rule || rule.slotIndex !== slotIndex) return null;
        return rule;
    }

    function queueActorSkillFrameEffects(scene, unit, primaryTarget, slotIndex,
        config, actions, timing) {
        const animation = unit && unit._ccActorAnimation;
        const visibleFrame = Math.floor(Number(timing && timing.frame));
        if (!scene || !animation || !Array.isArray(animation.frames) ||
            !Number.isSafeInteger(visibleFrame) || visibleFrame < 1 ||
            visibleFrame > animation.frames.length ||
            typeof scene.onActorAnimationFrame !== "function" ||
            !Array.isArray(actions) || actions.length === 0 ||
            !actions.every(action => action &&
                ["damage", "protection"].includes(action.type) &&
                Array.isArray(action.targets) && action.targets.length > 0)) {
            return false;
        }

        if (!Array.isArray(scene._ccPendingActorSkillImpacts)) {
            scene._ccPendingActorSkillImpacts = [];
        }
        scene._ccPendingActorSkillImpacts =
            scene._ccPendingActorSkillImpacts.filter(entry => entry && entry.unit !== unit);
        scene._ccPendingActorSkillImpacts.push({
            unit,
            actorId: positiveId(unit && unit.databaseActorId),
            skillId: positiveId(config && config.skillId),
            slotIndex,
            visibleFrame,
            callbackFrame: visibleFrame - 1,
            skillName: String(config.name || "SKILL"),
            primaryTarget: primaryTarget || null,
            timedActions: actions.map(action => Object.assign({}, action, {
                targets: action.targets.slice(),
                formulaContext: action.formulaContext
                    ? Object.assign({}, action.formulaContext) : null
            }))
        });
        return true;
    }

    function queueSarenFrameDamage(scene, unit, primaryTarget, slotIndex,
        config, action, definition, rule) {
        const animation = unit && unit._ccActorAnimation;
        if (!scene || !animation || !Array.isArray(animation.frames) ||
            typeof scene.onActorAnimationFrame !== "function" ||
            !action || !Array.isArray(action.targets) || action.targets.length === 0) {
            return false;
        }

        const effectShape = definition && definition.targeting &&
            definition.targeting.effectTargets;
        const areaAroundPrimary = !!(effectShape &&
            effectShape.mode === "areaAroundPrimary");
        if (areaAroundPrimary && !primaryTarget) return false;

        if (!Array.isArray(scene._ccPendingActorSkillImpacts)) {
            scene._ccPendingActorSkillImpacts = [];
        }
        // A new committed skill for this Actor supersedes stale callbacks from
        // an interrupted / replaced clip; normal queue execution is still FIFO.
        scene._ccPendingActorSkillImpacts =
            scene._ccPendingActorSkillImpacts.filter(entry => entry && entry.unit !== unit);
        scene._ccPendingActorSkillImpacts.push({
            unit,
            actorId: 2,
            skillId: positiveId(config.skillId),
            slotIndex,
            visibleFrame: rule.visibleFrame,
            callbackFrame: rule.visibleFrame - 1,
            skillName: String(config.name || "SKILL"),
            primaryTarget: primaryTarget || null,
            targets: action.targets.slice(),
            areaShape: areaAroundPrimary ? Object.assign({}, effectShape) : null,
            damage: action.damage,
            formulaContext: action.formulaContext
                ? Object.assign({}, action.formulaContext) : null
        });
        return true;
    }

    // Reuse the same marker collection, layer, battlefield mask, colors,
    // opacity and 2.4-second lifetime used by Rino's Arrow Rain preview.
    // Sword of Phoenix draws one configured-radius circle around its primary
    // target when the skill successfully activates.
    function ensureSarenAoEMarkerLayer(scene) {
        if (!scene || typeof scene.addChild !== "function" ||
            typeof Sprite !== "function") return false;
        if (!scene._ccArrowRainAreaMarkerLayer ||
            scene._ccArrowRainAreaMarkerLayer.parent !== scene) {
            scene._ccArrowRainAreaMarkerLayer = new Sprite();
            scene.addChild(scene._ccArrowRainAreaMarkerLayer);
        }

        const pixi = window.PIXI;
        const layout = scene._layout;
        if (!scene._ccArrowRainAreaMask && pixi &&
            typeof pixi.Graphics === "function" && layout &&
            Number.isFinite(Number(layout.splitX))) {
            const mask = new pixi.Graphics();
            const left = Number(layout.left) || 0;
            const top = Number(layout.top) || 0;
            mask.beginFill(0xffffff, 1);
            mask.drawRect(
                left,
                top,
                Math.max(0, Number(layout.splitX) - left),
                Math.max(0, Number(layout.bottom) - top)
            );
            mask.endFill();
            mask.renderable = false;
            scene.addChild(mask);
            scene._ccArrowRainAreaMask = mask;
            scene._ccArrowRainAreaMarkerLayer.mask = mask;
        }
        return !!scene._ccArrowRainAreaMarkerLayer;
    }

    function createSarenSkillAreaMarker(scene, unit, target, config, slotIndex) {
        const skillId = Number(config && config.skillId);
        const expectedSlot = skillId === 164 ? 0 : (skillId === 166 ? 2 : -1);
        if (!scene || !unit || Number(unit.databaseActorId) !== 2 ||
            slotIndex !== expectedSlot ||
            !target || !target.active || !target.alive || target.isEntering ||
            !config || (skillId !== 164 && skillId !== 166) ||
            typeof scene.updateArrowRainAreaMarkers !== "function") return false;

        const effectShape = config.definition && config.definition.targeting &&
            config.definition.targeting.effectTargets;
        const hasCircleRadius = effectShape && effectShape.maxDistancePx !== undefined;
        const hasEllipseRadius = effectShape &&
            effectShape.maxDistanceXPx !== undefined &&
            effectShape.maxDistanceYPx !== undefined;
        const radius = hasCircleRadius ? Number(effectShape.maxDistancePx) : null;
        const radiusX = hasEllipseRadius ? Number(effectShape.maxDistanceXPx) : null;
        const radiusY = hasEllipseRadius ? Number(effectShape.maxDistanceYPx) : null;
        const pixi = window.PIXI;
        if (!effectShape || effectShape.mode !== "areaAroundPrimary" ||
            hasCircleRadius === hasEllipseRadius ||
            (hasCircleRadius && (!Number.isFinite(radius) || radius <= 0)) ||
            (hasEllipseRadius && (!Number.isFinite(radiusX) || radiusX <= 0 ||
                !Number.isFinite(radiusY) || radiusY <= 0)) ||
            !pixi || typeof pixi.Graphics !== "function" ||
            !ensureSarenAoEMarkerLayer(scene)) return false;

        if (!Array.isArray(scene._ccArrowRainAreaMarkers)) {
            scene._ccArrowRainAreaMarkers = [];
        }

        const sprite = new pixi.Graphics();
        if (hasEllipseRadius) {
            if (typeof sprite.drawEllipse !== "function") {
                if (typeof sprite.destroy === "function") sprite.destroy();
                return false;
            }
            sprite.beginFill(0xff842c, 0.13);
            sprite.drawEllipse(0, 0, radiusX, radiusY);
            sprite.endFill();
            sprite.lineStyle(3, 0xffa34e, 0.72);
            sprite.drawEllipse(0, 0, radiusX, radiusY);
        } else {
            sprite.beginFill(0xff842c, 0.13);
            sprite.drawCircle(0, 0, radius);
            sprite.endFill();
            sprite.lineStyle(3, 0xffa34e, 0.72);
            sprite.drawCircle(0, 0, radius);
        }
        sprite.x = Number(target.x) || 0;
        sprite.y = Number(target.y) || 0;
        sprite.alpha = 0.9;
        scene._ccArrowRainAreaMarkerLayer.addChild(sprite);

        // Fire Slash uses a shorter preview; Sword of Phoenix retains its longer
        // preview. Both reuse Arrow Rain's existing follow / fade / cleanup loop.
        const lifetime = skillId === 164 ? 1.2 : 2.4;
        scene._ccArrowRainAreaMarkers.push({
            target,
            sprite,
            remaining: lifetime,
            maxLife: lifetime
        });
        return true;
    }

    function removePendingSarenFrameDamage(scene, unit) {
        if (!scene || !Array.isArray(scene._ccPendingActorSkillImpacts)) return 0;
        const before = scene._ccPendingActorSkillImpacts.length;
        scene._ccPendingActorSkillImpacts =
            scene._ccPendingActorSkillImpacts.filter(entry => !entry || entry.unit !== unit);
        return before - scene._ccPendingActorSkillImpacts.length;
    }

    function applySarenFrameDamage(scene, pending) {
        if (!scene || !pending || !pending.unit || !pending.unit.alive ||
            typeof scene.damageEnemy !== "function") return false;

        let targets = pending.areaShape
            ? resolveAreaTargets(scene, pending.primaryTarget, pending.areaShape)
            : pending.targets;
        if (!Array.isArray(targets)) targets = pending.targets;
        const seen = new Set();
        const validTargets = targets.filter(target => {
            if (!target || seen.has(target) || !target.active ||
                !target.alive || target.isEntering) return false;
            seen.add(target);
            return true;
        });
        let hitCount = 0;
        let totalDamage = 0;
        let singleTargetName = "";

        for (const target of validTargets) {
            const beforeHp = Number(target.hp);
            const applyDamage = () => scene.damageEnemy(target, pending.damage);
            const result = pending.formulaContext &&
                typeof scene.withDamageFormulaContext === "function"
                ? scene.withDamageFormulaContext(pending.unit,
                    pending.formulaContext, applyDamage)
                : applyDamage();
            if (result === false) continue;
            hitCount++;
            if (hitCount === 1) singleTargetName = String(target.name || "TARGET");
            const afterHp = Number(target.hp);
            if (Number.isFinite(beforeHp) && Number.isFinite(afterHp)) {
                totalDamage += Math.max(0, beforeHp - afterHp);
            }
        }

        const detail = hitCount === 1 && validTargets.length === 1
            ? singleTargetName + " -" + Math.round(totalDamage) + " HP"
            : hitCount + " ENEMY(IES) HIT";
        if (typeof scene.showStatusMessage === "function") {
            scene.showStatusMessage(pending.skillName + "! " +
                (hitCount > 0 ? detail : "NO VALID TARGET AT IMPACT"));
        }
        scene._skillUiSignature = "";
        if (typeof scene.refreshSkillButtons === "function") scene.refreshSkillButtons();
        if (typeof scene.refreshHud === "function") scene.refreshHud();
        if (typeof scene.checkBattleResult === "function") scene.checkBattleResult();
        return hitCount > 0;
    }

    function applyActorSkillFrameEffects(scene, pending) {
        if (!scene || !pending || !pending.unit || !pending.unit.alive ||
            !Array.isArray(pending.timedActions)) return false;

        let hitCount = 0;
        let totalDamage = 0;
        let singleTargetName = "";
        let barrierCount = 0;
        let barrierAmount = 0;
        let barrierDuration = 0;

        for (const action of pending.timedActions) {
            if (action.type === "damage") {
                for (const target of action.targets) {
                    if (!target || !Array.isArray(scene._enemies) ||
                        !scene._enemies.includes(target) || !target.active ||
                        !target.alive || target.isEntering) continue;
                    const beforeHp = Number(target.hp);
                    const applyDamage = () => scene.damageEnemy(target, action.damage);
                    const result = action.formulaContext &&
                        typeof scene.withDamageFormulaContext === "function"
                        ? scene.withDamageFormulaContext(pending.unit,
                            action.formulaContext, applyDamage)
                        : applyDamage();
                    if (result === false) continue;
                    hitCount++;
                    if (hitCount === 1) singleTargetName = String(target.name || "TARGET");
                    const afterHp = Number(target.hp);
                    if (Number.isFinite(beforeHp) && Number.isFinite(afterHp)) {
                        totalDamage += Math.max(0, beforeHp - afterHp);
                    }
                }
            } else if (action.type === "protection") {
                for (const target of action.targets) {
                    if (!target || !Array.isArray(scene._players) ||
                        !scene._players.includes(target) || target.alive !== true ||
                        target.isEntering === true ||
                        typeof scene.applyPhysicalBarrier !== "function") continue;
                    if (scene.applyPhysicalBarrier(
                        target, action.amount, action.duration, pending.unit
                    )) {
                        barrierCount++;
                        barrierAmount = action.amount;
                        barrierDuration = action.duration;
                    }
                }
            }
        }

        const details = [];
        if (hitCount > 0) {
            details.push(hitCount === 1
                ? singleTargetName + " -" + Math.round(totalDamage) + " HP"
                : hitCount + " ENEMY(IES) HIT");
        } else {
            details.push("NO VALID TARGET AT IMPACT");
        }
        if (barrierCount > 0) {
            details.push("PERSONAL BARRIER " + barrierAmount + " HP · " +
                barrierDuration + "s");
        }
        if (typeof scene.showStatusMessage === "function") {
            scene.showStatusMessage(pending.skillName + "! " + details.join(" · "));
        }
        scene._skillUiSignature = "";
        if (typeof scene.refreshSkillButtons === "function") scene.refreshSkillButtons();
        if (typeof scene.refreshHud === "function") scene.refreshHud();
        if (typeof scene.checkBattleResult === "function") scene.checkBattleResult();
        return hitCount > 0 || barrierCount > 0;
    }

    function resolveSarenFrameDamageCallback(scene, unit, state, frameNumber, slotIndex) {
        const pendingList = scene && scene._ccPendingActorSkillImpacts;
        if (!Array.isArray(pendingList) || !unit) return;
        const frame = Math.max(0, Math.floor(Number(frameNumber) || 0));
        const animation = unit._ccActorAnimation;
        for (let index = pendingList.length - 1; index >= 0; index--) {
            const pending = pendingList[index];
            if (!pending || pending.unit !== unit) continue;
            if (state !== "skill" || slotIndex !== pending.slotIndex ||
                !animation || animation.state !== "skill" ||
                animation.skillSlot !== pending.slotIndex) {
                pendingList.splice(index, 1);
                continue;
            }
            if (frame < pending.callbackFrame) continue;
            pendingList.splice(index, 1);
            if (Array.isArray(pending.timedActions)) {
                applyActorSkillFrameEffects(scene, pending);
            } else {
                applySarenFrameDamage(scene, pending);
            }
        }
    }

    function findNearestAllyWithUltimateCooldown(scene, source) {
        const players = scene && Array.isArray(scene._players) ? scene._players : [];
        if (!source || typeof scene.ensureSkillCooldowns !== "function" ||
            typeof scene.getSkillSlotConfig !== "function") return null;

        let nearest = null;
        let nearestDistance = Infinity;
        for (const ally of players) {
            if (!ally || ally === source || ally.alive !== true || ally.isEntering === true) {
                continue;
            }
            const ultimateConfig = scene.getSkillSlotConfig(ally, 2);
            if (!ultimateConfig || ultimateConfig.passive === true ||
                ultimateConfig.type === "passive" || ultimateConfig.active === false) {
                continue;
            }
            const cooldowns = scene.ensureSkillCooldowns(ally);
            const remaining = Number(cooldowns && cooldowns[2]);
            if (!Number.isFinite(remaining) || remaining <= 0) continue;

            const sourceX = Number(source.x);
            const sourceY = Number(source.y);
            const allyX = Number(ally.x);
            const allyY = Number(ally.y);
            if (![sourceX, sourceY, allyX, allyY].every(Number.isFinite)) continue;
            const distance = Math.hypot(allyX - sourceX, allyY - sourceY);
            // Keep the first candidate on ties so deployed-party order is stable.
            if (distance < nearestDistance) {
                nearest = ally;
                nearestDistance = distance;
            }
        }
        return nearest;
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

        // Generic ordered execution supports healing, damage, timed buffs,
        // status effects, enemy debuffs, cooldown support and finite-capacity barriers.
        const supported = effects.every(effect => {
            if (!effect || typeof effect !== "object") return false;
            if (effect.type === "damage") {
                const power = effect.power;
                const validFlat = power && power.mode === "flat" &&
                    Number.isFinite(Number(power.value)) && Number(power.value) >= 0;
                const hpScaling = power && power.currentHpScaling;
                const validHpScaling = hpScaling === undefined ||
                    (!!hpScaling && typeof hpScaling === "object" &&
                        !Array.isArray(hpScaling) &&
                        hpScaling.mode === "missingHpBonus" &&
                        Number.isFinite(Number(hpScaling.maxBonusAtkMultiplier)) &&
                        Number(hpScaling.maxBonusAtkMultiplier) >= 0 &&
                        Number(hpScaling.maxBonusAtkMultiplier) <= 3);
                const validFormula = power && power.mode === "formula" &&
                    Number.isFinite(Number(power.atkMultiplier)) && Number(power.atkMultiplier) >= 0 &&
                    Number.isFinite(Number(power.flatPower)) && Number(power.flatPower) >= 0 &&
                    (power.defensePenetration === undefined ||
                        (Number.isFinite(Number(power.defensePenetration)) &&
                         Number(power.defensePenetration) >= 0 &&
                         Number(power.defensePenetration) <= 1)) &&
                    validHpScaling;
                return (effect.targetSelector === "primaryTarget" ||
                        effect.targetSelector === "effectTargets") &&
                    (validFlat || validFormula) &&
                    effect.element === "source";
            }
            if (effect.type === "buff") {
                return ["atk_up", "crit_rate_up"].includes(effect.buffKey) &&
                    ["source", "primaryTarget", "effectTargets"].includes(effect.targetSelector) &&
                    Number.isFinite(Number(effect.percent)) && Number(effect.percent) > 0 &&
                    Number.isFinite(Number(effect.durationSeconds)) && Number(effect.durationSeconds) > 0;
            }
            if (effect.type === "visualOnly") {
                return effect.purpose === "castingPreview" &&
                    effect.targetSelector === "primaryTarget";
            }
            if (effect.type === "heal") {
                const power = effect.power;
                return effect.targetSelector === "primaryTarget" &&
                    power && power.mode === "formula" &&
                    Number.isFinite(Number(power.atkMultiplier)) &&
                    Number(power.atkMultiplier) >= 0 && Number(power.atkMultiplier) <= 3 &&
                    Number.isFinite(Number(power.flatPower)) &&
                    Number(power.flatPower) >= 0 && Number(power.flatPower) <= 10000 &&
                    (power.skillLevelScaling === undefined ||
                        typeof power.skillLevelScaling === "boolean");
            }
            if (effect.type === "status") {
                return ["poison", "burn"].includes(effect.statusKey) &&
                    effect.targetSelector === "statusAreaAroundPrimary" &&
                    effect.targetShape && effect.targetShape.mode === "areaAroundPrimary" &&
                    Number.isFinite(Number(effect.chancePercent)) &&
                    Number(effect.chancePercent) >= 0 && Number(effect.chancePercent) <= 100 &&
                    Number.isFinite(Number(effect.durationSeconds)) && Number(effect.durationSeconds) > 0 &&
                    Number.isFinite(Number(effect.tickIntervalSeconds)) && Number(effect.tickIntervalSeconds) > 0 &&
                    Number.isFinite(Number(effect.damageRateMaxHp)) &&
                    Number(effect.damageRateMaxHp) > 0 && Number(effect.damageRateMaxHp) <= 0.25 &&
                    (effect.rollMode === undefined || effect.rollMode === "independentPerTarget");
            }
            if (effect.type === "cooldownReduction") {
                return effect.targetSelector === "nearestAllyWithUltimateCooldown" &&
                    Number.isFinite(Number(effect.seconds)) &&
                    Number(effect.seconds) > 0 && Number(effect.seconds) <= 10;
            }
            if (effect.type === "debuff") {
                return effect.debuffKey === "spd_down" &&
                    effect.targetSelector === "statusAreaAroundPrimary" &&
                    effect.targetShape && effect.targetShape.mode === "areaAroundPrimary" &&
                    Number.isFinite(Number(effect.chancePercent)) &&
                    Number(effect.chancePercent) >= 0 && Number(effect.chancePercent) <= 100 &&
                    Number.isFinite(Number(effect.percent)) && Number(effect.percent) > 0 &&
                    Number.isFinite(Number(effect.durationSeconds)) && Number(effect.durationSeconds) > 0 &&
                    (effect.rollMode === undefined || effect.rollMode === "independentPerTarget");
            }
            if (effect.type === "protection") {
                const barrier = effect.barrier;
                const validTargetSelector = effect.targetSelector === "source" ||
                    effect.targetSelector === "allAlliesWithinRange";
                const validRange = effect.targetSelector === "source"
                    ? effect.rangePx === undefined
                    : Number.isFinite(Number(effect.rangePx)) && Number(effect.rangePx) > 0;
                return effect.protectionKey === "physicalBarrier" &&
                    validTargetSelector && validRange &&
                    Number.isFinite(Number(effect.durationSeconds)) && Number(effect.durationSeconds) > 0 &&
                    barrier && barrier.mode === "sourceMaxHpPercent" &&
                    Number.isFinite(Number(barrier.basePercent)) && Number(barrier.basePercent) > 0 &&
                    Number.isFinite(Number(barrier.skillLevelBonusPercent)) &&
                    Number(barrier.skillLevelBonusPercent) >= 0 && Number(barrier.skillLevelBonusPercent) <= 100;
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
        } else if (targeting.type === "singleAlly") {
            if (!["selectedAlly", "lowestHpAlly"].includes(targeting.primaryTarget.mode) ||
                !primaryTarget || Array.isArray(primaryTarget) ||
                !Array.isArray(scene._players) || !scene._players.includes(primaryTarget) ||
                primaryTarget.alive !== true || primaryTarget.isEntering === true ||
                targeting.effectTargets.mode !== "primaryTarget") {
                return false;
            }
            resolvedPrimary = primaryTarget;
            effectTargets = [resolvedPrimary];
        } else {
            if (!["nearestValidInActorStrikeRange", "frontmostValidInActorStrikeRange"].includes(targeting.primaryTarget.mode) ||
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
                effectTargets = resolveAreaTargets(scene, resolvedPrimary, targeting.effectTargets);
                if (!Array.isArray(effectTargets)) return false;
            } else {
                return null;
            }
        }

        const targetsForSelector = effect => {
            if (effect.targetSelector === "statusAreaAroundPrimary") {
                return resolveAreaTargets(scene, resolvedPrimary, effect.targetShape);
            }
            if (effect.targetSelector === "source") return [unit];
            if (effect.targetSelector === "primaryTarget") return resolvedPrimary ? [resolvedPrimary] : [];
            if (effect.targetSelector === "effectTargets") return effectTargets.slice();
            if (effect.targetSelector === "allAlliesWithinRange") {
                const range = Number(effect.rangePx);
                const sx = Number(unit.x), sy = Number(unit.y);
                if (!Array.isArray(scene._players) || ![range, sx, sy].every(Number.isFinite) || range <= 0) return null;
                return scene._players.filter(ally => {
                    if (!ally || ally.alive !== true || ally.isEntering === true) return false;
                    const x = Number(ally.x), y = Number(ally.y);
                    return Number.isFinite(x) && Number.isFinite(y) && Math.hypot(x - sx, y - sy) <= range;
                });
            }
            if (effect.targetSelector === "nearestAllyWithUltimateCooldown") {
                const ally = findNearestAllyWithUltimateCooldown(scene, unit);
                return ally ? [ally] : [];
            }
            return [];
        };

        const effectActions = [];
        for (const effect of effects) {
            // A disabled secondary effect must not suppress other ordered
            // effects; Nova still deals damage when Burn or Slow is disabled.
            if (!isEffectEnabled(effect)) continue;

            const targets = targetsForSelector(effect);
            if (!Array.isArray(targets)) return false;
            if (targets.length === 0) {
                if (effect.type === "status" || effect.type === "debuff") continue;
                return false;
            }

            if (effect.type === "protection") {
                const barrier = effect.barrier || {};
                const maxHp = Number(unit.maxHp);
                const level = Math.max(1, Math.min(5, Math.floor(Number(config.skillLevel) || 1)));
                const basePercent = Number(barrier.basePercent);
                const levelBonus = Number(barrier.skillLevelBonusPercent);
                const duration = Number(effect.durationSeconds);
                if (effect.protectionKey !== "physicalBarrier" ||
                    typeof scene.applyPhysicalBarrier !== "function" ||
                    !Number.isFinite(maxHp) || maxHp <= 0 ||
                    !Number.isFinite(basePercent) || basePercent <= 0 ||
                    !Number.isFinite(levelBonus) || levelBonus < 0 ||
                    !Number.isFinite(duration) || duration <= 0 ||
                    targets.some(t => !Array.isArray(scene._players) ||
                        !scene._players.includes(t) || t.alive !== true || t.isEntering === true)) return false;
                const amount = Math.max(1, Math.floor(maxHp * basePercent / 100 *
                    (1 + (level - 1) * levelBonus / 100)));
                effectActions.push({ type: "protection", targets, amount, duration });
                continue;
            }

            if (effect.type === "visualOnly") {
                if (effect.purpose !== "castingPreview" || targets.length !== 1 ||
                    targets.some(target => !Array.isArray(scene._players) ||
                        !scene._players.includes(target) || target.alive !== true ||
                        target.isEntering === true)) return false;
                effectActions.push({ type: "visualOnly", targets });
                continue;
            }

            if (effect.type === "heal") {
                const power = effect.power || {};
                const target = targets.length === 1 ? targets[0] : null;
                const combatApi = window.CC_BuffDebuff;
                const atkResolver = combatApi &&
                    typeof combatApi.getEffectiveActorAttack === "function"
                    ? combatApi.getEffectiveActorAttack : null;
                if (effect.targetSelector !== "primaryTarget" ||
                    !target || !Array.isArray(scene._players) ||
                    !scene._players.includes(target) ||
                    target.alive !== true || target.isEntering === true ||
                    typeof scene.healPlayer !== "function" || !atkResolver) return false;

                const targetHp = Number(target.hp);
                const targetMaxHp = Number(target.maxHp);
                const effectiveAtk = Number(atkResolver(unit));
                const atkMultiplier = Number(power.atkMultiplier);
                const flatPower = Number(power.flatPower);
                const level = Math.max(1, Math.min(5,
                    Math.floor(Number(config.skillLevel) || 1)));
                const levelFactor = power.skillLevelScaling === false
                    ? 1 : 1 + (level - 1) * 0.10;
                if (!Number.isFinite(targetHp) || !Number.isFinite(targetMaxHp) ||
                    targetMaxHp <= 0 || targetHp >= targetMaxHp ||
                    !Number.isFinite(effectiveAtk) || effectiveAtk < 0 ||
                    !Number.isFinite(atkMultiplier) || atkMultiplier < 0 ||
                    !Number.isFinite(flatPower) || flatPower < 0) return false;
                const amount = Math.max(1,
                    Math.floor((effectiveAtk * atkMultiplier + flatPower) * levelFactor));
                effectActions.push({ type: "heal", targets: [target], amount });
                continue;
            }

            if (effect.type === "damage") {
                const power = effect.power || {};
                const configDamage = Number(config.damage);
                const referenceDamage = power.mode === "formula"
                    ? Number(power.referenceDamage === undefined ? power.flatPower : power.referenceDamage)
                    : Number(power.value);
                const damage = Number.isFinite(configDamage) && configDamage > 0
                    ? configDamage : referenceDamage;
                if (!Number.isFinite(damage) || damage <= 0 ||
                    targets.some(target => !Array.isArray(scene._enemies) ||
                        !scene._enemies.includes(target))) {
                    return false;
                }
                let formulaContext = null;
                if (power.mode === "formula") {
                    formulaContext = {
                        atkMultiplier: Number(power.atkMultiplier),
                        flatPower: Number(power.flatPower),
                        defensePenetration: Number(power.defensePenetration) || 0,
                        skillLevel: Math.max(1, Math.min(5, Math.floor(Number(config.skillLevel) || 1))),
                        skillLevelScaling: power.skillLevelScaling !== false,
                        currentHpScaling: power.currentHpScaling
                            ? Object.assign({}, power.currentHpScaling) : undefined
                    };
                }
                effectActions.push({ type: "damage", targets, damage, formulaContext });
                continue;
            }

            if (effect.type === "cooldownReduction") {
                const seconds = Number(effect.seconds);
                if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 10 ||
                    targets.length !== 1 ||
                    targets.some(target => !Array.isArray(scene._players) ||
                        !scene._players.includes(target) || target === unit ||
                        target.alive !== true || target.isEntering === true)) {
                    return false;
                }
                const targetCooldowns = scene.ensureSkillCooldowns(targets[0]);
                if (!Array.isArray(targetCooldowns) ||
                    !Number.isFinite(Number(targetCooldowns[2])) ||
                    Number(targetCooldowns[2]) <= 0) {
                    return false;
                }
                effectActions.push({ type: "cooldownReduction", targets, seconds });
                continue;
            }

            if (effect.type === "buff") {
                const percent = resolveEffectNumber(effect, "percent", "percentParameter");
                const duration = resolveEffectNumber(effect, "durationSeconds", "durationParameter");
                if (!Number.isFinite(percent) || percent <= 0 ||
                    !Number.isFinite(duration) || duration <= 0 ||
                    targets.some(target => !Array.isArray(scene._players) ||
                        !scene._players.includes(target) ||
                        typeof scene.canApplyBuffDebuff !== "function" ||
                        !scene.canApplyBuffDebuff(target, effect.buffKey))) {
                    return false;
                }
                effectActions.push({
                    type: "buff",
                    targets,
                    key: effect.buffKey,
                    percent,
                    duration,
                    skipIfBattleResult: effect.skipIfBattleResult === true
                });
                continue;
            }

            if (effect.type === "status") {
                if (typeof scene.applyStatusEffect !== "function" ||
                    targets.some(target => !Array.isArray(scene._enemies) ||
                        !scene._enemies.includes(target))) {
                    return null;
                }
                const chance = resolveEffectNumber(effect, "chancePercent", "chanceParameter");
                const duration = resolveEffectNumber(effect, "durationSeconds", "durationParameter");
                const interval = resolveEffectNumber(effect, "tickIntervalSeconds", "tickIntervalParameter");
                const damageRate = resolveEffectNumber(effect, "damageRateMaxHp", "damageRateParameter");
                if (!Number.isFinite(chance) || chance < 0 || chance > 100 ||
                    !Number.isFinite(duration) || duration <= 0 ||
                    !Number.isFinite(interval) || interval <= 0 ||
                    !Number.isFinite(damageRate) || damageRate <= 0 || damageRate > 0.25) {
                    return false;
                }
                effectActions.push({
                    type: "status",
                    targets,
                    key: effect.statusKey,
                    chance,
                    duration,
                    interval,
                    damageRate,
                    skipIfBattleResult: effect.skipIfBattleResult === true
                });
                continue;
            }

            if (effect.type === "debuff") {
                if (typeof scene.applyBuffDebuff !== "function" ||
                    typeof scene.canApplyBuffDebuff !== "function" ||
                    targets.some(target => !Array.isArray(scene._enemies) ||
                        !scene._enemies.includes(target) ||
                        !scene.canApplyBuffDebuff(target, effect.debuffKey))) {
                    return null;
                }
                const chance = resolveEffectNumber(effect, "chancePercent", "chanceParameter");
                const percent = resolveEffectNumber(effect, "percent", "percentParameter");
                const duration = resolveEffectNumber(effect, "durationSeconds", "durationParameter");
                if (!Number.isFinite(chance) || chance < 0 || chance > 100 ||
                    !Number.isFinite(percent) || percent <= 0 ||
                    !Number.isFinite(duration) || duration <= 0) {
                    return false;
                }
                effectActions.push({
                    type: "debuff",
                    targets,
                    key: effect.debuffKey,
                    chance,
                    percent,
                    duration,
                    skipIfBattleResult: effect.skipIfBattleResult === true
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
            (effectActions.some(action => action.type === "buff" || action.type === "debuff") &&
                typeof scene.applyBuffDebuff !== "function") ||
            (effectActions.some(action => action.type === "status") &&
                typeof scene.applyStatusEffect !== "function") ||
            (effectActions.some(action => action.type === "protection") &&
                typeof scene.applyPhysicalBarrier !== "function") ||
            (effectActions.some(action => action.type === "heal") &&
                typeof scene.healPlayer !== "function")) {
            return false;
        }

        const cooldowns = scene.ensureSkillCooldowns(unit);
        if (!Array.isArray(cooldowns) || slotIndex < 0 || slotIndex > 2 ||
            !scene.spendMana(cost)) {
            return false;
        }

        let damageHitCount = 0;
        let deferredDamageCount = 0;
        let visualOnlyCount = 0;
        let healCount = 0;
        let buffCount = 0;
        let statusAttemptCount = 0;
        let debuffAttemptCount = 0;
        let cooldownReductionCount = 0;
        let protectionCount = 0;
        const messages = [];

        // Execute effects in the exact order authored in the tactical definition.
        // All targets, parameter values and APIs were preflighted before Mana.
        const damageActionCount = effectActions.filter(action => action.type === "damage").length;
        const sarenFrameRule = sarenFrameDamageRule(
            unit, config, slotIndex, damageActionCount
        );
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
        const executionTiming = definition.executionTiming;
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

        if (executionTiming && executionTiming.mode === "skillFrame" &&
            queueActorSkillFrameEffects(
                scene, unit, resolvedPrimary, slotIndex, config,
                effectActions, executionTiming
            )) {
            cooldowns[slotIndex] = cooldown;
            unit.skillCooldown = cooldowns[0] || 0;
            if (typeof scene.showStatusMessage === "function") {
                scene.showStatusMessage(String(config.name || "SKILL") +
                    "! IMPACT AT FRAME " + executionTiming.frame);
            }
            scene._skillUiSignature = "";
            if (typeof scene.refreshSkillButtons === "function") scene.refreshSkillButtons();
            if (typeof scene.refreshHud === "function") scene.refreshHud();
            return true;
        }

        for (const action of effectActions) {
            if (action.skipIfBattleResult && (scene._result || scene._pendingBattleResult)) {
                continue;
            }

            if (action.type === "visualOnly") {
                visualOnlyCount += action.targets.length;
                messages.push("CASTING PREVIEW ONLY · HP RESTORATION PENDING");
                continue;
            }

            if (action.type === "heal") {
                for (const target of action.targets) {
                    const restored = Number(scene.healPlayer(target, action.amount, unit)) || 0;
                    if (restored > 0) {
                        healCount++;
                        messages.push(String(target.name || "ALLY") + " +" + restored + " HP");
                    }
                }
                continue;
            }

            if (action.type === "damage") {
                let actionHitCount = 0;
                let actionDeferredCount = 0;

                if (sarenFrameRule && action === damageActions[0] &&
                    queueSarenFrameDamage(
                        scene, unit, resolvedPrimary, slotIndex, config,
                        action, definition, sarenFrameRule
                    )) {
                    actionDeferredCount++;
                    deferredDamageCount++;
                    messages.push("IMPACT AT FRAME " + sarenFrameRule.visibleFrame);
                    continue;
                }

                if (isArrowRainBarrage &&
                    action === damageActions[0] &&
                    scene.queueArrowRainSkillBarrage(
                        unit, action.targets, action.damage, definition.impactArea,
                        action.formulaContext
                    ) === true) {
                    deferredDamageCount += 10;
                    actionDeferredCount += 10;
                    messages.push("ARROW RAIN RELEASED · 10 ARROWS");
                    continue;
                }

                for (const target of action.targets) {
                    if (!target || !target.active || !target.alive || target.isEntering) continue;
                    if (isBreakArrowSkill && action.targets.length === 1 &&
                        target === resolvedPrimary &&
                        scene.queueBreakArrowSkillProjectile(
                            unit, target, action.damage, action.formulaContext
                        ) === true) {
                        actionHitCount++;
                        actionDeferredCount++;
                        deferredDamageCount++;
                        continue;
                    }
                    const applyDamage = () => scene.damageEnemy(target, action.damage);
                    const result = action.formulaContext &&
                        typeof scene.withDamageFormulaContext === "function"
                        ? scene.withDamageFormulaContext(unit, action.formulaContext, applyDamage)
                        : applyDamage();
                    if (result !== false) {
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

            if (action.type === "cooldownReduction") {
                const target = action.targets[0];
                const targetCooldowns = scene.ensureSkillCooldowns(target);
                const before = Math.max(0, Number(targetCooldowns[2]) || 0);
                const after = Math.max(0, before - action.seconds);
                const reduced = before - after;
                if (reduced > 0) {
                    targetCooldowns[2] = after;
                    cooldownReductionCount++;
                    const shownReduction = Math.round(reduced * 10) / 10;
                    messages.push(String(target.name || "ALLY") + " ULTIMATE CD -" +
                        shownReduction.toFixed(1) + "s");
                }
                continue;
            }

            if (action.type === "protection") {
                let applied = 0;
                for (const target of action.targets) {
                    if (scene.applyPhysicalBarrier(target, action.amount, action.duration, unit)) {
                        applied++;
                        protectionCount++;
                    }
                }
                if (applied > 0) messages.push("PHYSICAL BARRIER " + action.amount + " HP · " +
                    action.duration + "s · " + applied + " ALLY/IES");
                continue;
            }

            if (action.type === "buff") {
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
                continue;
            }

            if (action.type === "status") {
                let applied = 0;
                for (const target of action.targets) {
                    if (!target || !target.active || !target.alive || target.isEntering) continue;
                    statusAttemptCount++;
                    if (Math.random() * 100 < action.chance &&
                        scene.applyStatusEffect(target, action.key, {
                            duration: action.duration,
                            interval: action.interval,
                            damageRate: action.damageRate
                        })) {
                        applied++;
                    }
                }
                if (applied > 0) {
                    messages.push(String(action.key).toUpperCase() +
                        " APPLIED TO " + applied + " ENEMY(IES)");
                }
                continue;
            }

            if (action.type === "debuff") {
                let applied = 0;
                for (const target of action.targets) {
                    if (!target || !target.active || !target.alive || target.isEntering) continue;
                    debuffAttemptCount++;
                    if (Math.random() * 100 < action.chance &&
                        scene.applyBuffDebuff(target, action.key, {
                            duration: action.duration,
                            percent: action.percent
                        })) {
                        applied++;
                    }
                }
                if (applied > 0) {
                    messages.push(String(action.key).toUpperCase() +
                        " APPLIED TO " + applied + " ENEMY(IES)");
                }
            }
        }

        if (damageHitCount <= 0 && deferredDamageCount <= 0 && visualOnlyCount <= 0 &&
            healCount <= 0 && buffCount <= 0 && statusAttemptCount <= 0 && debuffAttemptCount <= 0 &&
            cooldownReductionCount <= 0 && protectionCount <= 0) {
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

    if (proto) {
        const originalActorAnimationFrame = proto.onActorAnimationFrame;
        proto.onActorAnimationFrame = function(unit, state, frameNumber, skillSlot = 0) {
            if (typeof originalActorAnimationFrame === "function") {
                originalActorAnimationFrame.apply(this, arguments);
            }
            resolveSarenFrameDamageCallback(
                this, unit, state, frameNumber, skillSlot
            );
        };

        const originalActorAnimationComplete = proto.onActorAnimationComplete;
        proto.onActorAnimationComplete = function(unit, state) {
            if (typeof originalActorAnimationComplete === "function") {
                originalActorAnimationComplete.apply(this, arguments);
            }
            if (state === "skill") removePendingSarenFrameDamage(this, unit);
        };

        const originalActorAnimationInterrupted = proto.onActorAnimationInterrupted;
        proto.onActorAnimationInterrupted = function(unit, previousState, nextState) {
            if (typeof originalActorAnimationInterrupted === "function") {
                originalActorAnimationInterrupted.apply(this, arguments);
            }
            if (previousState === "skill" && nextState !== "skill") {
                removePendingSarenFrameDamage(this, unit);
            }
        };
        frameDamageHookInstalled = true;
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

    function isCooldownReductionConfig(config) {
        return !!(config && config.actorOwnedDefinition === true &&
            Array.isArray(config.effects) &&
            config.effects.some(effect => effect && effect.type === "cooldownReduction"));
    }

    // Reject a manual activation immediately when no ally can benefit. If an
    // already-queued command loses its candidate before execution, keep it in
    // a readable wait state rather than burning its retry allowance.
    if (proto && typeof proto.beginSkillTargeting === "function" &&
        !proto._ccElegantAirTargetGateInstalled) {
        const originalBeginSkillTargeting = proto.beginSkillTargeting;
        proto.beginSkillTargeting = function(unit, slotIndex) {
            const config = typeof this.getSkillSlotConfig === "function"
                ? this.getSkillSlotConfig(unit, slotIndex) : null;
            if (isCooldownReductionConfig(config) &&
                !findNearestAllyWithUltimateCooldown(this, unit)) {
                if (typeof this.showStatusMessage === "function") {
                    this.showStatusMessage("NO ALLY ULTIMATE ON COOLDOWN");
                }
                return false;
            }
            return originalBeginSkillTargeting.apply(this, arguments);
        };
        if (typeof proto.skillCommandWaitReason === "function") {
            const originalSkillCommandWaitReason = proto.skillCommandWaitReason;
            proto.skillCommandWaitReason = function(command, config) {
                const reason = originalSkillCommandWaitReason.apply(this, arguments);
                if (reason === "READY" && command && isCooldownReductionConfig(config) &&
                    !findNearestAllyWithUltimateCooldown(this, command.unit)) {
                    return "ALLY ULTIMATE";
                }
                return reason;
            };
        }
        Object.defineProperty(proto, "_ccElegantAirTargetGateInstalled", {
            value: true, configurable: false, enumerable: false, writable: false
        });
    }

    // Keep the existing skill preview useful after damage becomes Actor-stat
    // driven. The displayed value is the deterministic pre-critical average;
    // combat hits still roll variance / critical / Skill Chain independently.
    if (proto && typeof proto.skillPreviewSummary === "function" &&
        !proto._ccActorSkillFormulaPreviewInstalled) {
        const originalSkillPreviewSummary = proto.skillPreviewSummary;
        proto.skillPreviewSummary = function(unit, config, slotIndex) {
            const summary = originalSkillPreviewSummary.call(this, unit, config, slotIndex);
            if (!summary || !unit || !config || config.actorOwnedDefinition !== true) {
                return summary;
            }
            const cooldownEffect = Array.isArray(config.effects)
                ? config.effects.find(effect => effect && effect.type === "cooldownReduction")
                : null;
            if (cooldownEffect) {
                const ally = findNearestAllyWithUltimateCooldown(this, unit);
                summary.description = config.description || "Reduce nearest eligible ally Ultimate cooldown.";
                summary.result = ally
                    ? "ULTIMATE CD -" + Number(cooldownEffect.seconds).toFixed(1) +
                        "s · " + String(ally.name || "ALLY")
                    : "NO ALLY ULTIMATE ON COOLDOWN";
                return summary;
            }
            const damageEffect = Array.isArray(config.effects)
                ? config.effects.find(effect => effect && effect.type === "damage" &&
                    effect.power && effect.power.mode === "formula")
                : null;
            const previewApi = window.CC_BuffDebuff;
            if (!damageEffect || !previewApi ||
                typeof previewApi.previewFormulaDamage !== "function") return summary;

            const power = damageEffect.power;
            const formula = {
                atkMultiplier: Number(power.atkMultiplier),
                flatPower: Number(power.flatPower) || 0,
                defensePenetration: Number(power.defensePenetration) || 0,
                skillLevel: Math.max(1, Math.min(5, Math.floor(Number(config.skillLevel) || 1))),
                skillLevelScaling: power.skillLevelScaling !== false,
                currentHpScaling: power.currentHpScaling
                    ? Object.assign({}, power.currentHpScaling) : undefined
            };
            const estimateFor = target => {
                if (!target) return NaN;
                return Number(previewApi.previewFormulaDamage(target, unit, formula));
            };
            const key = String(config.legacyBattleKey || config.effect || "");
            if (config.targetType === "singleEnemy") {
                const target = typeof this.currentSkillTarget === "function"
                    ? this.currentSkillTarget(unit, config) : null;
                const estimate = estimateFor(target);
                if (Number.isFinite(estimate)) {
                    summary.result = "EXPECTED DAMAGE: " + Math.floor(estimate) +
                        " ±15% · " + String(target.name || "TARGET");
                }
                return summary;
            }

            if (config.targetType === "multipleEnemies") {
                const targets = typeof this.skillEffectTargets === "function"
                    ? this.skillEffectTargets(unit, config) : [];
                const firstTarget = Array.isArray(targets) ? targets.find(Boolean) : null;
                const estimate = estimateFor(firstTarget);
                if (Number.isFinite(estimate)) {
                    summary.result = key === "archerPiercingShot"
                        ? "EXPECTED " + Math.floor(estimate) + " / ARROW · 10 ARROWS"
                        : "EXPECTED " + Math.floor(estimate) + " × " +
                            (Array.isArray(targets) ? targets.length : 0) + " ENEMY(IES) · ±15%";
                }
            }
            return summary;
        };
        Object.defineProperty(proto, "_ccActorSkillFormulaPreviewInstalled", {
            value: true,
            configurable: false,
            enumerable: false,
            writable: false
        });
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
        if (config.targetType === "singleAlly") {
            return chosenTarget && Array.isArray(scene._players) &&
                scene._players.includes(chosenTarget) && chosenTarget.alive &&
                !chosenTarget.isEntering ? [chosenTarget] : [];
        }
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

            const configForImpactPreview = unit &&
                typeof this.getSkillSlotConfig === "function"
                ? this.getSkillSlotConfig(unit, slotIndex) : null;
            const primaryTarget = chosenTarget ||
                (unit && configForImpactPreview &&
                 typeof this.currentSkillTarget === "function"
                    ? this.currentSkillTarget(unit, configForImpactPreview)
                    : null);

            const result = originalActivateSkillForNativePresentation.apply(this, arguments);
            if (result && animationId > 0 && targetSprites.length > 0) {
                playNativeSkillAnimation(this, animationId, targetSprites);
            }
            if (result && unit && Number(unit.databaseActorId) === 2 &&
                configForImpactPreview &&
                ((slotIndex === 0 && Number(configForImpactPreview.skillId) === 164) ||
                 (slotIndex === 2 && Number(configForImpactPreview.skillId) === 166))) {
                createSarenSkillAreaMarker(
                    this, unit, primaryTarget, configForImpactPreview, slotIndex
                );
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

    sarenAoEPreviewHookInstalled = !!(proto &&
        typeof proto.updateArrowRainAreaMarkers === "function");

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
                frameDamageHookInstalled,
                sarenAoEPreviewHookInstalled,
                hookTarget: "Scene_CCPrototype.getSkillSlotConfig",
                executionHookTarget: "Scene_CCPrototype.executeActorOwnedSkillDefinition",
                genericExecutionMode: "orderedHealFormulaDamageBuffStatusDebuffProtectionCooldownReduction",
                formulaPreviewHookInstalled: !!proto._ccActorSkillFormulaPreviewInstalled,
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
        "; frame damage hook=" + (frameDamageHookInstalled ? "ready" : "missing") +
        "; Saren AoE preview=" + (sarenAoEPreviewHookInstalled ? "ready" : "missing") +
        "; generic mode=orderedDamageBuffStatusDebuffCooldownReduction.");
})();
