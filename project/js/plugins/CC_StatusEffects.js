/*:
 * @target MZ
 * @plugindesc v0.7.4 Actor-owned status definition execution with legacy compatibility (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @param EnableStatusEffects
 * @text Enable Status Effects
 * @type boolean
 * @default true
 * @desc Master switch for Poison and Burn.
 *
 * @param PoisonDuration
 * @text Poison Duration (seconds)
 * @type number
 * @decimals 1
 * @min 0.1
 * @max 60
 * @default 5
 * @desc Duration of Poison after it is applied.
 *
 * @param PoisonTickInterval
 * @text Poison Tick Interval (seconds)
 * @type number
 * @decimals 1
 * @min 0.1
 * @max 30
 * @default 1
 * @desc Time between Poison damage ticks.
 *
 * @param PoisonDamageRate
 * @text Poison Damage per Tick (% Max HP)
 * @type number
 * @decimals 2
 * @min 0.01
 * @max 25
 * @default 3
 * @desc Percentage of the target's maximum HP dealt per Poison tick.
 *
 * @param BurnDuration
 * @text Burn Duration (seconds)
 * @type number
 * @decimals 1
 * @min 0.1
 * @max 60
 * @default 4
 * @desc Duration of Burn after it is applied.
 *
 * @param BurnTickInterval
 * @text Burn Tick Interval (seconds)
 * @type number
 * @decimals 1
 * @min 0.1
 * @max 30
 * @default 1
 * @desc Time between Burn damage ticks.
 *
 * @param BurnDamageRate
 * @text Burn Damage per Tick (% Max HP)
 * @type number
 * @decimals 2
 * @min 0.01
 * @max 25
 * @default 4
 * @desc Percentage of the target's maximum HP dealt per Burn tick.
 *
 * @param ArcherPoisonChance
 * @text Archer Volley Poison Chance (%)
 * @type number
 * @decimals 1
 * @min 0
 * @max 100
 * @default 25
 * @desc Per-target chance for SERA's Volley to inflict Poison.
 *
 * @param MageBurnChance
 * @text Mage Arcane Nova Burn Chance (%)
 * @type number
 * @decimals 1
 * @min 0
 * @max 100
 * @default 25
 * @desc Per-target chance for MIRA's Arcane Nova to inflict Burn.
 *
 * @help
 * CC_StatusEffects.js
 * ---------------------------------------------------------------------------
 * VERSION 0.7.4 - ACTOR-OWNED STATUS EXECUTION COMPATIBILITY
 * - Skip the legacy Mage Nova Burn wrapper when the validated Actor-owned
 *   definition contains its Burn effect; plugin #18 now executes it.
 * - Keep legacy Mage Nova Burn behavior for non-Actor-owned prototype units.
 * - Preserve all status defaults, Plugin Manager values, tick behavior and
 *   per-target chance semantics.
 *
 * VERSION 0.7.3 - REMOVE LEGACY CONCENTRATION POISON
 * - Burn remains explicitly eligible only for mageNova / Arcane Nova.
 * - Concentration is now a self-buff and is no longer Poison-eligible.
 * - No Archer skill inherits Poison from its Class or legacy key.
 *
 * Target engine: RPG Maker MZ 1.8.0 ONLY.
 * Intended resolution: 1280x720 (16:9).
 *
 * INSTALLATION ORDER
 * 1. CC_Prototype.js
 * 2. CC_CharacterInfo.js
 * 3. CC_SkillChain.js
 * 4. CC_DamagePopup.js
 * 5. CC_Critical.js
 * 6. CC_StatusEffects.js  <-- this plugin
 *
 * DEFAULT EFFECTS
 * - Poison: 3% of maximum HP every 1 second for 5 seconds (5 ticks).
 * - Burn: 4% of maximum HP every 1 second for 4 seconds (4 ticks).
 * - Mage Arcane Nova has a 25% per-target Burn chance.
 * - Each target of an AoE skill rolls independently.
 * - Poison and Burn can coexist. Reapplying the same effect refreshes its
 *   duration; it does not add another damage stack.
 * - Status damage uses the existing purple popup style, cannot critically hit,
 *   and is not multiplied by Skill Chain.
 * - Status damage to an ally still passes through the existing Guard mitigation.
 *
 * API FOR FUTURE SKILLS / PLUGINS
 *   scene.applyStatusEffect(enemy, "poison");
 *   scene.applyStatusEffect(player, "burn", { duration: 6, damageRate: 0.05 });
 *   scene.hasStatusEffect(enemy, "poison");
 *   scene.removeStatusEffect(enemy, "poison");
 *   scene.clearStatusEffects(enemy);
 *
 * `damageRate` is a percentage fraction: 0.03 means 3% of max HP per tick.
 * A target must belong to this battle scene and be alive. Enemies must also
 * be active and not in their entrance animation.
 *
 * The extension does not alter the core damage formula, mana, cooldowns,
 * target selection, movement, Auto Battle, Auto Skill, or chain timing.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_StatusEffects";
    const params = PluginManager.parameters(PLUGIN_NAME) || {};
    const boolParam = (value, fallback) =>
        value === undefined || value === "" ? fallback : String(value) === "true";
    const numberParam = (value, min, max, fallback) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? Math.max(min, Math.min(max, parsed)) : fallback;
    };

    const ENABLED = boolParam(params.EnableStatusEffects, true);
    const EFFECTS = Object.freeze({
        poison: Object.freeze({
            label: "POISON",
            duration: numberParam(params.PoisonDuration, 0.1, 60, 5),
            interval: numberParam(params.PoisonTickInterval, 0.1, 30, 1),
            damageRate: numberParam(params.PoisonDamageRate, 0.01, 25, 3) / 100,
            color: "#C58BFF"
        }),
        burn: Object.freeze({
            label: "BURN",
            duration: numberParam(params.BurnDuration, 0.1, 60, 4),
            interval: numberParam(params.BurnTickInterval, 0.1, 30, 1),
            damageRate: numberParam(params.BurnDamageRate, 0.01, 25, 4) / 100,
            color: "#FF985C"
        })
    });
    const ARCHER_POISON_CHANCE = numberParam(params.ArcherPoisonChance, 0, 100, 25);
    const MAGE_BURN_CHANCE = numberParam(params.MageBurnChance, 0, 100, 25);
    const EPSILON = 1e-7;

    const SceneClass = window.Scene_CCPrototype;
    if (!SceneClass || !SceneClass.prototype) {
        console.error(`[${PLUGIN_NAME}] CC_Prototype.js must be loaded before CC_StatusEffects.js.`);
        return;
    }

    const proto = SceneClass.prototype;
    if (proto._ccStatusEffectsInstalled) return;
    if (typeof proto.damageEnemy !== "function" || typeof proto.damagePlayer !== "function") {
        console.error(`[${PLUGIN_NAME}] Required damageEnemy/damagePlayer methods were not found.`);
        return;
    }
    proto._ccStatusEffectsInstalled = true;

    const normalizeType = type => String(type || "").toLowerCase();
    const isFinitePositive = value => Number.isFinite(Number(value)) && Number(value) > 0;

    proto.applyStatusEffect = function(target, type, options = {}) {
        if (!ENABLED || !target || !target.alive || !options || typeof options !== "object") return false;
        const key = normalizeType(type);
        const defaults = EFFECTS[key];
        if (!defaults) return false;

        const isPlayer = Array.isArray(this._players) && this._players.includes(target);
        const isEnemy = Array.isArray(this._enemies) && this._enemies.includes(target);
        if (!isPlayer && !isEnemy) return false;
        if (isEnemy && (!target.active || target.isEntering)) return false;

        const duration = isFinitePositive(options.duration)
            ? Math.max(0.1, Math.min(60, Number(options.duration))) : defaults.duration;
        const interval = isFinitePositive(options.interval)
            ? Math.max(0.1, Math.min(30, Number(options.interval))) : defaults.interval;
        const damageRate = isFinitePositive(options.damageRate)
            ? Math.max(0.0001, Math.min(0.25, Number(options.damageRate))) : defaults.damageRate;

        if (!target._ccStatusEffects || typeof target._ccStatusEffects !== "object") {
            target._ccStatusEffects = {};
        }
        const existing = target._ccStatusEffects[key];
        if (existing) {
            // Refresh duration without stacking repeated applications. Preserve
            // the stronger rate when a future skill supplies a stronger variant.
            existing.remaining = duration;
            existing.interval = interval;
            existing.tickTimer = Math.min(existing.tickTimer, interval);
            existing.damageRate = Math.max(existing.damageRate, damageRate);
            existing.label = defaults.label;
        } else {
            target._ccStatusEffects[key] = {
                type: key,
                label: defaults.label,
                remaining: duration,
                interval,
                tickTimer: interval,
                damageRate,
                tickCount: 0
            };
        }

        if (target.sprite && typeof this.refreshUnitSprite === "function") {
            this.refreshUnitSprite(target, isPlayer);
        }
        return true;
    };

    proto.hasStatusEffect = function(target, type) {
        const key = normalizeType(type);
        return !!(target && target._ccStatusEffects && target._ccStatusEffects[key] &&
            target._ccStatusEffects[key].remaining > 0);
    };

    proto.removeStatusEffect = function(target, type) {
        if (!target || !target._ccStatusEffects) return false;
        const key = normalizeType(type);
        if (!Object.prototype.hasOwnProperty.call(target._ccStatusEffects, key)) return false;
        delete target._ccStatusEffects[key];
        if (Object.keys(target._ccStatusEffects).length === 0) delete target._ccStatusEffects;
        const isPlayer = Array.isArray(this._players) && this._players.includes(target);
        if (target.sprite && typeof this.refreshUnitSprite === "function") {
            this.refreshUnitSprite(target, isPlayer);
        }
        return true;
    };

    proto.clearStatusEffects = function(target) {
        if (!target || !target._ccStatusEffects) return false;
        delete target._ccStatusEffects;
        const isPlayer = Array.isArray(this._players) && this._players.includes(target);
        if (target.sprite && typeof this.refreshUnitSprite === "function") {
            this.refreshUnitSprite(target, isPlayer);
        }
        return true;
    };

    proto.clearAllStatusEffects = function() {
        const units = [...(this._players || []), ...(this._enemies || [])];
        for (const unit of units) {
            if (unit && unit._ccStatusEffects) delete unit._ccStatusEffects;
        }
    };

    proto.applyStatusEffectTick = function(target, effect) {
        if (!target || !target.alive || !effect) return 0;
        const maximumHp = Number.isFinite(Number(target.maxHp)) && Number(target.maxHp) > 0
            ? Number(target.maxHp) : Math.max(1, Number(target.hp) || 1);
        const amount = Math.max(1, Math.round(maximumHp * effect.damageRate));
        let result = 0;

        if (Array.isArray(this._enemies) && this._enemies.includes(target)) {
            if (!target.active || target.isEntering) return 0;
            result = typeof this.damageEnemyWithPopupType === "function"
                ? this.damageEnemyWithPopupType(target, amount, "status", effect.label)
                : this.damageEnemy(target, amount);
        } else if (Array.isArray(this._players) && this._players.includes(target)) {
            result = typeof this.damagePlayerWithPopupType === "function"
                ? this.damagePlayerWithPopupType(target, amount, "status", effect.label)
                : this.damagePlayer(target, amount);
        }
        return Number.isFinite(Number(result)) ? Math.max(0, Number(result)) : 0;
    };

    proto.updateStatusEffects = function(dt) {
        if (this._result) {
            this.clearAllStatusEffects();
            return;
        }
        const stepTime = Math.max(0, Math.min(60, Number(dt) || 0));
        if (stepTime <= 0) return;

        const units = [...(this._players || []), ...(this._enemies || [])];
        for (const unit of units) {
            if (!unit || !unit._ccStatusEffects) continue;
            if (!unit.alive) {
                delete unit._ccStatusEffects;
                continue;
            }
            const isEnemy = Array.isArray(this._enemies) && this._enemies.includes(unit);
            if (isEnemy && (!unit.active || unit.isEntering)) continue;

            const effectKeys = Object.keys(unit._ccStatusEffects);
            for (const key of effectKeys) {
                const effect = unit._ccStatusEffects && unit._ccStatusEffects[key];
                if (!effect) continue;

                // Advance exact elapsed time so large frame deltas cannot skip
                // or duplicate ticks. A tick at the exact expiry boundary counts.
                let timeBudget = stepTime;
                let unitDied = false;
                while (timeBudget > EPSILON && effect.remaining > EPSILON) {
                    const advance = Math.min(timeBudget, effect.tickTimer, effect.remaining);
                    effect.remaining = Math.max(0, effect.remaining - advance);
                    effect.tickTimer = Math.max(0, effect.tickTimer - advance);
                    timeBudget = Math.max(0, timeBudget - advance);

                    if (effect.tickTimer <= EPSILON) {
                        effect.tickCount++;
                        this.applyStatusEffectTick(unit, effect);
                        effect.tickTimer = effect.interval;
                        if (typeof this.checkBattleResult === "function") {
                            this.checkBattleResult();
                            if (this._result) {
                                this.clearAllStatusEffects();
                                return;
                            }
                        }
                        if (!unit.alive) {
                            unitDied = true;
                            break;
                        }
                    }
                    if (advance <= EPSILON) break;
                }

                const expired = effect.remaining <= EPSILON;
                if (unitDied || expired) {
                    delete unit._ccStatusEffects[key];
                    if (unit.sprite && typeof this.refreshUnitSprite === "function") {
                        this.refreshUnitSprite(unit, !isEnemy);
                    }
                }
            }
            if (unit._ccStatusEffects && Object.keys(unit._ccStatusEffects).length === 0) {
                delete unit._ccStatusEffects;
            }
        }
    };

    const originalMakeUnitSprite = proto.makeUnitSprite;
    if (typeof originalMakeUnitSprite === "function") {
        proto.makeUnitSprite = function(unit, isPlayer) {
            const sprite = originalMakeUnitSprite.call(this, unit, isPlayer);
            const bitmap = sprite && sprite.bitmap;
            const effects = unit && unit._ccStatusEffects;
            if (bitmap && effects) {
                // Compact markers live inside the existing 112x74 unit card;
                // no extra HUD layer or resolution-specific coordinates needed.
                if (effects.poison && effects.poison.remaining > 0) {
                    bitmap.fillRect(94, 10, 6, 6, "#C58BFF");
                    bitmap.fillRect(95, 11, 4, 4, "#E6C9FF");
                }
                if (effects.burn && effects.burn.remaining > 0) {
                    bitmap.fillRect(102, 10, 6, 6, "#FF985C");
                    bitmap.fillRect(103, 11, 4, 4, "#FFD0A8");
                }
            }
            return sprite;
        };
    }

    const originalActivateSkill = proto.activateSkill;
    proto.activateSkill = function(unit, chosenTarget = null, skillSlot = 0) {
        if (!ENABLED || this._result || !unit || !unit.alive) {
            return originalActivateSkill.call(this, unit, chosenTarget, skillSlot);
        }

        let statusTargets = [];
        let statusType = "";
        let statusChance = 0;
        let statusSource = "";
        const config = typeof this.getSkillSlotConfig === "function"
            ? this.getSkillSlotConfig(unit, skillSlot)
            : (typeof this.skillConfig === "function" ? this.skillConfig(unit.className) : null);

        const skillKey = String(config && (config.legacyBattleKey || config.effect) || "");
        const actorOwnedBurnDefinition = config && config.actorOwnedDefinition === true &&
            Array.isArray(config.effects) &&
            config.effects.some(effect => effect && effect.type === "status" &&
                effect.statusKey === "burn");
        if (skillKey === "mageNova" && !actorOwnedBurnDefinition) {
            statusType = "burn";
            statusChance = MAGE_BURN_CHANCE;
            statusSource = config && config.name ? config.name : "ARCANE NOVA";
            // Preserve the original 0.9.9.10 burn application band. The
            // core Mage damage area intentionally remains wider than this
            // secondary status-effect eligibility band.
            const inRange = typeof this.enemiesInPlayerRange === "function"
                ? this.enemiesInPlayerRange(unit) : [];
            const primary = chosenTarget || inRange[0];
            if (primary && Array.isArray(this._enemies) &&
                typeof this.enemyAreaDistance === "function" &&
                typeof this.enemyRowDistance === "function") {
                statusTargets = this._enemies.filter(enemy => enemy && enemy.active && enemy.alive &&
                    !enemy.isEntering && this.enemyAreaDistance(enemy, primary) <= 125 &&
                    this.enemyRowDistance(enemy, primary) <= 1);
            }
        }

        const success = originalActivateSkill.call(this, unit, chosenTarget, skillSlot);
        if (!success || this._result || !statusType || statusChance <= 0) return success;

        let appliedCount = 0;
        for (const target of statusTargets) {
            if (!target || !target.alive || !target.active || target.isEntering) continue;
            if (Math.random() * 100 < statusChance && this.applyStatusEffect(target, statusType)) {
                appliedCount++;
            }
        }
        if (appliedCount > 0 && typeof this.showStatusMessage === "function") {
            const chain = this._ccChainCount > 0 ? `CHAIN ${this._ccChainCount} · ` : "";
            this.showStatusMessage(`${chain}${statusSource} · ${EFFECTS[statusType].label} APPLIED TO ${appliedCount}`);
        }
        return success;
    };

    const originalUpdate = proto.update;
    proto.update = function() {
        originalUpdate.call(this);
        this.updateStatusEffects(1 / 60);
    };

    const originalShowResult = proto.showResult;
    if (typeof originalShowResult === "function") {
        proto.showResult = function(title, message) {
            this.clearAllStatusEffects();
            return originalShowResult.call(this, title, message);
        };
    }

    const originalTerminate = proto.terminate;
    if (typeof originalTerminate === "function") {
        proto.terminate = function() {
            this.clearAllStatusEffects();
            return originalTerminate.call(this);
        };
    }

    window.CC_StatusEffects = Object.freeze({
        version: "0.7.4",
        enabled: ENABLED,
        types: Object.freeze(["poison", "burn"]),
        defaults: Object.freeze({
            poison: Object.freeze({
                duration: EFFECTS.poison.duration,
                interval: EFFECTS.poison.interval,
                damageRate: EFFECTS.poison.damageRate
            }),
            burn: Object.freeze({
                duration: EFFECTS.burn.duration,
                interval: EFFECTS.burn.interval,
                damageRate: EFFECTS.burn.damageRate
            })
        }),
        chances: Object.freeze({ archerPoison: ARCHER_POISON_CHANCE, mageBurn: MAGE_BURN_CHANCE })
    });

    console.info(`[${PLUGIN_NAME}] Installed v0.7.4. Enabled=${ENABLED}; Poison=${EFFECTS.poison.duration}s/${(EFFECTS.poison.damageRate * 100).toFixed(1)}% per tick; Burn=${EFFECTS.burn.duration}s/${(EFFECTS.burn.damageRate * 100).toFixed(1)}% per tick.`);
})();