/*:
 * @target MZ
 * @plugindesc v0.1.0 Loads and validates ID-keyed custom battle skill definitions (MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_BattleSkillDefinitions.js v0.1.0
 * ---------------------------------------------------------------------------
 * OPTIONAL PLUGIN #17. Load immediately after CC_ActorSkillKit.js (#16).
 *
 * DATA FILE
 *   data/CC_BattleSkillDefinitions.json
 *
 * PURPOSE
 * - Load schema-versioned custom tactical definitions keyed by native MZ Skill ID.
 * - Validate tactical costs, cooldowns, target selectors, effect parameters,
 *   Auto Skill conditions, native database references and legacy mappings.
 * - Expose an immutable read-only definition API for the later M4 executor.
 *
 * IMPORTANT BOUNDARIES
 * - This is a loader / validator only. It does not change battle execution,
 *   skill buttons, targeting, Mana, cooldowns, damage, status effects,
 *   Auto Skill, progression, save data, animation or native MZ Game_Action.
 * - If the file or a definition is invalid, the plugin reports diagnostics and
 *   keeps the existing class-based battle implementation untouched.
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
    const VERSION = "0.2.0";
    const SCHEMA_VERSION = 1;
    const DATA_FILE = "data/CC_BattleSkillDefinitions.json";
    const TARGET_TYPES = ["self", "singleEnemy", "multipleEnemies", "singleAlly", "allAllies"];
    const PRIMARY_TARGET_MODES = ["source", "nearestValidInActorStrikeRange"];
    const EFFECT_TARGET_MODES = [
        "primaryTarget", "allValidInActorStrikeRange",
        "areaAroundPrimary", "allAlliesInSameLane"
    ];
    const TARGET_SELECTORS = [
        "source", "primaryTarget", "effectTargets",
        "statusAreaAroundPrimary", "allAlliesInSameLane"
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
        if (!positiveNumber(shape.maxDistancePx)) {
            issue("error", "target-distance-invalid",
                "Area target maxDistancePx must be a positive number.",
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
        } else if (targeting.type !== "self" && primary.mode === "source") {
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
                if (!effect.power || effect.power.mode !== "flat" ||
                    !finiteNumber(effect.power.value) || effect.power.value < 0) {
                    issue("error", "damage-power-invalid",
                        "Damage effects currently require a non-negative flat power value.",
                        skillId, field + ".power");
                }
                if (effect.element !== "source" && effect.element !== undefined) {
                    issue("error", "damage-element-invalid",
                        "Only source Attribute attribution is supported in schema v1.",
                        skillId, field + ".element");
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
            } else if (effect.type === "protection") {
                if (effect.protectionKey !== "guard" ||
                    effect.targetSelector !== "allAlliesInSameLane" ||
                    !finiteNumber(effect.damageReductionPercent) ||
                    effect.damageReductionPercent < 0 || effect.damageReductionPercent > 100 ||
                    !positiveNumber(effect.durationSeconds)) {
                    issue("error", "protection-effect-invalid",
                        "Protection effect must be a valid same-lane Guard definition.",
                        skillId, field);
                }
                const chain = effect.chainDuration;
                if (!chain || !positiveNumber(chain.baseDurationSeconds) ||
                    !finiteNumber(chain.secondsPerChainStep) || chain.secondsPerChainStep < 0) {
                    issue("error", "protection-chain-duration-invalid",
                        "Guard chain duration requires a positive base and non-negative chain increment.",
                        skillId, field + ".chainDuration");
                } else {
                    validateParameterReference(chain.secondsPerChainStepParameter, skillId,
                        field + ".chainDuration.secondsPerChainStepParameter");
                }
            } else {
                issue("error", "effect-type-unsupported",
                    "Effect type is unsupported by schema v1: " + String(effect.type || "") + ".",
                    skillId, field + ".type");
            }
        });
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
        validateEffects(definition.effects, skillId);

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
        if (definition.presentation !== undefined &&
            (!definition.presentation || typeof definition.presentation !== "object" ||
             (definition.presentation.actionCue !== undefined &&
              definition.presentation.actionCue !== "skill"))) {
            issue("error", "presentation-invalid",
                "presentation.actionCue is unsupported by schema v1.",
                skillId, "presentation");
        }
    }

    function crossValidateSkillKit() {
        const kitApi = window.CC_ActorSkillKit;
        if (!kitApi || typeof kitApi.getLegacySkillMappings !== "function" ||
            typeof kitApi.getConfiguredKits !== "function") {
            issue("error", "actor-skill-kit-unavailable",
                "CC_ActorSkillKit #16 is required; legacy and Actor-slot cross-checks cannot be skipped.",
                0, "actorSkillKit");
            return;
        }

        let mappings = [];
        try {
            mappings = kitApi.getLegacySkillMappings() || [];
        } catch (error) {
            issue("warning", "legacy-mapping-read-failed",
                "Could not read legacy skill mappings from CC_ActorSkillKit.",
                0, "legacyMappings");
            return;
        }
        legacyMappingCount = mappings.length;
        if (legacyMappingCount === 0) {
            issue("error", "legacy-mappings-empty",
                "CC_ActorSkillKit returned no legacy mappings; progression compatibility cannot be verified.",
                0, "legacyMappings");
        }
        for (const mapping of mappings) {
            const id = Number(mapping && mapping.skillId);
            const definition = definitions.get(id);
            if (!definition) {
                issue("error", "legacy-skill-definition-missing",
                    "Legacy skill mapping " + String(mapping && mapping.legacyBattleKey || "") +
                    " has no tactical definition.",
                    id, "skills." + id);
                continue;
            }
            if (definition.legacyBattleKey !== mapping.legacyBattleKey) {
                issue("error", "legacy-skill-definition-mismatch",
                    "Definition legacyBattleKey does not match the current adapter mapping.",
                    id, "legacyBattleKey");
                continue;
            }
            legacyMappingCoverage += 1;
        }
        for (const [skillId, definition] of definitions) {
            const matchingMapping = mappings.find(mapping =>
                Number(mapping && mapping.skillId) === skillId
            );
            if (!matchingMapping) {
                issue("error", "definition-legacy-mapping-missing",
                    "Definition legacyBattleKey " + String(definition.legacyBattleKey || "") +
                    " has no unique current adapter mapping.",
                    skillId, "legacyBattleKey");
            }
        }

        if (typeof kitApi.getConfiguredKits === "function") {
            let configured = [];
            try {
                configured = kitApi.getConfiguredKits() || [];
            } catch (error) {
                issue("warning", "configured-kit-read-failed",
                    "Could not read configured Actor Skill Kits.",
                    0, "configuredKits");
                configured = [];
            }
            for (const entry of configured) {
                const kit = entry && entry.kit;
                for (const slot of kit && Array.isArray(kit.activeSlots) ? kit.activeSlots : []) {
                    if (!slot) continue;
                    configuredAssignmentCount += 1;
                    if (definitions.has(Number(slot.skillId))) {
                        configuredAssignmentCoverage += 1;
                    } else {
                        issue("error", "assigned-skill-definition-missing",
                            "Configured Actor " + Number(entry.actorId || kit.actorId) +
                            " Slot " + Number(slot.slot || 0) +
                            " has no tactical definition.",
                            slot.skillId, "actorSkillKit");
                    }
                }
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
