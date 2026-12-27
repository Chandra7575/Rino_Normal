/*:
 * @target MZ
 * @plugindesc v0.7.4 Adds positive green HP-recovery popups (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @param EnablePopups
 * @text Enable Damage Popups
 * @type boolean
 * @default true
 * @desc Show floating damage numbers above units that lose HP.
 *
 * @param PopupDuration
 * @text Popup Duration (seconds)
 * @type number
 * @decimals 2
 * @min 0.3
 * @max 3
 * @default 0.9
 * @desc How long each damage popup remains visible.
 *
 * @param RiseDistance
 * @text Rise Distance (pixels)
 * @type number
 * @min 10
 * @max 120
 * @default 42
 * @desc How far damage numbers float upward before fading.
 *
 * @param FontSize
 * @text Damage Number Font Size
 * @type number
 * @min 16
 * @max 48
 * @default 27
 * @desc Main damage number font size.
 *
 * @param ShowTypeLabels
 * @text Show Damage Type Labels
 * @type boolean
 * @default true
 * @desc Show NORMAL, SKILL, CRITICAL, or status name above the number.
 *
 * @param ShowChainMultiplier
 * @text Show Skill Chain Multiplier
 * @type boolean
 * @default true
 * @desc Show the actual Skill Chain multiplier on skill damage popups.
 *
 * @param NormalColor
 * @text Normal Damage Color
 * @type string
 * @default #F4F7FA
 *
 * @param CriticalColor
 * @text Critical Damage Color
 * @type string
 * @default #FFD166
 *
 * @param SkillColor
 * @text Skill Damage Color
 * @type string
 * @default #55D8FF
 *
 * @param StatusColor
 * @text Status Effect Damage Color
 * @type string
 * @default #C58BFF
 *
 * @param ChainColor
 * @text Chain-Enhanced Skill Damage Color
 * @type string
 * @default #64E6B1
 * @desc Color used when a skill receives a chain multiplier above x1.00.
 *
 * @param MaxPopups
 * @text Maximum Simultaneous Popups
 * @type number
 * @min 4
 * @max 60
 * @default 24
 * @desc Maximum active floating numbers. Oldest popups are removed first.
 *
 * @help
 * CC_DamagePopup.js
 * ---------------------------------------------------------------------------
 * VERSION 0.7.4 - HEAL POPUP TYPE
 * - Add a restrained green HEAL number for actual HP restored by Actor-owned recovery.
 * - Preserve existing normal / skill / critical / chain / status popup behavior.
 * ---------------------------------------------------------------------------
 * VERSION 0.7.2 - SLOT-AWARE SKILL POPUPS
 * Target engine: RPG Maker MZ 1.8.0 ONLY.
 * Intended resolution: 1280x720 (16:9).
 *
 * INSTALLATION ORDER
 * 1. CC_Prototype.js
 * 2. CC_CharacterInfo.js
 * 3. CC_SkillChain.js
 * 4. CC_DamagePopup.js  <-- this plugin
 * 5. CC_Critical.js
 * 6. CC_StatusEffects.js
 *
 * DISPLAY COLORS
 * - Normal damage: white.
 * - Critical damage: gold/orange.
 * - Skill damage (Chain 1 / x1.00): cyan/blue.
 * - Chain-enhanced skill damage (Chain 2+): mint green.
 * - Status-effect damage: purple.
 * - Actual HP recovery: restrained green.
 *
 * CHAIN DAMAGE POPUP
 * - The first skill shows SKILL x1.00 in cyan.
 * - Chain 2+ shows CHAIN 2 x1.20, CHAIN 3 x1.40, or CHAIN 4+ x1.60
 *   in mint green, followed by the final HP actually lost.
 * - This number is the final damage after the chain multiplier and HP cap,
 *   not the base damage before the chain bonus.
 * - ROOK's Guard has no damage number; its chain link remains visible in the
 *   chain meter/status message and its extended duration is unchanged.
 *
 * DAMAGE ACCURACY
 * - Popups show the actual HP lost, not just the requested damage amount.
 * - Ally popups account for Guard mitigation, so the shown number is the
 *   damage remaining after the existing 50% Guard reduction.
 * - Skill damage is measured after the Skill Chain multiplier is applied.
 *   Skill popups can additionally show the chain multiplier (e.g. SKILL x1.40).
 * - AoE skills create one popup per affected target. A multi-cell boss is still
 *   one logical target and receives one popup per hit, not one per footprint cell.
 *
 * COMBAT EXTENSIONS
 * - CC_Critical.js adds the configurable critical-hit chance and multiplier.
 * - CC_StatusEffects.js adds Poison/Burn application, duration, and damage ticks.
 * - Both extensions load BELOW this plugin; CC_StatusEffects loads after
 *   CC_Critical so status damage can bypass critical rolls.
 * - Enemy AoE telegraphs are classified as skill damage. Ordinary enemy attacks
 *   are classified as normal damage.
 *
 * FUTURE DAMAGE PLUGIN API
 * Use these methods from future combat/status/critical systems:
 *   this.damageEnemyWithPopupType(enemy, amount, "critical", "CRITICAL");
 *   this.damageEnemyWithPopupType(enemy, amount, "status", "POISON");
 *   this.damagePlayerWithPopupType(player, amount, "critical", "CRITICAL");
 *   this.damagePlayerWithPopupType(player, amount, "status", "BURN");
 *
 * Supported types: "normal", "critical", "skill", "chain", "status", "heal".
 * The "chain" type is normally assigned automatically to skill damage when
 * the active Skill Chain multiplier is above x1.00.
 * A typed call only classifies the popup; it does not create a new critical or
 * status-effect damage mechanic by itself.
 *
 * Popups are visual-only. They do not change HP, damage formulas, targeting,
 * movement, skill activation, mana, Auto Battle, Auto Skill, or chain timing.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_DamagePopup";
    const rawParams = PluginManager.parameters(PLUGIN_NAME) || {};
    const boolParam = (value, fallback) => value === undefined || value === "" ? fallback : String(value) === "true";
    const numberParam = (value, min, max, fallback) => {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? Math.max(min, Math.min(max, parsed)) : fallback;
    };
    const colorParam = (value, fallback) => {
        const color = String(value || fallback).trim();
        return /^#[0-9a-f]{6}$/i.test(color) ? color : fallback;
    };

    const ENABLED = boolParam(rawParams.EnablePopups, true);
    const DURATION = numberParam(rawParams.PopupDuration, 0.3, 3, 0.9);
    const RISE_DISTANCE = numberParam(rawParams.RiseDistance, 10, 120, 42);
    const FONT_SIZE = numberParam(rawParams.FontSize, 16, 48, 27);
    const SHOW_LABELS = boolParam(rawParams.ShowTypeLabels, true);
    const SHOW_CHAIN = boolParam(rawParams.ShowChainMultiplier, true);
    const MAX_POPUPS = Math.round(numberParam(rawParams.MaxPopups, 4, 60, 24));

    const TYPES = Object.freeze({
        normal:   { color: colorParam(rawParams.NormalColor, "#F4F7FA"), label: "NORMAL" },
        critical: { color: colorParam(rawParams.CriticalColor, "#FFD166"), label: "CRITICAL" },
        skill:    { color: colorParam(rawParams.SkillColor, "#55D8FF"), label: "SKILL" },
        chain:    { color: colorParam(rawParams.ChainColor, "#64E6B1"), label: "CHAIN" },
        status:   { color: colorParam(rawParams.StatusColor, "#C58BFF"), label: "STATUS" },
        heal:     { color: "#91DFAE", label: "HEAL" }
    });

    const SceneClass = window.Scene_CCPrototype;
    if (!SceneClass || !SceneClass.prototype) {
        console.error(`[${PLUGIN_NAME}] CC_Prototype.js must be loaded before CC_DamagePopup.js.`);
        return;
    }

    const proto = SceneClass.prototype;
    if (proto._ccDamagePopupInstalled) return;
    proto._ccDamagePopupInstalled = true;

    const normalizeType = type => Object.prototype.hasOwnProperty.call(TYPES, String(type || "").toLowerCase())
        ? String(type).toLowerCase() : "normal";

    const originalInitialize = proto.initialize;
    proto.initialize = function() {
        originalInitialize.call(this);
        this._ccDamagePopupLayer = null;
        this._ccDamagePopups = [];
        this._ccDamagePopupContext = null;
        this._ccDamagePopupSequence = 0;
    };

    const originalCreate = proto.create;
    proto.create = function() {
        originalCreate.call(this);
        this.createDamagePopupLayer();
    };

    proto.createDamagePopupLayer = function() {
        if (this._ccDamagePopupLayer) return;
        // A transparent display container keeps each floating number separate
        // from battlefield sprites and leaves pointer input untouched.
        this._ccDamagePopupLayer = new Sprite();
        this._ccDamagePopupLayer.visible = ENABLED;
        this.addChild(this._ccDamagePopupLayer);
        this._ccDamagePopups = [];
        this.ensureDamagePopupLayerOnTop();
    };

    // Enemies (especially large boss footprints) are spawned after Scene.create
    // and are appended to the scene after this layer. Keep the visual-only popup
    // layer above battle sprites so boss bodies cannot cover their own numbers.
    // setChildIndex is part of the PIXI.Container API bundled with RPG Maker MZ
    // 1.8.0; the addChild fallback also works with the same bundled container.
    proto.ensureDamagePopupLayerOnTop = function() {
        const layer = this._ccDamagePopupLayer;
        if (!layer || layer.parent !== this || !Array.isArray(this.children)) return;
        const currentIndex = typeof this.getChildIndex === "function"
            ? this.getChildIndex(layer) : this.children.indexOf(layer);
        const topIndex = this.children.length - 1;
        if (currentIndex < 0 || currentIndex >= topIndex) return;
        if (typeof this.setChildIndex === "function") {
            this.setChildIndex(layer, topIndex);
        } else if (typeof this.addChild === "function") {
            this.addChild(layer);
        }
    };

    proto.withDamagePopupType = function(type, label, callback) {
        if (typeof callback !== "function") return undefined;
        const previous = this._ccDamagePopupContext;
        this._ccDamagePopupContext = {
            type: normalizeType(type),
            label: label == null ? "" : String(label),
            sequence: ++this._ccDamagePopupSequence
        };
        try {
            return callback.call(this);
        } finally {
            this._ccDamagePopupContext = previous;
        }
    };

    proto.damageEnemyWithPopupType = function(enemy, amount, type, label) {
        return this.withDamagePopupType(type, label, () => this.damageEnemy(enemy, amount));
    };

    proto.damagePlayerWithPopupType = function(player, amount, type, label) {
        return this.withDamagePopupType(type, label, () => this.damagePlayer(player, amount));
    };

    proto.damagePopupPointFor = function(unit) {
        const sprite = unit && unit.sprite;
        const x = sprite && Number.isFinite(sprite.x) ? sprite.x : (unit && Number.isFinite(unit.x) ? unit.x : Graphics.width / 2);
        const y = sprite && Number.isFinite(sprite.y) ? sprite.y : (unit && Number.isFinite(unit.y) ? unit.y : Graphics.height / 2);
        let height = 74;
        if (sprite) {
            if (Number.isFinite(sprite.height) && sprite.height > 0) {
                height = sprite.height;
            } else if (sprite.bitmap && Number.isFinite(sprite.bitmap.height)) {
                height = sprite.bitmap.height * (sprite.scale && Number.isFinite(sprite.scale.y) ? sprite.scale.y : 1);
            }
        }
        // Boss sprites may be scaled to cover a multi-cell footprint. Anchor the
        // number just above the visible footprint, not above its logical center.
        // Keep boss popups inside the battlefield viewport at 720p. Large
        // multi-row bosses can push the calculated top edge close to the header;
        // clamp the popup anchor below the HUD instead of letting its label be
        // covered by the header panel.
        const battlefieldTop = this._layout && Number.isFinite(this._layout.top)
            ? this._layout.top : 108;
        const minimumAnchorY = battlefieldTop + 48;
        return {
            x: Math.max(44, Math.min(Graphics.width - 44, x)),
            y: Math.max(minimumAnchorY, y - height * 0.5 - 8)
        };
    };

    proto.createDamagePopup = function(unit, amount, type, label, chainMultiplier, chainStep, capturedPoint) {
        if (!ENABLED || !this._ccDamagePopupLayer || !unit || !(amount > 0)) return null;
        if (this._result) return null;
        this.ensureDamagePopupLayerOnTop();

        const damageType = normalizeType(type);
        const style = TYPES[damageType];
        const point = capturedPoint || this.damagePopupPointFor(unit);
        const related = this._ccDamagePopups.filter(entry => entry.unit === unit && entry.sprite && entry.sprite.parent === this._ccDamagePopupLayer);
        const stack = related.length;
        const offsets = [0, -18, 18, -34, 34];
        const x = Math.max(52, Math.min(Graphics.width - 52, point.x + offsets[stack % offsets.length]));
        const y = Math.max(42, point.y - Math.floor(stack / offsets.length) * 13);

        const bitmap = new Bitmap(176, 58);
        if (window.$gameSystem && typeof $gameSystem.mainFontFace === "function") {
            bitmap.fontFace = $gameSystem.mainFontFace();
        }
        bitmap.outlineColor = "rgba(5, 11, 18, 0.95)";
        bitmap.outlineWidth = 5;
        bitmap.textColor = style.color;
        const hasChainMultiplier = Number.isFinite(chainMultiplier);
        const normalizedChainStep = Number.isFinite(chainStep)
            ? Math.max(1, Math.floor(chainStep)) : 1;
        let typeLabel = label || style.label;
        if (damageType === "chain") {
            const tierLabel = normalizedChainStep >= 4 ? "CHAIN 4+" : `CHAIN ${normalizedChainStep}`;
            typeLabel = SHOW_CHAIN && hasChainMultiplier
                ? `${tierLabel} x${chainMultiplier.toFixed(2)}` : tierLabel;
        } else if (damageType === "skill" && hasChainMultiplier) {
            typeLabel = SHOW_CHAIN
                ? `${label || "SKILL"} x${chainMultiplier.toFixed(2)}` : (label || "SKILL");
        } else if (damageType === "critical" && hasChainMultiplier && chainMultiplier > 1.00001) {
            const tierLabel = normalizedChainStep >= 4 ? "CHAIN 4+" : `CHAIN ${normalizedChainStep}`;
            typeLabel = SHOW_CHAIN
                ? `CRITICAL · ${tierLabel} x${chainMultiplier.toFixed(2)}`
                : `CRITICAL · ${tierLabel}`;
        }

        if (SHOW_LABELS) {
            bitmap.fontSize = 12;
            bitmap.drawText(String(typeLabel).toUpperCase(), 2, 0, 172, 18, "center");
        }
        bitmap.fontSize = FONT_SIZE;
        bitmap.drawText(`-${Math.round(amount)}`, 2, SHOW_LABELS ? 16 : 5, 172, 39, "center");

        const sprite = new Sprite(bitmap);
        if (sprite.anchor && typeof sprite.anchor.set === "function") sprite.anchor.set(0.5, 1);
        sprite.x = x;
        sprite.y = y;
        sprite.opacity = 255;
        sprite._ccDamagePopupAge = 0;
        sprite._ccDamagePopupDuration = DURATION;
        sprite._ccDamagePopupStartY = y;
        sprite._ccDamagePopupUnit = unit;
        sprite._ccDamagePopupType = damageType;
        sprite._ccDamagePopupSequence = ++this._ccDamagePopupSequence;

        this._ccDamagePopupLayer.addChild(sprite);
        this._ccDamagePopups.push({ sprite, unit });
        while (this._ccDamagePopups.length > MAX_POPUPS) {
            const oldest = this._ccDamagePopups.shift();
            if (oldest && oldest.sprite && oldest.sprite.parent) oldest.sprite.parent.removeChild(oldest.sprite);
        }
        return sprite;
    };

    proto.currentDamagePopupContext = function(fallbackType) {
        const context = this._ccDamagePopupContext || {};
        let type = normalizeType(context.type || fallbackType || "normal");
        const chainActive = !!this._ccChainDamageActive && Number.isFinite(this._ccChainDamageMultiplier);
        const multiplier = chainActive ? this._ccChainDamageMultiplier : null;
        const chainStep = chainActive && typeof this.nextSkillChainStep === "function"
            ? this.nextSkillChainStep() : null;

        // Use a separate visual style for chain-enhanced skills (x1.20+).
        // The first link remains the regular cyan SKILL style at x1.00.
        if (type === "skill" && multiplier != null && multiplier > 1.00001) {
            type = "chain";
        }
        return { type, label: context.label || "", chainMultiplier: multiplier, chainStep };
    };

    const originalDamageEnemy = proto.damageEnemy;
    proto.damageEnemy = function(enemy, amount) {
        const before = enemy && Number.isFinite(enemy.hp) ? enemy.hp : null;
        const point = enemy ? this.damagePopupPointFor(enemy) : null;
        const context = this.currentDamagePopupContext("normal");
        const result = originalDamageEnemy.call(this, enemy, amount);
        const after = enemy && Number.isFinite(enemy.hp) ? enemy.hp : null;
        const actualDamage = before != null && after != null ? Math.max(0, before - after) : 0;
        if (result !== false && actualDamage > 0) {
            this.createDamagePopup(enemy, actualDamage, context.type, context.label,
                context.chainMultiplier, context.chainStep, point);
        }
        return result;
    };

    const originalDamagePlayer = proto.damagePlayer;
    proto.damagePlayer = function(player, amount) {
        const before = player && Number.isFinite(player.hp) ? player.hp : null;
        const point = player ? this.damagePopupPointFor(player) : null;
        const context = this.currentDamagePopupContext("normal");
        const result = originalDamagePlayer.call(this, player, amount);
        const after = player && Number.isFinite(player.hp) ? player.hp : null;
        const actualDamage = before != null && after != null ? Math.max(0, before - after) :
            (Number.isFinite(result) ? Math.max(0, result) : 0);
        if (actualDamage > 0) {
            this.createDamagePopup(player, actualDamage, context.type, context.label,
                context.chainMultiplier, context.chainStep, point);
        }
        return result;
    };

    // Mark damage generated inside the allied skill resolver. Since this plugin
    // loads after CC_SkillChain, the observed HP delta includes the chain bonus.
    const originalActivateSkill = proto.activateSkill;
    proto.activateSkill = function(unit, chosenTarget = null, skillSlot = 0) {
        return this.withDamagePopupType("skill", "SKILL", () =>
            originalActivateSkill.call(this, unit, chosenTarget, skillSlot));
    };

    // Enemy AoE telegraphs are special attacks, so their incoming damage uses
    // the skill color. Ordinary enemy strikes remain normal white damage.
    if (typeof proto.resolveEnemyTelegraph === "function") {
        const originalResolveEnemyTelegraph = proto.resolveEnemyTelegraph;
        proto.resolveEnemyTelegraph = function(enemy) {
            const pending = enemy && enemy.pendingAttack;
            const label = pending ? `ENEMY ${String(pending.pattern || "AOE").toUpperCase()}` : "ENEMY SKILL";
            return this.withDamagePopupType("skill", label, () => originalResolveEnemyTelegraph.call(this, enemy));
        };
    }

    const originalUpdate = proto.update;
    proto.update = function() {
        originalUpdate.call(this);
        // The core may spawn a new enemy/boss during originalUpdate. Raise the
        // popup layer after that spawn and before the next render frame.
        this.ensureDamagePopupLayerOnTop();
        this.updateDamagePopups(1 / 60);
    };

    proto.updateDamagePopups = function(dt) {
        if (!Array.isArray(this._ccDamagePopups) || !this._ccDamagePopupLayer) return;
        for (let i = this._ccDamagePopups.length - 1; i >= 0; i--) {
            const entry = this._ccDamagePopups[i];
            const sprite = entry && entry.sprite;
            if (!sprite) {
                this._ccDamagePopups.splice(i, 1);
                continue;
            }
            sprite._ccDamagePopupAge += dt;
            const progress = Math.min(1, sprite._ccDamagePopupAge / sprite._ccDamagePopupDuration);
            sprite.y = sprite._ccDamagePopupStartY - RISE_DISTANCE * progress;
            sprite.opacity = Math.max(0, Math.round(255 * Math.pow(1 - progress, 1.25)));
            if (progress >= 1) {
                if (sprite.parent) sprite.parent.removeChild(sprite);
                this._ccDamagePopups.splice(i, 1);
            }
        }
    };

    proto.clearDamagePopups = function() {
        if (this._ccDamagePopupLayer && Array.isArray(this._ccDamagePopups)) {
            for (const entry of this._ccDamagePopups) {
                if (entry && entry.sprite && entry.sprite.parent) entry.sprite.parent.removeChild(entry.sprite);
            }
        }
        this._ccDamagePopups = [];
    };

    const originalShowResult = proto.showResult;
    proto.showResult = function(title, message) {
        let retainedPopup = null;
        const isVictory = String(title || "").trim().toUpperCase() === "VICTORY";
        if (isVictory && Array.isArray(this._ccDamagePopups)) {
            // A lethal skill / projectile hit creates its popup before the core
            // evaluates victory. Retain only the newest still-visible popup so
            // the final hit remains visible without carrying a full history over
            // the result screen.
            for (const entry of this._ccDamagePopups) {
                const sprite = entry && entry.sprite;
                if (!sprite || sprite.parent !== this._ccDamagePopupLayer) continue;
                if (!(Number(sprite.opacity) > 0) ||
                    !(Number(sprite._ccDamagePopupAge) < Number(sprite._ccDamagePopupDuration))) continue;
                if (!retainedPopup ||
                    Number(sprite._ccDamagePopupSequence) >
                    Number(retainedPopup.sprite._ccDamagePopupSequence)) {
                    retainedPopup = entry;
                }
            }
        }

        if (retainedPopup) {
            for (const entry of this._ccDamagePopups) {
                if (entry === retainedPopup) continue;
                if (entry && entry.sprite && entry.sprite.parent) {
                    entry.sprite.parent.removeChild(entry.sprite);
                }
            }
            this._ccDamagePopups = [retainedPopup];
        } else {
            this.clearDamagePopups();
        }

        const result = originalShowResult.call(this, title, message);
        if (retainedPopup) {
            // The core adds the victory panel after the popup layer was created.
            // Move the layer above that panel so the final hit number remains
            // visible and continues its normal rise / fade lifecycle.
            this.ensureDamagePopupLayerOnTop();
        }
        return result;
    };

    const originalTerminate = proto.terminate;
    proto.terminate = function() {
        this.clearDamagePopups();
        if (typeof originalTerminate === "function") return originalTerminate.call(this);
    };

    // A small public descriptor makes the typed damage API easy for future
    // critical/status plugins to discover without coupling to popup internals.
    window.CC_DamagePopup = Object.freeze({
        version: "0.7.3",
        types: Object.freeze(["normal", "critical", "skill", "chain", "status"]),
        withType(scene, type, label, callback) {
            if (!scene || typeof scene.withDamagePopupType !== "function") return undefined;
            return scene.withDamagePopupType(type, label, callback);
        }
    });

    console.info(`[${PLUGIN_NAME}] v0.7.3 installed. Victory retains the final visible damage popup; defeat clears stale popups. Duration=${DURATION}s.`);
})();