/*:
 * @target MZ
 * @plugindesc v0.7.2 Critical passives and temporary Physical Crit Rate buffs at hit time (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @param EnableCriticalHits
 * @text Enable Critical Hits
 * @type boolean
 * @default true
 * @desc Enable critical rolls for allied normal attacks and offensive skills.
 *
 * @param CriticalChance
 * @text Critical Chance (%)
 * @type number
 * @decimals 1
 * @min 0
 * @max 100
 * @default 10
 * @desc Chance for each allied damage hit to become critical.
 *
 * @param CriticalMultiplier
 * @text Critical Damage Multiplier
 * @type number
 * @decimals 2
 * @min 1
 * @max 3
 * @default 1.5
 * @desc Damage multiplier applied to a critical hit, before final HP capping.
 *
 * @help
 * CC_Critical.js
 * ---------------------------------------------------------------------------
 * VERSION 0.7.2 - TEMPORARY PHYSICAL CRIT RATE BUFFS
 * Target engine: RPG Maker MZ 1.8.0 ONLY.
 * Intended resolution: 1280x720 (16:9).
 *
 * INSTALLATION ORDER
 * 1. CC_Prototype.js
 * 2. CC_CharacterInfo.js
 * 3. CC_SkillChain.js
 * 4. CC_DamagePopup.js
 * 5. CC_Critical.js  <-- this plugin
 *
 * HOW IT WORKS
 * - Each allied normal hit rolls independently for a critical hit.
 * - Each enemy hit by an offensive skill also rolls independently. Volley
 *   and Arcane Nova can therefore critically hit some targets but not others.
 * - Default critical chance is 10% and default damage is x1.50.
 * - WARRIOR / ARCHER / MAGE passive ranks add +1 percentage point of chance
 *   and +0.02x critical multiplier per rank. At Rank 5 defaults become 15% / x1.60.
 * - Critical bonuses are read from the attacking Database Actor at each hit.
 *   Rino's arrow carries its Actor context until the projectile impacts.
 * - The passive-adjusted multiplier is capped at x3.50.
 * - Critical damage stacks multiplicatively with the active Skill Chain bonus.
 *   For example, a Chain 2 critical applies x1.20 * x1.50 to base skill damage.
 * - Damage is rounded to an integer before being applied. The damage popup
 *   displays the actual HP lost after all multipliers and the target HP cap.
 * - Critical hits use the existing gold CRITICAL popup style. Critical skill
 *   hits also retain their chain tier label when the chain multiplier is above
 *   x1.00 (for example, CRITICAL · CHAIN 2 x1.20).
 * - Guard is defensive and cannot critically hit. Enemy attacks do not roll
 *   critical hits in this version.
 * - Status-effect damage typed as "status" does not roll critical hits.
 *
 * COMPATIBILITY
 * - This is a separate extension. CC_Prototype.js and CC_SkillChain.js are not
 *   modified. Existing Auto Battle, Auto Skill, target selection, mana,
 *   cooldowns, Guard mitigation, enemy AoE, and chain timing are preserved.
 * - Keep CC_DamagePopup.js above this plugin so critical damage can use its
 *   typed popup API.
 * - No battle event command changes are required.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_Critical";
    const params = PluginManager.parameters(PLUGIN_NAME) || {};
    const boolParam = (value, fallback) =>
        value === undefined || value === "" ? fallback : String(value) === "true";
    const numberParam = (value, min, max, fallback) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? Math.max(min, Math.min(max, parsed)) : fallback;
    };

    const ENABLED = boolParam(params.EnableCriticalHits, true);
    const CRITICAL_CHANCE = numberParam(params.CriticalChance, 0, 100, 10);
    const CRITICAL_MULTIPLIER = numberParam(params.CriticalMultiplier, 1, 3, 1.5);
    const MAX_CRITICAL_MULTIPLIER_WITH_PASSIVES = 3.5;

    function attackerForDamage(scene) {
        return scene && (scene._ccCriticalCurrentAttacker ||
            scene._ccBuffDebuffCurrentAttacker || null);
    }

    function passiveRankForAttacker(attacker, key) {
        const actorId = Math.floor(Number(attacker && attacker.databaseActorId) || 0);
        const progression = window.CC_SkillProgression;
        if (!actorId || !progression ||
            typeof progression.getPassiveRank !== "function") return 0;
        const rank = Number(progression.getPassiveRank(actorId, key, String(attacker.className || "").toUpperCase()));
        return Number.isFinite(rank) ? Math.max(0, Math.min(5, Math.floor(rank))) : 0;
    }

    const SceneClass = window.Scene_CCPrototype;
    if (!SceneClass || !SceneClass.prototype) {
        console.error(`[${PLUGIN_NAME}] CC_Prototype.js must be loaded before CC_Critical.js.`);
        return;
    }

    const proto = SceneClass.prototype;
    if (proto._ccCriticalInstalled) return;
    if (typeof proto.damageEnemy !== "function") {
        console.error(`[${PLUGIN_NAME}] Scene_CCPrototype.damageEnemy() was not found.`);
        return;
    }
    proto._ccCriticalInstalled = true;

    const originalDamageEnemy = proto.damageEnemy;
    proto.damageEnemy = function(enemy, amount) {
        const numericAmount = Number(amount);
        const validTarget = enemy && enemy.active && enemy.alive && !enemy.isEntering;
        if (!ENABLED || !validTarget ||
            !Number.isFinite(numericAmount) || numericAmount <= 0) {
            return originalDamageEnemy.call(this, enemy, amount);
        }

        // Status ticks and already-typed critical hits are never rerolled.
        const popupType = this._ccDamagePopupContext && this._ccDamagePopupContext.type;
        if (popupType === "status" || popupType === "critical") {
            return originalDamageEnemy.call(this, enemy, amount);
        }

        const attacker = attackerForDamage(this);
        const critRateRank = passiveRankForAttacker(attacker, "critRate");
        const critDamageRank = passiveRankForAttacker(attacker, "critDamage");
        const critBuff = attacker && attacker._ccBuffDebuffs && attacker._ccBuffDebuffs.crit_rate_up;
        const temporaryCritRate = critBuff && Number(critBuff.remaining) > 0
            ? Math.max(0, Number(critBuff.rate) * 100 || 0) : 0;
        const effectiveChance = Math.max(0, Math.min(100,
            CRITICAL_CHANCE + critRateRank + temporaryCritRate));
        const effectiveMultiplier = Math.max(1, Math.min(
            MAX_CRITICAL_MULTIPLIER_WITH_PASSIVES,
            CRITICAL_MULTIPLIER + critDamageRank * 0.02
        ));
        if (effectiveChance <= 0 ||
            (effectiveChance < 100 && Math.random() * 100 >= effectiveChance)) {
            return originalDamageEnemy.call(this, enemy, amount);
        }

        const scaledCriticalAmount = numericAmount * effectiveMultiplier;
        // When a skill chain is active, leave the value unrounded so the chain
        // wrapper can apply its multiplier and round the combined result once.
        // Basic attacks have no chain wrapper adjustment, so round them here.
        const criticalAmount = this._ccChainDamageActive
            ? scaledCriticalAmount
            : Math.max(1, Math.round(scaledCriticalAmount));
        const applyCriticalDamage = () => originalDamageEnemy.call(this, enemy, criticalAmount);

        // CC_DamagePopup owns the type context and measures the real HP delta.
        // Calling through it preserves chain labels and HP-cap accuracy.
        if (typeof this.withDamagePopupType === "function") {
            return this.withDamagePopupType("critical", "CRITICAL", applyCriticalDamage);
        }
        return applyCriticalDamage();
    };

    // Basic attacks need Actor context so their role-specialized bonuses can
    // be read when damageEnemy is called.
    const originalBasicAttack = proto.performPlayerBasicAttack;
    if (typeof originalBasicAttack === "function") {
        proto.performPlayerBasicAttack = function(player, enemy, amount) {
            const previous = this._ccCriticalCurrentAttacker;
            this._ccCriticalCurrentAttacker = player || null;
            try {
                return originalBasicAttack.call(this, player, enemy, amount);
            } finally {
                this._ccCriticalCurrentAttacker = previous || null;
            }
        };
    }

    // Skill damage is normally resolved synchronously during activateSkill.
    // This wrapper also provides context if the Buff/Debuff add-on is disabled.
    const originalActivateSkill = proto.activateSkill;
    if (typeof originalActivateSkill === "function") {
        proto.activateSkill = function(unit) {
            const previous = this._ccCriticalCurrentAttacker;
            this._ccCriticalCurrentAttacker = unit || null;
            try {
                return originalActivateSkill.apply(this, arguments);
            } finally {
                this._ccCriticalCurrentAttacker = previous || null;
            }
        };
    }

    window.CC_Critical = Object.freeze({
        version: "0.7.2",
        enabled: ENABLED,
        chance: CRITICAL_CHANCE,
        multiplier: CRITICAL_MULTIPLIER,
        maxMultiplierWithPassives: MAX_CRITICAL_MULTIPLIER_WITH_PASSIVES
    });

    console.info(`[${PLUGIN_NAME}] Installed v0.7.2. Base chance=${CRITICAL_CHANCE}%, base multiplier=x${CRITICAL_MULTIPLIER.toFixed(2)}; progression adds +1pp chance and +0.02x damage per rank.`);
})();