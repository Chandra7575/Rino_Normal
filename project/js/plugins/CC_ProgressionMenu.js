/*:
 * @target MZ
 * @plugindesc v0.1.0 Adds an out-of-battle progression category to Menu > Skills (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @param CommandName
 * @text Skills Menu Category Name
 * @type string
 * @default Progression
 * @desc Name of the extra category shown in Menu > Skills.
 *
 * @help
 * CC_ProgressionMenu.js
 * ---------------------------------------------------------------------------
 * VERSION 0.1.0 - OUT-OF-BATTLE SKILL PROGRESSION MENU
 *
 * Adds a Progression category to Menu > Skills. It lists the distinct Actor
 * IDs configured in CC_DatabaseBridge, with the same Class Note role priority
 * and slot-role fallback used by the custom battle integration.
 *
 * The screen displays skill levels, passive ranks, points, current effects and
 * next-rank effects. Purchases use CC_SkillProgression and are saved on the
 * selected Game_Actor. Custom battle stats read those values the next time
 * Scene_CCPrototype creates its players.
 *
 * Controls:
 * - Menu > Skills > Progression.
 * - Choose an Actor on the left and press OK.
 * - Choose a skill or passive and press OK to purchase.
 * - Cancel from the upgrade list returns to Actor selection.
 * - Cancel from Actor selection returns to Menu > Skills.
 *
 * Installation:
 * - Load after CC_SkillProgression.js v0.2.2 and CC_ProgressionUI.js v0.1.1.
 * - Optional plugin position 13. Keep plugin positions 1-12 unchanged.
 * - Existing in-battle Character Info > UPGRADE remains available.
 *
 * Target engine: RPG Maker MZ 1.8.0.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_ProgressionMenu";
    const VERSION = "0.1.0";
    const params = window.PluginManager ? window.PluginManager.parameters(PLUGIN_NAME) || {} : {};
    const COMMAND_NAME = String(params.CommandName || "Progression").trim() || "Progression";
    const PROGRESSION = window.CC_SkillProgression;
    const ROLE_ORDER = ["ARCHER", "KNIGHT", "MAGE", "WARRIOR"];
    const ROLE_KEYS = {
        ARCHER: "ArcherActorId",
        KNIGHT: "KnightActorId",
        MAGE: "MageActorId",
        WARRIOR: "WarriorActorId"
    };
    const VALID_ROLES = { ARCHER: true, KNIGHT: true, MAGE: true, WARRIOR: true };

    function versionAtLeast(actual, minimum) {
        const parse = value => String(value || "").split(".").map(part => {
            const n = Number(part);
            return Number.isInteger(n) && n >= 0 ? n : 0;
        });
        const a = parse(actual);
        const b = parse(minimum);
        for (let i = 0; i < Math.max(a.length, b.length); i++) {
            if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
        }
        return true;
    }

    if (!PROGRESSION || !versionAtLeast(PROGRESSION.version, "0.2.2") ||
        typeof PROGRESSION.getActorData !== "function" ||
        typeof PROGRESSION.upgradeSkill !== "function" ||
        typeof PROGRESSION.upgradePassive !== "function") {
        console.error("[" + PLUGIN_NAME + "] CC_SkillProgression.js v0.2.2 or later must load first.");
        return;
    }
    if (!window.Window_SkillType || !window.Scene_Skill || !window.Scene_MenuBase ||
        !window.Window_Command || !window.Window_Base || !window.Window_Selectable ||
        !window.Window_Help) {
        console.error("[" + PLUGIN_NAME + "] Required RPG Maker MZ menu classes are unavailable.");
        return;
    }

    function bridgeParameters() {
        const manager = window.PluginManager;
        return manager && typeof manager.parameters === "function"
            ? manager.parameters("CC_DatabaseBridge") || {} : {};
    }

    function isBridgeEnabled(p) {
        const value = p.EnableDatabaseBridge;
        return value === undefined || !/^(?:false|0|off|no)$/i.test(String(value).trim());
    }

    function classRole(actor) {
        if (!actor) return "";
        const classId = Number(actor._classId) ||
            (typeof actor.classId === "function" ? Number(actor.classId()) : 0);
        const data = window.$dataClasses && window.$dataClasses[classId];
        const note = data && typeof data.note === "string" ? data.note : "";
        const match = note.match(/<CCBattleRole\s*:\s*([A-Z0-9_]+)\s*>/i);
        const role = match ? String(match[1] || "").trim().toUpperCase() : "";
        return VALID_ROLES[role] ? role : "";
    }

    function collectActorInfos() {
        const p = bridgeParameters();
        if (!isBridgeEnabled(p) || !window.$gameActors ||
            typeof window.$gameActors.actor !== "function") return [];

        const defaults = { ARCHER: 1, KNIGHT: 0, MAGE: 4, WARRIOR: 2 };
        const seen = new Set();
        const infos = [];
        for (const fallbackRole of ROLE_ORDER) {
            const raw = p[ROLE_KEYS[fallbackRole]] === undefined
                ? defaults[fallbackRole] : p[ROLE_KEYS[fallbackRole]];
            const actorId = Math.floor(Number(raw) || 0);
            if (actorId <= 0 || seen.has(actorId)) continue;
            seen.add(actorId);
            const actor = window.$gameActors.actor(actorId);
            if (!actor) continue;
            const role = classRole(actor) || fallbackRole;
            if (!VALID_ROLES[role]) continue;
            const currentClass = actor.currentClass && actor.currentClass();
            infos.push({
                actorId,
                actor,
                name: typeof actor.name === "function" ? actor.name() : "Actor " + actorId,
                className: currentClass ? currentClass.name : "",
                role
            });
        }
        return infos;
    }

    function dataFor(info) {
        return info ? PROGRESSION.getActorData(info.actorId, info.role) : null;
    }

    function signedPercent(value, negative) {
        const n = Math.max(0, Math.round(Number(value) || 0));
        return n === 0 ? "0%" : (negative ? "-" : "+") + n + "%";
    }

    const skillDescriptions = {
        warriorPowerSlash: "Direct melee attack. Each skill level adds 10% of its configured base damage.",
        knightGuard: "Reduces incoming damage for nearby allies. Each level adds 5 percentage points of Guard reduction.",
        archerVolley: "Damages every enemy in Archer attack range. Skill levels increase configured base damage.",
        archerPiercingShot: "Focused single-target piercing attack. Skill levels increase configured base damage.",
        archerArrowStorm: "Damages enemies clustered near the primary target. Skill levels increase configured base damage.",
        mageNova: "Magical area attack around the selected target. Skill levels increase configured base damage."
    };
    const passiveDescriptions = {
        hp: "Increases maximum HP by 5% per rank.",
        atk: "Increases basic attack damage and direct skill damage by 5% per rank.",
        def: "Reduces direct incoming damage by 3% per rank. Poison and Burn ticks are excluded.",
        spd: "Improves basic attack cadence by 5% per rank. Battlefield movement speed is unchanged."
    };

    function Window_CCProgressionActorList() { this.initialize(...arguments); }
    Window_CCProgressionActorList.prototype = Object.create(window.Window_Command.prototype);
    Window_CCProgressionActorList.prototype.constructor = Window_CCProgressionActorList;
    Window_CCProgressionActorList.prototype.initialize = function(rect, infos) {
        this._infos = infos || [];
        window.Window_Command.prototype.initialize.call(this, rect);
    };
    Window_CCProgressionActorList.prototype.maxCols = function() { return 1; };
    Window_CCProgressionActorList.prototype.makeCommandList = function() {
        for (const info of this._infos) this.addCommand(info.name, "actor", true, info);
    };
    Window_CCProgressionActorList.prototype.currentEntry = function() {
        const item = this._list && this._list[this.index()];
        return item ? item.ext : null;
    };
    Window_CCProgressionActorList.prototype.drawItem = function(index) {
        const info = this._infos[index];
        if (!info) return;
        const r = this.itemLineRect(index);
        this.resetTextColor();
        this.drawText(info.name, r.x, r.y, r.width - 86, "left");
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText(info.role, r.x + r.width - 82, r.y, 76, "right");
        this.resetTextColor();
    };

    function Window_CCProgressionStatus() { this.initialize(...arguments); }
    Window_CCProgressionStatus.prototype = Object.create(window.Window_Base.prototype);
    Window_CCProgressionStatus.prototype.constructor = Window_CCProgressionStatus;
    Window_CCProgressionStatus.prototype.initialize = function(rect) {
        window.Window_Base.prototype.initialize.call(this, rect);
        this._info = null;
        this._data = null;
        this.refresh();
    };
    Window_CCProgressionStatus.prototype.setData = function(info, data) {
        this._info = info;
        this._data = data;
        this.refresh();
    };
    Window_CCProgressionStatus.prototype.refresh = function() {
        this.contents.clear();
        if (!this._info || !this._data) {
            this.drawText("Select an Actor to view progression.", 8, 0, this.contentsWidth() - 16, "left");
            return;
        }
        const info = this._info;
        const data = this._data;
        const w = this.contentsWidth();
        const y2 = this.lineHeight();
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText(info.name, 8, 0, Math.floor(w * 0.24), "left");
        this.resetTextColor();
        this.drawText((info.className || "Class") + " / " + info.role,
            Math.floor(w * 0.25), 0, Math.floor(w * 0.28), "left");
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText("LEVEL", Math.floor(w * 0.56), 0, 58, "left");
        this.resetTextColor();
        this.drawText(String(data.level), Math.floor(w * 0.56) + 54, 0, 34, "left");

        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText("AVAILABLE POINTS", 8, y2, 150, "left");
        this.resetTextColor();
        this.drawText(String(data.unspentSkillPoints), 156, y2, 42, "left");
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText("LIFETIME EARNED", Math.floor(w * 0.25), y2, 145, "left");
        this.resetTextColor();
        this.drawText(String(data.totalSkillPointsEarned), Math.floor(w * 0.25) + 148, y2, 48, "left");
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText("COST", Math.floor(w * 0.56), y2, 48, "left");
        this.resetTextColor();
        this.drawText("1 point per upgrade", Math.floor(w * 0.56) + 48, y2,
            w - Math.floor(w * 0.56) - 56, "left");
    };

    function Window_CCProgressionDetail() { this.initialize(...arguments); }
    Window_CCProgressionDetail.prototype = Object.create(window.Window_Base.prototype);
    Window_CCProgressionDetail.prototype.constructor = Window_CCProgressionDetail;
    Window_CCProgressionDetail.prototype.initialize = function(rect) {
        window.Window_Base.prototype.initialize.call(this, rect);
        this._info = null;
        this._data = null;
        this._entry = null;
        this.refresh();
    };
    Window_CCProgressionDetail.prototype.setContext = function(info, data, entry) {
        this._info = info;
        this._data = data;
        this._entry = entry;
        this.refresh();
    };
    Window_CCProgressionDetail.prototype.drawLabel = function(label, value, y) {
        const line = this.lineHeight();
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText(label, 8, y, this.contentsWidth() - 16, "left");
        this.resetTextColor();
        this.drawText(value, 8, y + line, this.contentsWidth() - 16, "left");
    };
    Window_CCProgressionDetail.prototype.drawWrappedText = function(text, x, y, width, maxLines) {
        const words = String(text || "").split(/\s+/);
        const lines = [];
        let current = "";
        for (const word of words) {
            const candidate = current ? current + " " + word : word;
            if (current && this.textWidth(candidate) > width) {
                lines.push(current);
                current = word;
            } else current = candidate;
        }
        if (current) lines.push(current);
        const count = Math.min(lines.length, maxLines);
        for (let i = 0; i < count; i++) {
            this.drawText(lines[i], x, y + i * this.lineHeight(), width, "left");
        }
    };
    Window_CCProgressionDetail.prototype.refresh = function() {
        this.contents.clear();
        const e = this._entry;
        const info = this._info;
        const data = this._data;
        if (!e || !info || !data) {
            this.changeTextColor(window.ColorManager.systemColor());
            this.drawText("UPGRADE DETAILS", 8, 0, this.contentsWidth() - 16, "left");
            this.resetTextColor();
            this.drawText("Select a skill or passive stat.", 8, this.lineHeight() * 2,
                this.contentsWidth() - 16, "left");
            return;
        }

        const line = this.lineHeight();
        const isSkill = e.type === "skill";
        const description = isSkill ? (skillDescriptions[e.key] || "Improves this custom battle skill.")
            : (passiveDescriptions[e.key] || "Improves this Actor's battle statistics.");
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText(isSkill ? e.name : e.name + " PASSIVE", 8, 0, this.contentsWidth() - 16, "left");
        this.resetTextColor();
        this.drawText(isSkill ? info.role + " SKILL" : "PASSIVE STAT",
            8, line, this.contentsWidth() - 16, "left");
        this.drawWrappedText(description, 8, line * 3, this.contentsWidth() - 16, 3);

        let current;
        let next;
        let maxed;
        if (isSkill) {
            maxed = e.level >= e.maxLevel;
            current = e.kind === "guard"
                ? (50 + (e.level - 1) * 5) + "% Guard damage reduction"
                : signedPercent(e.bonusPercent, false) + " direct skill damage bonus";
            next = maxed ? "Already at maximum level."
                : (e.kind === "guard"
                    ? (50 + e.level * 5) + "% Guard damage reduction"
                    : signedPercent(e.level * 10, false) + " direct skill damage bonus");
        } else {
            maxed = e.rank >= e.maxRank;
            current = signedPercent(e.totalPercent, e.key === "def") + " " + e.suffix;
            next = maxed ? "Already at maximum rank."
                : signedPercent((e.rank + 1) * e.perRankPercent, e.key === "def") + " " + e.suffix;
        }
        this.drawLabel("CURRENT EFFECT", current, line * 7);
        this.drawLabel("NEXT UPGRADE", next, line * 9);

        const affordable = data.unspentSkillPoints >= e.cost;
        const status = maxed ? "MAXIMUM RANK REACHED"
            : (!affordable ? "NEED " + e.cost + " SKILL POINT"
                : "COST: " + e.cost + " SKILL POINT — PRESS OK TO UPGRADE");
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText(status, 8, line * 12, this.contentsWidth() - 16, "left");
        this.resetTextColor();
    };

    function Window_CCProgressionList() { this.initialize(...arguments); }
    Window_CCProgressionList.prototype = Object.create(window.Window_Command.prototype);
    Window_CCProgressionList.prototype.constructor = Window_CCProgressionList;
    Window_CCProgressionList.prototype.initialize = function(rect, scene) {
        this._scene = scene;
        this._data = null;
        window.Window_Command.prototype.initialize.call(this, rect);
    };
    Window_CCProgressionList.prototype.maxCols = function() { return 1; };
    Window_CCProgressionList.prototype.makeCommandList = function() {
        if (!this._data) return;
        for (const skill of this._data.skills || []) {
            this.addCommand(skill.name, "purchase", true, Object.assign({ type: "skill" }, skill));
        }
        for (const passive of this._data.passives || []) {
            this.addCommand(passive.name, "purchase", true, Object.assign({ type: "passive" }, passive));
        }
    };
    Window_CCProgressionList.prototype.setActorData = function(data, index) {
        this._data = data;
        this.refresh();
        const last = Math.max(0, this.maxItems() - 1);
        const selected = Number.isInteger(index) ? Math.max(0, Math.min(last, index)) : 0;
        this.select(this.maxItems() ? selected : -1);
        this.updateHelp();
    };
    Window_CCProgressionList.prototype.currentEntry = function() {
        const item = this._list && this._list[this.index()];
        return item ? item.ext : null;
    };
    Window_CCProgressionList.prototype.drawItem = function(index) {
        const item = this._list && this._list[index];
        const e = item ? item.ext : null;
        if (!e) return;
        const r = this.itemLineRect(index);
        const value = e.type === "skill" ? "LV " + e.level + "/" + e.maxLevel
            : "RANK " + e.rank + "/" + e.maxRank;
        const cost = (e.type === "skill" ? e.level >= e.maxLevel : e.rank >= e.maxRank)
            ? "MAX" : String(e.cost) + " PT";
        this.resetTextColor();
        this.drawText(e.name, r.x, r.y, Math.max(80, r.width - 155), "left");
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText(value, r.x + r.width - 145, r.y, 86, "right");
        this.resetTextColor();
        this.drawText(cost, r.x + r.width - 55, r.y, 50, "right");
    };
    Window_CCProgressionList.prototype.updateHelp = function() {
        if (this._scene && typeof this._scene.updateProgressionDetail === "function") {
            this._scene.updateProgressionDetail(this.currentEntry());
        }
    };

    function Scene_CCProgression() { this.initialize(...arguments); }
    Scene_CCProgression.prototype = Object.create(window.Scene_MenuBase.prototype);
    Scene_CCProgression.prototype.constructor = Scene_CCProgression;
    Scene_CCProgression._initialActorId = 0;
    Scene_CCProgression.setInitialActorId = function(actorId) {
        this._initialActorId = Math.floor(Number(actorId) || 0);
    };
    Scene_CCProgression.prototype.initialize = function() {
        window.Scene_MenuBase.prototype.initialize.call(this);
        this._infos = [];
        this._selectedInfo = null;
        this._selectedData = null;
    };
    Scene_CCProgression.prototype.create = function() {
        window.Scene_MenuBase.prototype.create.call(this);
        this.createHelpWindow();
        this._infos = collectActorInfos();

        const top = this.mainAreaTop();
        const height = this.mainAreaHeight();
        const statusHeight = Math.min(this.calcWindowHeight(2, false), Math.floor(height * 0.22));
        this._statusWindow = new Window_CCProgressionStatus(
            new window.Rectangle(0, top, window.Graphics.boxWidth, statusHeight)
        );
        this.addWindow(this._statusWindow);

        const contentY = top + statusHeight;
        const contentH = Math.max(1, height - statusHeight);
        const gap = 8;
        const totalW = window.Graphics.boxWidth;
        const actorW = Math.floor(totalW * 0.23);
        const listW = Math.floor(totalW * 0.38);
        const detailW = totalW - actorW - listW - gap * 2;

        this._detailWindow = new Window_CCProgressionDetail(new window.Rectangle(
            actorW + gap + listW + gap, contentY, detailW, contentH
        ));
        this.addWindow(this._detailWindow);

        this._listWindow = new Window_CCProgressionList(new window.Rectangle(
            actorW + gap, contentY, listW, contentH
        ), this);
        this._listWindow.setHandler("ok", this.onUpgradeOk.bind(this));
        this._listWindow.setHandler("cancel", this.onListCancel.bind(this));
        this.addWindow(this._listWindow);

        this._actorWindow = new Window_CCProgressionActorList(new window.Rectangle(
            0, contentY, actorW, contentH
        ), this._infos);
        this._actorWindow.setHandler("ok", this.onActorOk.bind(this));
        this._actorWindow.setHandler("cancel", this.popScene.bind(this));
        this.addWindow(this._actorWindow);

        if (!this._infos.length) {
            this._helpWindow.setText("No Database Bridge Actors are assigned. Check CC_DatabaseBridge parameters.");
            this._actorWindow.deactivate();
            return;
        }

        const requestedId = Scene_CCProgression._initialActorId;
        Scene_CCProgression._initialActorId = 0;
        let index = this._infos.findIndex(info => info.actorId === requestedId);
        if (index < 0) index = 0;
        this._actorWindow.select(index);
        this._actorWindow.activate();
        this._helpWindow.setText("Choose an Actor on the left, then select a skill or passive to upgrade.");
    };
    Scene_CCProgression.prototype.onActorOk = function() {
        const info = this._actorWindow.currentEntry();
        if (!info) return this._actorWindow.activate();
        this._selectedInfo = info;
        this._selectedData = dataFor(info);
        this._statusWindow.setData(info, this._selectedData);
        this._listWindow.setActorData(this._selectedData, 0);
        this._actorWindow.deactivate();
        this._listWindow.activate();
        this._helpWindow.setText("Select an upgrade and press OK to spend 1 skill point.");
    };
    Scene_CCProgression.prototype.onListCancel = function() {
        this._listWindow.deactivate();
        this._actorWindow.activate();
        this._helpWindow.setText("Choose an Actor. Cancel returns to the Skills menu.");
    };
    Scene_CCProgression.prototype.updateProgressionDetail = function(entry) {
        this._detailWindow.setContext(this._selectedInfo, this._selectedData, entry);
    };
    Scene_CCProgression.prototype.refreshSelectedActor = function(index) {
        if (!this._selectedInfo) return;
        this._selectedData = dataFor(this._selectedInfo);
        this._statusWindow.setData(this._selectedInfo, this._selectedData);
        this._listWindow.setActorData(this._selectedData, index);
    };
    Scene_CCProgression.prototype.onUpgradeOk = function() {
        const info = this._selectedInfo;
        const entry = this._listWindow.currentEntry();
        const data = this._selectedData;
        if (!info || !entry || !data) return this._listWindow.activate();

        const maxed = entry.type === "skill"
            ? entry.level >= entry.maxLevel : entry.rank >= entry.maxRank;
        if (maxed || data.unspentSkillPoints < entry.cost) {
            window.SoundManager.playBuzzer();
            this._helpWindow.setText(maxed
                ? "This upgrade is already at maximum."
                : "Not enough skill points. Gain a character level to earn another point.");
            return this._listWindow.activate();
        }

        const success = entry.type === "skill"
            ? PROGRESSION.upgradeSkill(info.actorId, entry.key, info.role)
            : PROGRESSION.upgradePassive(info.actorId, entry.key);
        if (!success) {
            window.SoundManager.playBuzzer();
            this._helpWindow.setText("Upgrade could not be purchased. Check the Actor's progression data.");
            return this._listWindow.activate();
        }

        window.SoundManager.playUseItem();
        const index = this._listWindow.index();
        this.refreshSelectedActor(index);
        this._helpWindow.setText(entry.name + " upgraded. One skill point spent.");
        this._listWindow.activate();
    };

    window.Window_CCProgressionActorList = Window_CCProgressionActorList;
    window.Window_CCProgressionStatus = Window_CCProgressionStatus;
    window.Window_CCProgressionList = Window_CCProgressionList;
    window.Window_CCProgressionDetail = Window_CCProgressionDetail;
    window.Scene_CCProgression = Scene_CCProgression;
    window.CC_ProgressionMenu = Object.freeze({ version: VERSION, commandName: COMMAND_NAME });

    const skillTypeProto = window.Window_SkillType.prototype;
    if (!skillTypeProto._ccProgressionMenuCommandInstalled) {
        const originalMakeCommandList = skillTypeProto.makeCommandList;
        skillTypeProto.makeCommandList = function() {
            originalMakeCommandList.apply(this, arguments);
            if (collectActorInfos().length > 0) this.addCommand(COMMAND_NAME, "ccProgression", true);
        };
        const originalSkillTypeUpdate = skillTypeProto.update;
        skillTypeProto.update = function() {
            if (this.currentSymbol && this.currentSymbol() === "ccProgression") {
                window.Window_Command.prototype.update.call(this);
            } else {
                originalSkillTypeUpdate.apply(this, arguments);
            }
        };
        Object.defineProperty(skillTypeProto, "_ccProgressionMenuCommandInstalled", {
            value: true, configurable: false, enumerable: false
        });
    }

    const skillSceneProto = window.Scene_Skill.prototype;
    if (!skillSceneProto._ccProgressionMenuHandlerInstalled) {
        const originalCreateSkillTypeWindow = skillSceneProto.createSkillTypeWindow;
        skillSceneProto.createSkillTypeWindow = function() {
            originalCreateSkillTypeWindow.apply(this, arguments);
            this._skillTypeWindow.setHandler("ccProgression", this.commandCCProgression.bind(this));
        };
        const originalSkillTypeRect = skillSceneProto.skillTypeWindowRect;
        skillSceneProto.skillTypeWindowRect = function() {
            const rect = originalSkillTypeRect.apply(this, arguments);
            const actor = this.actor && this.actor();
            const skillTypeCount = actor && typeof actor.skillTypes === "function"
                ? actor.skillTypes().length : 0;
            if (collectActorInfos().length > 0 && skillTypeCount >= 3) {
                rect.height = this.calcWindowHeight(Math.min(8, skillTypeCount + 1), true);
            }
            return rect;
        };
        skillSceneProto.commandCCProgression = function() {
            const infos = collectActorInfos();
            if (!infos.length) {
                window.SoundManager.playBuzzer();
                this._skillTypeWindow.activate();
                return;
            }
            const actor = this.actor();
            const currentId = actor && typeof actor.actorId === "function" ? actor.actorId() : 0;
            const initialId = infos.some(info => info.actorId === currentId) ? currentId : infos[0].actorId;
            Scene_CCProgression.setInitialActorId(initialId);
            this._skillTypeWindow.activate();
            window.SceneManager.push(Scene_CCProgression);
        };
        const originalStart = skillSceneProto.start;
        skillSceneProto.start = function() {
            originalStart.apply(this, arguments);
            if (this._skillTypeWindow && this._itemWindow &&
                !this._itemWindow.active && !this._skillTypeWindow.active) {
                this._skillTypeWindow.activate();
            }
        };
        Object.defineProperty(skillSceneProto, "_ccProgressionMenuHandlerInstalled", {
            value: true, configurable: false, enumerable: false
        });
    }

    console.info("[" + PLUGIN_NAME + "] Installed v" + VERSION +
        ". Added the " + COMMAND_NAME + " category to Menu > Skills.");
})();