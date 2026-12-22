/*:
 * @target MZ
 * @plugindesc v0.1.1 Persistent battle HUD for Party Leader Skills (MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_LeaderSkill.js v0.1.1
 * ---------------------------------------------------------------------------
 * OPTIONAL PLUGIN #19. Load immediately after CC_ActorSkillExecution.js (#18).
 *
 * DATA FILE
 *   data/CC_LeaderSkillDefinitions.json
 *
 * LEADER RULE
 * - The first Actor in $gameParty.battleMembers() is the battle leader.
 * - Only that Actor's Leader Skill can activate.
 * - The leader must also be deployed as a mapped unit in Scene_CCPrototype.
 * - If the leader has no definition or is not deployed, no Leader Skill applies.
 *   The system does not silently fall through to the second party member.
 *
 * V1 EFFECTS
 * - partyAtkUp: multiplies allied damage from normal attacks and active skills.
 * - partyDamageReduction: reduces incoming damage to deployed allies.
 * - Both effects apply to all deployed allies and do not stack with another
 *   Leader Skill. Existing buffs / Guard retain their own behavior.
 *
 * BOUNDARIES
 * - Separate from the three active Skill slots and one battle-start passive.
 * - No Mana, cooldown, progression rank, save migration, Actor Note, or native
 *   RPG Maker Skill record is used.
 * - Missing / invalid optional data disables Leader Skills without preventing
 *   normal RPG Maker boot or custom battle startup.
 *
 * BATTLE HUD
 * - Show the active leader's face portrait, name, skill name and party effect
 *   in a persistent compact badge beside the boss HP bar.
 * - The temporary status message remains as a battle-start announcement.
 * - Party-menu display is a later UI task and is not included in this version.
 *
 * API
 *   CC_LeaderSkill.version
 *   CC_LeaderSkill.isReady()
 *   CC_LeaderSkill.getLeaderSkill(actorId)
 *   CC_LeaderSkill.getDefinitions()
 *   CC_LeaderSkill.diagnostics()
 *
 * Target engine: RPG Maker MZ 1.8.0. No third-party libraries.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_LeaderSkill";
    const VERSION = "0.1.1";
    const DATA_FILE = "data/CC_LeaderSkillDefinitions.json";

    if (window.CC_LeaderSkill) {
        console.warn("[" + PLUGIN_NAME + "] Duplicate load ignored.");
        return;
    }

    const definitions = new Map();
    const issues = [];
    let state = "loading";
    let pendingPayload = null;
    let lastActivation = null;

    function addIssue(severity, code, message, actorId = 0, field = "") {
        issues.push(Object.freeze({
            severity,
            code,
            message,
            actorId: Math.max(0, Math.floor(Number(actorId) || 0)),
            field: String(field || "")
        }));
    }

    function positiveActorId(value) {
        const parsed = typeof value === "number" ? value : Number(value);
        return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
    }

    function buildDefinitions(payload) {
        definitions.clear();
        issues.length = 0;

        if (!payload || typeof payload !== "object" || Array.isArray(payload) ||
            payload.schemaVersion !== 1 ||
            payload.definitionSet !== "cc-leader-skill-definitions" ||
            !payload.leaderSkills || typeof payload.leaderSkills !== "object" ||
            Array.isArray(payload.leaderSkills)) {
            state = "error";
            addIssue("error", "leader-skill-schema-invalid",
                "Leader Skill data must use schemaVersion 1 and a leaderSkills object.",
                0, DATA_FILE);
            console.error("[" + PLUGIN_NAME + "] Invalid Leader Skill schema; Leader Skills are disabled.");
            return false;
        }

        const actorDatabase = window.$dataActors;
        if (!Array.isArray(actorDatabase)) {
            state = "error";
            addIssue("error", "actor-database-unavailable",
                "RPG Maker Actor data is unavailable; Leader Skills are disabled.");
            return false;
        }

        for (const rawActorId of Object.keys(payload.leaderSkills)) {
            const actorId = positiveActorId(rawActorId);
            if (!actorId || String(actorId) !== rawActorId) {
                addIssue("error", "leader-actor-id-invalid",
                    "Leader Skill keys must be positive canonical Actor IDs.", actorId,
                    "leaderSkills." + rawActorId);
                continue;
            }

            const actorData = actorDatabase[actorId];
            if (!actorData || Number(actorData.id) !== actorId) {
                addIssue("error", "leader-actor-missing",
                    "Leader Skill references a missing RPG Maker Actor record.",
                    actorId, "leaderSkills." + rawActorId);
                continue;
            }

            const raw = payload.leaderSkills[rawActorId];
            const effect = raw && raw.effect;
            const name = String(raw && raw.name || "").trim();
            const description = String(raw && raw.description || "").trim();
            const percent = Number(effect && effect.percent);
            const supportedType = effect && [
                "partyAtkUp",
                "partyDamageReduction"
            ].includes(effect.type);

            if (!raw || typeof raw !== "object" || Array.isArray(raw) ||
                !name || name.length > 64 ||
                !description || description.length > 140 ||
                !supportedType || !Number.isFinite(percent) ||
                percent <= 0 || percent > 15) {
                addIssue("error", "leader-skill-definition-invalid",
                    "Leader Skill requires a name, description, supported party effect, and a percentage from 0 to 15.",
                    actorId, "leaderSkills." + rawActorId);
                continue;
            }

            definitions.set(actorId, Object.freeze({
                actorId,
                actorName: String(actorData.name || ""),
                name,
                description,
                effect: Object.freeze({
                    type: effect.type,
                    percent
                })
            }));
        }

        state = "ready";
        return true;
    }

    function tryBuildWhenDatabaseReady() {
        if (state !== "waitingDatabase" || !pendingPayload) return;
        if (!Array.isArray(window.$dataActors)) return;
        buildDefinitions(pendingPayload);
        pendingPayload = null;
    }

    const dataManager = window.DataManager;
    if (dataManager && typeof dataManager.isDatabaseLoaded === "function") {
        const originalIsDatabaseLoaded = dataManager.isDatabaseLoaded;
        dataManager.isDatabaseLoaded = function() {
            const loaded = originalIsDatabaseLoaded.apply(this, arguments);
            if (!loaded) return false;
            tryBuildWhenDatabaseReady();
            // Wait for the external JSON too. A failed optional file moves state
            // to "error", allowing normal RPG Maker boot to continue.
            return state === "ready" || state === "error";
        };
    } else {
        addIssue("warning", "database-ready-hook-unavailable",
            "DataManager.isDatabaseLoaded is unavailable; Leader Skill data will be validated when loaded.");
    }

    function loadDefinitions() {
        if (typeof XMLHttpRequest === "undefined") {
            state = "error";
            addIssue("error", "xhr-unavailable",
                "XMLHttpRequest is unavailable; Leader Skill definitions could not be loaded.");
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
                    pendingPayload = JSON.parse(xhr.responseText);
                    state = "waitingDatabase";
                    if (Array.isArray(window.$dataActors)) {
                        buildDefinitions(pendingPayload);
                        pendingPayload = null;
                    }
                } catch (error) {
                    state = "error";
                    addIssue("error", "leader-skill-load-failed",
                        String(error && error.message || error), 0, DATA_FILE);
                    console.error("[" + PLUGIN_NAME + "] Leader Skill data failed to load; battle behavior is unchanged.", error);
                }
            };
            xhr.onerror = function() {
                state = "error";
                addIssue("error", "leader-skill-request-failed",
                    "Request failed for " + DATA_FILE + ".", 0, DATA_FILE);
                console.error("[" + PLUGIN_NAME + "] Leader Skill request failed; battle behavior is unchanged.");
            };
            xhr.send();
        } catch (error) {
            state = "error";
            addIssue("error", "leader-skill-request-exception",
                String(error && error.message || error), 0, DATA_FILE);
            console.error("[" + PLUGIN_NAME + "] Leader Skill request failed.", error);
        }
    }

    function actorIdFromPartyMember(actor) {
        if (!actor) return 0;
        try {
            const raw = typeof actor.actorId === "function"
                ? actor.actorId() : actor._actorId;
            return positiveActorId(raw);
        } catch (error) {
            return 0;
        }
    }

    function effectSummary(effect) {
        if (!effect) return "";
        const value = Math.round(effect.percent * 10) / 10;
        if (effect.type === "partyAtkUp") return "PARTY ATK +" + value + "%";
        if (effect.type === "partyDamageReduction") return "PARTY DAMAGE TAKEN -" + value + "%";
        return "";
    }

    function activateLeaderSkill(scene) {
        scene._ccLeaderSkillActive = null;
        scene._ccLeaderActorId = 0;

        const party = window.$gameParty;
        if (!party || typeof party.battleMembers !== "function" ||
            !Array.isArray(scene._players)) {
            lastActivation = Object.freeze({ state: "party-unavailable", actorId: 0 });
            return;
        }

        let battleMembers;
        try {
            battleMembers = party.battleMembers();
        } catch (error) {
            lastActivation = Object.freeze({ state: "party-read-failed", actorId: 0 });
            return;
        }

        if (!Array.isArray(battleMembers) || battleMembers.length === 0) {
            lastActivation = Object.freeze({ state: "empty-party", actorId: 0 });
            return;
        }

        // RPG Maker party order is authoritative. Never fall through to the
        // next member when the first member has no Leader Skill definition.
        const leaderActorId = actorIdFromPartyMember(battleMembers[0]);
        scene._ccLeaderActorId = leaderActorId;
        if (!leaderActorId) {
            lastActivation = Object.freeze({ state: "leader-id-invalid", actorId: 0 });
            return;
        }

        const leaderUnit = scene._players.find(unit =>
            unit && Number(unit.databaseActorId) === leaderActorId && unit.alive
        ) || null;
        if (!leaderUnit) {
            lastActivation = Object.freeze({ state: "leader-not-deployed", actorId: leaderActorId });
            return;
        }

        const definition = definitions.get(leaderActorId);
        if (!definition) {
            lastActivation = Object.freeze({ state: "leader-has-no-skill", actorId: leaderActorId });
            return;
        }

        const effect = definition.effect;
        scene._ccLeaderSkillActive = Object.freeze({
            actorId: leaderActorId,
            leaderName: String(leaderUnit.databaseActorName || leaderUnit.name || definition.actorName),
            faceName: String(leaderUnit.databaseFaceName || ""),
            faceIndex: Math.max(0, Math.min(7, Math.floor(Number(leaderUnit.databaseFaceIndex) || 0))),
            name: definition.name,
            description: definition.description,
            effectType: effect.type,
            percent: effect.percent,
            attackMultiplier: effect.type === "partyAtkUp" ? 1 + effect.percent / 100 : 1,
            damageTakenMultiplier: effect.type === "partyDamageReduction"
                ? 1 - effect.percent / 100 : 1
        });

        lastActivation = Object.freeze({
            state: "active",
            actorId: leaderActorId,
            leaderName: scene._ccLeaderSkillActive.leaderName,
            name: definition.name,
            effectType: effect.type,
            percent: effect.percent
        });

        if (typeof scene.showStatusMessage === "function") {
            scene.showStatusMessage(
                "LEADER SKILL · " + scene._ccLeaderSkillActive.leaderName +
                " · " + effectSummary(effect)
            );
        }
    }


    function leaderSkillHudEffectText(active) {
        if (!active) return "";
        const percent = Math.round(Number(active.percent) * 10) / 10;
        if (active.effectType === "partyAtkUp") return "PARTY ATK +" + percent + "%";
        if (active.effectType === "partyDamageReduction") {
            return "PARTY DAMAGE TAKEN -" + percent + "%";
        }
        return "";
    }

    function createLeaderSkillHud(scene) {
        if (!scene) return;
        const previousSprite = scene._ccLeaderSkillHudSprite;
        if (previousSprite && previousSprite.parent === scene &&
            typeof scene.removeChild === "function") {
            scene.removeChild(previousSprite);
        }
        scene._ccLeaderSkillHudSprite = null;
        scene._ccLeaderSkillHudBitmap = null;

        const active = scene._ccLeaderSkillActive;
        if (!active || typeof Bitmap !== "function" || typeof Sprite !== "function" ||
            typeof scene.addChild !== "function") return;

        const screenWidth = window.Graphics && Number(window.Graphics.width) > 0
            ? Number(window.Graphics.width) : 1280;
        const width = 320;
        const height = 50;
        const bossBitmapWidth = Number(scene._bossHudBitmap && scene._bossHudBitmap.width) || 460;
        const bossRight = scene._bossHudSprite
            ? Number(scene._bossHudSprite.x || 0) + bossBitmapWidth : 8;
        // Reserve the upper-right 88px strip for the optional FPS badge.
        const x = Math.max(8, screenWidth - width - 88);
        const y = x >= bossRight + 12 ? 58 : 90;

        const bitmap = new Bitmap(width, height);
        bitmap.fillRect(0, 0, width, height, "#71899a");
        bitmap.fillRect(1, 1, width - 2, height - 2, "#13283a");
        bitmap.fillRect(1, 1, 3, height - 2, "#ddb36d");
        bitmap.fillRect(6, 5, 40, 40, "#40596b");

        // Draw a letter fallback immediately. The database face portrait
        // replaces it when the MZ face sheet becomes ready.
        const leaderName = String(active.leaderName || "LEADER");
        bitmap.fontSize = 18;
        bitmap.textColor = "#f4d9a5";
        bitmap.drawText(leaderName.slice(0, 1).toUpperCase(), 6, 8, 40, 32, "center");

        bitmap.fontSize = 9;
        bitmap.textColor = "#9fb7c8";
        bitmap.drawText("LEADER · " + leaderName, 53, 3, width - 61, 13, "left");
        bitmap.fontSize = 13;
        bitmap.textColor = "#ffffff";
        bitmap.drawText(String(active.name || "Leader Skill"), 53, 15, width - 61, 17, "left");
        bitmap.fontSize = 10;
        bitmap.textColor = "#f0cc86";
        bitmap.drawText(leaderSkillHudEffectText(active), 53, 33, width - 61, 13, "left");

        const sprite = new Sprite(bitmap);
        sprite.x = x;
        sprite.y = y;
        sprite.opacity = 248;
        sprite._ccLeaderSkillHud = true;
        scene._ccLeaderSkillHudBitmap = bitmap;
        scene._ccLeaderSkillHudSprite = sprite;
        scene.addChild(sprite);

        const faceName = String(active.faceName || "");
        const faceIndex = Math.max(0, Math.min(7, Math.floor(Number(active.faceIndex) || 0)));
        if (faceName && window.ImageManager &&
            typeof window.ImageManager.loadFace === "function") {
            try {
                const faceBitmap = window.ImageManager.loadFace(faceName);
                const drawFace = () => {
                    if (!faceBitmap || scene._ccLeaderSkillHudSprite !== sprite ||
                        !sprite.parent || typeof bitmap.blt !== "function") return;
                    const sourceX = (faceIndex % 4) * 144;
                    const sourceY = Math.floor(faceIndex / 4) * 144;
                    bitmap.blt(faceBitmap, sourceX, sourceY, 144, 144, 8, 7, 36, 36);
                };
                if (faceBitmap && typeof faceBitmap.isReady === "function" &&
                    faceBitmap.isReady()) {
                    drawFace();
                } else if (faceBitmap &&
                    typeof faceBitmap.addLoadListener === "function") {
                    faceBitmap.addLoadListener(drawFace);
                }
            } catch (error) {
                console.warn("[" + PLUGIN_NAME + "] Leader portrait could not be loaded.", error);
            }
        }
    }

    const api = Object.freeze({
        version: VERSION,
        isReady() {
            return state === "ready";
        },
        getLeaderSkill(actorId) {
            const id = positiveActorId(actorId);
            return definitions.get(id) || null;
        },
        getDefinitions() {
            return Array.from(definitions.values());
        },
        diagnostics() {
            return Object.freeze({
                version: VERSION,
                state,
                ready: state === "ready",
                leaderSkillCount: definitions.size,
                activeLeader: lastActivation ? Object.assign({}, lastActivation) : null,
                issues: issues.map(item => Object.assign({}, item))
            });
        }
    });

    window.CC_LeaderSkill = api;

    const SceneClass = window.Scene_CCPrototype;
    const proto = SceneClass && SceneClass.prototype;
    if (!proto) {
        addIssue("warning", "prototype-scene-unavailable",
            "Scene_CCPrototype is unavailable; Leader Skills are not connected to battle.");
    } else {
        const originalCreatePlayers = proto.createPlayers;
        if (typeof originalCreatePlayers === "function") {
            proto.createPlayers = function() {
                const result = originalCreatePlayers.apply(this, arguments);
                if (state === "ready") activateLeaderSkill(this);
                else {
                    this._ccLeaderSkillActive = null;
                    this._ccLeaderActorId = 0;
                    lastActivation = Object.freeze({ state: "definitions-not-ready", actorId: 0 });
                }
                createLeaderSkillHud(this);
                return result;
            };
        } else {
            addIssue("warning", "create-players-hook-unavailable",
                "Scene_CCPrototype.createPlayers is unavailable; Leader Skills are disabled.");
        }

        const originalDamageEnemy = proto.damageEnemy;
        if (typeof originalDamageEnemy === "function") {
            proto.damageEnemy = function(enemy, amount) {
                const active = this._ccLeaderSkillActive;
                const attackMultiplier = Number(active && active.attackMultiplier) || 1;
                if (!(attackMultiplier > 1) || !Array.isArray(this._players)) {
                    return originalDamageEnemy.call(this, enemy, amount);
                }

                const formula = this._ccDamageFormulaContext;
                if (formula && formula.source && this._players.includes(formula.source)) {
                    const coefficient = Number(formula.atkMultiplier);
                    if (Number.isFinite(coefficient)) {
                        const previousFormula = this._ccDamageFormulaContext;
                        this._ccDamageFormulaContext = Object.assign({}, previousFormula, {
                            atkMultiplier: coefficient * attackMultiplier
                        });
                        try {
                            return originalDamageEnemy.call(this, enemy, amount);
                        } finally {
                            this._ccDamageFormulaContext = previousFormula;
                        }
                    }
                }

                const source = this._ccBuffDebuffCurrentAttacker ||
                    this._ccCriticalCurrentAttacker || null;
                const adjusted = source && this._players.includes(source) &&
                    Number.isFinite(Number(amount))
                    ? Number(amount) * attackMultiplier
                    : amount;
                return originalDamageEnemy.call(this, enemy, adjusted);
            };
        }

        const originalDamagePlayer = proto.damagePlayer;
        if (typeof originalDamagePlayer === "function") {
            proto.damagePlayer = function(player, amount) {
                const active = this._ccLeaderSkillActive;
                const damageTakenMultiplier = Number(active && active.damageTakenMultiplier) || 1;
                if (!(damageTakenMultiplier > 0 && damageTakenMultiplier < 1) ||
                    !Array.isArray(this._players) || !this._players.includes(player) ||
                    !Number.isFinite(Number(amount))) {
                    return originalDamagePlayer.apply(this, arguments);
                }
                const args = Array.from(arguments);
                args[1] = Number(amount) * damageTakenMultiplier;
                return originalDamagePlayer.apply(this, args);
            };
        }
    }

    loadDefinitions();
})();
