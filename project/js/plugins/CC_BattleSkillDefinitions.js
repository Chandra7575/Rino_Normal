/*:
 * @target MZ
 * @plugindesc v0.3.4 Validates self barriers and animation-frame skill timing (MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_BattleSkillDefinitions.js v0.3.4
 * ---------------------------------------------------------------------------
 * OPTIONAL PLUGIN #17. Load immediately after CC_ActorSkillKit.js (#16).
 *
 * DATA FILE
 *   data/CC_BattleSkillDefinitions.json
 *
 * PURPOSE
 * - Load schema-versioned tactical definitions keyed by native MZ Skill ID.
 * - Validate costs, cooldowns, flat / ATK-scaled damage powers (including optional missing-HP coefficient scaling), target selectors, ordered effects, parameter
 *   references, Auto Skill conditions, native Skill records and Actor mappings.
 * - Expose immutable definitions to CC_ActorSkillExecution.js (#18).
 *
 * EXECUTION BOUNDARY
 * - This plugin loads and validates; plugin #18 owns runtime execution.
 * - The current #18 generic handler supports lowestHpAlly single-ally recovery,
 *   formula-scaled healing, Actor-owned damage / protection, and the bounded
 *   visualOnly / castingPreview effect.
 * - Optional executionTiming metadata can group damage and protection at a
 *   configured Actor skill animation frame. The frame callback is executed by #18.
 * - A valid loader state does not mean every schema effect family is generic.
 * - Mapping / configured-kit read failures now fail closed: definitions are
 *   not exposed as ready data when required cross-validation cannot complete.
 * - No eval, dynamic code, native MZ damage formula, MP / TP or learning rules.
 *
 * API
 *   CC_BattleSkillDefinitions.isReady()
 *   CC_BattleSkillDefinitions.getDefinition(skillId)
 *   CC_BattleSkillDefinitions.getDefinitions()
 *   CC_BattleSkillDefinitions.diagnostics()
 *
 * Target engine: RPG Maker MZ 1.8.0. No third-party libraries.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_BattleSkillDefinitions";
    const VERSION = "0.3.4";
    const SCHEMA_VERSION = 1;
    const DATA_FILE = "data/CC_BattleSkillDefinitions.json";
    const TARGET_TYPES = ["self", "singleEnemy", "multipleEnemies", "singleAlly", "allAllies"];
    const PRIMARY_TARGET_MODES = ["source", "nearestValidInActorStrikeRange", "frontmostValidInActorStrikeRange", "selectedAlly", "lowestHpAlly"];
    const EFFECT_TARGET_MODES = [
        "primaryTarget", "allValidInActorStrikeRange",
        "areaAroundPrimary", "allAlliesInSameLane"
    ];
    const TARGET_SELECTORS = [
        "source", "primaryTarget", "effectTargets",
        "statusAreaAroundPrimary", "allAlliesInSameLane",
        "allAlliesWithinRange", "nearestAllyWithUltimateCooldown"
    ];
    const CONDITION_TYPES = [
        "manaAtLeast", "hasPrimaryTarget", "targetCountAtLeast",
        "autoStrategyIs", "bossInActorStrikeRange", "targetHpAtMost",
        "targetHpFractionAtMost", "targetWithinBaseDistancePx",
        "pendingTelegraphThreatensSourceLane",
        "threatenedAllyGuardRemainingAtMostSeconds",
        "allyGuardRemainingAtMostSeconds", "enemyThreatensSourceLane"
    ];
    const STATUS_KEYS = ["poison", "burn"];
    const BUFF_KEYS = ["atk_up", "crit_rate_up"];
    const DEBUFF_KEYS = ["spd_down"];

    if (window.CC_BattleSkillDefinitions) {
        console.warn("[" + PLUGIN_NAME + "] Duplicate load ignored.");
        return;
    }

    let state = "loading";
    let schemaVersion = 0;
    let payload = null;
    let pendingPayload = null;
    let definitions = new Map();
    let issues = [];
    let skillKitChecked = false;
    let legacyMappingCount = 0;
    let legacyMappingCoverage = 0;
    let configuredAssignmentCount = 0;
    let configuredAssignmentCoverage = 0;

    function issue(severity, code, message, skillId = 0, field = "") {
        issues.push(Object.freeze({
            severity,
            code,
            message,
            skillId: Number(skillId) || 0,
            field: String(field || "")
        }));
    }

    function finiteNumber(value) {
        return typeof value === "number" && Number.isFinite(value);
    }

    function positiveNumber(value) {
        return finiteNumber(value) && value > 0;
    }

    function validateParameterReference(value, skillId, field, allowedTransform) {
        if (value === undefined) return;
        if (!value || typeof value !== "object" ||
            typeof value.plugin !== "string" || !value.plugin.trim() ||
            typeof value.name !== "string" || !value.name.trim()) {
            issue("error", "parameter-reference-invalid",
                "Plugin parameter reference must contain non-empty plugin and name strings.",
                skillId, field);
            return;
        }
        if (value.transform !== undefined && value.transform !== allowedTransform) {
            issue("error", "parameter-transform-unsupported",
                "The parameter reference uses an unsupported value transform.",
                skillId, field);
        }
    }

    function validateAreaShape(shape, skillId, field) {
        if (!shape || typeof shape !== "object" || shape.mode !== "areaAroundPrimary") {
            issue("error", "target-shape-invalid",
                "Area target shape must use areaAroundPrimary mode.",
                skillId, field);
            return;
        }
        const hasCircleRadius = shape.maxDistancePx !== undefined;
        const hasEllipseRadius = shape.maxDistanceXPx !== undefined ||
            shape.maxDistanceYPx !== undefined;
        if (hasCircleRadius && hasEllipseRadius) {
            issue("error", "target-distance-shape-conflict",
                "Area target must define either a circular radius or both ellipse radii, not both.",
                skillId, field);
        } else if (hasCircleRadius && !positiveNumber(shape.maxDistancePx)) {
            issue("error", "target-distance-invalid",
                "Area target maxDistancePx must be a positive number.",
                skillId, field);
        } else if (hasEllipseRadius &&
            (!positiveNumber(shape.maxDistanceXPx) ||
             !positiveNumber(shape.maxDistanceYPx))) {
            issue("error", "target-ellipse-distance-invalid",
                "Area target ellipse must define positive maxDistanceXPx and maxDistanceYPx values.",
                skillId, field);
        } else if (!hasCircleRadius && !hasEllipseRadius) {
            issue("error", "target-distance-invalid",
                "Area target must define maxDistancePx or both ellipse radii.",
                skillId, field);
        }
        if (shape.maxRowDistance !== undefined &&
            (!Number.isSafeInteger(shape.maxRowDistance) || shape.maxRowDistance < 0)) {
            issue("error", "target-row-distance-invalid",
                "Area target maxRowDistance must be a non-negative integer.",
                skillId, field);
        }
    }

    function validateTargeting(targeting, skillId) {
        if (!targeting || typeof targeting !== "object" ||
            !TARGET_TYPES.includes(targeting.type)) {
            issue("error", "targeting-type-invalid",
                "Targeting type is missing or unsupported.", skillId, "targeting.type");
            return;
        }
        const primary = targeting.primaryTarget;
        if (!primary || !PRIMARY_TARGET_MODES.includes(primary.mode)) {
            issue("error", "primary-target-invalid",
                "Primary target mode is missing or unsupported.", skillId, "targeting.primaryTarget");
        } else if (targeting.type === "self" && primary.mode !== "source") {
            issue("error", "self-primary-target-invalid",
                "Self-targeting skills must use the source as their primary target.",
                skillId, "targeting.primaryTarget");
        } else if (targeting.type === "singleAlly" &&
            !["selectedAlly", "lowestHpAlly"].includes(primary.mode)) {
            issue("error", "single-ally-primary-target-invalid",
                "singleAlly skills must use selectedAlly or lowestHpAlly primary targeting.",
                skillId, "targeting.primaryTarget");
        } else if (targeting.type !== "self" && targeting.type !== "singleAlly" &&
            ["source", "selectedAlly", "lowestHpAlly"].includes(primary.mode)) {
            issue("error", "enemy-primary-target-invalid",
                "Enemy-targeting skills must acquire a valid primary enemy.",
                skillId, "targeting.primaryTarget");
        }

        const effectTargets = targeting.effectTargets;
        if (!effectTargets || !EFFECT_TARGET_MODES.includes(effectTargets.mode)) {
            issue("error", "effect-target-mode-invalid",
                "Effect target mode is missing or unsupported.", skillId, "targeting.effectTargets");
            return;
        }
        if (effectTargets.mode === "areaAroundPrimary") {
            validateAreaShape(effectTargets, skillId, "targeting.effectTargets");
        }
        if (effectTargets.manualFocusPolicy !== undefined &&
            !["restrictToFocusedTargetWhenValid", "preserveAllCandidates"].includes(effectTargets.manualFocusPolicy)) {
            issue("error", "manual-focus-policy-invalid",
                "manualFocusPolicy is not supported by schema v1.",
                skillId, "targeting.effectTargets.manualFocusPolicy");
        }
        if (effectTargets.manualFocusPolicy !== undefined &&
            effectTargets.mode !== "allValidInActorStrikeRange") {
            issue("error", "manual-focus-policy-target-mode-invalid",
                "manualFocusPolicy is only valid with allValidInActorStrikeRange.",
                skillId, "targeting.effectTargets.manualFocusPolicy");
        }
        if (effectTargets.mode === "allAlliesInSameLane" && targeting.type !== "self") {
            issue("error", "ally-lane-target-type-invalid",
                "allAlliesInSameLane requires self targeting for this schema version.",
                skillId, "targeting.effectTargets");
        }
        if (targeting.type === "singleEnemy" && effectTargets.mode !== "primaryTarget") {
            issue("error", "single-enemy-target-mode-invalid",
                "singleEnemy skills must resolve their effect targets from primaryTarget.",
                skillId, "targeting.effectTargets");
        }
    }

    function validateCondition(node, skillId, field, depth = 0, counter = { count: 0 }) {
        if (!node || typeof node !== "object" || Array.isArray(node) || depth > 8) {
            issue("error", "auto-condition-invalid",
                "Auto Skill condition must be an object with a supported expression.",
                skillId, field);
            return;
        }
        counter.count += 1;
        if (counter.count > 64) {
            issue("error", "auto-condition-limit",
                "Auto Skill condition tree exceeds the 64-node safety limit.",
                skillId, field);
            return;
        }
        const groupKeys = ["all", "any"].filter(key => Object.prototype.hasOwnProperty.call(node, key));
        if (groupKeys.length > 0) {
            if (groupKeys.length !== 1 || !Array.isArray(node[groupKeys[0]]) ||
                node[groupKeys[0]].length === 0) {
                issue("error", "auto-condition-group-invalid",
                    "Auto Skill all/any groups must contain a non-empty array and cannot be combined.",
                    skillId, field);
                return;
            }
            node[groupKeys[0]].forEach((child, index) =>
                validateCondition(child, skillId, field + "." + groupKeys[0] + "[" + index + "]",
                    depth + 1, counter));
            return;
        }

        const type = String(node.type || "");
        if (!CONDITION_TYPES.includes(type)) {
            issue("error", "auto-condition-type-invalid",
                "Auto Skill condition type is unsupported: " + type + ".",
                skillId, field + ".type");
            return;
        }
        const numericTypes = [
            "manaAtLeast", "targetCountAtLeast", "targetHpAtMost",
            "targetHpFractionAtMost", "targetWithinBaseDistancePx",
            "threatenedAllyGuardRemainingAtMostSeconds",
            "allyGuardRemainingAtMostSeconds"
        ];
        if (numericTypes.includes(type) && !finiteNumber(node.value)) {
            issue("error", "auto-condition-value-invalid",
                "Auto Skill condition " + type + " requires a finite numeric value.",
                skillId, field + ".value");
        }
        if (type === "targetHpFractionAtMost" &&
            finiteNumber(node.value) && (node.value < 0 || node.value > 1)) {
            issue("error", "auto-condition-fraction-invalid",
                "Target HP fraction must be between 0 and 1.",
                skillId, field + ".value");
        }
        if ((type === "manaAtLeast" || type === "targetCountAtLeast" ||
            type === "targetHpAtMost" || type === "targetWithinBaseDistancePx" ||
            type.endsWith("Seconds")) && finiteNumber(node.value) && node.value < 0) {
            issue("error", "auto-condition-negative-value",
                "Auto Skill threshold values cannot be negative.",
                skillId, field + ".value");
        }
        if (type === "autoStrategyIs" &&
            !["balanced", "aggressive"].includes(String(node.value || ""))) {
            issue("error", "auto-strategy-invalid",
                "Auto Skill strategy must be balanced or aggressive.",
                skillId, field + ".value");
        }
        if ((type === "hasPrimaryTarget" || type === "bossInActorStrikeRange" ||
            type === "pendingTelegraphThreatensSourceLane" ||
            type === "enemyThreatensSourceLane") &&
            Object.prototype.hasOwnProperty.call(node, "value")) {
            issue("error", "auto-condition-unexpected-value",
                "This Auto Skill condition does not accept a value field.",
                skillId, field + ".value");
        }
    }

    function validateEffects(effects, skillId) {
        if (!Array.isArray(effects) || effects.length === 0 || effects.length > 12) {
            issue("error", "effects-array-invalid",
                "Each skill must contain between 1 and 12 ordered effects.",
                skillId, "effects");
            return;
        }
        effects.forEach((effect, index) => {
            const field = "effects[" + index + "]";
            if (!effect || typeof effect !== "object" || Array.isArray(effect)) {
                issue("error", "effect-record-invalid",
                    "Effect entry must be an object.", skillId, field);
                return;
            }
            if (!TARGET_SELECTORS.includes(effect.targetSelector)) {
                issue("error", "effect-target-selector-invalid",
                    "Effect targetSelector is missing or unsupported.",
                    skillId, field + ".targetSelector");
            }
            if (effect.skipIfBattleResult !== undefined &&
                typeof effect.skipIfBattleResult !== "boolean") {
                issue("error", "effect-result-policy-invalid",
                    "skipIfBattleResult must be a boolean when supplied.",
                    skillId, field + ".skipIfBattleResult");
            }
            if (effect.enabledParameters !== undefined) {
                if (!Array.isArray(effect.enabledParameters)) {
                    issue("error", "effect-enabled-parameters-invalid",
                        "enabledParameters must be an array when supplied.",
                        skillId, field + ".enabledParameters");
                } else {
                    effect.enabledParameters.forEach((reference, refIndex) =>
                        validateParameterReference(reference, skillId,
                            field + ".enabledParameters[" + refIndex + "]"));
                }
            }
            if (effect.rollMode !== undefined &&
                effect.rollMode !== "independentPerTarget") {
                issue("error", "effect-roll-mode-invalid",
                    "rollMode must be independentPerTarget when supplied.",
                    skillId, field + ".rollMode");
            }

            if (effect.type === "damage") {
                const power = effect.power;
                if (!power || typeof power !== "object" || Array.isArray(power)) {
                    issue("error", "damage-power-invalid",
                        "Damage effects require a valid flat or formula power object.",
                        skillId, field + ".power");
                } else if (power.mode === "flat") {
                    if (!finiteNumber(power.value) || power.value < 0) {
                        issue("error", "damage-power-invalid",
                            "Flat damage power requires a non-negative numeric value.",
                            skillId, field + ".power.value");
                    }
                } else if (power.mode === "formula") {
                    const hpScaling = power.currentHpScaling;
                    const hpScalingValid = hpScaling === undefined ||
                        (!!hpScaling && typeof hpScaling === "object" &&
                            !Array.isArray(hpScaling) &&
                            hpScaling.mode === "missingHpBonus" &&
                            finiteNumber(hpScaling.maxBonusAtkMultiplier) &&
                            hpScaling.maxBonusAtkMultiplier >= 0 &&
                            hpScaling.maxBonusAtkMultiplier <= 3);
                    if (!finiteNumber(power.atkMultiplier) || power.atkMultiplier < 0 ||
                        !finiteNumber(power.flatPower) || power.flatPower < 0 ||
                        (power.defensePenetration !== undefined &&
                            (!finiteNumber(power.defensePenetration) ||
                             power.defensePenetration < 0 || power.defensePenetration > 1)) ||
                        (power.referenceDamage !== undefined &&
                            (!finiteNumber(power.referenceDamage) || power.referenceDamage < 0)) ||
                        (power.skillLevelScaling !== undefined &&
                            typeof power.skillLevelScaling !== "boolean") ||
                        !hpScalingValid) {
                        issue("error", "damage-formula-power-invalid",
                            "Formula power requires non-negative atkMultiplier / flatPower, optional 0–1 defensePenetration, optional referenceDamage / skillLevelScaling, and optional currentHpScaling { mode: missingHpBonus, maxBonusAtkMultiplier: 0–3 }.",
                            skillId, field + ".power");
                    }
                } else {
                    issue("error", "damage-power-mode-invalid",
                        "Damage power mode must be flat or formula.",
                        skillId, field + ".power.mode");
                }
                if (effect.element !== "source" && effect.element !== undefined) {
                    issue("error", "damage-element-invalid",
                        "Only source Attribute attribution is supported in schema v1.",
                        skillId, field + ".element");
                }
            } else if (effect.type === "heal") {
                const power = effect.power;
                if (effect.targetSelector !== "primaryTarget" ||
                    !power || typeof power !== "object" || Array.isArray(power) ||
                    power.mode !== "formula" ||
                    !finiteNumber(power.atkMultiplier) ||
                    power.atkMultiplier < 0 || power.atkMultiplier > 3 ||
                    !finiteNumber(power.flatPower) ||
                    power.flatPower < 0 || power.flatPower > 10000 ||
                    (power.skillLevelScaling !== undefined &&
                        typeof power.skillLevelScaling !== "boolean")) {
                    issue("error", "heal-power-invalid",
                        "Heal effects require primaryTarget and a bounded formula with non-negative ATK multiplier / flatPower and optional Skill Level scaling.",
                        skillId, field);
                }
            } else if (effect.type === "status") {
                if (!STATUS_KEYS.includes(effect.statusKey)) {
                    issue("error", "status-key-invalid",
                        "Status effect key must be poison or burn.",
                        skillId, field + ".statusKey");
                }
                if (!finiteNumber(effect.chancePercent) ||
                    effect.chancePercent < 0 || effect.chancePercent > 100) {
                    issue("error", "status-chance-invalid",
                        "Status chancePercent must be between 0 and 100.",
                        skillId, field + ".chancePercent");
                }
                if (!positiveNumber(effect.durationSeconds) ||
                    !positiveNumber(effect.tickIntervalSeconds) ||
                    !positiveNumber(effect.damageRateMaxHp) ||
                    effect.damageRateMaxHp > 0.25) {
                    issue("error", "status-tuning-invalid",
                        "Status duration, tick interval and max-HP damage rate are invalid.",
                        skillId, field);
                }
                validateParameterReference(effect.chanceParameter, skillId,
                    field + ".chanceParameter");
                validateParameterReference(effect.durationParameter, skillId,
                    field + ".durationParameter");
                validateParameterReference(effect.tickIntervalParameter, skillId,
                    field + ".tickIntervalParameter");
                validateParameterReference(effect.damageRateParameter, skillId,
                    field + ".damageRateParameter", "percentToFraction");
                if (effect.targetSelector === "statusAreaAroundPrimary") {
                    validateAreaShape(effect.targetShape, skillId, field + ".targetShape");
                }
            } else if (effect.type === "buff" || effect.type === "debuff") {
                const allowedKeys = effect.type === "buff" ? BUFF_KEYS : DEBUFF_KEYS;
                const key = effect.type === "buff" ? effect.buffKey : effect.debuffKey;
                if (!allowedKeys.includes(key)) {
                    issue("error", "buff-debuff-key-invalid",
                        "Buff/debuff key is not supported by schema v1.",
                        skillId, field);
                }
                if (!finiteNumber(effect.percent) || effect.percent < 0 || effect.percent > 200 ||
                    !positiveNumber(effect.durationSeconds)) {
                    issue("error", "buff-debuff-tuning-invalid",
                        "Buff/debuff percent or duration is invalid.",
                        skillId, field);
                }
                if (effect.type === "debuff" &&
                    (!finiteNumber(effect.chancePercent) ||
                     effect.chancePercent < 0 || effect.chancePercent > 100)) {
                    issue("error", "debuff-chance-invalid",
                        "Debuff chancePercent must be between 0 and 100.",
                        skillId, field + ".chancePercent");
                }
                validateParameterReference(effect.percentParameter, skillId,
                    field + ".percentParameter");
                validateParameterReference(effect.durationParameter, skillId,
                    field + ".durationParameter");
                if (effect.type === "debuff") {
                    validateParameterReference(effect.chanceParameter, skillId,
                        field + ".chanceParameter");
                }
                if (effect.targetSelector === "statusAreaAroundPrimary") {
                    validateAreaShape(effect.targetShape, skillId, field + ".targetShape");
                }
            } else if (effect.type === "cooldownReduction") {
                if (effect.targetSelector !== "nearestAllyWithUltimateCooldown" ||
                    !positiveNumber(effect.seconds) || effect.seconds > 10) {
                    issue("error", "cooldown-reduction-effect-invalid",
                        "Cooldown reduction requires the nearest-ally Ultimate cooldown selector and a positive reduction of at most 10 seconds.",
                        skillId, field);
                }
            } else if (effect.type === "visualOnly") {
                if (effect.purpose !== "castingPreview" ||
                    effect.targetSelector !== "primaryTarget") {
                    issue("error", "visual-only-effect-invalid",
                        "visualOnly is reserved for a castingPreview on primaryTarget.",
                        skillId, field);
                }
            } else if (effect.type === "protection") {
                const barrier = effect.barrier;
                const validTargetSelector = effect.targetSelector === "source" ||
                    effect.targetSelector === "allAlliesWithinRange";
                const validRange = effect.targetSelector === "source"
                    ? effect.rangePx === undefined
                    : positiveNumber(effect.rangePx) && effect.rangePx <= 1000;
                if (effect.protectionKey !== "physicalBarrier" ||
                    !validTargetSelector || !validRange ||
                    !positiveNumber(effect.durationSeconds) ||
                    !barrier || barrier.mode !== "sourceMaxHpPercent" ||
                    !positiveNumber(barrier.basePercent) || barrier.basePercent > 100 ||
                    !finiteNumber(barrier.skillLevelBonusPercent) ||
                    barrier.skillLevelBonusPercent < 0 || barrier.skillLevelBonusPercent > 100) {
                    issue("error", "protection-effect-invalid",
                        "Protection requires a physical barrier, a supported source / living-allies selector, duration, and source-MHP scaling.",
                        skillId, field);
                }
            } else {
                issue("error", "effect-type-unsupported",
                    "Effect type is unsupported by schema v1: " + String(effect.type || "") + ".",
                    skillId, field + ".type");
            }
        });
    }

    function validateImpactArea(impactArea, skillId) {
        if (impactArea === undefined) return;
        const field = "impactArea";
        if (!impactArea || typeof impactArea !== "object" || Array.isArray(impactArea)) {
            issue("error", "impact-area-invalid",
                "impactArea must be an object when supplied.", skillId, field);
            return;
        }
        const mode = String(impactArea.mode || "");
        if (!["spreadOnly", "damageArea"].includes(mode)) {
            issue("error", "impact-area-mode-invalid",
                "impactArea.mode must be spreadOnly or damageArea.",
                skillId, field + ".mode");
            return;
        }
        const shape = String(impactArea.shape || "");
        if (mode === "spreadOnly") {
            if (shape !== "ellipse") {
                issue("error", "impact-spread-shape-invalid",
                    "spreadOnly impact areas currently require ellipse shape.",
                    skillId, field + ".shape");
            }
            if (!positiveNumber(impactArea.radiusX) || !positiveNumber(impactArea.radiusY)) {
                issue("error", "impact-spread-radius-invalid",
                    "spreadOnly requires positive radiusX and radiusY values in pixels.",
                    skillId, field);
            }
            if (impactArea.scaleWithTargetFootprint !== undefined &&
                typeof impactArea.scaleWithTargetFootprint !== "boolean") {
                issue("error", "impact-spread-scale-invalid",
                    "scaleWithTargetFootprint must be boolean when supplied.",
                    skillId, field + ".scaleWithTargetFootprint");
            }
            if (impactArea.scaleWithTargetFootprint === true) {
                const scaleX = impactArea.footprintScaleX;
                const scaleY = impactArea.footprintScaleY;
                const minX = impactArea.minRadiusX;
                const minY = impactArea.minRadiusY;
                if (!positiveNumber(scaleX) || scaleX > 2 ||
                    !positiveNumber(scaleY) || scaleY > 2 ||
                    !positiveNumber(minX) || !positiveNumber(minY) ||
                    (positiveNumber(impactArea.radiusX) && minX > impactArea.radiusX) ||
                    (positiveNumber(impactArea.radiusY) && minY > impactArea.radiusY)) {
                    issue("error", "impact-spread-footprint-invalid",
                        "Footprint scaling requires scale factors in (0, 2], positive minimum radii, and minimums no larger than maximum radii.",
                        skillId, field);
                }
            } else if (impactArea.footprintScaleX !== undefined ||
                impactArea.footprintScaleY !== undefined ||
                impactArea.minRadiusX !== undefined ||
                impactArea.minRadiusY !== undefined) {
                issue("error", "impact-spread-footprint-unused",
                    "Footprint scale values require scaleWithTargetFootprint=true.",
                    skillId, field);
            }
            return;
        }
        if (!["circle", "ellipse"].includes(shape)) {
            issue("error", "impact-damage-shape-invalid",
                "damageArea impact areas must use circle or ellipse shape.",
                skillId, field + ".shape");
        }
        if (shape === "circle" && !positiveNumber(impactArea.radiusPx)) {
            issue("error", "impact-damage-radius-invalid",
                "Circular damageArea requires a positive radiusPx value in pixels.",
                skillId, field + ".radiusPx");
        }
        if (shape === "ellipse" &&
            (!positiveNumber(impactArea.radiusX) || !positiveNumber(impactArea.radiusY) ||
                impactArea.scatterRadiusCells !== undefined)) {
            issue("error", "impact-damage-radii-invalid",
                "Elliptical damageArea requires positive radiusX and radiusY pixel values and does not support circular scatterRadiusCells.",
                skillId, field);
        }
        if (impactArea.scatterRadiusCells !== undefined &&
            (shape !== "circle" || !positiveNumber(impactArea.scatterRadiusCells) ||
                impactArea.scatterRadiusCells > 5)) {
            issue("error", "impact-scatter-radius-invalid",
                "Circular scatterRadiusCells must be positive, no greater than 5, and paired with a circle damageArea.",
                skillId, field + ".scatterRadiusCells");
        }
        if (impactArea.targetPolicy !== undefined &&
            impactArea.targetPolicy !== "allValidEnemies") {
            issue("error", "impact-damage-target-policy-invalid",
                "damageArea targetPolicy must be allValidEnemies when supplied.",
                skillId, field + ".targetPolicy");
        }
        if (impactArea.scaleWithTargetFootprint !== undefined ||
            impactArea.footprintScaleX !== undefined ||
            impactArea.footprintScaleY !== undefined ||
            impactArea.minRadiusX !== undefined ||
            impactArea.minRadiusY !== undefined) {
            issue("error", "impact-damage-footprint-option-invalid",
                "Footprint spread options are valid only for spreadOnly mode.",
                skillId, field);
        }
    }

    function validateDefinition(skillId, definition) {
        if (!definition || typeof definition !== "object" || Array.isArray(definition)) {
            issue("error", "skill-definition-invalid",
                "Skill definition must be an object.", skillId, "skills." + skillId);
            return;
        }
        if (typeof definition.legacyBattleKey !== "string" ||
            !/^[A-Za-z][A-Za-z0-9_]*$/.test(definition.legacyBattleKey)) {
            issue("error", "legacy-key-invalid",
                "legacyBattleKey must be a non-empty identifier.",
                skillId, "legacyBattleKey");
        }
        if (!Number.isSafeInteger(definition.manaCost) || definition.manaCost < 0) {
            issue("error", "mana-cost-invalid",
                "manaCost must be a non-negative integer.",
                skillId, "manaCost");
        }
        if (!finiteNumber(definition.cooldownSeconds) || definition.cooldownSeconds < 0) {
            issue("error", "cooldown-invalid",
                "cooldownSeconds must be a non-negative number.",
                skillId, "cooldownSeconds");
        }
        validateTargeting(definition.targeting, skillId);
        validateImpactArea(definition.impactArea, skillId);
        validateEffects(definition.effects, skillId);

        if (definition.executionTiming !== undefined) {
            const timing = definition.executionTiming;
            if (!timing || typeof timing !== "object" || Array.isArray(timing) ||
                timing.mode !== "skillFrame" ||
                !Number.isSafeInteger(timing.frame) || timing.frame < 1 || timing.frame > 60) {
                issue("error", "execution-timing-invalid",
                    "executionTiming requires mode skillFrame and an integer frame from 1 to 60.",
                    skillId, "executionTiming");
            } else if (!Array.isArray(definition.effects) ||
                !definition.effects.every(effect => effect &&
                    ["damage", "protection"].includes(effect.type))) {
                issue("error", "execution-timing-effect-unsupported",
                    "skillFrame timing currently supports ordered damage and protection effects only.",
                    skillId, "executionTiming");
            }
        }

        if (!definition.autoUse || typeof definition.autoUse !== "object" ||
            typeof definition.autoUse.enabled !== "boolean" ||
            !Number.isSafeInteger(definition.autoUse.priority) ||
            definition.autoUse.priority < 0 || definition.autoUse.priority > 1000) {
            issue("error", "auto-use-invalid",
                "autoUse requires enabled and a priority between 0 and 1000.",
                skillId, "autoUse");
        } else {
            validateCondition(definition.autoUse.when, skillId, "autoUse.when");
        }
        if (definition.presentation !== undefined) {
            const presentation = definition.presentation;
            if (!presentation || typeof presentation !== "object" ||
                Array.isArray(presentation) ||
                (presentation.actionCue !== undefined && presentation.actionCue !== "skill")) {
                issue("error", "presentation-invalid",
                    "presentation must be an object and actionCue must be skill when supplied.",
                    skillId, "presentation");
            } else if (presentation.vfxPreset !== undefined &&
                (typeof presentation.vfxPreset !== "string" ||
                 !/^[A-Za-z][A-Za-z0-9_]*$/.test(presentation.vfxPreset))) {
                issue("error", "presentation-vfx-preset-invalid",
                    "presentation.vfxPreset must be a valid preset identifier.",
                    skillId, "presentation.vfxPreset");
            }
        }
    }

    function crossValidateSkillKit() {
        const kitApi = window.CC_ActorSkillKit;
        if (!kitApi || typeof kitApi.isReady !== "function" ||
            typeof kitApi.getLegacySkillMappings !== "function" ||
            typeof kitApi.getConfiguredKits !== "function") {
            issue("error", "actor-skill-kit-unavailable",
                "CC_ActorSkillKit #16 must expose readiness, legacy mappings and configured kits; cross-validation cannot be skipped.",
                0, "actorSkillKit");
            return;
        }

        let apiReady = false;
        try {
            apiReady = kitApi.isReady() === true;
        } catch (error) {
            issue("error", "actor-skill-kit-readiness-failed",
                "CC_ActorSkillKit readiness check failed: " +
                String(error && error.message || error), 0, "actorSkillKit");
            return;
        }
        if (!apiReady) {
            issue("error", "actor-skill-kit-not-ready",
                "CC_ActorSkillKit is not ready; skill definitions cannot be exposed before Actor mappings are verified.",
                0, "actorSkillKit");
            return;
        }

        let mappings;
        try {
            mappings = kitApi.getLegacySkillMappings();
        } catch (error) {
            issue("error", "legacy-mapping-read-failed",
                "Could not read legacy skill mappings from CC_ActorSkillKit: " +
                String(error && error.message || error), 0, "legacyMappings");
            return;
        }
        if (!Array.isArray(mappings)) {
            issue("error", "legacy-mappings-invalid",
                "CC_ActorSkillKit.getLegacySkillMappings() must return an array.",
                0, "legacyMappings");
            return;
        }

        legacyMappingCount = mappings.length;
        if (legacyMappingCount === 0) {
            issue("error", "legacy-mappings-empty",
                "CC_ActorSkillKit returned no legacy mappings; progression compatibility cannot be verified.",
                0, "legacyMappings");
            return;
        }

        const mappingBySkillId = new Map();
        const mappingByLegacyKey = new Map();
        for (let index = 0; index < mappings.length; index++) {
            const mapping = mappings[index];
            const id = Number(mapping && mapping.skillId);
            const key = String(mapping && mapping.legacyBattleKey || "");
            if (!Number.isSafeInteger(id) || id <= 0 ||
                !/^[A-Za-z][A-Za-z0-9_]*$/.test(key)) {
                issue("error", "legacy-mapping-record-invalid",
                    "Legacy mapping " + index +
                    " must contain a positive integer skillId and a valid legacyBattleKey.",
                    Number.isSafeInteger(id) ? id : 0, "legacyMappings[" + index + "]");
                continue;
            }
            if (mappingBySkillId.has(id)) {
                issue("error", "legacy-mapping-skill-id-duplicate",
                    "Skill ID " + id + " has more than one legacy mapping record.",
                    id, "legacyMappings[" + index + "]");
                continue;
            }
            if (mappingByLegacyKey.has(key)) {
                issue("error", "legacy-mapping-key-duplicate",
                    "Legacy battle key " + key + " is assigned to more than one Skill ID.",
                    id, "legacyMappings[" + index + "]");
                continue;
            }

            const normalized = Object.freeze({ skillId: id, legacyBattleKey: key });
            mappingBySkillId.set(id, normalized);
            mappingByLegacyKey.set(key, id);

            const definition = definitions.get(id);
            if (!definition) {
                issue("error", "legacy-skill-definition-missing",
                    "Legacy skill mapping " + key +
                    " has no tactical definition.",
                    id, "skills." + id);
            } else if (definition.legacyBattleKey !== key) {
                issue("error", "legacy-skill-definition-mismatch",
                    "Definition legacyBattleKey does not match the current adapter mapping.",
                    id, "legacyBattleKey");
            } else {
                legacyMappingCoverage += 1;
            }
        }

        for (const [skillId, definition] of definitions) {
            const matchingMapping = mappingBySkillId.get(skillId);
            if (!matchingMapping) {
                issue("error", "definition-legacy-mapping-missing",
                    "Definition legacyBattleKey " + String(definition.legacyBattleKey || "") +
                    " has no unique current adapter mapping.",
                    skillId, "legacyBattleKey");
            } else if (matchingMapping.legacyBattleKey !== definition.legacyBattleKey) {
                issue("error", "definition-legacy-mapping-mismatch",
                    "Definition legacyBattleKey does not match the unique mapping for this Skill ID.",
                    skillId, "legacyBattleKey");
            }
        }

        let configured;
        try {
            configured = kitApi.getConfiguredKits();
        } catch (error) {
            issue("error", "configured-kit-read-failed",
                "Could not read configured Actor Skill Kits: " +
                String(error && error.message || error), 0, "configuredKits");
            return;
        }
        if (!Array.isArray(configured)) {
            issue("error", "configured-kits-invalid",
                "CC_ActorSkillKit.getConfiguredKits() must return an array.",
                0, "configuredKits");
            return;
        }

        for (const entry of configured) {
            const actorId = Number(entry && entry.actorId);
            const kit = entry && entry.kit;
            if (!entry || !Number.isSafeInteger(actorId) || actorId <= 0 ||
                !kit || typeof kit !== "object" ||
                !Array.isArray(kit.activeSlots) || kit.activeSlots.length !== 3) {
                issue("error", "configured-kit-record-invalid",
                    "Each configured Actor must provide a positive actorId and exactly three active slot records.",
                    Number.isSafeInteger(actorId) ? actorId : 0, "configuredKits");
                continue;
            }
            if (kit.actorId !== undefined && Number(kit.actorId) !== actorId) {
                issue("error", "configured-kit-actor-mismatch",
                    "Configured kit actorId does not match its containing Actor entry.",
                    actorId, "configuredKits.actorId");
            }

            for (let index = 0; index < 3; index++) {
                const slot = kit.activeSlots[index];
                if (slot === null || slot === undefined) continue;
                configuredAssignmentCount += 1;
                const skillId = Number(slot && slot.skillId);
                if (!slot || typeof slot !== "object" ||
                    !Number.isSafeInteger(skillId) || skillId <= 0) {
                    issue("error", "configured-slot-record-invalid",
                        "Actor " + actorId + " slot " + (index + 1) +
                        " must be null or contain a positive Skill ID.",
                        actorId, "configuredKits.activeSlots[" + index + "]");
                    continue;
                }
                if (slot.slot !== undefined && Number(slot.slot) !== index + 1) {
                    issue("error", "configured-slot-index-mismatch",
                        "Actor " + actorId + " slot record position does not match its declared slot number.",
                        skillId, "configuredKits.activeSlots[" + index + "].slot");
                }
                const definition = definitions.get(skillId);
                if (!definition) {
                    issue("error", "assigned-skill-definition-missing",
                        "Configured Actor " + actorId + " Slot " + (index + 1) +
                        " has no tactical definition.",
                        skillId, "actorSkillKit");
                    continue;
                }
                if (String(slot.legacyBattleKey || "") !== definition.legacyBattleKey) {
                    issue("error", "assigned-skill-legacy-key-mismatch",
                        "Configured Actor " + actorId + " Slot " + (index + 1) +
                        " does not carry the definition's matching legacyBattleKey.",
                        skillId, "configuredKits.activeSlots[" + index + "].legacyBattleKey");
                    continue;
                }
                configuredAssignmentCoverage += 1;
            }
        }

        skillKitChecked = true;
    }

    function deepFreeze(value) {
        if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
        Object.keys(value).forEach(key => deepFreeze(value[key]));
        return Object.freeze(value);
    }

    function installPayload(raw) {
        issues = [];
        definitions = new Map();
        legacyMappingCount = 0;
        legacyMappingCoverage = 0;
        configuredAssignmentCount = 0;
        configuredAssignmentCoverage = 0;
        skillKitChecked = false;

        if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
            issue("error", "root-invalid", "Definition file root must be a JSON object.");
        } else {
            if (raw.definitionSet !== "cc-battle-skill-definitions") {
                issue("error", "definition-set-invalid",
                    "definitionSet must be cc-battle-skill-definitions.",
                    0, "definitionSet");
            }
            if (raw.schemaVersion !== SCHEMA_VERSION) {
                issue("error", "schema-version-unsupported",
                    "Expected schemaVersion " + SCHEMA_VERSION + ", received " +
                    String(raw.schemaVersion) + ".", 0, "schemaVersion");
            }
            if (!raw.skills || typeof raw.skills !== "object" || Array.isArray(raw.skills)) {
                issue("error", "skills-object-invalid",
                    "Definition file must contain a skills object.", 0, "skills");
            } else {
                const keys = Object.keys(raw.skills);
                if (keys.length === 0) {
                    issue("error", "skills-object-empty",
                        "Definition file contains no skill definitions.", 0, "skills");
                }
                const seenLegacyKeys = new Set();
                for (const key of keys) {
                    if (!/^[1-9][0-9]*$/.test(key) || !Number.isSafeInteger(Number(key))) {
                        issue("error", "skill-id-key-invalid",
                            "Skill definition keys must be canonical positive integer IDs.",
                            0, "skills." + key);
                        continue;
                    }
                    const skillId = Number(key);
                    const skill = Array.isArray(window.$dataSkills) ? window.$dataSkills[skillId] : null;
                    if (!skill || Number(skill.id) !== skillId) {
                        issue("error", "database-skill-missing",
                            "Definition references a missing RPG Maker Skill ID " + skillId + ".",
                            skillId, "skills." + key);
                    }
                    const definition = raw.skills[key];
                    validateDefinition(skillId, definition);
                    if (definition && typeof definition.legacyBattleKey === "string") {
                        if (seenLegacyKeys.has(definition.legacyBattleKey)) {
                            issue("error", "legacy-key-duplicate",
                                "A legacy battle key is assigned to more than one Skill ID.",
                                skillId, "legacyBattleKey");
                        }
                        seenLegacyKeys.add(definition.legacyBattleKey);
                    }
                    if (definition && typeof definition === "object") {
                        definitions.set(skillId, deepFreeze(Object.assign({ skillId }, definition)));
                    }
                }
            }
        }

        if (!issues.some(entry => entry.severity === "error")) {
            crossValidateSkillKit();
        }
        schemaVersion = Number(raw && raw.schemaVersion) || 0;
        payload = raw;
        const hasErrors = issues.some(entry => entry.severity === "error");
        state = hasErrors ? "error" : "ready";
        if (state === "ready") {
            console.info("[" + PLUGIN_NAME + "] Loaded " + definitions.size +
                " validated tactical skill definitions (schema " + schemaVersion + ").");
        } else {
            console.error("[" + PLUGIN_NAME + "] Definition validation failed with " +
                issues.filter(entry => entry.severity === "error").length + " error(s). " +
                "Existing class-based skill execution remains unchanged.");
        }
    }

    function validateWhenDatabaseReady(raw) {
        if (!Array.isArray(window.$dataSkills)) {
            pendingPayload = raw;
            state = "waiting-database";
            return;
        }
        pendingPayload = null;
        installPayload(raw);
    }

    function installDatabaseReadyHook() {
        const manager = window.DataManager;
        if (!manager || typeof manager.isDatabaseLoaded !== "function" ||
            manager._ccBattleSkillDefinitionHookInstalled) return;
        const original = manager.isDatabaseLoaded;
        manager.isDatabaseLoaded = function() {
            const loaded = original.apply(this, arguments);
            if (loaded && pendingPayload) validateWhenDatabaseReady(pendingPayload);
            return loaded;
        };
        Object.defineProperty(manager, "_ccBattleSkillDefinitionHookInstalled", {
            value: true, configurable: false, enumerable: false, writable: false
        });
    }

    function loadDefinitions() {
        if (typeof XMLHttpRequest === "undefined") {
            state = "error";
            issue("error", "xhr-unavailable",
                "XMLHttpRequest is unavailable; tactical definitions could not be loaded.");
            console.error("[" + PLUGIN_NAME + "] " + issues[0].message);
            return;
        }
        const xhr = new XMLHttpRequest();
        try {
            xhr.open("GET", DATA_FILE);
            xhr.overrideMimeType("application/json");
            xhr.onload = function() {
                try {
                    if (xhr.status >= 400 || !xhr.responseText) {
                        throw new Error("HTTP " + xhr.status + " while loading " + DATA_FILE + ".");
                    }
                    validateWhenDatabaseReady(JSON.parse(xhr.responseText));
                } catch (error) {
                    state = "error";
                    issue("error", "definition-load-failed",
                        String(error && error.message || error), 0, DATA_FILE);
                    console.error("[" + PLUGIN_NAME + "] Definition load failed; existing battle behavior is unchanged.", error);
                }
            };
            xhr.onerror = function() {
                state = "error";
                issue("error", "definition-request-failed",
                    "Request failed for " + DATA_FILE + ".", 0, DATA_FILE);
                console.error("[" + PLUGIN_NAME + "] " + issues[0].message);
            };
            xhr.send();
        } catch (error) {
            state = "error";
            issue("error", "definition-request-exception",
                String(error && error.message || error), 0, DATA_FILE);
            console.error("[" + PLUGIN_NAME + "] Definition request failed.", error);
        }
    }

    const api = Object.freeze({
        version: VERSION,
        schemaVersion: SCHEMA_VERSION,
        isReady() {
            return state === "ready";
        },
        getDefinition(skillId) {
            if (state !== "ready") return null;
            const id = Number(skillId);
            return Number.isSafeInteger(id) && id > 0 ? definitions.get(id) || null : null;
        },
        getDefinitions() {
            if (state !== "ready") return Object.freeze([]);
            return Object.freeze(Array.from(definitions.values()));
        },
        diagnostics() {
            return Object.freeze({
                version: VERSION,
                state,
                ready: state === "ready",
                dataFile: DATA_FILE,
                schemaVersion,
                definitionCount: definitions.size,
                skillIds: Object.freeze(Array.from(definitions.keys()).sort((a, b) => a - b)),
                skillKitChecked,
                legacyMappingCount,
                legacyMappingCoverage,
                configuredAssignmentCount,
                configuredAssignmentCoverage,
                errorCount: issues.filter(entry => entry.severity === "error").length,
                warningCount: issues.filter(entry => entry.severity === "warning").length,
                issues: Object.freeze(issues.slice())
            });
        }
    });

    window.CC_BattleSkillDefinitions = api;
    installDatabaseReadyHook();
    loadDefinitions();
})();
