/*:
 * @target MZ
 * @plugindesc v0.1.0 Persistent Actor skill points; earn 1 point per new level reached (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_SkillProgression.js
 * ---------------------------------------------------------------------------
 * VERSION 0.1.0 - PER-LEVEL SKILL POINT WALLET
 * - Awards exactly 1 unspent skill point for every new level reached.
 * - Multi-level EXP gains award one point for each level crossed.
 * - Points and lifetime-earned totals are stored on Game_Actor and therefore
 *   travel with normal RPG Maker save data.
 * - Dropping a level does not revoke points. Regaining a previously reached
 *   level does not award the same point twice.
 * - Existing actors start with 0 points and earn points from future level-ups;
 *   no points are retroactively generated when this plugin is first enabled.
 * - Copies level and point totals to the prototype battle unit after the
 *   Database Bridge has linked that unit to its RPG Maker Actor.
 *
 * This plugin does not yet add skill-upgrade menus, passive-stat purchases,
 * class-skill definitions, or changes to combat formulas. Those are later
 * progression stages. Existing battle skills remain available under their
 * current role configuration; character level is not used as an unlock gate.
 *
 * INSTALLATION
 * - Keep the existing stable eight-plugin order unchanged.
 * - Keep CC_ActorAnimation and CC_ArrowProjectile in their current order.
 * - Enable this plugin after CC_ArrowProjectile as optional plugin 11.
 *
 * SCRIPT ACCESS
 *   $gameActors.actor(1).ccSkillPoints()
 *   $gameActors.actor(1).ccSkillPointsEarned()
 *   $gameActors.actor(1).ccSpendSkillPoints(1)
 *   CC_SkillProgression.getActorData(1)
 *
 * Spending points is exposed for the future allocation UI, but no current
 * battle screen spends points automatically.
 *
 * Target engine: RPG Maker MZ 1.8.0.
 * No third-party libraries or newer engine APIs are used.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_SkillProgression";
    const VERSION = "0.1.0";
    const POINTS_PER_LEVEL = 1;
    const GameActor = window.Game_Actor;

    if (!GameActor || !GameActor.prototype) {
        console.error(`[${PLUGIN_NAME}] Game_Actor is unavailable. Load this plugin through RPG Maker MZ Plugin Manager.`);
        return;
    }

    const actorProto = GameActor.prototype;
    if (actorProto._ccSkillProgressionInstalled) {
        console.warn(`[${PLUGIN_NAME}] Duplicate installation detected; the existing hooks were kept.`);
        return;
    }

    function actorLevel(actor) {
        if (!actor) return 1;
        let value = actor.level;
        if (typeof value === "function") value = value.call(actor);
        if (!Number.isFinite(Number(value))) value = actor._level;
        const level = Math.floor(Number(value));
        return Number.isFinite(level) && level >= 1 ? level : 1;
    }

    function nonnegativeInteger(value) {
        const number = Number(value);
        return Number.isSafeInteger(number) && number >= 0 ? number : 0;
    }

    function ensureProgressionData(actor) {
        if (!actor) return null;

        actor._ccSkillProgressionPoints =
            nonnegativeInteger(actor._ccSkillProgressionPoints);
        actor._ccSkillProgressionLifetimeEarned =
            nonnegativeInteger(actor._ccSkillProgressionLifetimeEarned);

        const storedHighest = Number(actor._ccSkillProgressionHighestLevel);
        if (!Number.isSafeInteger(storedHighest) || storedHighest < 1) {
            // Existing saves are initialized at their current level. This
            // deliberately avoids granting retroactive points on migration.
            actor._ccSkillProgressionHighestLevel = actorLevel(actor);
        }

        return {
            unspent: actor._ccSkillProgressionPoints,
            lifetimeEarned: actor._ccSkillProgressionLifetimeEarned,
            highestLevel: actor._ccSkillProgressionHighestLevel
        };
    }

    function actorProgressionData(actor) {
        const data = ensureProgressionData(actor);
        if (!data) return null;
        return {
            actorId: Number(actor.actorId && actor.actorId()) || 0,
            name: String(actor.name && actor.name() || ""),
            level: actorLevel(actor),
            unspentSkillPoints: data.unspent,
            totalSkillPointsEarned: data.lifetimeEarned,
            highestLevelAwarded: data.highestLevel,
            pointsPerLevel: POINTS_PER_LEVEL
        };
    }

    actorProto.ccSkillPoints = function() {
        const data = ensureProgressionData(this);
        return data ? data.unspent : 0;
    };

    actorProto.ccSkillPointsEarned = function() {
        const data = ensureProgressionData(this);
        return data ? data.lifetimeEarned : 0;
    };

    actorProto.ccSpendSkillPoints = function(amount) {
        const cost = Number(amount);
        if (!Number.isSafeInteger(cost) || cost <= 0) return false;
        const data = ensureProgressionData(this);
        if (!data || data.unspent < cost) return false;
        this._ccSkillProgressionPoints = data.unspent - cost;
        return true;
    };

    const originalSetup = actorProto.setup;
    if (typeof originalSetup === "function") {
        actorProto.setup = function() {
            const result = originalSetup.apply(this, arguments);
            ensureProgressionData(this);
            return result;
        };
    }

    const originalLevelUp = actorProto.levelUp;
    if (typeof originalLevelUp !== "function") {
        console.error(`[${PLUGIN_NAME}] Game_Actor.levelUp is unavailable; no skill points can be awarded.`);
        return;
    }

    actorProto.levelUp = function() {
        ensureProgressionData(this);
        const result = originalLevelUp.apply(this, arguments);
        const newLevel = actorLevel(this);
        const highestLevel = nonnegativeInteger(this._ccSkillProgressionHighestLevel);
        const newlyReachedLevels = Math.max(0, newLevel - highestLevel);

        if (newlyReachedLevels > 0) {
            const award = newlyReachedLevels * POINTS_PER_LEVEL;
            this._ccSkillProgressionPoints += award;
            this._ccSkillProgressionLifetimeEarned += award;
            this._ccSkillProgressionHighestLevel = newLevel;
        }
        return result;
    };

    Object.defineProperty(actorProto, "_ccSkillProgressionInstalled", {
        value: true,
        configurable: false,
        enumerable: false,
        writable: false
    });

    function findActor(actorId) {
        const id = Math.floor(Number(actorId) || 0);
        if (id <= 0 || !window.$gameActors || typeof window.$gameActors.actor !== "function") {
            return null;
        }
        return window.$gameActors.actor(id) || null;
    }

    function syncBattleUnits(scene) {
        if (!scene || !Array.isArray(scene._players)) return;
        for (const unit of scene._players) {
            const actor = unit && findActor(unit.databaseActorId);
            if (!actor) continue;
            const data = ensureProgressionData(actor);
            unit.level = actorLevel(actor);
            unit.skillPoints = data.unspent;
            unit.skillPointsEarned = data.lifetimeEarned;
        }
    }

    const SceneClass = window.Scene_CCPrototype;
    if (SceneClass && SceneClass.prototype &&
        typeof SceneClass.prototype.createPlayers === "function") {
        const sceneProto = SceneClass.prototype;
        if (!sceneProto._ccSkillProgressionUnitSyncInstalled) {
            const originalCreatePlayers = sceneProto.createPlayers;
            sceneProto.createPlayers = function() {
                const result = originalCreatePlayers.apply(this, arguments);
                syncBattleUnits(this);
                return result;
            };
            Object.defineProperty(sceneProto, "_ccSkillProgressionUnitSyncInstalled", {
                value: true,
                configurable: false,
                enumerable: false,
                writable: false
            });
        }
    } else {
        console.warn(`[${PLUGIN_NAME}] Scene_CCPrototype was not found; Actor skill points still work, but battle-unit level sync is skipped.`);
    }

    window.CC_SkillProgression = Object.freeze({
        version: VERSION,
        pointsPerLevel: POINTS_PER_LEVEL,
        getActorData(actorId) {
            return actorProgressionData(findActor(actorId));
        },
        spend(actorId, amount) {
            const actor = findActor(actorId);
            return !!(actor && actor.ccSpendSkillPoints(amount));
        }
    });

    console.info(`[${PLUGIN_NAME}] Installed v${VERSION}. Awards ${POINTS_PER_LEVEL} skill point per new level reached.`);
})();
