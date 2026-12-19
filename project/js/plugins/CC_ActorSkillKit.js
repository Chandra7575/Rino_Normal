/*:
 * @target MZ
 * @plugindesc v0.1.0 Read-only Actor-owned active Skill ID kit resolver (MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_ActorSkillKit.js v0.1.0
 * ---------------------------------------------------------------------------
 * OPTIONAL PLUGIN #16. Load immediately after CC_CharacterRegistry.js (#15).
 *
 * PURPOSE
 * - Resolve each Actor's three fixed active Skill ID slots from the normalized
 *   Character Registry into immutable RPG Maker Skill identity records.
 * - Resolve the optional battle-start passive Skill ID separately.
 * - Cross-reference existing CC_SkillDatabaseAdapter legacy battle keys when
 *   available, without making that adapter mandatory for identity resolution.
 * - Expose migration mapping information for the later progression migration.
 *
 * ACTOR NOTE TAGS (read by CC_CharacterRegistry #15):
 *   <CCBattleSkillSlot1:17>
 *   <CCBattleSkillSlot2:18>
 *   <CCBattleSkillSlot3:19>
 *   <CCBattleBattlePassive:42>
 *
 * Numeric IDs are examples only. Use IDs from the local RPG Maker Skills
 * database. Empty slots keep their position; they are not compacted.
 *
 * IMPORTANT BOUNDARIES
 * - This plugin is read-only and does not change battle skill buttons, skill
 *   execution, Auto Battle, Mana, cooldowns, targeting, damage, progression,
 *   save data, animations, or the RPG Maker database.
 * - A resolved skill is identity metadata only. It is NOT executable through
 *   the Actor-owned kit yet. M4 introduces validated tactical definitions and
 *   routes current skills through reusable effect handlers.
 * - Legacy class-based skill execution remains authoritative until M4 passes
 *   the RPG Maker MZ 1.8.0 regression checklist.
 * - No native MZ MP / TP costs, formulas, scopes, effects, occasions, learning
 *   restrictions, or Game_Action semantics are enabled.
 *
 * API
 *   CC_ActorSkillKit.isReady()
 *   CC_ActorSkillKit.getActorKit(actorId)
 *   CC_ActorSkillKit.getConfiguredKits()
 *   CC_ActorSkillKit.getLegacyBattleKey(skillId)
 *   CC_ActorSkillKit.getLegacySkillMappings()
 *   CC_ActorSkillKit.diagnostics()
 *
 * Target engine: RPG Maker MZ 1.8.0. No third-party libraries.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_ActorSkillKit";
    const VERSION = "0.1.0";
    const SLOT_COUNT = 3;

    if (window.CC_ActorSkillKit) {
        console.warn("[" + PLUGIN_NAME + "] Duplicate load ignored.");
        return;
    }

    const registry = window.CC_CharacterRegistry || null;
    const adapter = window.CC_SkillDatabaseAdapter || null;
    const actorKits = new Map();
    let configuredActorEntries = [];
    const issues = [];
    const issueKeys = new Set();
    const legacyKeyBySkillId = new Map();
    const conflictedLegacySkillIds = new Set();
    const legacyMappings = [];

    let ready = false;
    let buildAttempted = false;
    let buildError = "";

    function addIssue(severity, code, message, details = {}) {
        const issue = Object.freeze({
            severity,
            code,
            message,
            actorId: Math.floor(Number(details.actorId) || 0),
            skillId: Math.floor(Number(details.skillId) || 0),
            slot: Math.floor(Number(details.slot) || 0),
            field: String(details.field || "")
        });
        const key = [
            issue.severity, issue.code, issue.actorId, issue.skillId,
            issue.slot, issue.field, issue.message
        ].join("|");
        if (!issueKeys.has(key)) {
            issueKeys.add(key);
            issues.push(issue);
        }
    }

    function databaseEntry(array, id) {
        if (!Array.isArray(array) || !Number.isSafeInteger(id) || id <= 0) {
            return null;
        }
        const entry = array[id];
        return entry && Number(entry.id) === id ? entry : null;
    }

    function positiveSkillId(value) {
        const id = Number(value);
        return Number.isSafeInteger(id) && id > 0 ? id : 0;
    }

    function buildLegacySkillIndex() {
        legacyKeyBySkillId.clear();
        conflictedLegacySkillIds.clear();
        legacyMappings.length = 0;

        if (!adapter || !Array.isArray(adapter.skillKeys) ||
            typeof adapter.getSkillByBattleKey !== "function") {
            addIssue("warning", "legacy-skill-adapter-unavailable",
                "CC_SkillDatabaseAdapter is unavailable; legacy progression mappings cannot be resolved.",
                { field: "legacyBattleKey" });
            return;
        }

        for (const rawKey of adapter.skillKeys) {
            const key = String(rawKey || "").trim();
            if (!key) continue;
            let metadata = null;
            try {
                metadata = adapter.getSkillByBattleKey(key);
            } catch (error) {
                addIssue("warning", "legacy-skill-adapter-lookup-failed",
                    "The legacy skill adapter failed while resolving key " + key + ".",
                    { field: "legacyBattleKey" });
                continue;
            }

            const skillId = positiveSkillId(metadata && metadata.id);
            if (!skillId) continue;

            const previous = legacyKeyBySkillId.get(skillId);
            if (previous && previous !== key) {
                conflictedLegacySkillIds.add(skillId);
                legacyKeyBySkillId.delete(skillId);
                addIssue("warning", "legacy-skill-id-key-conflict",
                    "One database Skill ID maps to multiple legacy battle keys; its migration mapping is disabled.",
                    { skillId, field: "legacyBattleKey" });
                continue;
            }
            if (conflictedLegacySkillIds.has(skillId)) continue;

            legacyKeyBySkillId.set(skillId, key);
            legacyMappings.push(Object.freeze({ skillId, legacyBattleKey: key }));
        }

        for (let index = legacyMappings.length - 1; index >= 0; index--) {
            if (conflictedLegacySkillIds.has(legacyMappings[index].skillId)) {
                legacyMappings.splice(index, 1);
            }
        }
    }

    function skillIdentity(skillId, actorId, slot, purpose) {
        const id = positiveSkillId(skillId);
        const skill = databaseEntry(window.$dataSkills, id);
        if (!skill) {
            addIssue("error", "skill-record-missing",
                "Actor " + actorId + " references missing Skill ID " + id + ".",
                { actorId, skillId: id, slot, field: purpose });
            return null;
        }

        const legacyBattleKey = conflictedLegacySkillIds.has(id)
            ? null : (legacyKeyBySkillId.get(id) || null);

        return Object.freeze({
            skillId: id,
            name: String(skill.name || ""),
            iconIndex: Math.max(0, Math.floor(Number(skill.iconIndex) || 0)),
            description: String(skill.description || ""),
            legacyBattleKey,
            executionStatus: "not-connected-m4"
        });
    }

    function buildActorKit(actorId, actorRecord) {
        const rawSlots = actorRecord && Array.isArray(actorRecord.activeSkillIds)
            ? actorRecord.activeSkillIds : [];
        const activeSlots = [];

        for (let index = 0; index < SLOT_COUNT; index++) {
            const rawId = rawSlots[index];
            const skillId = positiveSkillId(rawId);
            if (!skillId) {
                activeSlots.push(null);
                continue;
            }
            const identity = skillIdentity(skillId, actorId, index + 1, "activeSkillSlot" + (index + 1));
            activeSlots.push(identity
                ? Object.freeze(Object.assign({ slot: index + 1 }, identity))
                : null);
        }

        const passiveId = positiveSkillId(actorRecord && actorRecord.battlePassiveSkillId);
        const battlePassive = passiveId
            ? skillIdentity(passiveId, actorId, 0, "battlePassive")
            : null;

        return Object.freeze({
            actorId: Number(actorRecord.actorId) || actorId,
            name: String(actorRecord.name || ""),
            classId: Number(actorRecord.classId) || 0,
            className: String(actorRecord.className || ""),
            attribute: String(actorRecord.attribute || "NEUTRAL"),
            strategicRole: String(actorRecord.strategicRole || "UNASSIGNED"),
            combatArchetype: actorRecord.combatArchetype || null,
            combatArchetypeSource: String(actorRecord.combatArchetypeSource || "unassigned"),
            activeSlots: Object.freeze(activeSlots),
            battlePassive
        });
    }

    function buildRegistry() {
        if (!registry || typeof registry.isReady !== "function" ||
            typeof registry.getActor !== "function" ||
            typeof registry.getConfiguredActors !== "function") {
            buildError = "CC_CharacterRegistry #15 is unavailable.";
            addIssue("error", "character-registry-unavailable", buildError, { field: "registry" });
            return false;
        }
        if (!registry.isReady()) return false;
        if (!Array.isArray(window.$dataActors) || !Array.isArray(window.$dataSkills)) {
            buildError = "RPG Maker Actor or Skill database is not ready.";
            addIssue("error", "database-not-ready", buildError, { field: "database" });
            return false;
        }

        actorKits.clear();
        configuredActorEntries = [];
        issues.length = 0;
        issueKeys.clear();
        legacyMappings.length = 0;
        buildLegacySkillIndex();

        for (let index = 1; index < window.$dataActors.length; index++) {
            const actorData = window.$dataActors[index];
            if (!actorData || Number(actorData.id) !== index) continue;

            let actorRecord = null;
            try {
                actorRecord = registry.getActor(index);
            } catch (error) {
                addIssue("error", "actor-registry-lookup-failed",
                    "Character Registry lookup failed for Actor " + index + ".",
                    { actorId: index, field: "actor" });
                continue;
            }
            if (!actorRecord) continue;
            actorKits.set(index, buildActorKit(index, actorRecord));
        }

        // Configured prototype slots may provide the established tactical
        // archetype fallback when an Actor's Class has no valid archetype tag.
        // Mirror that resolved record so the kit API agrees with Database Bridge.
        let configured = [];
        try {
            configured = registry.getConfiguredActors() || [];
        } catch (error) {
            addIssue("warning", "configured-actor-lookup-failed",
                "Could not read configured Database Bridge Actor IDs.",
                { field: "configuredActors" });
        }
        for (const entry of configured) {
            const actorId = Number(entry && entry.actorId) || 0;
            if (!actorId || !entry.actor) continue;
            actorKits.set(actorId, buildActorKit(actorId, entry.actor));
            configuredActorEntries.push(Object.freeze({
                slot: String(entry.slot || ""),
                actorId
            }));
        }

        ready = true;
        buildAttempted = true;
        buildError = "";
        return true;
    }

    function ensureReady() {
        if (ready) return true;
        if (!registry || typeof registry.isReady !== "function") {
            buildError = "CC_CharacterRegistry #15 is unavailable.";
            addIssue("error", "character-registry-unavailable", buildError, { field: "registry" });
            return false;
        }
        try {
            return buildRegistry();
        } catch (error) {
            buildError = error && error.message
                ? String(error.message) : String(error);
            addIssue("error", "skill-kit-build-exception",
                "Actor Skill Kit resolution failed: " + buildError,
                { field: "registry" });
            console.error("[" + PLUGIN_NAME + "] Read-only kit resolution failed; battle behavior is unchanged.", error);
            return false;
        }
    }

    function getActorKit(actorId) {
        if (!ensureReady()) return null;
        const id = Number(actorId);
        if (!Number.isSafeInteger(id) || id <= 0) return null;
        return actorKits.get(id) || null;
    }

    function getConfiguredKits() {
        if (!ensureReady()) return Object.freeze([]);
        return Object.freeze(configuredActorEntries.map(entry => Object.freeze({
            slot: entry.slot,
            actorId: entry.actorId,
            kit: getActorKit(entry.actorId)
        })));
    }

    function diagnostics() {
        const isResolved = ensureReady();
        let assignedSlotCount = 0;
        let actorsWithAssignments = 0;
        let passiveAssignmentCount = 0;
        let legacyMappedSlotCount = 0;
        let legacyUnmappedSlotCount = 0;

        if (isResolved) {
            for (const kit of actorKits.values()) {
                let actorHasAssignment = false;
                for (const slot of kit.activeSlots) {
                    if (!slot) continue;
                    actorHasAssignment = true;
                    assignedSlotCount += 1;
                    if (slot.legacyBattleKey) legacyMappedSlotCount += 1;
                    else legacyUnmappedSlotCount += 1;
                }
                if (actorHasAssignment) actorsWithAssignments += 1;
                if (kit.battlePassive) passiveAssignmentCount += 1;
            }
        }

        return Object.freeze({
            version: VERSION,
            ready: !!isResolved,
            buildAttempted,
            buildError,
            registryVersion: registry ? String(registry.version || "") : "",
            adapterVersion: adapter ? String(adapter.version || "") : "",
            actorCount: actorKits.size,
            actorsWithAssignments,
            assignedSlotCount,
            passiveAssignmentCount,
            legacyMappedSlotCount,
            legacyUnmappedSlotCount,
            legacySkillMappings: Object.freeze(legacyMappings.slice()),
            issues: Object.freeze(issues.slice())
        });
    }

    const api = Object.freeze({
        version: VERSION,
        slotCount: SLOT_COUNT,
        isReady() { return ensureReady(); },
        getActorKit,
        getConfiguredKits,
        getLegacyBattleKey(skillId) {
            if (!ensureReady()) return null;
            const id = positiveSkillId(skillId);
            return id && !conflictedLegacySkillIds.has(id)
                ? legacyKeyBySkillId.get(id) || null : null;
        },
        getLegacySkillMappings() {
            if (!ensureReady()) return Object.freeze([]);
            return Object.freeze(legacyMappings.slice());
        },
        diagnostics
    });

    window.CC_ActorSkillKit = api;
    console.info("[" + PLUGIN_NAME + "] Loaded v" + VERSION +
        ". Read-only Actor Skill Kit resolver will build after registry/database readiness.");
})();
