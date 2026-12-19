/*:
 * @target MZ
 * @plugindesc v0.9.2.0 Timed ATK/DEF/SPD and Physical Crit Rate buffs and debuffs with movement-tracking battlefield indicators for CC_Prototype (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @param EnableBuffDebuffs
 * @text Enable Buff / Debuff System
 * @type boolean
 * @default true
 * @desc Enable temporary ATK, DEF and SPD modifiers.
 *
 * @param DefaultDuration
 * @text Default Effect Duration (seconds)
 * @type number
 * @decimals 1
 * @min 0.5
 * @max 60
 * @default 5
 * @desc Default duration used when an API call does not specify a duration.
 *
 * @param AtkUpPercent
 * @text ATK Up (%)
 * @type number
 * @decimals 1
 * @min 1
 * @max 80
 * @default 25
 * @desc Default increase to direct outgoing damage.
 *
 * @param AtkDownPercent
 * @text ATK Down (%)
 * @type number
 * @decimals 1
 * @min 1
 * @max 80
 * @default 25
 * @desc Default reduction to direct outgoing damage.
 *
 * @param DefUpPercent
 * @text DEF Up (%)
 * @type number
 * @decimals 1
 * @min 1
 * @max 75
 * @default 25
 * @desc Default reduction to direct incoming damage.
 *
 * @param DefDownPercent
 * @text DEF Down (%)
 * @type number
 * @decimals 1
 * @min 1
 * @max 200
 * @default 25
 * @desc Default increase to direct incoming damage.
 *
 * @param SpdUpPercent
 * @text SPD Up (%)
 * @type number
 * @decimals 1
 * @min 1
 * @max 100
 * @default 20
 * @desc Default increase to attack cadence and enemy advance speed.
 *
 * @param SpdDownPercent
 * @text SPD Down (%)
 * @type number
 * @decimals 1
 * @min 1
 * @max 75
 * @default 20
 * @desc Default reduction to attack cadence and enemy advance speed.
 *
 * @param EnableWarriorSkillBuff
 * @text Warrior Power Slash Grants ATK Up
 * @type boolean
 * @default true
 * @desc After a successful Power Slash, the Warrior gains ATK Up.
 *
 * @param WarriorSkillAtkUpPercent
 * @text Warrior Skill ATK Up (%)
 * @type number
 * @decimals 1
 * @min 1
 * @max 80
 * @default 20
 * @desc ATK increase granted by Power Slash.
 *
 * @param WarriorSkillBuffDuration
 * @text Warrior Skill Buff Duration (seconds)
 * @type number
 * @decimals 1
 * @min 0.5
 * @max 30
 * @default 4
 * @desc Duration of the Power Slash ATK Up buff.
 *
 * @param EnableMageSkillSlow
 * @text Mage Arcane Nova Can Slow Enemies
 * @type boolean
 * @default true
 * @desc Arcane Nova can independently apply SPD Down to each affected enemy.
 *
 * @param MageSkillSlowChance
 * @text Mage Skill Slow Chance (%)
 * @type number
 * @decimals 1
 * @min 0
 * @max 100
 * @default 25
 * @desc Per-target chance for Arcane Nova to apply SPD Down.
 *
 * @param MageSkillSlowPercent
 * @text Mage Skill SPD Down (%)
 * @type number
 * @decimals 1
 * @min 1
 * @max 75
 * @default 20
 * @desc Movement and attack-speed reduction applied by Arcane Nova.
 *
 * @param MageSkillSlowDuration
 * @text Mage Skill Slow Duration (seconds)
 * @type number
 * @decimals 1
 * @min 0.5
 * @max 30
 * @default 4
 * @desc Duration of the Arcane Nova SPD Down effect.
 *
 * @help
 * CC_BuffDebuff.js
 * ---------------------------------------------------------------------------
 * VERSION 0.9.2.0 - PHYSICAL CRIT RATE BUFF SUPPORT
 * Target engine: RPG Maker MZ 1.8.0 ONLY.
 * Resolution baseline: 1280x720 (16:9).
 *
 * INSTALLATION ORDER
 * 1. CC_Prototype.js
 * 2. CC_CharacterInfo.js
 * 3. CC_SkillChain.js
 * 4. CC_DamagePopup.js
 * 5. CC_Critical.js
 * 6. CC_StatusEffects.js
 * 7. CC_DatabaseBridge.js
 * 8. CC_BuffDebuff.js  <-- this plugin; load last
 *
 * EFFECTS
 * - ATK UP / ATK DOWN: modify direct damage dealt by the affected unit.
 * - DEF UP / DEF DOWN: reduce / increase direct damage received by the unit.
 * - SPD UP / SPD DOWN: modify ally basic-attack cadence; for enemies, modify
 *   both battlefield advance speed and attack cadence.
 * - Default duration is 5 seconds. Defaults are 25% ATK, 25% DEF, and 20% SPD.
 * - Same-type reapplication refreshes duration and keeps the stronger rate;
 *   it does not stack additional copies. Opposing effects can coexist and
 *   cancel linearly (e.g. ATK UP 25% + ATK DOWN 25% = normal ATK).
 * - Direct DEF modifiers are applied before the existing Guard mitigation.
 *   Poison/Burn ticks bypass ATK/DEF modifiers; Guard continues to mitigate
 *   Poison/Burn damage as it did before this plugin.
 * - Existing Skill Chain and Critical multipliers remain active and combine
 *   with ATK buffs on direct allied skill damage.
 *
 * BUILT-IN DEMONSTRATION EFFECTS
 * - Successful Warrior Power Slash grants the Warrior ATK UP (default 20%
 *   for 4 seconds). Toggle / tune this in Plugin Manager.
 * - Mage Arcane Nova has an independent per-target chance (default 25%) to
 *   inflict SPD DOWN (default 20% for 4 seconds). Burn remains separate.
 * - Knight Guard retains its existing 50% mitigation and chain-duration rules.
 *
 * SCRIPT API
 *   scene.applyBuff(unit, "atk", { duration: 5, percent: 25 });
 *   scene.applyDebuff(enemy, "spd", { duration: 4, percent: 20 });
 *   scene.applyBuffDebuff(unit, "def_up", { duration: 5, percent: 25 });
 *   scene.hasBuffDebuff(unit, "atk_up");
 *   scene.removeBuffDebuff(unit, "atk_up");
 *   scene.clearBuffDebuffs(unit);
 *   scene.getBuffDebuffEffects(unit);
 *
 * Supported effect keys: atk_up, atk_down, def_up, def_down, spd_up, spd_down, crit_rate_up.
 * The percent option is expressed as a whole percentage (20 means 20%).
 * The extension uses existing tactical units and does not create Actors,
 * Classes, Enemies, Troops, Maps or change the default skill/mana data model.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_BuffDebuff";
    const params = PluginManager.parameters(PLUGIN_NAME) || {};
    const boolParam = (value, fallback) =>
        value === undefined || value === "" ? fallback : String(value) === "true";
    const numberParam = (value, min, max, fallback) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? Math.max(min, Math.min(max, parsed)) : fallback;
    };

    const ENABLED = boolParam(params.EnableBuffDebuffs, true);
    const DEFAULT_DURATION = numberParam(params.DefaultDuration, 0.5, 60, 5);
    const DEFINITIONS = Object.freeze({
        atk_up: Object.freeze({ stat: "atk", direction: "up", percent: numberParam(params.AtkUpPercent, 1, 80, 25), color: "#f08a68", label: "ATK UP" }),
        atk_down: Object.freeze({ stat: "atk", direction: "down", percent: numberParam(params.AtkDownPercent, 1, 80, 25), color: "#bc7ee8", label: "ATK DOWN" }),
        def_up: Object.freeze({ stat: "def", direction: "up", percent: numberParam(params.DefUpPercent, 1, 75, 25), color: "#68b9ed", label: "DEF UP" }),
        def_down: Object.freeze({ stat: "def", direction: "down", percent: numberParam(params.DefDownPercent, 1, 200, 25), color: "#e0ae58", label: "DEF DOWN" }),
        spd_up: Object.freeze({ stat: "spd", direction: "up", percent: numberParam(params.SpdUpPercent, 1, 100, 20), color: "#69d6a4", label: "SPD UP" }),
        spd_down: Object.freeze({ stat: "spd", direction: "down", percent: numberParam(params.SpdDownPercent, 1, 75, 20), color: "#a9b3c1", label: "SPD DOWN" }),
        crit_rate_up: Object.freeze({ stat: "critRate", direction: "up", percent: 10, color: "#e0c86d", label: "PHYSICAL CRIT RATE UP" })
    });

    const WARRIOR_SKILL_BUFF = boolParam(params.EnableWarriorSkillBuff, true);
    const WARRIOR_SKILL_ATK_PERCENT = numberParam(params.WarriorSkillAtkUpPercent, 1, 80, 20);
    const WARRIOR_SKILL_BUFF_DURATION = numberParam(params.WarriorSkillBuffDuration, 0.5, 30, 4);
    const MAGE_SKILL_SLOW = boolParam(params.EnableMageSkillSlow, true);
    const MAGE_SKILL_SLOW_CHANCE = numberParam(params.MageSkillSlowChance, 0, 100, 25);
    const MAGE_SKILL_SLOW_PERCENT = numberParam(params.MageSkillSlowPercent, 1, 75, 20);
    const MAGE_SKILL_SLOW_DURATION = numberParam(params.MageSkillSlowDuration, 0.5, 30, 4);
    const EPSILON = 1e-7;

    const SceneClass = window.Scene_CCPrototype;
    if (!SceneClass || !SceneClass.prototype) {
        console.error(`[${PLUGIN_NAME}] CC_Prototype.js must be loaded before CC_BuffDebuff.js.`);
        return;
    }

    const proto = SceneClass.prototype;
    if (proto._ccBuffDebuffInstalled) return;
    if (typeof proto.damageEnemy !== "function" || typeof proto.damagePlayer !== "function") {
        console.error(`[${PLUGIN_NAME}] Required damageEnemy/damagePlayer methods were not found.`);
        return;
    }
    proto._ccBuffDebuffInstalled = true;

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const normalizeEffectKey = value => String(value || "").trim().toLowerCase().replace(/[ -]/g, "_");
    const isFinitePositive = value => Number.isFinite(Number(value)) && Number(value) > 0;
    const roundDamage = value => Math.max(0, Math.round(Number(value) || 0));

    function unitBelongsToScene(scene, target) {
        if (!target || !target.alive) return false;
        if (Array.isArray(scene._players) && scene._players.includes(target)) return true;
        return Array.isArray(scene._enemies) && scene._enemies.includes(target) && target.active && !target.isEntering;
    }

    function unitIsPlayer(scene, target) {
        return !!(Array.isArray(scene._players) && scene._players.includes(target));
    }

    function effectsFor(unit) {
        return unit && unit._ccBuffDebuffs && typeof unit._ccBuffDebuffs === "object"
            ? unit._ccBuffDebuffs : {};
    }

    function statMultiplier(unit, stat) {
        const effects = effectsFor(unit);
        const up = effects[`${stat}_up`];
        const down = effects[`${stat}_down`];
        const upRate = up && up.remaining > 0 ? up.rate : 0;
        const downRate = down && down.remaining > 0 ? down.rate : 0;
        if (stat === "def") return clamp(1 - upRate + downRate, 0.1, 3);
        if (stat === "spd") return clamp(1 + upRate - downRate, 0.25, 2);
        return clamp(1 + upRate - downRate, 0.1, 2.5);
    }

    function captureBaseStats(unit, isPlayer) {
        if (!unit || unit._ccBuffDebuffBaseStats) return;
        unit._ccBuffDebuffBaseStats = {
            damage: Number.isFinite(Number(unit.damage)) ? Number(unit.damage) : 0,
            interval: isPlayer && Number.isFinite(Number(unit.interval)) ? Number(unit.interval) : null,
            speed: !isPlayer && Number.isFinite(Number(unit.speed)) ? Number(unit.speed) : null,
            attackInterval: !isPlayer && Number.isFinite(Number(unit.attackInterval)) ? Number(unit.attackInterval) : null,
            entrySpeed: !isPlayer && Number.isFinite(Number(unit.entrySpeed)) ? Number(unit.entrySpeed) : null,
            laneMoveSpeed: !isPlayer && Number.isFinite(Number(unit.laneMoveSpeed)) ? Number(unit.laneMoveSpeed) : null
        };
        unit._ccBuffDebuffLastSpdMultiplier = 1;
    }

    function adjustTimerForInterval(unit, timerKey, oldInterval, newInterval) {
        if (!Number.isFinite(oldInterval) || oldInterval <= 0 || !Number.isFinite(newInterval) || newInterval <= 0) return;
        if (Number.isFinite(unit[timerKey]) && unit[timerKey] > 0) {
            const progress = clamp(unit[timerKey] / oldInterval, 0, 1);
            unit[timerKey] = progress * newInterval;
        }
    }

    function recalculateUnit(scene, unit) {
        if (!unit) return;
        const isPlayer = unitIsPlayer(scene, unit);
        captureBaseStats(unit, isPlayer);
        const base = unit._ccBuffDebuffBaseStats;
        const atkMultiplier = statMultiplier(unit, "atk");
        const spdMultiplier = statMultiplier(unit, "spd");

        if (Number.isFinite(base.damage)) {
            unit.damage = Math.max(1, Math.round(base.damage * atkMultiplier));
        }
        const oldSpd = Number.isFinite(unit._ccBuffDebuffLastSpdMultiplier)
            ? unit._ccBuffDebuffLastSpdMultiplier : 1;
        if (isPlayer && Number.isFinite(base.interval) && base.interval > 0) {
            const oldInterval = base.interval / Math.max(0.25, oldSpd);
            const newInterval = base.interval / spdMultiplier;
            adjustTimerForInterval(unit, "attackTimer", oldInterval, newInterval);
            unit.interval = newInterval;
        } else if (!isPlayer) {
            if (Number.isFinite(base.speed)) unit.speed = base.speed * spdMultiplier;
            if (Number.isFinite(base.attackInterval) && base.attackInterval > 0) {
                const oldInterval = base.attackInterval / Math.max(0.25, oldSpd);
                const newInterval = base.attackInterval / spdMultiplier;
                adjustTimerForInterval(unit, "attackTimer", oldInterval, newInterval);
                unit.attackInterval = newInterval;
            }
            if (Number.isFinite(base.entrySpeed)) unit.entrySpeed = base.entrySpeed * spdMultiplier;
            if (Number.isFinite(base.laneMoveSpeed)) unit.laneMoveSpeed = base.laneMoveSpeed * spdMultiplier;
        }
        unit._ccBuffDebuffLastSpdMultiplier = spdMultiplier;
    }

    function activeEffects(unit) {
        return Object.keys(effectsFor(unit)).filter(key => {
            const effect = effectsFor(unit)[key];
            return effect && effect.remaining > 0;
        }).map(key => ({ key, ...effectsFor(unit)[key] }));
    }

    function signatureFor(unit) {
        return activeEffects(unit).map(effect => `${effect.key}:${effect.rate.toFixed(3)}:${Math.ceil(effect.remaining * 10)}`).join(",");
    }

    function shortEffectText(unit) {
        return activeEffects(unit).map(effect => {
            const shortNames = { atk_up: "ATK↑", atk_down: "ATK↓", def_up: "DEF↑", def_down: "DEF↓", spd_up: "SPD↑", spd_down: "SPD↓", crit_rate_up: "CRIT↑" };
            const amount = Math.round(effect.rate * 100) +
                (effect.stat === "critRate" ? "pp" : "%");
            return `${shortNames[effect.key] || effect.key} ${amount} ${effect.remaining.toFixed(1)}s`;
        });
    }

    proto.captureBuffDebuffBaseStats = function() {
        for (const unit of this._players || []) captureBaseStats(unit, true);
        for (const unit of this._enemies || []) captureBaseStats(unit, false);
    };

    if (typeof proto.createPlayers === "function") {
        const originalCreatePlayers = proto.createPlayers;
        proto.createPlayers = function() {
            originalCreatePlayers.call(this);
            for (const unit of this._players || []) captureBaseStats(unit, true);
        };
    }

    if (typeof proto.createEnemyQueue === "function") {
        const originalCreateEnemyQueue = proto.createEnemyQueue;
        proto.createEnemyQueue = function() {
            originalCreateEnemyQueue.call(this);
            for (const unit of this._enemies || []) captureBaseStats(unit, false);
        };
    }

    proto.applyBuffDebuff = function(target, effectType, options = {}) {
        if (!ENABLED || !unitBelongsToScene(this, target)) return false;
        const key = normalizeEffectKey(effectType);
        const definition = DEFINITIONS[key];
        if (!definition) return false;
        const settings = options && typeof options === "object" ? options : {};
        const duration = isFinitePositive(settings.duration)
            ? clamp(Number(settings.duration), 0.5, 60) : DEFAULT_DURATION;
        const percent = isFinitePositive(settings.percent)
            ? Number(settings.percent) : definition.percent;
        const maxPercent = definition.stat === "critRate" ? 100 :
            (definition.stat === "def" && definition.direction === "down" ? 200 :
            (definition.stat === "spd" && definition.direction === "up" ? 100 :
                (definition.stat === "spd" && definition.direction === "down" ? 75 :
                    (definition.stat === "def" ? 75 : 80))));
        const rate = clamp(percent, 1, maxPercent) / 100;

        target._ccBuffDebuffs = target._ccBuffDebuffs || {};
        const existing = target._ccBuffDebuffs[key];
        if (existing) {
            existing.remaining = duration;
            existing.rate = Math.max(existing.rate, rate);
        } else {
            target._ccBuffDebuffs[key] = {
                key,
                stat: definition.stat,
                direction: definition.direction,
                rate,
                remaining: duration,
                label: definition.label,
                color: definition.color
            };
        }

        recalculateUnit(this, target);
        const isPlayer = unitIsPlayer(this, target);
        if (typeof this.refreshUnitSprite === "function" && target.sprite) {
            if (!isPlayer && target._ccDatabasePlateSprite) target._ccDatabasePlateSignature = "";
            this.refreshUnitSprite(target, isPlayer);
        }
        if (typeof this.showStatusMessage === "function") {
            const rateLabel = definition.stat === "critRate"
                ? Math.round(rate * 100) + "pp"
                : Math.round(rate * 100) + "%";
            this.showStatusMessage(`${target.name || "UNIT"} · ${definition.label} ${rateLabel} · ${duration.toFixed(1)}s`);
        }
        if (this._ccInfoPanelOpen && this._ccInfoUnit === target && typeof this.refreshCharacterInfoPanel === "function") {
            this._ccInfoSignature = "";
            this.refreshCharacterInfoPanel(true);
        }
        return true;
    };

    proto.canApplyBuffDebuff = function(target, effectType) {
        const key = normalizeEffectKey(effectType);
        return !!(ENABLED && unitBelongsToScene(this, target) && DEFINITIONS[key]);
    };

    proto.applyBuff = function(target, stat, options = {}) {
        const normalizedStat = String(stat || "").trim().toLowerCase();
        return this.applyBuffDebuff(target, `${normalizedStat}_up`, options);
    };

    proto.applyDebuff = function(target, stat, options = {}) {
        const normalizedStat = String(stat || "").trim().toLowerCase();
        return this.applyBuffDebuff(target, `${normalizedStat}_down`, options);
    };

    proto.hasBuffDebuff = function(target, effectType) {
        const key = normalizeEffectKey(effectType);
        const effect = effectsFor(target)[key];
        return !!(effect && effect.remaining > 0);
    };

    proto.getBuffDebuffEffects = function(target) {
        return activeEffects(target).map(effect => ({
            type: effect.key,
            stat: effect.stat,
            direction: effect.direction,
            percent: Math.round(effect.rate * 100),
            remaining: effect.remaining
        }));
    };

    proto.removeBuffDebuff = function(target, effectType) {
        if (!target || !target._ccBuffDebuffs) return false;
        const key = normalizeEffectKey(effectType);
        if (!Object.prototype.hasOwnProperty.call(target._ccBuffDebuffs, key)) return false;
        delete target._ccBuffDebuffs[key];
        if (Object.keys(target._ccBuffDebuffs).length === 0) delete target._ccBuffDebuffs;
        recalculateUnit(this, target);
        const isPlayer = unitIsPlayer(this, target);
        if (typeof this.refreshUnitSprite === "function" && target.sprite) {
            if (!isPlayer && target._ccDatabasePlateSprite) target._ccDatabasePlateSignature = "";
            this.refreshUnitSprite(target, isPlayer);
        }
        if (this._ccInfoPanelOpen && this._ccInfoUnit === target && typeof this.refreshCharacterInfoPanel === "function") {
            this._ccInfoSignature = "";
            this.refreshCharacterInfoPanel(true);
        }
        return true;
    };

    proto.clearBuffDebuffs = function(target) {
        if (!target || !target._ccBuffDebuffs) return false;
        delete target._ccBuffDebuffs;
        recalculateUnit(this, target);
        const isPlayer = unitIsPlayer(this, target);
        if (typeof this.refreshUnitSprite === "function" && target.sprite) {
            if (!isPlayer && target._ccDatabasePlateSprite) target._ccDatabasePlateSignature = "";
            this.refreshUnitSprite(target, isPlayer);
        }
        if (this._ccInfoPanelOpen && this._ccInfoUnit === target && typeof this.refreshCharacterInfoPanel === "function") {
            this._ccInfoSignature = "";
            this.refreshCharacterInfoPanel(true);
        }
        return true;
    };

    proto.clearAllBuffDebuffs = function() {
        for (const unit of [...(this._players || []), ...(this._enemies || [])]) {
            if (unit && unit._ccBuffDebuffs) this.clearBuffDebuffs(unit);
        }
    };

    proto.updateBuffDebuffEffects = function(dt) {
        if (this._result) {
            this.clearAllBuffDebuffs();
            return;
        }
        const step = Math.max(0, Math.min(1, Number(dt) || 0));
        if (step <= 0) return;
        const units = [...(this._players || []), ...(this._enemies || [])];
        for (const unit of units) {
            if (!unit || !unit._ccBuffDebuffs) continue;
            let changed = false;
            for (const key of Object.keys(unit._ccBuffDebuffs)) {
                const effect = unit._ccBuffDebuffs[key];
                if (!effect) continue;
                effect.remaining = Math.max(0, effect.remaining - step);
                if (effect.remaining <= EPSILON) {
                    delete unit._ccBuffDebuffs[key];
                    changed = true;
                }
            }
            if (unit._ccBuffDebuffs && Object.keys(unit._ccBuffDebuffs).length === 0) {
                delete unit._ccBuffDebuffs;
            }
            if (changed) {
                recalculateUnit(this, unit);
                const isPlayer = unitIsPlayer(this, unit);
                if (typeof this.refreshUnitSprite === "function" && unit.sprite) {
                    if (!isPlayer && unit._ccDatabasePlateSprite) unit._ccDatabasePlateSignature = "";
                    this.refreshUnitSprite(unit, isPlayer);
                }
                if (this._ccInfoPanelOpen && this._ccInfoUnit === unit && typeof this.refreshCharacterInfoPanel === "function") {
                    this._ccInfoSignature = "";
                    this.refreshCharacterInfoPanel(true);
                }
            }
        }
    };

    // Direct damage to enemies is modified by the acting ally's ATK and the
    // target's DEF. Status damage is intentionally excluded from both stats.
    const originalDamageEnemy = proto.damageEnemy;
    proto.damageEnemy = function(enemy, amount) {
        let adjusted = Number(amount);
        if (ENABLED && Number.isFinite(adjusted) && adjusted > 0 && enemy && enemy.alive) {
            const popupType = this._ccDamagePopupContext && this._ccDamagePopupContext.type;
            if (popupType !== "status") {
                const source = this._ccBuffDebuffCurrentAttacker;
                if (source && source.alive) adjusted *= statMultiplier(source, "atk");
                adjusted *= statMultiplier(enemy, "def");
                // Preserve fractional damage until the existing Critical / Skill
                // Chain layers have applied their multipliers and final rounding.
                adjusted = Math.max(0, adjusted);
            }
        }
        return originalDamageEnemy.call(this, enemy, adjusted);
    };

    // Direct damage to allies is modified by their DEF before the core applies
    // its existing Guard reduction. Poison/Burn still bypass DEF, but Guard is
    // preserved inside the original method and continues to mitigate those ticks.
    const originalDamagePlayer = proto.damagePlayer;
    proto.damagePlayer = function(player, amount) {
        let adjusted = Number(amount);
        if (ENABLED && Number.isFinite(adjusted) && adjusted > 0 && player && player.alive) {
            const popupType = this._ccDamagePopupContext && this._ccDamagePopupContext.type;
            if (popupType !== "status") adjusted = roundDamage(adjusted * statMultiplier(player, "def"));
        }
        return originalDamagePlayer.call(this, player, adjusted);
    };

    // Skill damage uses hard-coded values in the prototype engine. Track the
    // acting unit during skill resolution so its ATK status modifies that hit.
    // The normal attack loop uses the recalculated unit.damage property instead.
    const originalActivateSkill = proto.activateSkill;
    proto.activateSkill = function(unit, chosenTarget = null, skillSlot = 0) {
        if (!unit) return originalActivateSkill.call(this, unit, chosenTarget, skillSlot);
        const previousSource = this._ccBuffDebuffCurrentAttacker;
        this._ccBuffDebuffCurrentAttacker = unit;
        let result;
        let mageSlowTargets = [];
        if (unit.className === "MAGE" && MAGE_SKILL_SLOW && MAGE_SKILL_SLOW_CHANCE > 0 &&
            typeof this.enemiesInPlayerRange === "function") {
            const inRange = this.enemiesInPlayerRange(unit);
            const primary = inRange[0];
            if (primary && Array.isArray(this._enemies) && typeof this.enemyAreaDistance === "function" &&
                typeof this.enemyRowDistance === "function") {
                mageSlowTargets = this._enemies.filter(enemy => enemy && enemy.active && enemy.alive &&
                    !enemy.isEntering && this.enemyAreaDistance(enemy, primary) <= 125 &&
                    this.enemyRowDistance(enemy, primary) <= 1);
            }
        }
        try {
            result = originalActivateSkill.call(this, unit, chosenTarget, skillSlot);
        } finally {
            this._ccBuffDebuffCurrentAttacker = previousSource || null;
        }

        if (!ENABLED || !result || this._result) return result;
        if (unit.className === "WARRIOR" && WARRIOR_SKILL_BUFF) {
            this.applyBuffDebuff(unit, "atk_up", {
                duration: WARRIOR_SKILL_BUFF_DURATION,
                percent: WARRIOR_SKILL_ATK_PERCENT
            });
        } else if (unit.className === "MAGE" && MAGE_SKILL_SLOW && MAGE_SKILL_SLOW_CHANCE > 0) {
            let applied = 0;
            for (const enemy of mageSlowTargets) {
                if (!enemy || !enemy.active || !enemy.alive || enemy.isEntering) continue;
                if (Math.random() * 100 < MAGE_SKILL_SLOW_CHANCE && this.applyBuffDebuff(enemy, "spd_down", {
                    duration: MAGE_SKILL_SLOW_DURATION,
                    percent: MAGE_SKILL_SLOW_PERCENT
                })) applied++;
            }
            if (applied > 0 && typeof this.showStatusMessage === "function") {
                this.showStatusMessage(`ARCANE NOVA · SPD DOWN ${applied} ENEMY(IES)`);
            }
        }
        return result;
    };

    // Visible battlefield indicators -------------------------------------------------
    // The indicator layer is kept immediately below CC_DamagePopup's layer. This
    // keeps badges above late-spawned actors/enemies while allowing damage numbers
    // to remain visually on top. Indicators are visual-only and never capture input.
    const INDICATOR_LABELS = Object.freeze({
        atk_up: "ATK↑", atk_down: "ATK↓",
        def_up: "DEF↑", def_down: "DEF↓",
        spd_up: "SPD↑", spd_down: "SPD↓", crit_rate_up: "CRIT↑"
    });

    proto.ensureBuffDebuffIndicatorLayer = function() {
        if (!this._ccBuffDebuffIndicatorLayer) {
            const layer = new Sprite();
            layer._ccBuffDebuffIndicatorLayer = true;
            this._ccBuffDebuffIndicatorLayer = layer;
            if (typeof this.addChild === "function") this.addChild(layer);
        }
        const layer = this._ccBuffDebuffIndicatorLayer;
        if (layer.parent !== this && typeof this.addChild === "function") this.addChild(layer);

        // Display order is: battlefield sprites -> buff indicators -> dimmer ->
        // Character Info panel -> damage popups. In 0.9.1 the indicator layer
        // was placed immediately below popups, which could put it ABOVE the
        // Character Info panel after that panel was raised to the top each frame.
        // Keep the popup layer highest, but move indicators below the panel/dimmer.
        if (typeof this.ensureDamagePopupLayerOnTop === "function") {
            this.ensureDamagePopupLayerOnTop();
        }
        if (layer.parent === this && typeof this.getChildIndex === "function" &&
            typeof this.setChildIndex === "function") {
            const panel = this._ccInfoPanelSprite;
            const dimmer = this._ccInfoDimSprite;
            const overlay = dimmer && dimmer.parent === this && dimmer.visible
                ? dimmer
                : (panel && panel.parent === this && panel.visible ? panel : null);
            const popupLayer = this._ccDamagePopupLayer;
            const reference = overlay || (popupLayer && popupLayer.parent === this ? popupLayer : null);
            if (reference) {
                const currentIndex = this.getChildIndex(layer);
                let referenceIndex = this.getChildIndex(reference);
                // setChildIndex uses the post-removal index; account for moving
                // the indicator layer from before the reference to after it.
                if (currentIndex >= 0 && currentIndex < referenceIndex) referenceIndex--;
                if (currentIndex >= 0 && currentIndex !== referenceIndex) {
                    this.setChildIndex(layer, Math.max(0, referenceIndex));
                }
            }
        }
        return layer;
    };

    proto.drawBuffDebuffIndicatorForUnit = function(unit) {
        if (!unit) return;
        const effects = activeEffects(unit).sort((a, b) => a.key.localeCompare(b.key));
        let sprite = unit._ccBuffDebuffIndicatorSprite;
        if (effects.length === 0 || !unit.alive || this._result) {
            if (sprite) sprite.visible = false;
            return;
        }

        const isPlayer = unitIsPlayer(this, unit);
        const plate = !isPlayer ? unit._ccDatabasePlateSprite : null;
        const rawWidth = isPlayer ? 112 :
            (plate && plate.bitmap && Number(plate.bitmap.width) > 0 ? Number(plate.bitmap.width) : 152);
        const width = Math.max(108, Math.min(236, Math.round(rawWidth)));
        const columns = width >= 190 ? 3 : 2;
        const gap = 2;
        const innerWidth = width - 4;
        const chipWidth = Math.floor((innerWidth - gap * (columns - 1)) / columns);
        const rowHeight = 17;
        const rows = Math.ceil(effects.length / columns);
        const height = rows * rowHeight + 4;
        const signature = `${width}|${effects.map(effect =>
            `${effect.key}:${Math.round(effect.rate * 100)}:${Math.ceil(effect.remaining * 10)}`
        ).join(",")}`;

        if (!sprite) {
            sprite = new Sprite(new Bitmap(width, height));
            if (sprite.anchor && typeof sprite.anchor.set === "function") sprite.anchor.set(0.5, 0.5);
            sprite._ccBuffDebuffIndicator = true;
            unit._ccBuffDebuffIndicatorSprite = sprite;
            this.ensureBuffDebuffIndicatorLayer().addChild(sprite);
            unit._ccBuffDebuffIndicatorSignature = "";
        } else if (!sprite.bitmap || sprite.bitmap.width !== width || sprite.bitmap.height !== height) {
            sprite.bitmap = new Bitmap(width, height);
            unit._ccBuffDebuffIndicatorSignature = "";
        }

        if (signature !== unit._ccBuffDebuffIndicatorSignature) {
            const bitmap = sprite.bitmap;
            bitmap.clear();
            bitmap.fillRect(0, 0, width, height, "rgba(3, 9, 16, 0.88)");
            effects.forEach((effect, index) => {
                const col = index % columns;
                const row = Math.floor(index / columns);
                const x = 2 + col * (chipWidth + gap);
                const y = 2 + row * rowHeight;
                const color = effect.color || "#d9e2ec";
                bitmap.fillRect(x, y, chipWidth, 15, color);
                bitmap.fillRect(x + 1, y + 1, chipWidth - 2, 13, "rgba(7, 15, 24, 0.94)");
                bitmap.fontSize = width < 120 ? 8 : 9;
                bitmap.textColor = "#ffffff";
                bitmap.outlineColor = "rgba(0,0,0,0.9)";
                bitmap.outlineWidth = 2;
                const label = INDICATOR_LABELS[effect.key] || effect.label || effect.key;
                const time = `${Math.max(0, effect.remaining).toFixed(1)}s`;
                bitmap.drawText(`${label} ${time}`, x + 1, y, chipWidth - 2, 15, "center");
            });
            unit._ccBuffDebuffIndicatorSignature = signature;
        }

        const unitSprite = unit.sprite;
        if (!unitSprite) {
            sprite.visible = false;
            return;
        }
        sprite.scale.x = 1;
        sprite.scale.y = 1;
        if (isPlayer) {
            const scaleY = unitSprite.scale && Number.isFinite(Number(unitSprite.scale.y))
                ? Number(unitSprite.scale.y) : 1;
            const halfCardHeight = 37 * Math.max(0.1, Math.abs(scaleY));
            sprite.x = Number(unitSprite.x) || 0;
            const belowY = (Number(unitSprite.y) || 0) + halfCardHeight + height / 2 + 2;
            const aboveY = (Number(unitSprite.y) || 0) - halfCardHeight - height / 2 - 2;
            sprite.y = belowY + height / 2 > Graphics.height - 76 ? aboveY : belowY;
            if (sprite.y - height / 2 < 34) sprite.y = belowY;
        } else if (plate) {
            const plateHeight = plate.bitmap && Number(plate.bitmap.height) > 0 ? plate.bitmap.height : 38;
            sprite.x = Number(plate.x) || Number(unitSprite.x) || 0;
            const aboveY = (Number(plate.y) || 0) - plateHeight / 2 - height / 2 - 2;
            const belowY = (Number(plate.y) || 0) + plateHeight / 2 + height / 2 + 2;
            sprite.y = aboveY - height / 2 < 34 ? belowY : aboveY;
        } else {
            const scaleY = unitSprite.scale && Number.isFinite(Number(unitSprite.scale.y))
                ? Number(unitSprite.scale.y) : 1;
            const halfHeight = 37 * Math.max(0.1, Math.abs(scaleY));
            sprite.x = Number(unitSprite.x) || 0;
            sprite.y = (Number(unitSprite.y) || 0) - halfHeight - height / 2 - 2;
        }

        // Avoid the sliding right-side Character Info panel. Prefer placing the
        // badge just to the LEFT of the panel (so it remains visible and tied to
        // its unit); use the right/top/bottom edge only when the left side cannot
        // fit. The panel's live x-coordinate is used during its slide animation.
        const infoPanel = this._ccInfoPanelSprite;
        if (infoPanel && infoPanel.visible && infoPanel.parent === this) {
            const panelWidth = Math.max(0, Number(this._ccInfoPanelWidth) ||
                (infoPanel.bitmap && Number(infoPanel.bitmap.width)) || Number(infoPanel.width) || 0);
            const panelHeight = Math.max(0, Number(this._ccInfoPanelHeight) ||
                (infoPanel.bitmap && Number(infoPanel.bitmap.height)) || Number(infoPanel.height) || 0);
            const panelLeft = Number(infoPanel.x) || 0;
            const panelTop = Number(infoPanel.y) || Number(this._ccInfoPanelTop) || 0;
            const panelRight = panelLeft + panelWidth;
            const panelBottom = panelTop + panelHeight;
            const halfW = width / 2;
            const halfH = height / 2;
            const intersectsPanel = (centerX, centerY) =>
                centerX + halfW > panelLeft && centerX - halfW < panelRight &&
                centerY + halfH > panelTop && centerY - halfH < panelBottom;

            if (intersectsPanel(sprite.x, sprite.y)) {
                const margin = 8;
                const candidates = [
                    { x: panelLeft - halfW - margin, y: sprite.y },
                    { x: panelRight + halfW + margin, y: sprite.y },
                    { x: sprite.x, y: panelTop - halfH - margin },
                    { x: sprite.x, y: panelBottom + halfH + margin }
                ];
                let placed = false;
                for (const candidate of candidates) {
                    const left = candidate.x - halfW;
                    const right = candidate.x + halfW;
                    const top = candidate.y - halfH;
                    const bottom = candidate.y + halfH;
                    const insideScreen = left >= 8 && right <= Graphics.width - 8 &&
                        top >= 34 && bottom <= Graphics.height - 76;
                    if (insideScreen && !intersectsPanel(candidate.x, candidate.y)) {
                        sprite.x = candidate.x;
                        sprite.y = candidate.y;
                        placed = true;
                        break;
                    }
                }
                if (!placed) {
                    // If no safe location exists in the visible viewport, hide
                    // rather than draw over the inspection panel or footer.
                    sprite.visible = false;
                    return;
                }
            }
        }
        sprite.visible = true;
    };

    proto.updateBuffDebuffIndicators = function() {
        const units = [...(this._players || []), ...(this._enemies || [])];
        this.ensureBuffDebuffIndicatorLayer();
        this._ccBuffDebuffIndicatorUnits = units;
        for (const unit of units) this.drawBuffDebuffIndicatorForUnit(unit);
    };

    // Track units at the point where the battle engine actually moves their
    // sprites. The per-frame refresh below remains as a safety net, but this
    // hook makes the indicator follow immediately during drag, pursuit, enemy
    // advance, lane changes, and other calls to positionUnitSprite(). This
    // wrapper is intentionally installed after CC_DatabaseBridge so its enemy
    // battler and info-plate positions are updated before the indicator sync.
    const originalPositionUnitSprite = proto.positionUnitSprite;
    if (typeof originalPositionUnitSprite === "function") {
        proto.positionUnitSprite = function(unit) {
            const result = originalPositionUnitSprite.call(this, unit);
            if (unit && unit.alive && unit._ccBuffDebuffIndicatorSprite &&
                !this._result && typeof this.drawBuffDebuffIndicatorForUnit === "function") {
                this.drawBuffDebuffIndicatorForUnit(unit);
            }
            return result;
        };
    }

    // Unit cards may be rebuilt after a status change, damage, or database
    // refresh. Re-anchor the existing badge after the replacement sprite and
    // database enemy plate have been restored.
    const originalRefreshUnitSprite = proto.refreshUnitSprite;
    if (typeof originalRefreshUnitSprite === "function") {
        proto.refreshUnitSprite = function(unit, isPlayer) {
            const result = originalRefreshUnitSprite.call(this, unit, isPlayer);
            if (unit && unit.alive && unit._ccBuffDebuffIndicatorSprite &&
                !this._result && typeof this.drawBuffDebuffIndicatorForUnit === "function") {
                this.drawBuffDebuffIndicatorForUnit(unit);
            }
            return result;
        };
    }

    proto.clearBuffDebuffIndicators = function() {
        for (const unit of this._ccBuffDebuffIndicatorUnits || []) {
            if (unit && unit._ccBuffDebuffIndicatorSprite) {
                unit._ccBuffDebuffIndicatorSprite.visible = false;
            }
        }
    };

    const originalCreate = proto.create;
    if (typeof originalCreate === "function") {
        proto.create = function() {
            const result = originalCreate.call(this);
            this.ensureBuffDebuffIndicatorLayer();
            return result;
        };
    }

    const originalUpdate = proto.update;
    proto.update = function() {
        originalUpdate.call(this);
        this.updateBuffDebuffEffects(1 / 60);
        this.updateBuffDebuffIndicators();
    };

    // Reflect active effects in the existing character inspection panel. The
    // base panel keeps all its existing content; this only replaces its small
    // ACTIVE EFFECTS line while a buff/debuff is present.
    if (typeof proto.characterInfoSignature === "function") {
        const originalInfoSignature = proto.characterInfoSignature;
        proto.characterInfoSignature = function(unit) {
            return `${originalInfoSignature.call(this, unit)}|CCBD:${signatureFor(unit)}`;
        };
    }
    if (typeof proto.refreshCharacterInfoPanel === "function") {
        const originalRefreshInfo = proto.refreshCharacterInfoPanel;
        proto.refreshCharacterInfoPanel = function(force) {
            const result = originalRefreshInfo.call(this, force);
            const unit = this._ccInfoUnit;
            const bitmap = this._ccInfoPanelBitmap;
            if (!unit || !bitmap || !this._ccInfoPanelOpen) return result;
            const labels = shortEffectText(unit);
            if (labels.length === 0) return result;
            const sy = value => Math.round(value * this._ccInfoPanelHeight / 576);
            bitmap.fillRect(18, sy(546), this._ccInfoPanelWidth - 36, sy(24), "rgba(7, 15, 23, 0.94)");
            bitmap.fontSize = 9;
            bitmap.textColor = "#d8e8f0";
            bitmap.drawText(labels.join("  ·  "), 20, sy(548), this._ccInfoPanelWidth - 40, sy(20), "left");
            return result;
        };
    }

    const originalShowResult = proto.showResult;
    if (typeof originalShowResult === "function") {
        proto.showResult = function(title, message) {
            this.clearAllBuffDebuffs();
            this.clearBuffDebuffIndicators();
            return originalShowResult.call(this, title, message);
        };
    }

    const originalTerminate = proto.terminate;
    if (typeof originalTerminate === "function") {
        proto.terminate = function() {
            this.clearAllBuffDebuffs();
            this.clearBuffDebuffIndicators();
            const layer = this._ccBuffDebuffIndicatorLayer;
            if (layer && layer.parent === this && typeof this.removeChild === "function") this.removeChild(layer);
            this._ccBuffDebuffIndicatorLayer = null;
            return typeof originalTerminate === "function" ? originalTerminate.call(this) : undefined;
        };
    }

    window.CC_BuffDebuff = Object.freeze({
        version: "0.9.2.0",
        enabled: ENABLED,
        types: Object.freeze(Object.keys(DEFINITIONS)),
        defaults: Object.freeze({
            duration: DEFAULT_DURATION,
            atkUp: DEFINITIONS.atk_up.percent,
            atkDown: DEFINITIONS.atk_down.percent,
            defUp: DEFINITIONS.def_up.percent,
            defDown: DEFINITIONS.def_down.percent,
            spdUp: DEFINITIONS.spd_up.percent,
            spdDown: DEFINITIONS.spd_down.percent
        }),
        apply(scene, target, type, options) {
            return !!(scene && typeof scene.applyBuffDebuff === "function" &&
                scene.applyBuffDebuff(target, type, options));
        }
    });

    console.info(`[${PLUGIN_NAME}] Installed v0.9.2.0. Enabled=${ENABLED}; default duration=${DEFAULT_DURATION}s; effects=${Object.keys(DEFINITIONS).join(", ")}; battlefield indicators=enabled.`);
})();