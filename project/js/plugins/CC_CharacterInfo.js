/*:
 * @target MZ
 * @plugindesc v0.4.27 Character showcase displays RPG Maker Class and tactical role (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @param FinnPortrait
 * @text FINN Portrait
 * @type file
 * @dir img/cc/portraits/
 * @default
 *
 * @param RookPortrait
 * @text ROOK Portrait
 * @type file
 * @dir img/cc/portraits/
 * @default
 *
 * @param SeraPortrait
 * @text SERA Portrait
 * @type file
 * @dir img/cc/portraits/
 * @default
 *
 * @param MiraPortrait
 * @text MIRA Portrait
 * @type file
 * @dir img/cc/portraits/
 * @default
 * @help
 * CC_CharacterInfo.js
 * ---------------------------------------------------------------------------
 * VERSION 0.4.27 - RPG MAKER CLASS DISPLAY
 * - Display the database RPG Maker Class name in the character showcase badge.
 * - Keep the tactical role and melee / ranged behavior visible as secondary text.
 * - Preserve role-based badge colors, combat information and skill selection.
 * - Include Class identity in the panel refresh signature.
 * Requires CC_Prototype.js v0.9.9.0 or later to be loaded ABOVE this plugin in
 * Plugin Manager. Target engine: RPG Maker MZ 1.8.0.
 *
 * FEATURES
 * - Tapping an ally portrait in the bottom party card opens the right-side character information panel.
 * - The panel is kept above all unit sprites, including sprites raised by core selection/drag code.
 * - A high-opacity body prevents ally cards from bleeding through and obscuring text.
 * - Close with the panel's X, click/tap outside the panel, or press Cancel/Esc.
 * - Shows a large illustrated character showcase at the top of the panel.
 * - Portrait assets are optional and loaded from img/cc/portraits/. If an asset
 *   is not configured or available, a class-themed placeholder is displayed.
 * - Shows the RPG Maker Class name with its derived tactical role, plus live
 *   HP, ATK, base / equipment / effective maximum horizontal attack range,
 *   attack interval, skill, mana,
 *   cooldown, current target, formation/combat position, and active effects.
 * - No portrait assets are required; class badges are used until production art
 *   is added later.
 *
 * TARGETING SAFETY / INPUT PRIORITY
 * - This plugin does not alter damage, target selection, focus orders, dragging,
 *   range checks, Auto Battle, or Auto Skill logic.
 * - Battlefield ally clicks remain separate from profile inspection: they select
 *   an ally for movement / melee focus commands, but do not open the profile.
 *   A tap on the bottom card portrait opens the profile without arming battlefield targeting.
 * - The panel occupies the right-side overlay while open; battle simulation continues behind it.
 * - Clicking the panel body is consumed by the panel and cannot click through to
 *   the battlefield.
 * - Clicking the panel X closes only the panel; the selected ally remains armed
 *   for the existing enemy-target assignment interaction.
 * - Clicking outside the panel closes it and passes the click to the original
 *   battle input handler. Thus battlefield ally selection, enemy targeting, dragging,
 *   bottom skill buttons, Auto toggles, and exit retain their existing behavior.
 * - A drag still requires the original 10px movement threshold. A drag never
 *   opens the panel on release.
 * - Cancel/Esc closes the panel first. A subsequent Cancel/Esc exits battle as
 *   before.
 *
 * INSTALLATION
 * 1. Install/keep CC_Prototype.js enabled.
 * 2. Add CC_CharacterInfo.js BELOW CC_Prototype.js in Plugin Manager.
 * 3. Keep both plugins enabled.
 *
 * PORTRAIT CONFIGURATION
 * Define window.CC_CHARACTER_PORTRAITS before this plugin, for example:
 * window.CC_CHARACTER_PORTRAITS = { FINN: "FINN", ROOK: "ROOK", SERA: "SERA", MIRA: "MIRA" };
 * Then place the matching PNG files in img/cc/portraits/ (e.g. FINN.png).
 * A unit.portraitFile property overrides the name map. Portraits are cropped
 * with a cover fit; original images are not modified.
 *
 * The panel is an optional UI extension. Disabling/removing this plugin leaves
 * the battle engine and its targeting system unchanged.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_CharacterInfo";
    const pluginParams = window.PluginManager && typeof PluginManager.parameters === "function"
        ? PluginManager.parameters(PLUGIN_NAME) : {};
    const portraitParamMap = {
        FINN: pluginParams.FinnPortrait || "",
        ROOK: pluginParams.RookPortrait || "",
        SERA: pluginParams.SeraPortrait || "",
        MIRA: pluginParams.MiraPortrait || ""
    };
    const SceneClass = window.Scene_CCPrototype;
    if (!SceneClass || !SceneClass.prototype) {
        console.error(`[${PLUGIN_NAME}] CC_Prototype.js must be loaded before CC_CharacterInfo.js.`);
        return;
    }

    const proto = SceneClass.prototype;
    if (proto._ccCharacterInfoInstalled) return;
    proto._ccCharacterInfoInstalled = true;

    const originalCreate = proto.create;
    const originalUpdate = proto.update;
    const originalPointerInput = proto.updatePointerInput;

    proto.create = function() {
        originalCreate.call(this);
        this.createCharacterInfoPanel();
    };

    proto.update = function() {
        originalUpdate.call(this);
        this.updateCharacterInfoPanel();
    };

    // Character inspection is launched from the bottom ally portrait only.
    // Battlefield sprites remain available for selection / drag / focus commands
    // and never open the profile just because they were tapped.
    proto.updatePointerInput = function() {
        if (this.handleCharacterInfoPointerInput()) return;

        if (TouchInput.isTriggered() && Array.isArray(this._allyCards)) {
            const card = this._allyCards.find(entry => entry.unit && entry.unit.alive &&
                this.pointInRect(TouchInput.x, TouchInput.y, entry.portraitRect));
            if (card) {
                if (typeof this.clearSelectedPlayer === "function") this.clearSelectedPlayer();
                this.openCharacterInfoPanel(card.unit);
                return;
            }
        }

        originalPointerInput.call(this);
    };

    proto.createCharacterInfoPanel = function() {
        this._ccInfoPanelOpen = false;
        this._ccInfoUnit = null;
        this._ccInfoSignature = "";
        this._ccInfoPanelWidth = Math.max(280, Math.min(328, Math.round(Graphics.width * 0.256)));
        this._ccInfoPanelTop = 92;
        this._ccInfoPanelHeight = Math.max(390, Graphics.height - 282);
        this._ccInfoPanelTargetX = Graphics.width;

        const dimBitmap = new Bitmap(Graphics.width, Graphics.height);
        dimBitmap.fillRect(0, 0, Graphics.width, Graphics.height, "rgba(0, 0, 0, 0.22)");
        this._ccInfoDimSprite = new Sprite(dimBitmap);
        this._ccInfoDimSprite.opacity = 0;
        this._ccInfoDimSprite.visible = false;
        this.addChild(this._ccInfoDimSprite);

        const panelBitmap = new Bitmap(this._ccInfoPanelWidth, this._ccInfoPanelHeight);
        this._ccInfoPanelBitmap = panelBitmap;
        this._ccInfoPanelSprite = new Sprite(panelBitmap);
        this._ccInfoPanelSprite.x = Graphics.width + 4;
        this._ccInfoPanelSprite.y = this._ccInfoPanelTop;
        this._ccInfoPanelSprite.visible = false;
        this._ccInfoCloseLocalRect = {
            x: this._ccInfoPanelWidth - 48,
            y: 10,
            width: 36,
            height: 36
        };
        this.drawCharacterInfoPanelBase();
        this.addChild(this._ccInfoPanelSprite);
    };

    proto.drawCharacterInfoPanelBase = function() {
        const bitmap = this._ccInfoPanelBitmap;
        if (!bitmap) return;
        const w = this._ccInfoPanelWidth;
        const h = this._ccInfoPanelHeight;
        bitmap.clear();
        bitmap.fillRect(0, 0, w, h, "rgba(11, 21, 32, 0.96)");

        // Illustrated showcase header. The portrait is composited into the panel
        // bitmap so it remains below all text and above the dark panel backing.
        const heroH = Math.min(Math.round(196 * h / 576), Math.round(h * 0.36));
        const inset = 8;
        const heroW = w - inset * 2;
        bitmap.fillRect(inset, 0, heroW, heroH, "#21384a");
        this.drawCharacterPortraitIntoPanel(bitmap, this._ccInfoUnit, {
            x: inset, y: 0, width: heroW, height: heroH
        });

        // Soft lower fade keeps the character name readable over any artwork.
        const fadeStart = Math.round(heroH * 0.53);
        const fadeHeight = heroH - fadeStart;
        for (let i = 0; i < 12; i++) {
            const t = i / 11;
            const alpha = 0.05 + t * 0.78;
            const y = fadeStart + Math.floor(fadeHeight * i / 12);
            const rowH = Math.ceil(fadeHeight / 12) + 1;
            bitmap.fillRect(inset, y, heroW, rowH, `rgba(5, 13, 22, ${alpha.toFixed(3)})`);
        }

        // Subtle frame and class marker.
        bitmap.fillRect(0, 0, 2, h, "rgba(216, 182, 111, 0.92)");
        bitmap.fillRect(2, 0, 6, h, "rgba(216, 182, 111, 0.46)");
        bitmap.fillRect(inset, heroH - 2, heroW, 2, "rgba(216, 182, 111, 0.72)");

        const unit = this._ccInfoUnit;
        const classColors = {
            WARRIOR: "#a94c56", KNIGHT: "#a1844e", ARCHER: "#397b9b", MAGE: "#76549c"
        };
        const classColor = unit ? (classColors[unit.className] || "#526777") : "#526777";
        const displayClassName = unit
            ? String(unit.databaseClassName || unit.className || "UNKNOWN") : "ALLY";
        bitmap.fillRect(18, 12, 136, 24, "rgba(7, 17, 27, 0.82)");
        bitmap.fillRect(18, 12, 3, 24, classColor);
        bitmap.fontSize = displayClassName.length > 15 ? 9 : (displayClassName.length > 11 ? 10 : 12);
        bitmap.textColor = "#ffffff";
        bitmap.drawText(displayClassName, 27, 13, 122, 21, "left");

        const close = this._ccInfoCloseLocalRect;
        bitmap.fillRect(close.x, close.y, close.width, close.height, "rgba(7, 17, 27, 0.82)");
        bitmap.fillRect(close.x, close.y, close.width, 2, "rgba(216, 182, 111, 0.85)");
        bitmap.fontSize = 25;
        bitmap.textColor = "#ffffff";
        bitmap.drawText("×", close.x, close.y - 2, close.width, close.height + 2, "center");

        if (unit) {
            bitmap.fontSize = 24;
            bitmap.textColor = "#ffffff";
            bitmap.drawText(String(unit.name || "ALLY"), 20, heroH - 57, w - 40, 31, "left");
            bitmap.fontSize = 12;
            bitmap.textColor = "#d3e0e8";
            const role = unit.role === "melee" ? "MELEE / FRONTLINE" : "RANGED / BACKLINE";
            const levelText = Number.isFinite(Number(unit.level)) ? `  ·  LV ${Number(unit.level)}` : "";
            bitmap.drawText(`${unit.className || "UNKNOWN"}  ·  ${role}${levelText}`,
                20, heroH - 28, w - 40, 19, "left");
        } else {
            bitmap.fontSize = 12;
            bitmap.textColor = "#ffffff";
            bitmap.drawText("CHARACTER SHOWCASE", 20, heroH - 28, w - 40, 19, "left");
        }

        // Section separators for the existing lower information layout.
        const sectionY = [246, 356, 436].map(value => Math.round(value * h / 576));
        for (const y of sectionY) bitmap.fillRect(18, y, w - 36, 1, "#344a5a");
    };

    proto.characterInfoPortraitFile = function(unit) {
        if (!unit) return "";
        const direct = typeof unit.portraitFile === "string" ? unit.portraitFile : "";
        const key = String(unit.name || "").trim().toUpperCase();
        const map = window.CC_CHARACTER_PORTRAITS && typeof window.CC_CHARACTER_PORTRAITS === "object"
            ? window.CC_CHARACTER_PORTRAITS : {};
        const configured = direct || map[key] || portraitParamMap[key] || "";
        // Only accept a filename token, not a path. All portraits live in the
        // dedicated project folder to keep asset loading predictable.
        return String(configured).replace(/\.png$/i, "").replace(/[^a-z0-9_-]/gi, "");
    };

    proto.drawCharacterPortraitIntoPanel = function(targetBitmap, unit, rect) {
        if (!unit || !window.ImageManager || typeof ImageManager.loadBitmap !== "function") {
            this.drawCharacterPortraitPlaceholder(targetBitmap, unit, rect);
            return;
        }
        const file = this.characterInfoPortraitFile(unit);
        if (!file) {
            this.drawCharacterPortraitPlaceholder(targetBitmap, unit, rect);
            return;
        }
        const cacheKey = `img/cc/portraits/${file}`;
        const source = ImageManager.loadBitmap("img/cc/portraits/", file);
        if (!source || (typeof source.isError === "function" && source.isError())) {
            this.drawCharacterPortraitPlaceholder(targetBitmap, unit, rect);
            return;
        }
        if (typeof source.isReady === "function" && source.isReady()) {
            this.blitCharacterPortraitCover(targetBitmap, source, rect);
            return;
        }
        this.drawCharacterPortraitPlaceholder(targetBitmap, unit, rect);
        this._ccInfoPortraitPending = this._ccInfoPortraitPending || {};
        if (!this._ccInfoPortraitPending[cacheKey] && typeof source.addLoadListener === "function") {
            this._ccInfoPortraitPending[cacheKey] = true;
            source.addLoadListener(() => {
                delete this._ccInfoPortraitPending[cacheKey];
                if (!this._ccInfoPanelOpen || this._ccInfoUnit !== unit) return;
                this._ccInfoSignature = "";
                this.refreshCharacterInfoPanel(true);
            });
        }
    };

    proto.blitCharacterPortraitCover = function(targetBitmap, source, rect) {
        if (!targetBitmap || !source || typeof targetBitmap.blt !== "function" ||
            !source.width || !source.height) return;
        const scale = Math.max(rect.width / source.width, rect.height / source.height);
        const cropW = Math.min(source.width, rect.width / scale);
        const cropH = Math.min(source.height, rect.height / scale);
        const cropX = Math.max(0, (source.width - cropW) / 2);
        // Slightly favor the upper part of portrait art so faces remain visible.
        const cropY = Math.max(0, (source.height - cropH) * 0.34);
        targetBitmap.blt(source, cropX, cropY, cropW, cropH,
            rect.x, rect.y, rect.width, rect.height);
    };

    proto.drawCharacterPortraitPlaceholder = function(bitmap, unit, rect) {
        const classColors = {
            WARRIOR: "#53313a", KNIGHT: "#574a32", ARCHER: "#244d63", MAGE: "#49365e"
        };
        const color = unit ? (classColors[unit.className] || "#304453") : "#304453";
        bitmap.fillRect(rect.x, rect.y, rect.width, rect.height, color);
        // Layered geometric light gives the empty portrait slot a deliberate
        // illustrated-card appearance until the user's character art is added.
        bitmap.fillRect(rect.x + rect.width - 92, rect.y + 12, 64, rect.height - 24, "rgba(255,255,255,0.035)");
        bitmap.fillRect(rect.x + 18, rect.y + 26, 2, rect.height - 52, "rgba(255,255,255,0.12)");
        bitmap.fontSize = 12;
        bitmap.textColor = "rgba(240, 247, 252, 0.58)";
        bitmap.drawText("PORTRAIT ART", rect.x + 20, rect.y + 70, rect.width - 40, 24, "center");
        bitmap.fontSize = 11;
        bitmap.textColor = "rgba(240, 247, 252, 0.38)";
        bitmap.drawText("ADD CHARACTER IMAGE", rect.x + 20, rect.y + 94, rect.width - 40, 20, "center");
    };

    proto.characterInfoPlayerAt = function(x, y) {
        if (!Array.isArray(this._players)) return null;
        return this._players
            .filter(unit => {
                const halfWidth = Math.max(40, 56 * (unit.sprite ? unit.sprite.scale.x : 1));
                return unit.alive && Math.abs(x - unit.x) <= halfWidth && Math.abs(y - unit.y) <= 40;
            })
            .sort((a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))[0] || null;
    };

    proto.openCharacterInfoPanel = function(unit) {
        if (!unit || !unit.alive || !this._ccInfoPanelSprite) return;
        this._ccInfoUnit = unit;
        this._ccInfoPanelOpen = true;
        this._ccInfoSignature = "";
        this._ccInfoPanelSprite.visible = true;
        this._ccInfoDimSprite.visible = true;
        this.refreshCharacterInfoPanel(true);
        this.keepCharacterInfoPanelOnTop();
    };

    proto.closeCharacterInfoPanel = function() {
        this._ccInfoPanelOpen = false;
        // Deliberately do not clear _selectedPlayer. The original flow allows
        // the player to close this panel and then tap an enemy to assign focus.
    };

    proto.handleCharacterInfoPointerInput = function() {
        const panel = this._ccInfoPanelSprite;
        if (!panel || !panel.visible) return false;

        const panelStillOnscreen = panel.x < Graphics.width - 1;
        const panelActive = this._ccInfoPanelOpen || panelStillOnscreen;
        if (!panelActive) return false;

        if (Input.isTriggered("cancel") || TouchInput.isCancelled()) {
            this.closeCharacterInfoPanel();
            return true;
        }

        if (!TouchInput.isTriggered()) return false;

        const px = TouchInput.x;
        const py = TouchInput.y;
        const panelLeft = panel.x;
        const panelTop = this._ccInfoPanelTop;
        const panelRight = panelLeft + this._ccInfoPanelWidth;
        const panelBottom = panelTop + this._ccInfoPanelHeight;
        const insidePanel = px >= panelLeft && px <= panelRight &&
            py >= panelTop && py <= panelBottom;

        if (!insidePanel) {
            // Outside clicks intentionally fall through to the original battle
            // handler. This preserves ally selection, melee focus assignment,
            // dragging, skills, Auto toggles, and exit commands.
            this.closeCharacterInfoPanel();
            return false;
        }

        const close = this._ccInfoCloseLocalRect;
        const closeRect = {
            x: panelLeft + close.x,
            y: panelTop + close.y,
            width: close.width,
            height: close.height
        };
        if (this.pointInRect(px, py, closeRect)) {
            this.closeCharacterInfoPanel();
        }
        // Any click within the panel is consumed. The click never reaches the
        // enemy/ally hit tests and cannot accidentally issue a target command.
        return true;
    };

    proto.characterInfoTarget = function(unit) {
        if (!unit) return null;
        const candidates = [unit.manualTargetEnemy, unit.autoPursuitEnemy, unit.autoRangedTargetEnemy];
        for (const enemy of candidates) {
            if (enemy && enemy.active && enemy.alive) return enemy;
        }
        if (typeof this.enemiesInPlayerRange === "function") {
            const inRange = this.enemiesInPlayerRange(unit);
            if (inRange && inRange.length) return inRange[0];
        }
        return null;
    };

    proto.characterInfoBehavior = function(unit) {
        if (!unit || !unit.alive) return "DEFEATED";
        if (unit.autoEvading) return "EVADING AOE";
        if (unit.manualTargetEnemy && unit.manualTargetEnemy.active && unit.manualTargetEnemy.alive) return "MANUAL FOCUS";
        if (unit.manualReturnToFormation) return "RETURNING TO FORMATION";
        if (unit.autoPursuitEnemy && unit.autoPursuitEnemy.active && unit.autoPursuitEnemy.alive) return "AUTO PURSUIT";
        if (unit.autoRangedTargetEnemy && unit.autoRangedTargetEnemy.active && unit.autoRangedTargetEnemy.alive) return "TRACKING TARGET";
        if (unit.autoOverrideTimer > 0) return "PLAYER OVERRIDE";
        if (this._autoBattle) {
            const strategy = this._autoStrategy === "aggressive" ? "AGGRESSIVE" : "BALANCED";
            return `AUTO ${strategy}`;
        }
        return this._autoSkill ? "MANUAL / AUTO SKILL" : "MANUAL CONTROL";
    };

    proto.characterInfoPosition = function(unit) {
        const row = typeof this.nearestPlayerLane === "function"
            ? this.nearestPlayerLane(unit.y) : (Number.isFinite(unit.lane) ? unit.lane : unit.row || 0);
        const rowText = `ROW ${row + 1}`;
        if (this._layout && unit.x < this._layout.splitX) return `ADVANCED · ${rowText}`;
        return `${rowText} · COL ${(unit.col || 0) + 1}`;
    };

    proto.characterInfoSignature = function(unit) {
        const target = this.characterInfoTarget(unit);
        const config = this.skillConfig ? this.skillConfig(unit.className) : null;
        return [
            unit.name, unit.className, unit.databaseClassId, unit.databaseClassName,
            unit.databaseClassRole, this.characterInfoPortraitFile(unit), unit.alive, Math.ceil(unit.hp), unit.maxHp,
            unit.damage, unit.baseRangeCells, unit.rangeBonusCells,
            unit.range, unit.rangeCells, unit.interval,
            Number(unit.skillCooldown || 0).toFixed(1), Number(unit.guardTimer || 0).toFixed(1),
            Number(unit.damageBoostTimer || 0).toFixed(1), Number(unit.autoOverrideTimer || 0).toFixed(1),
            unit.autoEvading, unit.manualReturnToFormation, this.characterInfoBehavior(unit),
            this.characterInfoPosition(unit), target ? target.name : "NO TARGET",
            this._mana, this._manaMax, config ? config.name : "NO SKILL", this._autoBattle, this._autoSkill, this._autoStrategy
        ].join("|");
    };

    proto.refreshCharacterInfoPanel = function(force) {
        const unit = this._ccInfoUnit;
        const bitmap = this._ccInfoPanelBitmap;
        if (!unit || !bitmap) return;
        const signature = this.characterInfoSignature(unit);
        if (!force && signature === this._ccInfoSignature) return;
        this._ccInfoSignature = signature;
        this.drawCharacterInfoPanelBase();

        const w = this._ccInfoPanelWidth;
        const classColors = {
            WARRIOR: "#a94c56", KNIGHT: "#a1844e", ARCHER: "#397b9b", MAGE: "#76549c"
        };
        const classColor = classColors[unit.className] || "#526777";
        const target = this.characterInfoTarget(unit);
        const skill = this.skillConfig ? this.skillConfig(unit.className) : null;
        const hpRate = unit.maxHp > 0 ? Math.max(0, Math.min(1, unit.hp / unit.maxHp)) : 0;
        const role = unit.role === "melee" ? "MELEE / FRONTLINE" : "RANGED / BACKLINE";
        const formatRangeCells = value => String(Number(Number(value).toFixed(2)));
        const hasCellRange = Number.isFinite(Number(unit.rangeCells)) && unit.role !== "melee";
        const baseRangeCells = Number.isFinite(Number(unit.baseRangeCells))
            ? Number(unit.baseRangeCells) : Number(unit.rangeCells || 0);
        const rangeBonusCells = Number.isFinite(Number(unit.rangeBonusCells))
            ? Number(unit.rangeBonusCells) : 0;
        const effectiveRangeCells = Number.isFinite(Number(unit.rangeCells))
            ? Number(unit.rangeCells) : baseRangeCells + rangeBonusCells;
        const rangeText = hasCellRange
            ? `${formatRangeCells(effectiveRangeCells)} CELLS` : "MELEE";
        const rangeBreakdown = hasCellRange
            ? `BASE ${formatRangeCells(baseRangeCells)}  ·  GEAR ${rangeBonusCells >= 0 ? "+" : ""}${formatRangeCells(rangeBonusCells)}`
            : "FIXED MELEE REACH";
        const attackText = `${Number(unit.interval || 0).toFixed(2)}s INTERVAL`;
        const position = this.characterInfoPosition(unit);
        const behavior = this.characterInfoBehavior(unit);
        const mana = Number(this._mana || 0);
        const manaMax = Number(this._manaMax || 8);

        // Scale vertical positions with the panel height so the module remains
        // readable in both the project's 1280x720 layout and smaller test views.
        const sy = value => Math.round(value * this._ccInfoPanelHeight / 576);

        // Live HP below the illustrated character showcase.
        bitmap.fontSize = 13;
        bitmap.textColor = "#eaf2f7";
        bitmap.drawText(`HP  ${Math.max(0, Math.ceil(unit.hp))} / ${unit.maxHp}`, 20, sy(198), w - 40, sy(21), "left");
        bitmap.fillRect(20, sy(221), w - 40, Math.max(8, sy(10)), "#3a242c");
        bitmap.fillRect(20, sy(221), (w - 40) * hpRate, Math.max(8, sy(10)), "#62d18a");

        // Combat statistics (DEF remains omitted until it is a real live stat).
        bitmap.fontSize = 11;
        bitmap.textColor = "#8fa9b9";
        bitmap.drawText("ATTACK DAMAGE", 20, sy(252), 142, sy(18), "left");
        bitmap.drawText("MAX HORIZONTAL RANGE", 176, sy(252), w - 196, sy(18), "left");
        bitmap.fontSize = 22;
        bitmap.textColor = "#ffffff";
        bitmap.drawText(String(unit.damage || 0), 20, sy(272), 142, sy(30), "left");
        bitmap.fontSize = Math.min(16, Math.max(12, Math.round(w * 0.044)));
        bitmap.drawText(rangeText, 176, sy(272), w - 196, sy(27), "left");
        bitmap.fontSize = 10;
        bitmap.textColor = "#a9bdc9";
        bitmap.drawText(rangeBreakdown, 176, sy(300), w - 196, sy(14), "left");
        bitmap.fontSize = 11;
        bitmap.textColor = "#8fa9b9";
        bitmap.drawText("ATTACK INTERVAL", 20, sy(315), 142, sy(18), "left");
        bitmap.drawText("CURRENT POSITION", 176, sy(315), w - 196, sy(18), "left");
        bitmap.fontSize = 15;
        bitmap.textColor = "#eaf2f7";
        bitmap.drawText(attackText, 20, sy(333), 142, sy(18), "left");
        bitmap.drawText(position, 176, sy(333), w - 196, sy(18), "left");

        // Skill and universal mana retain their existing information and logic.
        bitmap.fontSize = 11;
        bitmap.textColor = "#8fa9b9";
        bitmap.drawText("CHARACTER SKILL", 20, sy(363), w - 40, sy(18), "left");
        bitmap.fontSize = 18;
        bitmap.textColor = "#ffe4a0";
        bitmap.drawText(skill ? skill.name : "NO SKILL", 20, sy(382), w - 40, sy(28), "left");
        bitmap.fontSize = 13;
        bitmap.textColor = "#eaf2f7";
        let skillState = "UNAVAILABLE";
        if (!unit.alive) skillState = "UNIT DEFEATED";
        else if (unit.skillCooldown > 0) skillState = `COOLDOWN ${Number(unit.skillCooldown).toFixed(1)}s`;
        else if (skill && mana < skill.cost) skillState = `NEED ${skill.cost} MANA`;
        else if (skill && unit.className !== "KNIGHT" && this.hasSkillTarget && !this.hasSkillTarget(unit)) skillState = "NO VALID TARGET";
        else if (skill) skillState = "READY";
        bitmap.drawText(`COST ${skill ? skill.cost : 0}  ·  MANA ${mana}/${manaMax}  ·  ${skillState}`,
            20, sy(412), w - 40, sy(22), "left");

        // Target and status.
        bitmap.fontSize = 11;
        bitmap.textColor = "#8fa9b9";
        bitmap.drawText("CURRENT TARGET", 20, sy(448), w - 40, sy(18), "left");
        bitmap.fontSize = 16;
        bitmap.textColor = target ? "#ffe28a" : "#c5d1d9";
        bitmap.drawText(target ? target.name : "NO TARGET", 20, sy(467), w - 40, sy(24), "left");
        bitmap.fontSize = 11;
        bitmap.textColor = "#8fa9b9";
        bitmap.drawText("COMBAT BEHAVIOR", 20, sy(497), w - 40, sy(18), "left");
        bitmap.fontSize = 14;
        bitmap.textColor = "#eaf2f7";
        bitmap.drawText(behavior, 20, sy(515), w - 40, sy(20), "left");

        const effects = [];
        if (unit.guardTimer > 0) effects.push(`GUARD ${Number(unit.guardTimer).toFixed(1)}s`);
        if (unit.damageBoostTimer > 0) effects.push(`POWER ${Number(unit.damageBoostTimer).toFixed(1)}s`);
        if (unit.autoEvading) effects.push("AOE EVASION");
        bitmap.fontSize = 11;
        bitmap.textColor = effects.length ? "#9be0b0" : "#8fa9b9";
        bitmap.drawText(effects.length ? effects.join("  ·  ") : "ACTIVE EFFECTS: NONE",
            20, sy(548), w - 40, sy(20), "left");
    };

    // The core selection/drag system may call selectedPlayerSpriteToTop(),
    // and refreshUnitSprite() may replace a sprite at its previous display-list
    // index. Either operation can place an ally sprite above this panel. Keep
    // the dimmer directly below the panel and the panel itself at the top of
    // the scene every visible frame. This is a display-order fix only; it does
    // not modify pointer routing, selection, focus targets, or combat logic.
    proto.keepCharacterInfoPanelOnTop = function() {
        const panel = this._ccInfoPanelSprite;
        if (!panel || !panel.visible || !Array.isArray(this.children)) return;

        const moveChildToIndex = (child, targetIndex) => {
            if (!child) return;
            const currentIndex = typeof this.getChildIndex === "function"
                ? this.getChildIndex(child) : this.children.indexOf(child);
            if (currentIndex < 0 || currentIndex === targetIndex) return;
            if (typeof this.setChildIndex === "function") {
                this.setChildIndex(child, targetIndex);
            } else if (typeof this.removeChild === "function" && typeof this.addChild === "function") {
                this.removeChild(child);
                this.addChild(child);
            }
        };

        // First move the panel to the final display-list slot, then put the
        // dimmer immediately below it. This ordering is robust even if the core
        // adds/replaces another sprite after the panel was created.
        moveChildToIndex(panel, this.children.length - 1);
        const dim = this._ccInfoDimSprite;
        if (dim && dim.visible && this.children.includes(dim)) {
            moveChildToIndex(dim, Math.max(0, this.children.length - 2));
        }
    };

    proto.updateCharacterInfoPanel = function() {
        const panel = this._ccInfoPanelSprite;
        if (!panel) return;
        // Never let the inspection panel cover the victory/defeat result layer.
        if (this._result) {
            this._ccInfoPanelOpen = false;
            panel.visible = false;
            if (this._ccInfoDimSprite) {
                this._ccInfoDimSprite.opacity = 0;
                this._ccInfoDimSprite.visible = false;
            }
            return;
        }
        if (this._ccInfoPanelOpen && (!this._ccInfoUnit || !this._ccInfoUnit.alive)) {
            const wasSelected = this._ccInfoUnit;
            this.closeCharacterInfoPanel();
            if (wasSelected && this._selectedPlayer === wasSelected && !wasSelected.alive && this.clearSelectedPlayer) {
                this.clearSelectedPlayer();
            }
        }
        if (this._ccInfoPanelOpen && this._ccInfoUnit) this.refreshCharacterInfoPanel(false);

        const targetX = this._ccInfoPanelOpen
            ? Graphics.width - this._ccInfoPanelWidth
            : Graphics.width + 4;
        const dx = targetX - panel.x;
        panel.x = Math.abs(dx) < 0.6 ? targetX : panel.x + dx * 0.24;
        panel.visible = this._ccInfoPanelOpen || panel.x < Graphics.width - 0.6;

        // Keep the battlefield only lightly dimmed. The panel itself is translucent.
        const targetOpacity = this._ccInfoPanelOpen ? 56 : 0;
        const opacityDelta = targetOpacity - this._ccInfoDimSprite.opacity;
        this._ccInfoDimSprite.opacity = Math.abs(opacityDelta) < 1
            ? targetOpacity : this._ccInfoDimSprite.opacity + opacityDelta * 0.28;
        this._ccInfoDimSprite.visible = this._ccInfoPanelOpen || this._ccInfoDimSprite.opacity > 1;

        if (!this._ccInfoPanelOpen && panel.x >= Graphics.width + 3.4) {
            panel.visible = false;
            this._ccInfoDimSprite.visible = false;
            this._ccInfoUnit = null;
        }

        // The core may have raised the selected ally above all other sprites
        // earlier in this same frame. Reassert the inspection panel's visual
        // priority after the core update has completed.
        this.keepCharacterInfoPanelOnTop();
    };

    console.log(`[${PLUGIN_NAME}] Installed v0.4.27. Character inspection displays the RPG Maker Class and derived tactical role; battle targeting remains unchanged.`);
})();