/*:
 * @target MZ
 * @plugindesc v0.5.2 Consecutive skill chain with final damage flooring (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @param ChainWindow
 * @text Chain Window (seconds)
 * @type number
 * @decimals 1
 * @min 1
 * @max 10
 * @default 4
 * @desc Time allowed between successful skills before the chain resets.
 *
 * @param Chain2Multiplier
 * @text Chain 2 Damage Multiplier
 * @type number
 * @decimals 2
 * @min 1
 * @max 3
 * @default 1.2
 * @desc Damage multiplier for the second consecutive skill.
 *
 * @param Chain3Multiplier
 * @text Chain 3 Damage Multiplier
 * @type number
 * @decimals 2
 * @min 1
 * @max 3
 * @default 1.4
 * @desc Damage multiplier for the third consecutive skill.
 *
 * @param Chain4Multiplier
 * @text Chain 4+ Damage Multiplier
 * @type number
 * @decimals 2
 * @min 1
 * @max 3
 * @default 1.6
 * @desc Damage multiplier for the fourth and later skills in the same chain.
 *
 * @param GuardDurationStep
 * @text Guard Duration per Chain Step (seconds)
 * @type number
 * @decimals 1
 * @min 0
 * @max 3
 * @default 0.5
 * @desc Extra Guard duration added for each chain step after the first. Guard strength remains 50%.
 *
 * @help
 * CC_SkillChain.js
 * ---------------------------------------------------------------------------
 * VERSION 0.5.2 - DAMAGE FORMULA V1 FINAL ROUNDING
 * - Apply the chain multiplier and floor every direct damage packet once at
 *   the final damage sink, after Critical and formula variance.
 *
 * VERSION 0.5.1 - SLOT-AWARE SKILL CHAIN SYSTEM
 * Target engine: RPG Maker MZ 1.8.0 ONLY.
 * Requires CC_Prototype.js and CC_CharacterInfo.js (if used) to be loaded ABOVE
 * this plugin in Plugin Manager.
 *
 * HOW IT WORKS
 * - Every successful manual or Auto Skill activation contributes one chain link.
 * - The first skill starts a 4-second default chain window and deals normal
 *   damage (x1.00). Each successful skill refreshes the timer.
 * - The second skill within the window deals x1.20 damage, the third x1.40,
 *   and the fourth / later skills x1.60 by default.
 * - If the timer expires before another skill is successfully activated, the
 *   chain resets. The next skill starts a new Chain 1 at x1.00.
 * - Failed skill attempts (no mana, cooldown, no valid target) do not advance
 *   the chain and do not refresh its timer.
 * - Offensive skill damage is multiplied. Basic attacks are NOT multiplied.
 * - ROOK's Guard counts as a chain link. Its damage reduction remains 50%; its
 *   duration gains +0.5 sec per chain step after the first (default: 5.0,
 *   5.5, 6.0, 6.5 sec). This avoids making Guard's mitigation too strong.
 * - Universal mana cost, skill cooldowns, Auto Battle strategy, Auto Skill
 *   toggles, target selection, movement, and AoE behavior remain unchanged.
 * - Auto Skill activations count toward chains automatically because they use
 *   the same activateSkill method as manual activation.
 *
 * CHAIN DISPLAY
 * - A compact chain meter appears between the battlefield and bottom skill UI.
 * - It displays the active chain count, multiplier for the NEXT offensive skill,
 *   and a timer bar showing the remaining chain window.
 * - A successful skill also displays a short chain message in the battle HUD.
 *
 * INSTALLATION ORDER
 * 1. CC_Prototype.js
 * 2. CC_CharacterInfo.js (optional, if you use the character inspection panel)
 * 3. CC_SkillChain.js
 *
 * No changes to existing battle event commands are required.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_SkillChain";
    const params = PluginManager.parameters(PLUGIN_NAME) || {};
    const clampNumber = (value, min, max, fallback) => {
        const number = Number(value);
        return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
    };

    const CHAIN_WINDOW = clampNumber(params.ChainWindow, 1, 10, 4);
    const CHAIN_MULTIPLIERS = {
        1: 1.0,
        2: clampNumber(params.Chain2Multiplier, 1, 3, 1.2),
        3: clampNumber(params.Chain3Multiplier, 1, 3, 1.4),
        4: clampNumber(params.Chain4Multiplier, 1, 3, 1.6)
    };
    const GUARD_DURATION_STEP = clampNumber(params.GuardDurationStep, 0, 3, 0.5);
    const MAX_CHAIN = 4;

    const SceneClass = window.Scene_CCPrototype;
    if (!SceneClass || !SceneClass.prototype) {
        console.error(`[${PLUGIN_NAME}] CC_Prototype.js must be loaded before CC_SkillChain.js.`);
        return;
    }

    const proto = SceneClass.prototype;
    if (proto._ccSkillChainInstalled) return;
    proto._ccSkillChainInstalled = true;

    const originalInitialize = proto.initialize;
    proto.initialize = function() {
        originalInitialize.call(this);
        this._ccChainCount = 0;
        this._ccChainTimer = 0;
        this._ccChainWindow = CHAIN_WINDOW;
        this._ccChainDamageActive = false;
        this._ccChainDamageMultiplier = 1.0;
        this._ccChainLastSkillName = "";
        this._ccChainLastMultiplier = 1.0;
        this._ccChainHudSprite = null;
        this._ccChainHudBitmap = null;
        this._ccChainHudSignature = "";
    };

    const originalCreate = proto.create;
    proto.create = function() {
        originalCreate.call(this);
        this.createSkillChainHud();
        this.refreshSkillChainHud();
    };

    const originalUpdate = proto.update;
    proto.update = function() {
        originalUpdate.call(this);
        this.updateSkillChain(1 / 60);
        this.refreshSkillChainHud();
    };

    proto.skillChainMultiplierForStep = function(step) {
        const normalized = Math.max(1, Math.min(MAX_CHAIN, Math.floor(Number(step) || 1)));
        return CHAIN_MULTIPLIERS[normalized] || 1.0;
    };

    proto.nextSkillChainStep = function() {
        if (this._ccChainCount > 0 && this._ccChainTimer > 0) {
            return Math.min(MAX_CHAIN, this._ccChainCount + 1);
        }
        return 1;
    };

    proto.createSkillChainHud = function() {
        const width = Math.min(292, Math.max(220, Graphics.width - 32));
        const height = 20;
        const bitmap = new Bitmap(width, height);
        const sprite = new Sprite(bitmap);
        sprite.x = Math.round((Graphics.width - width) / 2);
        // The battlefield ends at Graphics.height - 82 and the footer starts
        // at Graphics.height - 60. This 20px strip sits in the existing gap.
        sprite.y = Graphics.height - 82;
        sprite.visible = false;
        this.addChild(sprite);
        this._ccChainHudBitmap = bitmap;
        this._ccChainHudSprite = sprite;
        this._ccChainHudSignature = "";
    };

    proto.updateSkillChain = function(dt) {
        if (this._result) {
            this._ccChainCount = 0;
            this._ccChainTimer = 0;
            return;
        }
        if (this._ccChainCount <= 0) return;
        this._ccChainTimer = Math.max(0, this._ccChainTimer - dt);
        if (this._ccChainTimer <= 0) {
            this._ccChainCount = 0;
            this._ccChainLastSkillName = "";
            this._ccChainLastMultiplier = 1.0;
            this._ccChainHudSignature = "";
        }
    };

    proto.refreshSkillChainHud = function() {
        const sprite = this._ccChainHudSprite;
        const bitmap = this._ccChainHudBitmap;
        if (!sprite || !bitmap) return;

        // Do not show a live chain over a result card or when the chain is idle.
        const active = !this._result && this._ccChainCount > 0 && this._ccChainTimer > 0;
        sprite.visible = active;
        if (!active) return;

        // Keep the chain meter clear of the right-side character inspection
        // panel on compact windows. At 1280x720 they normally do not overlap;
        // at smaller test resolutions, shift the meter left when required.
        const panel = this._ccInfoPanelSprite;
        if (this._ccInfoPanelOpen && panel && panel.visible) {
            const panelLeft = panel.x;
            const panelTop = panel.y;
            const panelRight = panel.x + (panel.width || (panel.bitmap && panel.bitmap.width) || 0);
            const panelBottom = panel.y + (panel.height || (panel.bitmap && panel.bitmap.height) || 0);
            const meterLeft = sprite.x;
            const meterRight = sprite.x + bitmap.width;
            const meterTop = sprite.y;
            const meterBottom = sprite.y + bitmap.height;
            const overlaps = meterLeft < panelRight && meterRight > panelLeft &&
                meterTop < panelBottom && meterBottom > panelTop;
            if (overlaps) {
                const shiftedLeft = panelLeft - bitmap.width - 8;
                sprite.x = shiftedLeft >= 8 ? shiftedLeft : 8;
            }
        } else {
            sprite.x = Math.round((Graphics.width - bitmap.width) / 2);
        }

        const remaining = Math.max(0, this._ccChainTimer);
        const nextStep = Math.min(MAX_CHAIN, this._ccChainCount + 1);
        const nextMultiplier = this.skillChainMultiplierForStep(nextStep);
        const displayTime = (Math.ceil(remaining * 10) / 10).toFixed(1);
        const chainLabel = this._ccChainCount >= MAX_CHAIN
            ? `CHAIN MAX  ·  NEXT x${nextMultiplier.toFixed(2)}  ·  ${displayTime}s`
            : `CHAIN ${this._ccChainCount}/${MAX_CHAIN}  ·  NEXT x${nextMultiplier.toFixed(2)}  ·  ${displayTime}s`;
        const signature = `${this._ccChainCount}:${displayTime}:${chainLabel}`;
        if (signature === this._ccChainHudSignature) return;
        this._ccChainHudSignature = signature;

        bitmap.clear();
        const w = bitmap.width;
        const h = bitmap.height;
        bitmap.fillRect(0, 0, w, h, "rgba(5, 13, 22, 0.94)");
        bitmap.fillRect(1, 1, w - 2, h - 2, "rgba(37, 57, 73, 0.96)");
        bitmap.fillRect(1, 1, 3, h - 2, "#d6b45c");
        bitmap.fontSize = 11;
        bitmap.textColor = "#ffe6a6";
        bitmap.drawText(chainLabel, 9, 0, w - 18, 15, "center");
        const barX = 9;
        const barY = h - 4;
        const barW = w - 18;
        bitmap.fillRect(barX, barY, barW, 2, "#101a25");
        bitmap.fillRect(barX, barY, barW * (remaining / this._ccChainWindow), 2, "#e3bd62");
    };

    const originalDamageEnemy = proto.damageEnemy;
    proto.damageEnemy = function(enemy, amount) {
        let adjustedAmount = Number(amount);
        if (Number.isFinite(adjustedAmount)) {
            if (this._ccChainDamageActive) {
                adjustedAmount *= Math.max(1, Number(this._ccChainDamageMultiplier) || 1);
            }
            // This is the innermost damage wrapper: Critical and variance have
            // already been applied, so floor the combined packet exactly once.
            adjustedAmount = Math.max(0, Math.floor(adjustedAmount));
        }
        return originalDamageEnemy.call(this, enemy, adjustedAmount);
    };

    const originalActivateSkill = proto.activateSkill;
    proto.activateSkill = function(unit, chosenTarget = null, skillSlot = 0) {
        if (this._result || !unit || !unit.alive) {
            return originalActivateSkill.call(this, unit, chosenTarget, skillSlot);
        }

        const chainStep = this.nextSkillChainStep();
        const multiplier = this.skillChainMultiplierForStep(chainStep);
        const skillConfig = typeof this.getSkillSlotConfig === "function"
            ? this.getSkillSlotConfig(unit, skillSlot)
            : (typeof this.skillConfig === "function" ? this.skillConfig(unit.className) : null);
        const isGuard = unit.className === "KNIGHT";
        const guardTargets = isGuard
            ? this._players.filter(player => player.alive && player.lane === unit.lane)
            : [];

        this._ccChainDamageActive = true;
        this._ccChainDamageMultiplier = multiplier;
        let success = false;
        try {
            success = originalActivateSkill.call(this, unit, chosenTarget, skillSlot);
        } finally {
            this._ccChainDamageActive = false;
            this._ccChainDamageMultiplier = 1.0;
        }

        // Only a successfully resolved skill creates or advances a chain.
        // Failed attempts must not spend the chain window or increase its tier.
        if (!success) return false;
        if (this._result) {
            this._ccChainCount = 0;
            this._ccChainTimer = 0;
            if (this._ccChainHudSprite) this._ccChainHudSprite.visible = false;
            return true;
        }

        this._ccChainCount = chainStep;
        this._ccChainTimer = this._ccChainWindow;
        this._ccChainLastSkillName = skillConfig ? skillConfig.name : String(unit.className || "SKILL");
        this._ccChainLastMultiplier = multiplier;

        if (isGuard) {
            // Guard's strength remains 50%. A chain modestly extends its duration
            // instead of multiplying mitigation into an overly strong reduction.
            const guardDuration = 5 + Math.max(0, chainStep - 1) * GUARD_DURATION_STEP;
            for (const ally of guardTargets) {
                ally.guardTimer = Math.max(ally.guardTimer || 0, guardDuration);
                if (typeof this.refreshUnitSprite === "function" && ally.alive) {
                    this.refreshUnitSprite(ally, true);
                }
            }
            this.showStatusMessage(`CHAIN ${chainStep}  ·  GUARD LINK ${guardDuration.toFixed(1)}s  ·  NEXT x${this.skillChainMultiplierForStep(Math.min(MAX_CHAIN, chainStep + 1)).toFixed(2)}`);
        } else {
            this.showStatusMessage(`CHAIN ${chainStep}  ·  ${this._ccChainLastSkillName} x${multiplier.toFixed(2)}`);
        }
        this._lastHudText = "";
        if (typeof this.refreshHud === "function") this.refreshHud();
        this._ccChainHudSignature = "";
        this.refreshSkillChainHud();
        return true;
    };

    // Hide the chain meter immediately on victory/defeat rather than waiting for
    // the next frame. Battle-result cleanup remains owned by the core engine.
    const originalShowResult = proto.showResult;
    proto.showResult = function(title, message) {
        if (this._ccChainHudSprite) this._ccChainHudSprite.visible = false;
        this._ccChainCount = 0;
        this._ccChainTimer = 0;
        return originalShowResult.call(this, title, message);
    };

    console.info(`[${PLUGIN_NAME}] v0.5.2 installed. Window=${CHAIN_WINDOW}s, multipliers=${JSON.stringify(CHAIN_MULTIPLIERS)}; final damage flooring enabled.`);
})();