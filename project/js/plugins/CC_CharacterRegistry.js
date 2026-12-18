/*:
 * @target MZ
 * @plugindesc v0.1.0 Read-only Actor, Attribute, Strategic Role, Archetype and skill-slot registry (MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_CharacterRegistry.js v0.1.0
 * ---------------------------------------------------------------------------
 * OPTIONAL PLUGIN #15. Load after CC_SkillDatabaseAdapter.js (#14).
 *
 * PURPOSE
 * - Builds a read-only, cached registry from RPG Maker Actors, Classes and Skills.
 * - Does not modify database records, Actors, battle units, saves, skill effects,
 *   damage, targeting, progression, animation, or the current plugin behavior.
 * - Does not replace the current CC_DatabaseBridge role resolver.
 *
 * ACTOR NOTE TAGS (DESIGN CONTRACT; DO NOT ADD UNTIL YOUR PROJECT IS READY)
 *   <CCBattleAttribute:FIRE|WATER|WIND|LIGHT|DARK|NEUTRAL>
 *   <CCBattleStrategicRole:ATTACKER|BREAKER|BUFFER|DEBUFFER|BOOSTER|HEALER|TANK|JAMMER>
 *   <CCBattleSkillSlot1:17>
 *   <CCBattleSkillSlot2:18>
 *   <CCBattleSkillSlot3:19>
 *   <CCBattleBattlePassive:42>
 *
 * The numeric Skill IDs above are examples only. Each slot references an
 * existing RPG Maker Database -> Skills record. Slots remain fixed; an empty
 * slot is null and does not shift later slots. A Skill ID may be assigned only
 * once within one Actor's three active slots; a duplicate later slot is rejected.
 * Different Actors may intentionally share the same Skill ID.
 *
 * CLASS NOTE TAGS
 *   Canonical: <CCBattleArchetype:WARRIOR|KNIGHT|ARCHER|MAGE>
 *   Legacy:    <CCBattleRole:WARRIOR|KNIGHT|ARCHER|MAGE>
 *
 * The canonical tag takes precedence. If it is missing or invalid, a valid
 * legacy tag is used. If both are valid but disagree, the canonical value wins
 * and a warning is recorded. If neither is valid, getActor() may use the
 * supplied prototype-slot fallback; otherwise Combat Archetype is null.
 *
 * FALLBACKS
 * - Missing/invalid Attribute -> NEUTRAL.
 * - Missing/invalid Strategic Role -> UNASSIGNED.
 * - Missing/invalid Class archetype -> caller-supplied fallback, or null.
 * - Missing skill-slot tag -> null (empty slot).
 * - Invalid/missing Skill ID -> null in that slot.
 * - Invalid metadata never prevents MZ boot or battle startup.
 *
 * API
 *   CC_CharacterRegistry.isReady()
 *   CC_CharacterRegistry.getActor(actorId, fallbackArchetype?)
 *   CC_CharacterRegistry.getConfiguredActors()
 *   CC_CharacterRegistry.diagnostics()
 *
 * getActor() returns a frozen normalized record:
 *   { actorId, name, classId, className, attribute, strategicRole,
 *     combatArchetype, combatArchetypeSource, activeSkillIds,
 *     battlePassiveSkillId }
 *
 * getConfiguredActors() returns the selected Database Bridge Actor IDs using
 * the existing prototype-slot mapping and applies that slot as a fallback
 * Combat Archetype only when the Class has no valid archetype tag.
 *
 * PERFORMANCE
 * - Registry is built after DataManager reports that all database files loaded.
 * - Actor/Class/Skill Note tags are parsed once and cached for the game session.
 * - No database scan or regular expression runs in the battle update loop.
 *
 * Target engine: RPG Maker MZ 1.8.0. No third-party libraries.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_CharacterRegistry";
    const VERSION = "0.1.0";
    const ATTRIBUTES = Object.freeze([
        "FIRE", "WATER", "WIND", "LIGHT", "DARK", "NEUTRAL"
    ]);
    const STRATEGIC_ROLES = Object.freeze([
        "ATTACKER", "BREAKER", "BUFFER", "DEBUFFER",
        "BOOSTER", "HEALER", "TANK", "JAMMER"
    ]);
    const COMBAT_ARCHETYPES = Object.freeze([
        "WARRIOR", "KNIGHT", "ARCHER", "MAGE"
    ]);
    const SLOT_TAGS = Object.freeze([
        "CCBattleSkillSlot1", "CCBattleSkillSlot2", "CCBattleSkillSlot3"
    ]);
    const SLOT_FALLBACKS = Object.freeze({
        WARRIOR: "WARRIOR",
        KNIGHT: "KNIGHT",
        ARCHER: "ARCHER",
        MAGE: "MAGE"
    });
    const DEFAULT_ACTOR_IDS = Object.freeze({
        WARRIOR: 2,
        KNIGHT: 0,
        ARCHER: 1,
        MAGE: 4
    });

    if (window.CC_CharacterRegistry) {
        console.warn("[" + PLUGIN_NAME + "] Duplicate load ignored.");
        return;
    }

    const actorRecords = new Map();
    const issues = [];
    const issueKeys = new Set();
    const configuredSlots = [];
    let ready = false;
    let buildAttempted = false;
    let databaseLoadConfirmed = false;
    let buildFailureReported = false;
    let buildError = "";

    function databaseEntry(array, id) {
        if (!Array.isArray(array) || !Number.isSafeInteger(id) || id <= 0) {
            return null;
        }
        const entry = array[id];
        return entry && Number(entry.id) === id ? entry : null;
    }

    function addIssue(severity, code, message, details = {}) {
        const issue = {
            severity,
            code,
            message,
            actorId: Number(details.actorId) || 0,
            classId: Number(details.classId) || 0,
            skillId: Number(details.skillId) || 0,
            field: String(details.field || "")
        };
        const key = [
            issue.severity, issue.code, issue.actorId, issue.classId,
            issue.skillId, issue.field, issue.message
        ].join("|");
        if (!issueKeys.has(key)) {
            issueKeys.add(key);
            issues.push(issue);
        }
        return issue;
    }

    function extractTagValues(note, tagName) {
        const source = typeof note === "string" ? note : "";
        const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const pattern = new RegExp("<\\s*" + escaped + "\\s*:\\s*([^>]*)>", "gi");
        const values = [];
        let match;
        while ((match = pattern.exec(source)) !== null) {
            values.push(String(match[1] || "").trim());
        }
        return values;
    }

    function parseEnumTag(note, tagName, allowedValues) {
        const rawValues = extractTagValues(note, tagName);
        if (rawValues.length === 0) {
            return { state: "missing", value: "", rawValues: [] };
        }

        const normalized = rawValues.map(value => value.toUpperCase());
        const distinct = Array.from(new Set(normalized));
        if (distinct.length !== 1 || !distinct[0] ||
            !allowedValues.includes(distinct[0])) {
            return {
                state: "invalid",
                value: "",
                rawValues,
                reason: distinct.length > 1
                    ? "conflicting duplicate values"
                    : "unsupported or empty value"
            };
        }
        return { state: "valid", value: distinct[0], rawValues };
    }

    function parseSkillIdTag(note, tagName) {
        const rawValues = extractTagValues(note, tagName);
        if (rawValues.length === 0) return { state: "missing", id: 0, rawValues };

        const parsed = rawValues.map(value =>
            /^\d+$/.test(value) ? Number(value) : NaN
        );
        const unique = Array.from(new Set(parsed));
        if (unique.length !== 1 || !Number.isSafeInteger(unique[0]) ||
            unique[0] <= 0) {
            return {
                state: "invalid",
                id: 0,
                rawValues,
                reason: unique.length > 1
                    ? "conflicting duplicate Skill IDs"
                    : "Skill ID must be a positive integer"
            };
        }
        return { state: "valid", id: unique[0], rawValues };
    }

    function parseClassArchetype(classData, actorId, classId) {
        if (!classData) {
            addIssue("warning", "class-record-missing",
                "Actor Class ID does not reference a valid RPG Maker Class record.",
                { actorId, classId, field: "combatArchetype" });
            return { value: "", source: "missing-class" };
        }

        const note = String(classData.note || "");
        const canonical = parseEnumTag(
            note, "CCBattleArchetype", COMBAT_ARCHETYPES
        );
        const legacy = parseEnumTag(
            note, "CCBattleRole", COMBAT_ARCHETYPES
        );

        if (canonical.state === "valid") {
            if (legacy.state === "valid" && legacy.value !== canonical.value) {
                addIssue("warning", "class-archetype-tag-conflict",
                    "Canonical CCBattleArchetype takes precedence over a conflicting legacy CCBattleRole tag.",
                    { actorId, classId, field: "combatArchetype" });
            } else if (legacy.state === "invalid") {
                addIssue("warning", "legacy-class-archetype-invalid",
                    "Legacy CCBattleRole tag is invalid; canonical CCBattleArchetype is used.",
                    { actorId, classId, field: "combatArchetype" });
            }
            return { value: canonical.value, source: "canonical-class-note" };
        }

        if (canonical.state === "invalid") {
            addIssue("warning", "canonical-class-archetype-invalid",
                "Canonical CCBattleArchetype tag is invalid; the legacy tag is checked.",
                { actorId, classId, field: "combatArchetype" });
        }

        if (legacy.state === "valid") {
            return { value: legacy.value, source: "legacy-class-note" };
        }

        if (legacy.state === "invalid") {
            addIssue("warning", "legacy-class-archetype-invalid",
                "Legacy CCBattleRole tag contains an unsupported or conflicting value.",
                { actorId, classId, field: "combatArchetype" });
        } else if (canonical.state === "missing") {
            addIssue("warning", "class-archetype-missing",
                "Class has no CCBattleArchetype or legacy CCBattleRole tag.",
                { actorId, classId, field: "combatArchetype" });
        }

        return { value: "", source: "missing-class-archetype" };
    }

    function parseActorRecord(actorData) {
        const actorId = Number(actorData.id);
        const name = String(actorData.name || "");
        const classIdValue = Number(actorData.classId);
        const classId = Number.isSafeInteger(classIdValue) && classIdValue > 0
            ? classIdValue : 0;
        const classData = databaseEntry(window.$dataClasses, classId);
        const actorNote = String(actorData.note || "");

        const attributeTag = parseEnumTag(
            actorNote, "CCBattleAttribute", ATTRIBUTES
        );
        let attribute = "NEUTRAL";
        if (attributeTag.state === "valid") {
            attribute = attributeTag.value;
        } else {
            addIssue("warning",
                attributeTag.state === "missing"
                    ? "attribute-defaulted" : "attribute-invalid",
                attributeTag.state === "missing"
                    ? "Attribute is not assigned; NEUTRAL fallback is active."
                    : "Attribute is invalid or conflicting; NEUTRAL fallback is active.",
                { actorId, classId, field: "attribute" });
        }

        const strategicRoleTag = parseEnumTag(
            actorNote, "CCBattleStrategicRole", STRATEGIC_ROLES
        );
        let strategicRole = "UNASSIGNED";
        if (strategicRoleTag.state === "valid") {
            strategicRole = strategicRoleTag.value;
        } else {
            addIssue("warning",
                strategicRoleTag.state === "missing"
                    ? "strategic-role-unassigned" : "strategic-role-invalid",
                strategicRoleTag.state === "missing"
                    ? "Strategic Role is not assigned; UNASSIGNED fallback is active."
                    : "Strategic Role is invalid or conflicting; UNASSIGNED fallback is active.",
                { actorId, classId, field: "strategicRole" });
        }

        const archetype = parseClassArchetype(classData, actorId, classId);
        const activeSkillIds = [null, null, null];
        const seenSkillIds = new Set();

        for (let slot = 0; slot < SLOT_TAGS.length; slot++) {
            const parsed = parseSkillIdTag(actorNote, SLOT_TAGS[slot]);
            if (parsed.state === "missing") continue;
            if (parsed.state === "invalid") {
                addIssue("error", "skill-slot-tag-invalid",
                    SLOT_TAGS[slot] + " has an invalid or conflicting value.",
                    { actorId, classId, field: SLOT_TAGS[slot] });
                continue;
            }

            const skillId = parsed.id;
            const skillData = databaseEntry(window.$dataSkills, skillId);
            if (!skillData) {
                addIssue("error", "skill-record-missing",
                    SLOT_TAGS[slot] + " references missing Skill ID " + skillId + ".",
                    { actorId, classId, skillId, field: SLOT_TAGS[slot] });
                continue;
            }

            if (seenSkillIds.has(skillId)) {
                addIssue("error", "duplicate-actor-skill-slot",
                    "Skill ID " + skillId + " is assigned to more than one active slot; the later slot is rejected.",
                    { actorId, classId, skillId, field: SLOT_TAGS[slot] });
                continue;
            }
            seenSkillIds.add(skillId);
            activeSkillIds[slot] = skillId;
        }

        const passiveTag = parseSkillIdTag(actorNote, "CCBattleBattlePassive");
        let battlePassiveSkillId = 0;
        if (passiveTag.state === "valid") {
            if (databaseEntry(window.$dataSkills, passiveTag.id)) {
                battlePassiveSkillId = passiveTag.id;
            } else {
                addIssue("error", "battle-passive-skill-missing",
                    "CCBattleBattlePassive references missing Skill ID " + passiveTag.id + ".",
                    { actorId, classId, skillId: passiveTag.id, field: "battlePassiveSkillId" });
            }
        } else if (passiveTag.state === "invalid") {
            addIssue("error", "battle-passive-tag-invalid",
                "CCBattleBattlePassive has an invalid or conflicting value.",
                { actorId, classId, field: "battlePassiveSkillId" });
        }

        return Object.freeze({
            actorId,
            name,
            classId,
            className: classData ? String(classData.name || "") : "",
            attribute,
            strategicRole,
            classArchetype: archetype.value || null,
            classArchetypeSource: archetype.source,
            activeSkillIds: Object.freeze(activeSkillIds),
            battlePassiveSkillId
        });
    }

    function safeConfiguredActorIds() {
        const params = window.PluginManager &&
            typeof window.PluginManager.parameters === "function"
            ? (window.PluginManager.parameters("CC_DatabaseBridge") || {})
            : {};
        const bridge = window.CC_DatabaseBridge;
        const bridgeIds = bridge && bridge.actorIds ? bridge.actorIds : null;
        const hasBridgeConfiguration = !!bridgeIds || Object.keys(params).length > 0;
        if (!hasBridgeConfiguration) return [];
        const enabledValue = params.EnableDatabaseBridge;
        const enabled = enabledValue === undefined
            ? !(bridge && bridge.enabled === false)
            : String(enabledValue).toLowerCase() !== "false";

        if (!enabled) return [];

        const result = [];
        for (const archetype of COMBAT_ARCHETYPES) {
            const parameterKey = archetype.charAt(0) +
                archetype.slice(1).toLowerCase() + "ActorId";
            const raw = bridgeIds && bridgeIds[archetype] !== undefined
                ? bridgeIds[archetype]
                : (params[parameterKey] === undefined
                    ? DEFAULT_ACTOR_IDS[archetype] : params[parameterKey]);
            const numericActorId = Number(raw);
            const actorId = Number.isSafeInteger(numericActorId) && numericActorId > 0
                ? numericActorId : 0;
            if (actorId > 0) {
                result.push({
                    slot: archetype,
                    actorId,
                    fallbackArchetype: SLOT_FALLBACKS[archetype]
                });
            }
        }
        return result;
    }

    function buildRegistry() {
        if (buildAttempted && ready) return true;
        buildAttempted = true;
        actorRecords.clear();
        issues.length = 0;
        issueKeys.clear();
        configuredSlots.length = 0;
        ready = false;
        buildError = "";

        if (!Array.isArray(window.$dataActors) ||
            !Array.isArray(window.$dataClasses) ||
            !Array.isArray(window.$dataSkills)) {
            buildError = "RPG Maker Actor, Class or Skill database is not ready.";
            addIssue("error", "database-not-ready", buildError, { field: "database" });
            return false;
        }

        for (let index = 1; index < window.$dataActors.length; index++) {
            const actorData = window.$dataActors[index];
            if (!actorData || Number(actorData.id) !== index) continue;
            actorRecords.set(index, parseActorRecord(actorData));
        }

        const slots = safeConfiguredActorIds();
        const assignedActorIds = new Map();
        for (const slot of slots) {
            const previous = assignedActorIds.get(slot.actorId);
            if (previous) {
                addIssue("error", "duplicate-configured-actor",
                    "Database Actor ID " + slot.actorId +
                    " is assigned to both " + previous + " and " + slot.slot + " prototype slots.",
                    { actorId: slot.actorId, field: "configuredActorIds" });
            } else {
                assignedActorIds.set(slot.actorId, slot.slot);
            }

            if (!actorRecords.has(slot.actorId)) {
                addIssue("error", "configured-actor-missing",
                    slot.slot + " prototype slot references missing Actor ID " + slot.actorId + ".",
                    { actorId: slot.actorId, field: "configuredActorIds" });
            }
            configuredSlots.push(Object.freeze(slot));
        }

        ready = true;
        const configuredIdSet = new Set(slots.map(slot => slot.actorId));
        for (const issue of issues) {
            if (issue.actorId > 0 && configuredIdSet.has(issue.actorId)) {
                console.warn("[" + PLUGIN_NAME + "] " + issue.code +
                    " (Actor " + issue.actorId +
                    (issue.classId ? ", Class " + issue.classId : "") +
                    (issue.skillId ? ", Skill " + issue.skillId : "") +
                    "): " + issue.message);
            }
        }
        console.info("[" + PLUGIN_NAME + "] Built read-only registry for " +
            actorRecords.size + " Actors; configured slots=" + configuredSlots.length + ".");
        return true;
    }

    function ensureRegistry() {
        if (ready) return true;
        if (!databaseLoadConfirmed) return false;
        try {
            const built = buildRegistry();
            if (built) {
                buildError = "";
                buildFailureReported = false;
            }
            return built;
        } catch (error) {
            buildError = error && error.message
                ? String(error.message) : String(error);
            addIssue("error", "registry-build-exception",
                "Registry build failed: " + buildError, { field: "registry" });
            if (!buildFailureReported) {
                buildFailureReported = true;
                console.error("[" + PLUGIN_NAME + "] Registry build failed; boot will continue without registry data.", error);
            }
            return false;
        }
    }

    function getActor(actorId, fallbackArchetype = "") {
        if (!ensureRegistry()) return null;
        const id = Number(actorId);
        if (!Number.isSafeInteger(id) || id <= 0) return null;
        const record = actorRecords.get(id);
        if (!record) return null;

        const fallback = String(fallbackArchetype || "").trim().toUpperCase();
        const validFallback = COMBAT_ARCHETYPES.includes(fallback) ? fallback : "";
        const combatArchetype = record.classArchetype || validFallback || null;
        const combatArchetypeSource = record.classArchetype
            ? record.classArchetypeSource
            : (validFallback ? "prototype-slot-fallback" : "unassigned");

        return Object.freeze({
            actorId: record.actorId,
            name: record.name,
            classId: record.classId,
            className: record.className,
            attribute: record.attribute,
            strategicRole: record.strategicRole,
            combatArchetype,
            combatArchetypeSource,
            activeSkillIds: record.activeSkillIds,
            battlePassiveSkillId: record.battlePassiveSkillId
        });
    }

    function getConfiguredActors() {
        if (!ensureRegistry()) return Object.freeze([]);
        return Object.freeze(configuredSlots.map(slot => Object.freeze({
            slot: slot.slot,
            actorId: slot.actorId,
            actor: getActor(slot.actorId, slot.fallbackArchetype)
        })));
    }

    function diagnostics() {
        const isReady = ensureRegistry();
        const configured = isReady ? getConfiguredActors() : [];
        return Object.freeze({
            version: VERSION,
            ready: !!isReady,
            buildAttempted,
            buildError,
            actorCount: actorRecords.size,
            configuredSlots: Object.freeze(configured.map(entry => Object.freeze({
                slot: entry.slot,
                actorId: entry.actorId,
                combatArchetype: entry.actor
                    ? entry.actor.combatArchetype : null,
                combatArchetypeSource: entry.actor
                    ? entry.actor.combatArchetypeSource : "missing-actor"
            }))),
            issues: Object.freeze(issues.map(issue => Object.freeze({
                severity: issue.severity,
                code: issue.code,
                message: issue.message,
                actorId: issue.actorId,
                classId: issue.classId,
                skillId: issue.skillId,
                field: issue.field
            })))
        });
    }

    const api = Object.freeze({
        version: VERSION,
        attributes: ATTRIBUTES,
        strategicRoles: STRATEGIC_ROLES,
        combatArchetypes: COMBAT_ARCHETYPES,
        isReady() { return ensureRegistry(); },
        getActor,
        getConfiguredActors,
        diagnostics
    });
    window.CC_CharacterRegistry = api;

    const dataManager = window.DataManager;
    if (dataManager && typeof dataManager.isDatabaseLoaded === "function") {
        const originalIsDatabaseLoaded = dataManager.isDatabaseLoaded;
        dataManager.isDatabaseLoaded = function() {
            const loaded = originalIsDatabaseLoaded.apply(this, arguments);
            if (!loaded) return false;
            databaseLoadConfirmed = true;
            ensureRegistry();
            return loaded;
        };
    } else {
        console.error("[" + PLUGIN_NAME + "] DataManager.isDatabaseLoaded() is unavailable; the registry cannot confirm database readiness and will remain unavailable.");
    }

    console.info("[" + PLUGIN_NAME + "] Loaded v" + VERSION +
        ". Read-only registry will build after RPG Maker databases finish loading.");
})();
