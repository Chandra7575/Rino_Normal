/*:
 * @target MZ
 * @plugindesc v0.9.3.4 Adds Rino Concentration aura and timed ATK / Crit badges (RPG Maker MZ 1.8.0).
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
 * VERSION 0.9.3.3 - EXTENDED ACTOR-OWNED SKILL BUFF TIMERS + HP FORMULA SCALING
 * - Explicit current-HP formula metadata may add a bounded linear missing-HP bonus to the ATK coefficient.
 * - The bonus reads live source HP / Max HP per damage packet; formulas without the field remain unchanged.
 * - Allow explicit tactical skill buff durations up to 120 seconds; Rino's
 *   99-second Concentration Crit Rate buff is no longer clipped to 60 seconds.
 * - Keep the Plugin Manager default duration and all current shorter buffs unchanged.
 *
 * VERSION 0.9.3.1 - FORMULA-AWARE DAMAGE PREVIEW API
 * - Expose a deterministic average-damage preview that excludes variance,
 *   critical hits and Skill Chain without consuming random rolls.
 *
 * VERSION 0.9.3.0 - SHARED DAMAGE FORMULA V1
 * - Resolve formula-mode Actor skills and mapped Actor basic attacks from live
 *   RPG Maker Actor ATK, equipment, ATK passives, skill level and enemy DEF.
 * - Apply independent 85%–115% variance to every direct damage packet.
 * - Preserve Critical / Skill Chain wrappers, legacy damage compatibility,
 *   and status ticks that bypass direct-damage formula / variance.
 *
 * VERSION 0.9.2.2 - ACTOR-OWNED BUFF / DEBUFF EXECUTION COMPATIBILITY
 * - Skip legacy Warrior / Mage class wrappers for configured Actor-owned
 *   skills so no class effect is inherited outside the skill definition.
 * - Keep legacy wrapper behavior for non-Actor-owned prototype units.
 * - Preserve the damage-source context and all Plugin Manager parameters.
 *
 * VERSION 0.9.2.1 - BUFF / DEBUFF INDICATOR PERFORMANCE
 * - Build battlefield badges directly from the fixed supported-effect order;
 *   avoid per-frame filter / map / object-spread / sort allocations.
 * - Cache indicator anchor inputs so unchanged battlers and static overlays do
 *   not repeat position and panel-overlap calculations.
 * - Keep movement / sprite-refresh hooks and the per-frame countdown / panel
 *   slide safety net; preserve badge order, text, placement priority and layers.
 * - Iterate player and enemy rosters separately rather than concatenating them.
 *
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
    const DAMAGE_VARIANCE_MIN = 85;
    const DAMAGE_VARIANCE_MAX = 115;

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

    function rollDamageVariance() {
        const wholePercent = DAMAGE_VARIANCE_MIN +
            Math.floor(Math.random() * (DAMAGE_VARIANCE_MAX - DAMAGE_VARIANCE_MIN + 1));
        return wholePercent / 100;
    }

    function databaseActorForUnit(unit) {
        const actorId = Math.floor(Number(unit && unit.databaseActorId) || 0);
        if (actorId <= 0 || !window.$gameActors ||
            typeof window.$gameActors.actor !== "function") return null;
        try {
            return window.$gameActors.actor(actorId) || null;
        } catch (error) {
            return null;
        }
    }

    function levelOneClassAttack(actor, unit) {
        const actorData = Array.isArray(window.$dataActors)
            ? window.$dataActors[Math.floor(Number(unit && unit.databaseActorId) || 0)]
            : null;
        const classId = Math.floor(Number(actor && actor._classId) ||
            Number(actorData && actorData.classId) ||
            Number(unit && unit.databaseClassId) || 0);
        const classData = Array.isArray(window.$dataClasses)
            ? window.$dataClasses[classId] : null;
        const attackCurve = classData && Array.isArray(classData.params)
            ? classData.params[2] : null;
        const value = attackCurve && Number(attackCurve[1]);
        return Number.isFinite(value) && value > 0 ? value : NaN;
    }

    function effectiveActorAttack(source) {
        const actor = databaseActorForUnit(source);
        const actorAttack = actor && typeof actor.param === "function"
            ? Number(actor.param(2)) : Number(source && source.atk);
        if (!Number.isFinite(actorAttack) || actorAttack < 0) return NaN;
        const actorId = Math.floor(Number(source && source.databaseActorId) || 0);
        const progression = window.CC_SkillProgression;
        const atkRank = actorId > 0 && progression &&
            typeof progression.getPassiveRank === "function"
            ? Math.max(0, Math.min(5, Math.floor(Number(
                progression.getPassiveRank(actorId, "atk", String(source.className || "").toUpperCase())
            ) || 0)))
            : 0;
        return actorAttack * (1 + atkRank * 0.01) * statMultiplier(source, "atk");
    }

    function effectiveEnemyDefense(enemy) {
        const enemyId = Math.floor(Number(enemy && enemy.databaseEnemyId) || 0);
        const databaseEnemy = enemyId > 0 && Array.isArray(window.$dataEnemies)
            ? window.$dataEnemies[enemyId] : null;
        const parameters = databaseEnemy && Array.isArray(databaseEnemy.params)
            ? databaseEnemy.params : null;
        const databaseDefense = parameters ? Number(parameters[3]) : NaN;
        const tacticalDefense = Number(enemy && enemy.def);
        const baseDefense = Number.isFinite(databaseDefense) && databaseDefense >= 0
            ? databaseDefense
            : (Number.isFinite(tacticalDefense) && tacticalDefense >= 0 ? tacticalDefense : 0);
        return Math.max(0, baseDefense);
    }

    function calculateFormulaDamage(enemy, source, formula) {
        if (!source || !formula || typeof formula !== "object") return NaN;
        const effectiveAtk = effectiveActorAttack(source);
        const atkMultiplier = Number(formula.atkMultiplier);
        const flatPower = Math.max(0, Number(formula.flatPower) || 0);
        if (!Number.isFinite(effectiveAtk) || !Number.isFinite(atkMultiplier) ||
            atkMultiplier < 0 || !Number.isFinite(flatPower)) return NaN;

        const level = Math.max(1, Math.min(5, Math.floor(Number(formula.skillLevel) || 1)));
        const levelFactor = formula.skillLevelScaling === false
            ? 1 : 1 + (level - 1) * 0.10;
        const penetration = clamp(Number(formula.defensePenetration) || 0, 0, 1);
        const defense = effectiveEnemyDefense(enemy) * (1 - penetration);
        const defenseFactor = 300 / (300 + defense);
        // DEF UP / DOWN keeps its established damage-taken meaning: it
        // multiplies the post-DEF hit rather than reversing its sign as a
        // rating multiplier would do.
        const elementFactor = Number.isFinite(Number(formula.elementFactor))
            ? Math.max(0, Number(formula.elementFactor)) : 1;
        const otherMultiplier = Number.isFinite(Number(formula.otherDamageMultiplier))
            ? Math.max(0, Number(formula.otherDamageMultiplier)) : 1;
        // Optional formula-owned missing-HP bonus. The bonus is added to
        // the ATK coefficient and reaches its configured maximum at 0% HP.
        // Skills without this field retain the exact existing damage formula.
        let effectiveAtkMultiplier = atkMultiplier;
        const hpScaling = formula.currentHpScaling;
        if (hpScaling !== undefined) {
            if (!hpScaling || typeof hpScaling !== "object" ||
                hpScaling.mode !== "missingHpBonus" ||
                !Number.isFinite(Number(hpScaling.maxBonusAtkMultiplier)) ||
                Number(hpScaling.maxBonusAtkMultiplier) < 0 ||
                Number(hpScaling.maxBonusAtkMultiplier) > 3) return NaN;
            const currentHp = Number(source.hp);
            const maximumHp = Number(source.maxHp);
            if (!Number.isFinite(currentHp) || !Number.isFinite(maximumHp) ||
                maximumHp <= 0) return NaN;
            const missingHpFraction = 1 - clamp(currentHp / maximumHp, 0, 1);
            effectiveAtkMultiplier +=
                Number(hpScaling.maxBonusAtkMultiplier) * missingHpFraction;
        }
        const rawDamage = (effectiveAtk * effectiveAtkMultiplier + flatPower) * levelFactor;
        if (!(rawDamage > 0)) return 0;

        // Variance is rolled before the outer Critical and Skill Chain wrappers.
        // The innermost chain wrapper performs the final floor after both.
        const varianceFactor = formula.rollVariance === false ? 1 : rollDamageVariance();
        const targetDefenseModifier = statMultiplier(enemy, "def");
        const variedDamage = rawDamage * defenseFactor * targetDefenseModifier *
            elementFactor * otherMultiplier * varianceFactor;
        return Math.max(1, variedDamage);
    }

    function makeBasicAttackFormula(unit) {
        const actor = databaseActorForUnit(unit);
        if (!actor) return null;
        const progressionBaseStats = unit && unit._ccSkillProgressionBaseStats;
        const buffBaseStats = unit && unit._ccBuffDebuffBaseStats;
        // Skill Progression updates _ccBuffDebuffBaseStats.damage with the
        // passive-adjusted basic damage. Use its original captured baseline
        // here because EffectiveATK applies the ATK passive exactly once.
        const originalBaseDamage = Number(progressionBaseStats && progressionBaseStats.damage);
        const legacyBaseDamage = Number(buffBaseStats && buffBaseStats.damage);
        const baseDamage = Number.isFinite(originalBaseDamage) && originalBaseDamage > 0
            ? originalBaseDamage
            : (Number.isFinite(legacyBaseDamage) && legacyBaseDamage > 0
                ? legacyBaseDamage : Number(unit && unit.damage));
        const levelOneAtk = levelOneClassAttack(actor, unit);
        if (!Number.isFinite(baseDamage) || baseDamage <= 0 ||
            !Number.isFinite(levelOneAtk) || levelOneAtk <= 0) return null;
        const boost = Number(unit && unit.damageBoostTimer) > 0
            ? Math.max(0, Number(unit && unit.damageBoost) || 1) : 1;
        return {
            atkMultiplier: baseDamage / levelOneAtk,
            flatPower: 0,
            defensePenetration: 0,
            skillLevel: 1,
            skillLevelScaling: false,
            otherDamageMultiplier: boost
        };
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

    const EFFECT_SHORT_LABELS = Object.freeze({
        atk_up: "ATK↑", atk_down: "ATK↓",
        def_up: "DEF↑", def_down: "DEF↓",
        spd_up: "SPD↑", spd_down: "SPD↓", crit_rate_up: "CRIT↑"
    });

    function activeEffects(unit) {
        const source = effectsFor(unit);
        const keys = Object.keys(source);
        const result = [];
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            const effect = source[key];
            if (effect && effect.remaining > 0) result.push({ key, ...effect });
        }
        return result;
    }

    function signatureFor(unit) {
        const effects = effectsFor(unit);
        let signature = "";
        for (const key in effects) {
            if (!Object.prototype.hasOwnProperty.call(effects, key)) continue;
            const effect = effects[key];
            if (!effect || effect.remaining <= 0) continue;
            if (signature) signature += ",";
            signature += key + ":" + effect.rate.toFixed(3) + ":" + Math.ceil(effect.remaining * 10);
        }
        return signature;
    }

    function shortEffectText(unit) {
        const effects = effectsFor(unit);
        let text = "";
        for (const key in effects) {
            if (!Object.prototype.hasOwnProperty.call(effects, key)) continue;
            const effect = effects[key];
            if (!effect || effect.remaining <= 0) continue;
            const amount = Math.round(effect.rate * 100) +
                (effect.stat === "critRate" ? "pp" : "%");
            const item = (EFFECT_SHORT_LABELS[key] || key) + " " +
                amount + " " + effect.remaining.toFixed(1) + "s";
            text = text ? text + "  ·  " + item : item;
        }
        return text;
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
        // Actor-owned skill data may deliberately use longer timed effects
        // (Rino's Concentration Crit Rate buff lasts 99 seconds). Existing
        // definitions remain unchanged; this only raises the explicit cap.
        const duration = isFinitePositive(settings.duration)
            ? clamp(Number(settings.duration), 0.5, 120) : DEFAULT_DURATION;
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
        const players = this._players || [];
        const enemies = this._enemies || [];
        for (let i = 0; i < players.length; i++) {
            const unit = players[i];
            if (unit && unit._ccBuffDebuffs) this.clearBuffDebuffs(unit);
        }
        for (let i = 0; i < enemies.length; i++) {
            const unit = enemies[i];
            if (unit && unit._ccBuffDebuffs) this.clearBuffDebuffs(unit);
        }
    };

    function updateBuffDebuffEffectGroup(scene, units, step) {
        if (!Array.isArray(units)) return;
        for (let i = 0; i < units.length; i++) {
            const unit = units[i];
            const effects = unit && unit._ccBuffDebuffs;
            if (!effects) continue;

            let changed = false;
            let hasEntries = false;
            for (const key in effects) {
                if (!Object.prototype.hasOwnProperty.call(effects, key)) continue;
                hasEntries = true;
                const effect = effects[key];
                if (!effect) continue;
                effect.remaining = Math.max(0, effect.remaining - step);
                if (effect.remaining <= EPSILON) {
                    delete effects[key];
                    changed = true;
                }
            }
            if (!hasEntries || changed) {
                let remainingEntries = false;
                for (const key in effects) {
                    if (Object.prototype.hasOwnProperty.call(effects, key)) {
                        remainingEntries = true;
                        break;
                    }
                }
                if (!remainingEntries) delete unit._ccBuffDebuffs;
            }

            if (changed) {
                recalculateUnit(scene, unit);
                const isPlayer = unitIsPlayer(scene, unit);
                if (typeof scene.refreshUnitSprite === "function" && unit.sprite) {
                    if (!isPlayer && unit._ccDatabasePlateSprite) unit._ccDatabasePlateSignature = "";
                    scene.refreshUnitSprite(unit, isPlayer);
                }
                if (scene._ccInfoPanelOpen && scene._ccInfoUnit === unit &&
                    typeof scene.refreshCharacterInfoPanel === "function") {
                    scene._ccInfoSignature = "";
                    scene.refreshCharacterInfoPanel(true);
                }
            }
        }
    }

    proto.updateBuffDebuffEffects = function(dt) {
        if (this._result) {
            this.clearAllBuffDebuffs();
            return;
        }
        const step = Math.max(0, Math.min(1, Number(dt) || 0));
        if (step <= 0) return;
        updateBuffDebuffEffectGroup(this, this._players, step);
        updateBuffDebuffEffectGroup(this, this._enemies, step);
    };

    // Formula context is scoped to one damage packet. Delayed projectiles carry
    // the same numeric descriptor until impact, so every arrow rolls separately.
    proto.withDamageFormulaContext = function(source, formula, callback) {
        if (typeof callback !== "function") return undefined;
        const previousFormula = this._ccDamageFormulaContext;
        const previousSource = this._ccBuffDebuffCurrentAttacker;
        this._ccDamageFormulaContext = Object.assign({}, formula || {}, { source });
        if (source) this._ccBuffDebuffCurrentAttacker = source;
        try {
            return callback.call(this);
        } finally {
            this._ccDamageFormulaContext = previousFormula || null;
            this._ccBuffDebuffCurrentAttacker = previousSource || null;
        }
    };

    proto.createBasicDamageFormulaContext = function(unit) {
        return makeBasicAttackFormula(unit);
    };

    // Mapped Actor normal attacks use the Actor's live MZ ATK, including level
    // and equipment. The level-one class curve converts the old basic-attack
    // baseline into a coefficient, preserving its starting damage scale.
    const originalBasicAttack = proto.performPlayerBasicAttack;
    if (typeof originalBasicAttack === "function") {
        proto.performPlayerBasicAttack = function(player, enemy, amount) {
            const formula = makeBasicAttackFormula(player);
            if (!formula) return originalBasicAttack.call(this, player, enemy, amount);
            return this.withDamageFormulaContext(player, formula,
                () => originalBasicAttack.call(this, player, enemy, amount));
        };
    }

    // Resolve formula-mode hits before the existing Critical / Popup / Chain
    // wrappers. Legacy flat definitions remain compatible and also receive
    // one independent variance roll. Status ticks bypass this entire path.
    const originalDamageEnemy = proto.damageEnemy;
    proto.damageEnemy = function(enemy, amount) {
        let adjusted = Number(amount);
        const popupType = this._ccDamagePopupContext && this._ccDamagePopupContext.type;
        if (popupType !== "status" && Number.isFinite(adjusted) &&
            adjusted > 0 && enemy && enemy.alive) {
            const formula = this._ccDamageFormulaContext;
            if (formula && formula.source) {
                const resolved = calculateFormulaDamage(enemy, formula.source, formula);
                if (Number.isFinite(resolved)) {
                    adjusted = resolved;
                } else {
                    adjusted *= rollDamageVariance();
                }
            } else {
                if (ENABLED) {
                    const source = this._ccBuffDebuffCurrentAttacker ||
                        this._ccCriticalCurrentAttacker || null;
                    if (source && source.alive) adjusted *= statMultiplier(source, "atk");
                    adjusted *= statMultiplier(enemy, "def");
                }
                adjusted *= rollDamageVariance();
            }
            adjusted = Math.max(0, adjusted);
        }
        return originalDamageEnemy.call(this, enemy, adjusted);
    };

    // Incoming direct hits retain the progression plugin's DEF / DMG RES
    // calculation, then receive exactly one variance roll and DEF status
    // modifier before the core applies Guard. Poison / Burn remain predictable
    // and bypass DEF / DMG RES / variance; Guard still mitigates them in core.
    const originalDamagePlayer = proto.damagePlayer;
    proto.damagePlayer = function(player, amount) {
        let adjusted = Number(amount);
        if (Number.isFinite(adjusted) && adjusted > 0 && player && player.alive) {
            const popupType = this._ccDamagePopupContext && this._ccDamagePopupContext.type;
            if (popupType !== "status") {
                if (ENABLED) adjusted *= statMultiplier(player, "def");
                adjusted = Math.max(1, Math.floor(adjusted * rollDamageVariance()));
            }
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
        const config = typeof this.getSkillSlotConfig === "function"
            ? this.getSkillSlotConfig(unit, skillSlot) : null;
        const actorOwnedDefinition = config && config.actorOwnedDefinition === true;
        if (!actorOwnedDefinition && unit.className === "MAGE" &&
            MAGE_SKILL_SLOW && MAGE_SKILL_SLOW_CHANCE > 0 &&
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
        if (!actorOwnedDefinition && unit.className === "WARRIOR" && WARRIOR_SKILL_BUFF) {
            this.applyBuffDebuff(unit, "atk_up", {
                duration: WARRIOR_SKILL_BUFF_DURATION,
                percent: WARRIOR_SKILL_ATK_PERCENT
            });
        } else if (!actorOwnedDefinition && unit.className === "MAGE" && MAGE_SKILL_SLOW && MAGE_SKILL_SLOW_CHANCE > 0) {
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
    const INDICATOR_EFFECT_ORDER = Object.freeze([
        "atk_down", "atk_up", "crit_rate_up", "def_down", "def_up", "spd_down", "spd_up"
    ]);

    // Rino's Concentration visuals are derived from the real buff timers, not
    // the skill animation duration. ATK and Crit Rate therefore disappear
    // independently when their own effects expire.
    function hideRinoConcentrationVisual(unit) {
        const visual = unit && unit._ccRinoConcentrationVisual;
        if (!visual) return;
        if (visual.aura) visual.aura.visible = false;
        if (visual.badges) visual.badges.visible = false;
        if (visual.atkLabel) visual.atkLabel.visible = false;
        if (visual.critLabel) visual.critLabel.visible = false;
    }

    function makeRinoConcentrationLabel(text, color, layer) {
        if (typeof Sprite !== "function" || typeof Bitmap !== "function") return null;
        const bitmap = new Bitmap(38, 16);
        bitmap.fillRect(0, 0, 38, 16, "rgba(4, 12, 22, 0.92)");
        bitmap.fillRect(1, 1, 36, 14, "rgba(13, 26, 39, 0.96)");
        bitmap.fontSize = 9;
        bitmap.textColor = color;
        bitmap.outlineColor = "rgba(0, 0, 0, 0.95)";
        bitmap.outlineWidth = 2;
        bitmap.drawText(text, 1, 0, 36, 16, "center");
        const sprite = new Sprite(bitmap);
        if (sprite.anchor && typeof sprite.anchor.set === "function") {
            sprite.anchor.set(0.5, 0.5);
        }
        sprite.visible = false;
        sprite._ccRinoConcentrationVisual = true;
        layer.addChild(sprite);
        return sprite;
    }

    function ensureRinoConcentrationVisual(scene, unit) {
        if (unit._ccRinoConcentrationVisual) return unit._ccRinoConcentrationVisual;
        const pixi = window.PIXI;
        if (!pixi || typeof pixi.Graphics !== "function" ||
            typeof scene.ensureBuffDebuffIndicatorLayer !== "function") return null;
        const layer = scene.ensureBuffDebuffIndicatorLayer();
        const aura = new pixi.Graphics();
        const badges = new pixi.Graphics();
        aura._ccRinoConcentrationVisual = true;
        badges._ccRinoConcentrationVisual = true;
        aura.visible = false;
        badges.visible = false;
        layer.addChild(aura);
        layer.addChild(badges);
        const visual = {
            aura,
            badges,
            atkLabel: makeRinoConcentrationLabel("ATK", "#ffdf91", layer),
            critLabel: makeRinoConcentrationLabel("CRIT", "#a8eaff", layer),
            age: 0
        };
        unit._ccRinoConcentrationVisual = visual;
        return visual;
    }

    function drawRinoConcentrationBadge(graphics, x, y, color, isCrit) {
        graphics.lineStyle(0);
        graphics.beginFill(0x071522, 0.94);
        graphics.drawCircle(x, y, 13);
        graphics.endFill();
        graphics.lineStyle(2.2, color, 0.98);
        graphics.drawCircle(x, y, 12);

        if (isCrit) {
            // Crosshair / precision reticle for Crit Rate.
            graphics.lineStyle(1.8, 0xe8f8ff, 0.98);
            graphics.drawCircle(x, y, 5.2);
            graphics.moveTo(x - 10, y);
            graphics.lineTo(x - 6.5, y);
            graphics.moveTo(x + 6.5, y);
            graphics.lineTo(x + 10, y);
            graphics.moveTo(x, y - 10);
            graphics.lineTo(x, y - 6.5);
            graphics.moveTo(x, y + 6.5);
            graphics.lineTo(x, y + 10);
            graphics.lineStyle(0);
            graphics.beginFill(0x9deaff, 1);
            graphics.drawCircle(x, y, 2.0);
            graphics.endFill();
        } else {
            // Short sword silhouette for ATK.
            graphics.lineStyle(2.7, 0xffefc2, 1);
            graphics.moveTo(x - 5.5, y + 6);
            graphics.lineTo(x + 5.5, y - 6);
            graphics.lineStyle(2.4, color, 1);
            graphics.moveTo(x + 1.5, y - 7.5);
            graphics.lineTo(x + 7.5, y - 1.5);
            graphics.moveTo(x - 7.5, y + 3);
            graphics.lineTo(x - 2.5, y + 8);
            graphics.moveTo(x - 7.5, y + 8);
            graphics.lineTo(x - 2.5, y + 3);
        }
    }

    function drawRinoConcentrationVisual(scene, unit) {
        if (!unit || Number(unit.databaseActorId) !== 1) {
            hideRinoConcentrationVisual(unit);
            return;
        }
        if (!unit.alive || scene._result) {
            hideRinoConcentrationVisual(unit);
            return;
        }

        const effects = effectsFor(unit);
        const atkEffect = effects.atk_up;
        const critEffect = effects.crit_rate_up;
        const atkActive = !!(atkEffect && Number(atkEffect.remaining) > 0);
        const critActive = !!(critEffect && Number(critEffect.remaining) > 0);
        if (!atkActive && !critActive) {
            hideRinoConcentrationVisual(unit);
            return;
        }

        const visual = ensureRinoConcentrationVisual(scene, unit);
        if (!visual || !visual.aura || !visual.badges) return;

        const art = unit._ccActorAnimation && unit._ccActorAnimation.art;
        let centerX = Number(art && art.x);
        let bottomY = Number(art && art.y);
        let artWidth = Number(art && art.width);
        let artHeight = Number(art && art.height);

        if (!art || !art.parent || !Number.isFinite(centerX) ||
            !Number.isFinite(bottomY) || !(artWidth > 0) || !(artHeight > 0)) {
            const unitSprite = unit.sprite;
            centerX = Number(unitSprite && unitSprite.x);
            const spriteY = Number(unitSprite && unitSprite.y);
            artWidth = Number(unitSprite && unitSprite.width);
            artHeight = Number(unitSprite && unitSprite.height);
            bottomY = spriteY + Math.max(30, artHeight * 0.42);
        }
        if (!Number.isFinite(centerX) || !Number.isFinite(bottomY)) {
            hideRinoConcentrationVisual(unit);
            return;
        }

        artWidth = Math.max(72, Math.min(230, Number(artWidth) || 112));
        artHeight = Math.max(104, Math.min(320, Number(artHeight) || 150));
        const centerY = bottomY - artHeight * 0.52;
        const halfWidth = Math.max(34, artWidth * 0.54);
        const halfHeight = Math.max(48, artHeight * 0.49);
        const screenWidth = Number(window.Graphics && window.Graphics.width) || 1280;
        const side = centerX + halfWidth + 66 <= screenWidth - 8 ? 1 : -1;
        const badgeX = centerX + side * (halfWidth + 15);
        const badgeY = centerY - halfHeight * 0.30;
        const breathe = 0.985 + Math.sin(visual.age * 0.045) * 0.025;

        const aura = visual.aura;
        aura.clear();
        if (atkActive) {
            aura.lineStyle(9, 0xffc65d, 0.075);
            aura.drawEllipse(centerX, centerY, halfWidth * 1.10 * breathe,
                halfHeight * 1.04 * breathe);
            aura.lineStyle(2.0, 0xffd783, 0.46);
            aura.drawEllipse(centerX, centerY, halfWidth * breathe,
                halfHeight * breathe);
        }
        if (critActive) {
            aura.lineStyle(6, 0x67d8ff, 0.075);
            aura.drawEllipse(centerX, centerY, halfWidth * 0.91 * breathe,
                halfHeight * 0.94 * breathe);
            aura.lineStyle(1.6, 0x9deaff, 0.48);
            aura.drawEllipse(centerX, centerY, halfWidth * 0.84 * breathe,
                halfHeight * 0.89 * breathe);
        }
        // A few calm orbit motes make the aura read as an active enchantment.
        for (let i = 0; i < 3; i++) {
            const angle = visual.age * 0.018 + i * Math.PI * 2 / 3;
            const moteX = centerX + Math.cos(angle) * halfWidth * 0.96;
            const moteY = centerY + Math.sin(angle) * halfHeight * 0.94;
            const moteColor = i % 2 === 0 ? 0xffd783 : 0x9deaff;
            aura.lineStyle(0);
            aura.beginFill(moteColor, 0.62);
            aura.drawCircle(moteX, moteY, 2.1);
            aura.endFill();
        }
        aura.visible = true;

        const badges = visual.badges;
        badges.clear();
        if (atkActive) {
            drawRinoConcentrationBadge(badges, badgeX, badgeY, 0xffc65d, false);
        }
        if (critActive) {
            drawRinoConcentrationBadge(badges, badgeX, badgeY + 32, 0x67d8ff, true);
        }
        badges.visible = true;

        if (visual.atkLabel) {
            visual.atkLabel.visible = atkActive;
            visual.atkLabel.x = badgeX + side * 32;
            visual.atkLabel.y = badgeY;
        }
        if (visual.critLabel) {
            visual.critLabel.visible = critActive;
            visual.critLabel.x = badgeX + side * 32;
            visual.critLabel.y = badgeY + 32;
        }
        visual.age++;
    }

    function indicatorIntersectsPanel(centerX, centerY, halfW, halfH, left, top, right, bottom) {
        return centerX + halfW > left && centerX - halfW < right &&
            centerY + halfH > top && centerY - halfH < bottom;
    }

    function indicatorFitsScreen(centerX, centerY, halfW, halfH, screenWidth, screenHeight) {
        return centerX - halfW >= 8 && centerX + halfW <= screenWidth - 8 &&
            centerY - halfH >= 34 && centerY + halfH <= screenHeight - 76;
    }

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
        let sprite = unit._ccBuffDebuffIndicatorSprite;
        drawRinoConcentrationVisual(this, unit);
        if (!unit.alive || this._result) {
            if (sprite) sprite.visible = false;
            return;
        }

        const effects = effectsFor(unit);
        const isPlayer = unitIsPlayer(this, unit);
        const plate = !isPlayer ? unit._ccDatabasePlateSprite : null;
        const rawWidth = isPlayer ? 112 :
            (plate && plate.bitmap && Number(plate.bitmap.width) > 0 ? Number(plate.bitmap.width) : 152);
        const width = Math.max(108, Math.min(236, Math.round(rawWidth)));

        // Build the same alphabetically ordered effect signature without
        // allocating filtered / mapped effect records or sorting a new array.
        let effectCount = 0;
        let signature = width + "|";
        for (let i = 0; i < INDICATOR_EFFECT_ORDER.length; i++) {
            const key = INDICATOR_EFFECT_ORDER[i];
            const effect = effects[key];
            if (!effect || effect.remaining <= 0) continue;
            if (effectCount > 0) signature += ",";
            signature += key + ":" + Math.round(effect.rate * 100) +
                ":" + Math.ceil(effect.remaining * 10);
            effectCount++;
        }

        if (effectCount === 0) {
            if (sprite) sprite.visible = false;
            return;
        }

        const columns = width >= 190 ? 3 : 2;
        const gap = 2;
        const innerWidth = width - 4;
        const chipWidth = Math.floor((innerWidth - gap * (columns - 1)) / columns);
        const rowHeight = 17;
        const rows = Math.ceil(effectCount / columns);
        const height = rows * rowHeight + 4;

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
            let index = 0;
            for (let i = 0; i < INDICATOR_EFFECT_ORDER.length; i++) {
                const key = INDICATOR_EFFECT_ORDER[i];
                const effect = effects[key];
                if (!effect || effect.remaining <= 0) continue;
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
                const label = INDICATOR_LABELS[key] || effect.label || key;
                const time = Math.max(0, effect.remaining).toFixed(1) + "s";
                bitmap.drawText(label + " " + time, x + 1, y, chipWidth - 2, 15, "center");
                index++;
            }
            unit._ccBuffDebuffIndicatorSignature = signature;
        }

        const unitSprite = unit.sprite;
        if (!unitSprite) {
            sprite.visible = false;
            return;
        }
        if (sprite.scale.x !== 1 || sprite.scale.y !== 1) {
            sprite.scale.x = 1;
            sprite.scale.y = 1;
        }

        const scaleY = unitSprite.scale && Number.isFinite(Number(unitSprite.scale.y))
            ? Number(unitSprite.scale.y) : 1;
        const panel = this._ccInfoPanelSprite;
        const panelVisible = !!(panel && panel.visible && panel.parent === this);
        const panelWidth = panelVisible ? Math.max(0, Number(this._ccInfoPanelWidth) ||
            (panel.bitmap && Number(panel.bitmap.width)) || Number(panel.width) || 0) : 0;
        const panelHeight = panelVisible ? Math.max(0, Number(this._ccInfoPanelHeight) ||
            (panel.bitmap && Number(panel.bitmap.height)) || Number(panel.height) || 0) : 0;
        const panelLeft = panelVisible ? (Number(panel.x) || 0) : 0;
        const panelTop = panelVisible
            ? (Number(panel.y) || Number(this._ccInfoPanelTop) || 0) : 0;
        const panelRight = panelLeft + panelWidth;
        const panelBottom = panelTop + panelHeight;
        const screenWidth = Graphics.width;
        const screenHeight = Graphics.height;
        const unitX = Number(unitSprite.x) || 0;
        const unitY = Number(unitSprite.y) || 0;
        const plateX = plate ? (Number(plate.x) || 0) : 0;
        const plateY = plate ? (Number(plate.y) || 0) : 0;
        const plateHeight = plate && plate.bitmap && Number(plate.bitmap.height) > 0
            ? Number(plate.bitmap.height) : 38;

        // The movement hook handles normal repositioning. The frame fallback
        // only recalculates the badge anchor when its battler, plate, viewport,
        // panel slide, or badge dimensions actually change.
        let positionState = sprite._ccBuffDebuffIndicatorPositionState;
        if (!positionState) {
            positionState = {};
            sprite._ccBuffDebuffIndicatorPositionState = positionState;
        }
        const positionUnchanged = positionState.unitSprite === unitSprite &&
            positionState.unitX === unitX && positionState.unitY === unitY &&
            positionState.scaleY === scaleY && positionState.plate === plate &&
            positionState.plateX === plateX && positionState.plateY === plateY &&
            positionState.plateHeight === plateHeight &&
            positionState.width === width && positionState.height === height &&
            positionState.isPlayer === isPlayer &&
            positionState.panel === panel && positionState.panelVisible === panelVisible &&
            positionState.panelLeft === panelLeft && positionState.panelTop === panelTop &&
            positionState.panelWidth === panelWidth && positionState.panelHeight === panelHeight &&
            positionState.screenWidth === screenWidth && positionState.screenHeight === screenHeight;
        if (positionUnchanged) {
            // A badge can be hidden while its effect is absent or the unit is
            // defeated, then become active again without any anchor movement.
            // Restore the cached layout result instead of leaving it hidden.
            sprite.visible = positionState.visible !== false;
            return;
        }

        positionState.unitSprite = unitSprite;
        positionState.unitX = unitX;
        positionState.unitY = unitY;
        positionState.scaleY = scaleY;
        positionState.plate = plate;
        positionState.plateX = plateX;
        positionState.plateY = plateY;
        positionState.plateHeight = plateHeight;
        positionState.width = width;
        positionState.height = height;
        positionState.isPlayer = isPlayer;
        positionState.panel = panel;
        positionState.panelVisible = panelVisible;
        positionState.panelLeft = panelLeft;
        positionState.panelTop = panelTop;
        positionState.panelWidth = panelWidth;
        positionState.panelHeight = panelHeight;
        positionState.screenWidth = screenWidth;
        positionState.screenHeight = screenHeight;

        if (isPlayer) {
            const halfCardHeight = 37 * Math.max(0.1, Math.abs(scaleY));
            sprite.x = unitX;
            const belowY = unitY + halfCardHeight + height / 2 + 2;
            const aboveY = unitY - halfCardHeight - height / 2 - 2;
            sprite.y = belowY + height / 2 > screenHeight - 76 ? aboveY : belowY;
            if (sprite.y - height / 2 < 34) sprite.y = belowY;
        } else if (plate) {
            const aboveY = plateY - plateHeight / 2 - height / 2 - 2;
            const belowY = plateY + plateHeight / 2 + height / 2 + 2;
            sprite.x = plateX || unitX || 0;
            sprite.y = aboveY - height / 2 < 34 ? belowY : aboveY;
        } else {
            const halfHeight = 37 * Math.max(0.1, Math.abs(scaleY));
            sprite.x = unitX;
            sprite.y = unitY - halfHeight - height / 2 - 2;
        }

        // Keep the badge clear of the sliding Character Info panel. Candidate
        // positions are checked in the original left / right / top / bottom order
        // without allocating a temporary candidate array each frame.
        if (panelVisible && indicatorIntersectsPanel(
            sprite.x, sprite.y, width / 2, height / 2,
            panelLeft, panelTop, panelRight, panelBottom
        )) {
            const margin = 8;
            const halfW = width / 2;
            const halfH = height / 2;
            let candidateX = panelLeft - halfW - margin;
            let candidateY = sprite.y;
            let placed = indicatorFitsScreen(
                candidateX, candidateY, halfW, halfH, screenWidth, screenHeight
            ) && !indicatorIntersectsPanel(
                candidateX, candidateY, halfW, halfH,
                panelLeft, panelTop, panelRight, panelBottom
            );

            if (!placed) {
                candidateX = panelRight + halfW + margin;
                candidateY = sprite.y;
                placed = indicatorFitsScreen(
                    candidateX, candidateY, halfW, halfH, screenWidth, screenHeight
                ) && !indicatorIntersectsPanel(
                    candidateX, candidateY, halfW, halfH,
                    panelLeft, panelTop, panelRight, panelBottom
                );
            }
            if (!placed) {
                candidateX = sprite.x;
                candidateY = panelTop - halfH - margin;
                placed = indicatorFitsScreen(
                    candidateX, candidateY, halfW, halfH, screenWidth, screenHeight
                ) && !indicatorIntersectsPanel(
                    candidateX, candidateY, halfW, halfH,
                    panelLeft, panelTop, panelRight, panelBottom
                );
            }
            if (!placed) {
                candidateX = sprite.x;
                candidateY = panelBottom + halfH + margin;
                placed = indicatorFitsScreen(
                    candidateX, candidateY, halfW, halfH, screenWidth, screenHeight
                ) && !indicatorIntersectsPanel(
                    candidateX, candidateY, halfW, halfH,
                    panelLeft, panelTop, panelRight, panelBottom
                );
            }

            if (placed) {
                sprite.x = candidateX;
                sprite.y = candidateY;
            } else {
                sprite.visible = false;
                positionState.visible = false;
                return;
            }
        }
        sprite.visible = true;
        positionState.visible = true;
    };

    function updateBuffDebuffIndicatorGroup(scene, units) {
        if (!Array.isArray(units)) return;
        for (let i = 0; i < units.length; i++) {
            const unit = units[i];
            if (unit && (unit._ccBuffDebuffIndicatorSprite || unit._ccBuffDebuffs)) {
                scene.drawBuffDebuffIndicatorForUnit(unit);
            }
        }
    }

    proto.updateBuffDebuffIndicators = function() {
        this.ensureBuffDebuffIndicatorLayer();
        updateBuffDebuffIndicatorGroup(this, this._players);
        updateBuffDebuffIndicatorGroup(this, this._enemies);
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
        const layer = this._ccBuffDebuffIndicatorLayer;
        const children = layer && layer.children;
        if (!children) return;
        for (let i = 0; i < children.length; i++) {
            const sprite = children[i];
            if (sprite && (sprite._ccBuffDebuffIndicator ||
                sprite._ccRinoConcentrationVisual)) sprite.visible = false;
        }
        for (const unit of this._players || []) hideRinoConcentrationVisual(unit);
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
            if (!labels) return result;
            const sy = value => Math.round(value * this._ccInfoPanelHeight / 576);
            bitmap.fillRect(18, sy(546), this._ccInfoPanelWidth - 36, sy(24), "rgba(7, 15, 23, 0.94)");
            bitmap.fontSize = 9;
            bitmap.textColor = "#d8e8f0";
            bitmap.drawText(labels, 20, sy(548), this._ccInfoPanelWidth - 40, sy(20), "left");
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
        version: "0.9.3.4",
        damageFormula: Object.freeze({ defenseScale: 300, varianceMin: DAMAGE_VARIANCE_MIN, varianceMax: DAMAGE_VARIANCE_MAX }),
        rollDamageVariance,
        previewFormulaDamage(enemy, source, formula) {
            return calculateFormulaDamage(enemy, source,
                Object.assign({}, formula || {}, { rollVariance: false }));
        },
        createBasicDamageFormulaContext(unit) {
            return makeBasicAttackFormula(unit);
        },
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

    console.info(`[${PLUGIN_NAME}] Installed v0.9.3.4. Enabled=${ENABLED}; direct damage formula=ATK / (300 + DEF) with 85%–115% variance; formula-aware preview enabled; effects=${Object.keys(DEFINITIONS).join(", ")}; battlefield indicators and Rino Concentration aura=enabled.`);
})();