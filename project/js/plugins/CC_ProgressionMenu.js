/*:
 * @target MZ
 * @plugindesc v0.2.0 Displays skill progression as a connected rank tree in Menu > Skills (RPG Maker MZ 1.8.0).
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
 * VERSION 0.2.0 - VISUAL SKILL AND PASSIVE RANK TREE
 *
 * Adds a Progression category to Menu > Skills. It lists the distinct Actor
 * IDs configured in CC_DatabaseBridge, with the same Class Note role priority
 * and slot-role fallback used by the custom battle integration.
 *
 * The screen displays skills and passive ranks as connected branches. Each
 * circle is one rank. Completed ranks are green, the next rank is gold when
 * affordable (muted when points are insufficient), and future ranks are
 * locked. Select a node to inspect its current and next effect; press OK on
 * the immediate next rank to purchase it. Purchases use CC_SkillProgression
 * and are saved on the selected Game_Actor.
 *
 * Controls:
 * - Menu > Skills > Progression.
 * - Choose an Actor on the left and press OK.
 * - Move through the connected skill / passive rank nodes and press OK on
 *   the immediate next rank to purchase it.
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
    const VERSION = "0.2.0";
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
        this._info = null; this._data = null; this._entry = null; this.refresh();
    };
    Window_CCProgressionDetail.prototype.setContext = function(info, data, entry) {
        this._info = info; this._data = data; this._entry = entry; this.refresh();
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
        const lines = []; let current = "";
        for (const word of words) {
            const candidate = current ? current + " " + word : word;
            if (current && this.textWidth(candidate) > width) { lines.push(current); current = word; }
            else current = candidate;
        }
        if (current) lines.push(current);
        for (let i = 0; i < Math.min(lines.length, maxLines); i++) {
            this.drawText(lines[i], x, y + i * this.lineHeight(), width, "left");
        }
    };
    Window_CCProgressionDetail.prototype.refresh = function() {
        this.contents.clear();
        const e = this._entry, info = this._info, data = this._data;
        if (!e || !info || !data) {
            this.changeTextColor(window.ColorManager.systemColor());
            this.drawText("UPGRADE DETAILS", 8, 0, this.contentsWidth() - 16, "left");
            this.resetTextColor();
            this.drawText("Select a rank node in the tree.", 8, this.lineHeight() * 2,
                this.contentsWidth() - 16, "left");
            return;
        }
        const line = this.lineHeight(), skill = e.type === "skill";
        const description = skill ? (skillDescriptions[e.key] || "Improves this custom battle skill.")
            : (passiveDescriptions[e.key] || "Improves this Actor's battle statistics.");
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText(skill ? e.name : e.name + " PASSIVE", 8, 0, this.contentsWidth() - 16, "left");
        this.resetTextColor();
        this.drawText(skill ? info.role + " SKILL" : "PASSIVE STAT", 8, line, this.contentsWidth() - 16, "left");
        this.drawWrappedText(description, 8, line * 3, this.contentsWidth() - 16, 3);

        const currentRank = skill ? e.level : e.rank;
        const targetRank = e.targetRank;
        const current = skill
            ? (e.kind === "guard" ? (50 + (currentRank - 1) * 5) + "% Guard damage reduction"
                : signedPercent((currentRank - 1) * 10, false) + " direct skill damage bonus")
            : signedPercent(e.totalPercent, e.key === "def") + " " + e.suffix;
        const target = skill
            ? (e.kind === "guard" ? (50 + (targetRank - 1) * 5) + "% Guard damage reduction"
                : signedPercent((targetRank - 1) * 10, false) + " direct skill damage bonus")
            : signedPercent(targetRank * e.perRankPercent, e.key === "def") + " " + e.suffix;
        this.drawLabel("CURRENT EFFECT", current, line * 7);
        this.drawLabel("SELECTED NODE", target, line * 9);

        let status;
        if (targetRank <= currentRank) status = "ALREADY UNLOCKED";
        else if (targetRank > currentRank + 1) status = "LOCKED — UNLOCK RANK " + (currentRank + 1) + " FIRST";
        else if (data.unspentSkillPoints < e.cost) status = "NEED " + e.cost + " SKILL POINT";
        else status = "COST: " + e.cost + " SKILL POINT — PRESS OK TO UNLOCK";
        this.changeTextColor(targetRank <= currentRank
            ? window.ColorManager.powerUpColor() : window.ColorManager.systemColor());
        this.drawText(status, 8, line * 11, this.contentsWidth() - 16, "left");
        this.resetTextColor();
    };

    function Window_CCProgressionTree() { this.initialize(...arguments); }
    Window_CCProgressionTree.prototype = Object.create(window.Window_Selectable.prototype);
    Window_CCProgressionTree.prototype.constructor = Window_CCProgressionTree;
    Window_CCProgressionTree.prototype.initialize = function(rect, scene) {
        this._scene = scene; this._info = null; this._data = null; this._nodes = [];
        window.Window_Selectable.prototype.initialize.call(this, rect);
        this.refresh(); this.select(-1); this.deactivate();
    };
    Window_CCProgressionTree.prototype.maxCols = function() { return 1; };
    Window_CCProgressionTree.prototype.maxItems = function() { return this._nodes.length; };
    Window_CCProgressionTree.prototype.maxPageRows = function() { return Math.max(1, this.maxItems()); };
    Window_CCProgressionTree.prototype.itemRect = function(index) {
        const node = this._nodes[index];
        if (!node) return new window.Rectangle(0, 0, 0, 0);
        const step = node.type === "skill" ? node.targetRank - 1 : node.targetRank;
        return new window.Rectangle(116 + step * 48, node.rowY - 19, 38, 38);
    };
    Window_CCProgressionTree.prototype.setActorData = function(info, data, selectedIndex) {
        this._info = info; this._data = data; this._nodes = [];
        const skills = data && data.skills || [];
        for (let row = 0; row < skills.length; row++) {
            const skill = skills[row];
            for (let rank = 1; rank <= skill.maxLevel; rank++) {
                this._nodes.push(Object.assign({}, skill, {
                    type: "skill", currentRank: skill.level, targetRank: rank,
                    rowIndex: row, rowY: 44 + row * 48
                }));
            }
        }
        const passives = data && data.passives || [];
        for (let row = 0; row < passives.length; row++) {
            const passive = passives[row];
            for (let rank = 0; rank <= passive.maxRank; rank++) {
                this._nodes.push(Object.assign({}, passive, {
                    type: "passive", currentRank: passive.rank, targetRank: rank,
                    rowIndex: row, rowY: 232 + row * 48
                }));
            }
        }
        this.refresh();
        let index = Number.isInteger(selectedIndex) ? selectedIndex : -1;
        if (index < 0 || index >= this.maxItems()) {
            index = this._nodes.findIndex(node => node.targetRank === node.currentRank + 1);
        }
        if (index < 0 && this.maxItems() > 0) index = 0;
        this.select(this.maxItems() > 0 ? index : -1);
        this.updateHelp();
    };
    Window_CCProgressionTree.prototype.currentEntry = function() {
        return this._nodes[this.index()] || null;
    };
    Window_CCProgressionTree.prototype.rowKey = function(node) {
        return node ? node.type + ":" + node.rowIndex : "";
    };
    Window_CCProgressionTree.prototype.nodeStep = function(node) {
        return node ? (node.type === "skill" ? node.targetRank - 1 : node.targetRank) : 0;
    };
    Window_CCProgressionTree.prototype.moveHorizontal = function(delta) {
        const current = this.currentEntry();
        if (!current) return;
        const wantedStep = this.nodeStep(current) + delta;
        const index = this._nodes.findIndex(node =>
            this.rowKey(node) === this.rowKey(current) && this.nodeStep(node) === wantedStep
        );
        if (index >= 0) this.select(index);
    };
    Window_CCProgressionTree.prototype.moveVertical = function(delta) {
        const current = this.currentEntry();
        if (!current) return;
        const rows = [];
        const seen = new Set();
        for (const node of this._nodes) {
            const key = this.rowKey(node);
            if (!seen.has(key)) { seen.add(key); rows.push(key); }
        }
        const rowIndex = rows.indexOf(this.rowKey(current));
        const targetRow = rows[rowIndex + delta];
        if (!targetRow) return;
        const step = this.nodeStep(current);
        let bestIndex = -1;
        let bestDistance = Infinity;
        for (let i = 0; i < this._nodes.length; i++) {
            const node = this._nodes[i];
            if (this.rowKey(node) !== targetRow) continue;
            const distance = Math.abs(this.nodeStep(node) - step);
            if (distance < bestDistance) {
                bestDistance = distance;
                bestIndex = i;
            }
        }
        if (bestIndex >= 0) this.select(bestIndex);
    };
    Window_CCProgressionTree.prototype.cursorLeft = function() { this.moveHorizontal(-1); };
    Window_CCProgressionTree.prototype.cursorRight = function() { this.moveHorizontal(1); };
    Window_CCProgressionTree.prototype.cursorUp = function() { this.moveVertical(-1); };
    Window_CCProgressionTree.prototype.cursorDown = function() { this.moveVertical(1); };

    Window_CCProgressionTree.prototype.drawCircle = function(x, y, radius, color) {
        if (this.contents && typeof this.contents.drawCircle === "function") {
            this.contents.drawCircle(x, y, radius, color);
        } else if (this.contents) {
            this.contents.fillRect(x - radius, y - radius, radius * 2, radius * 2, color);
        }
    };
    Window_CCProgressionTree.prototype.drawTreeRowLabel = function(node) {
        this.contents.fontSize = node.name.length > 11 ? 10 : 11;
        this.changeTextColor(window.ColorManager.normalColor());
        this.drawText(node.name, 8, node.rowY - 10, 94, 20, "left");
        this.resetTextColor();
    };
    Window_CCProgressionTree.prototype.drawTreeBackground = function() {
        const bitmap = this.contents, nodes = this._nodes;
        const skillRows = [], passiveRows = [], seen = new Set();
        for (const node of nodes) {
            const key = node.type + ":" + node.rowIndex;
            if (seen.has(key)) continue;
            seen.add(key);
            (node.type === "skill" ? skillRows : passiveRows).push(node);
        }
        bitmap.fontSize = 13;
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText("ACTIVE SKILLS", 8, 4, this.contentsWidth() - 16, 20, "left");
        this.drawText("PASSIVE STATS", 8, 193, this.contentsWidth() - 16, 20, "left");
        this.resetTextColor();
        const rows = skillRows.concat(passiveRows);
        if (!rows.length) return;
        const trunkX = 99;
        bitmap.fillRect(trunkX - 1, rows[0].rowY, 2, Math.max(1, rows[rows.length - 1].rowY - rows[0].rowY), "#536c7d");
        for (const row of rows) {
            const count = row.type === "skill" ? row.maxLevel : row.maxRank + 1;
            bitmap.fillRect(trunkX, row.rowY - 1, 36, 2, "#536c7d");
            const start = 135, end = 135 + (count - 1) * 48;
            if (end > start) bitmap.fillRect(start, row.rowY - 1, end - start, 2, "#40596a");
            this.drawTreeRowLabel(row);
        }
        this.drawCircle(trunkX, Math.round((rows[0].rowY + rows[rows.length - 1].rowY) / 2), 7, "#c9a65e");
        bitmap.fontSize = 9;
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText("GREEN: UNLOCKED     GOLD: NEXT RANK     GRAY: LOCKED",
            8, 420, this.contentsWidth() - 16, 16, "center");
        this.resetTextColor();
    };
    Window_CCProgressionTree.prototype.drawItem = function(index) {
        const node = this._nodes[index];
        if (!node) return;
        const rect = this.itemRect(index);
        const cx = rect.x + rect.width / 2, cy = rect.y + rect.height / 2;
        const complete = node.targetRank <= node.currentRank;
        const next = node.targetRank === node.currentRank + 1;
        const affordable = this._data && this._data.unspentSkillPoints >= node.cost;
        let fill = "#263744", ring = "#536a79";
        if (complete) { fill = "#477d68"; ring = "#9ac9ad"; }
        else if (next && affordable) { fill = "#b78f4c"; ring = "#f2d69c"; }
        else if (next) { fill = "#607484"; ring = "#a4b6c1"; }
        this.drawCircle(cx, cy, 16, "#08131d");
        this.drawCircle(cx, cy, 13, ring);
        this.drawCircle(cx, cy, 10, fill);
        this.contents.fontSize = 12;
        this.changeTextColor("#ffffff");
        this.drawText(String(node.targetRank), rect.x, rect.y + 7, rect.width, 20, "center");
        this.resetTextColor();
    };
    Window_CCProgressionTree.prototype.refresh = function() {
        if (!this.contents) return;
        this.contents.clear();
        this.drawTreeBackground();
        this.drawAllItems();
    };
    Window_CCProgressionTree.prototype.updateHelp = function() {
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
        const actorW = Math.floor(totalW * 0.19);
        const detailW = Math.floor(totalW * 0.29);
        const treeW = totalW - actorW - detailW - gap * 2;

        this._detailWindow = new Window_CCProgressionDetail(new window.Rectangle(
            actorW + gap + treeW + gap, contentY, detailW, contentH
        ));
        this.addWindow(this._detailWindow);

        this._treeWindow = new Window_CCProgressionTree(new window.Rectangle(
            actorW + gap, contentY, treeW, contentH
        ), this);
        this._treeWindow.setHandler("ok", this.onUpgradeOk.bind(this));
        this._treeWindow.setHandler("cancel", this.onTreeCancel.bind(this));
        this.addWindow(this._treeWindow);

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
        this._treeWindow.setActorData(this._selectedInfo, this._selectedData);
        this._actorWindow.deactivate();
        this._treeWindow.activate();
        this._helpWindow.setText("Select an upgrade and press OK to spend 1 skill point.");
    };
    Scene_CCProgression.prototype.onTreeCancel = function() {
        this._treeWindow.deactivate();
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
        this._treeWindow.setActorData(this._selectedInfo, this._selectedData, index);
    };
    Scene_CCProgression.prototype.onUpgradeOk = function() {
        const info = this._selectedInfo;
        const entry = this._treeWindow.currentEntry();
        const data = this._selectedData;
        if (!info || !entry || !data) return this._treeWindow.activate();

        const currentRank = entry.type === "skill" ? entry.level : entry.rank;
        if (entry.targetRank <= currentRank) {
            window.SoundManager.playBuzzer();
            this._helpWindow.setText("This rank is already unlocked.");
            return this._treeWindow.activate();
        }
        if (entry.targetRank > currentRank + 1) {
            window.SoundManager.playBuzzer();
            this._helpWindow.setText("Unlock the previous rank first.");
            return this._treeWindow.activate();
        }
        if (data.unspentSkillPoints < entry.cost) {
            window.SoundManager.playBuzzer();
            this._helpWindow.setText("Not enough skill points. Gain a character level to earn another point.");
            return this._treeWindow.activate();
        }

        const success = entry.type === "skill"
            ? PROGRESSION.upgradeSkill(info.actorId, entry.key, info.role)
            : PROGRESSION.upgradePassive(info.actorId, entry.key);
        if (!success) {
            window.SoundManager.playBuzzer();
            this._helpWindow.setText("Upgrade could not be purchased. Check the Actor's progression data.");
            return this._treeWindow.activate();
        }

        window.SoundManager.playUseItem();
        const index = this._treeWindow.index();
        this.refreshSelectedActor(index);
        this._helpWindow.setText(entry.name + " rank " + entry.targetRank + " unlocked. One skill point spent.");
        this._treeWindow.activate();
    };

    window.Window_CCProgressionActorList = Window_CCProgressionActorList;
    window.Window_CCProgressionStatus = Window_CCProgressionStatus;
    window.Window_CCProgressionTree = Window_CCProgressionTree;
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
        ". Added connected skill and passive rank branches to Menu > Skills.");
})();