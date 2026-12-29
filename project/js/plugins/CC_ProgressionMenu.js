/*:
 * @target MZ
 * @plugindesc v0.7.6 Displays Sacred Punish damage and personal barrier scaling (RPG Maker MZ 1.8.0).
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
 * VERSION 0.7.6 - SACRED PUNISH DAMAGE / SELF-BARRIER PROGRESSION DISPLAY
 * - Add the Sacred Punish description and show both its damage coefficient
 *   and self-barrier Max HP percentage at each Skill Level.
 * - Preserve the existing Protection 8% base barrier display and all other ranks.
 * ---------------------------------------------------------------------------
 * VERSION 0.7.5 - PROTECTION 8% BASE BARRIER DISPLAY
 * - Update Protection's base capacity from 2% to 8% of Shizuru's Max HP.
 * - Preserve +10% relative barrier potency per skill level and all other ranks.
 * ---------------------------------------------------------------------------
 * VERSION 0.7.3 - REMOVE RETIRED GUARD / ARCANE NOVA SKILL DESCRIPTIONS
 * - Keep the progression menu aligned with the active Actor-owned skill set.
 * - Preserve passive branches, purchases, save data and the tree layout.
 * ---------------------------------------------------------------------------
 * VERSION 0.7.2 - ACTOR SKILL BUFF PROGRESSION DESCRIPTIONS
 *
 * Adds a Progression category to Menu > Skills. It lists the distinct Actor
 * IDs configured in CC_DatabaseBridge, with the same Class Note role priority
 * and slot-role fallback used by the custom battle integration.
 *
 * The screen displays active skills and role-eligible passive ranks as connected branches.
 * All roles receive HP, ATK, DEF, DMG RES and SPD; WARRIOR / ARCHER / MAGE also
 * receive CRIT RATE and CRIT DAMAGE. The
 * tree uses the upper-right area; selecting a node by click, touch or keyboard
 * refreshes the bottom panel with owned effect, selected-rank effect, rank
 * improvement, next-rank effect, cost and availability. Completed ranks are green,
 * the next rank is gold when affordable (muted when points are insufficient),
 * and future ranks are locked. Press OK on the immediate next rank to open a
 * confirmation prompt. Points are spent only after choosing Confirm. Purchases
 * use CC_SkillProgression and are saved on the selected Game_Actor.
 *
 * Controls:
 * - Menu > Skills > Progression.
 * - Choose an Actor on the left and press OK.
 * - Move through the connected skill / passive rank nodes and press OK on
 *   the immediate next rank, then confirm or cancel the purchase.
 * - Scroll the tree with the mouse wheel or touch / drag when more branches
 *   exist than fit in the visible tree area.
 * - Cancel from the upgrade list returns to Actor selection.
 * - Cancel from Actor selection returns to Menu > Skills.
 *
 * Installation:
 * - Load after CC_SkillProgression.js v0.3.6 and CC_ProgressionUI.js v0.2.1.
 * - Optional plugin position 13. Keep plugin positions 1-12 unchanged.
 * - Existing in-battle Character Info > UPGRADE remains available.
 *
 * Target engine: RPG Maker MZ 1.8.0.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_ProgressionMenu";
    const VERSION = "0.7.6";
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
    const TREE_COLUMNS = 6;
    const TREE_ROW_HEIGHT = 60;
    const TREE_HEADER_HEIGHT = 40;
    // Keep the first node row below the fixed header and its bottom divider.
    const TREE_TOP_CENTER = 64;
    const PROTECTION_BASE_PERCENT = 8;
    const SACRED_PUNISH_BASE_ATK_MULTIPLIER = 2.2;
    const SACRED_PUNISH_BASE_BARRIER_PERCENT = 12;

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

    if (!PROGRESSION || !versionAtLeast(PROGRESSION.version, "0.3.4") ||
        typeof PROGRESSION.getActorData !== "function" ||
        typeof PROGRESSION.upgradeSkill !== "function" ||
        typeof PROGRESSION.upgradePassive !== "function") {
        console.error("[" + PLUGIN_NAME + "] CC_SkillProgression.js v0.3.4 or later must load first.");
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
        knightProtection: `Grants living allies within 150 tactical pixels a physical barrier for 12 seconds. Capacity starts at ${PROTECTION_BASE_PERCENT}% of Shizuru's Max HP and grows by 10% relative per level (11.2% at Level 5). Reapplication refreshes rather than stacks; magical hits and status ticks bypass it.`,
        knightSacredPunish: `Ultimate: deals ${SACRED_PUNISH_BASE_ATK_MULTIPLIER.toFixed(2)}x Effective ATK Physical damage to one enemy, then grants Shizuru a personal Physical barrier equal to ${SACRED_PUNISH_BASE_BARRIER_PERCENT}% of her Max HP for 10 seconds. Damage and barrier capacity both gain 10% relative potency per Skill Level. The barrier replaces her current barrier; Magic and status ticks bypass it.`,
        warriorPowerSlash: "Direct melee attack. Each skill level adds 10% of its configured base damage.",
        archerVolley: "Self-buff: raises Physical ATK and Physical Crit Rate. Each skill level increases both buff magnitudes by 10% of their base values.",
        archerArrowStorm: "Break Arrow: damages one enemy in front. Skill levels increase configured base damage.",
        archerPiercingShot: "Arrow Rain: damages every enemy in front range. Skill levels increase configured base damage.",
    };
    const passiveDescriptions = {
        hp: "Increases maximum HP by 1% per rank.",
        atk: "Increases basic attack damage and direct skill damage by 1% per rank.",
        def: "Increases RPG Maker database DEF rating by 1% per rank. DEF reduces direct damage through a diminishing-return formula.",
        dmgRes: "Reduces direct incoming damage by 1% per rank after DEF. Poison and Burn ticks are excluded.",
        spd: "Improves basic attack cadence by 1% per rank. Battlefield movement speed is unchanged.",
        critRate: "Adds 1 percentage point of critical chance per rank on top of the Critical Chance Plugin Manager setting.",
        critDamage: "Adds 0.02x to the critical damage multiplier per rank on top of the Critical Multiplier Plugin Manager setting."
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
        const segments = [
            { text: info.name, x: 8, width: Math.floor(w * 0.20), system: true },
            { text: (info.className || "Class") + " / " + info.role, x: Math.floor(w * 0.22), width: Math.floor(w * 0.27), system: false },
            { text: "LEVEL " + data.level, x: Math.floor(w * 0.51), width: Math.floor(w * 0.13), system: true },
            { text: "POINTS " + data.unspentSkillPoints, x: Math.floor(w * 0.66), width: Math.floor(w * 0.16), system: true },
            { text: "EARNED " + data.totalSkillPointsEarned, x: Math.floor(w * 0.84), width: w - Math.floor(w * 0.84) - 8, system: true }
        ];
        for (const segment of segments) {
            if (segment.system) this.changeTextColor(window.ColorManager.systemColor());
            else this.resetTextColor();
            this.drawText(segment.text, segment.x, 0, segment.width, "left");
        }
        this.resetTextColor();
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
        const line = this.lineHeight();
        if (!e || !info || !data) {
            this.changeTextColor(window.ColorManager.systemColor());
            this.drawText("SELECT A RANK", 8, 0, this.contentsWidth() - 16, "left");
            this.resetTextColor();
            this.drawText("Click, tap or focus any node to inspect its upgrade effect.",
                8, line, this.contentsWidth() - 16, "left");
            return;
        }

        const isSkill = e.type === "skill";
        const ownedRank = isSkill ? e.level : e.rank;
        const selectedRank = e.targetRank;
        const maxRank = isSkill ? e.maxLevel : e.maxRank;
        const width = this.contentsWidth();
        const half = Math.floor(width / 2);
        const third = Math.floor(width / 3);

        const passiveEffectAtRank = rank => {
            const amount = Math.max(0, rank * Number(e.perRankValue || e.perRankPercent || 0));
            const format = e.effectFormat || "percent";
            const sign = e.effectSign || "+";
            const label = e.effectLabel || "battle statistics";
            if (format === "multiplier") {
                return (amount > 0 ? sign + amount.toFixed(2) + "x" : "0.00x") + " " + label;
            }
            if (format === "points") {
                return (amount > 0 ? sign + Math.round(amount) + " pp" : "0 pp") + " " + label;
            }
            return (amount > 0 ? sign + Math.round(amount) + "%" : "0%") + " " + label;
        };
        const effectAtRank = (rank) => {
            if (!isSkill) {
                return "Rank " + rank + ": " + passiveEffectAtRank(rank);
            }
            if (e.kind === "guard") {
                const guard = Number(e.guardBaseReductionPercent || 50) +
                    Math.max(0, rank - 1) * Number(e.guardReductionPerLevelPercent || 5);
                return "Lv " + rank + ": " + guard + "% Guard reduction";
            }
            if (e.kind === "barrier") {
                const capacityPercent = PROTECTION_BASE_PERCENT * (1 + (rank - 1) * 0.10);
                return "Lv " + rank + ": " + capacityPercent.toFixed(2) +
                    "% of Shizuru MHP as barrier";
            }
            if (e.key === "knightSacredPunish") {
                const levelFactor = 1 + (rank - 1) * 0.10;
                const damageMultiplier = SACRED_PUNISH_BASE_ATK_MULTIPLIER * levelFactor;
                const barrierPercent = SACRED_PUNISH_BASE_BARRIER_PERCENT * levelFactor;
                return "Lv " + rank + ": " + damageMultiplier.toFixed(2) +
                    "x ATK + " + barrierPercent.toFixed(2) + "% Shizuru MHP barrier";
            }
            const bonus = Math.max(0, rank - 1) * Number(e.bonusPerLevelPercent || 10);
            if (e.kind === "buff") {
                return "Lv " + rank + ": " + (bonus > 0
                    ? "+" + bonus + "% base buff potency"
                    : "base buff potency (no bonus)");
            }
            return "Lv " + rank + ": " + (bonus > 0
                ? "+" + bonus + "% base skill damage"
                : "base skill damage (no bonus)");
        };
        const rankGain = () => {
            if (!isSkill) {
                if (selectedRank <= 0) return "BASE RANK · NO BONUS";
                return passiveEffectAtRank(1);
            }
            if (e.kind === "guard") {
                return selectedRank <= 1
                    ? "BASE GUARD · 50% REDUCTION"
                    : "+" + Number(e.guardReductionPerLevelPercent || 5) + " percentage points Guard";
            }
            if (e.kind === "barrier") {
                return selectedRank <= 1
                    ? "BASE BARRIER · " + PROTECTION_BASE_PERCENT + "% SHIZURU MHP"
                    : "+10% RELATIVE BARRIER POTENCY";
            }
            if (e.key === "knightSacredPunish") {
                return selectedRank <= 1
                    ? "BASE · 2.20x ATK + 12% MHP BARRIER"
                    : "+10% RELATIVE DAMAGE AND BARRIER";
            }
            if (e.kind === "buff") {
                return selectedRank <= 1
                    ? "BASE BUFF POTENCY · NO LEVEL BONUS"
                    : "+" + Number(e.bonusPerLevelPercent || 10) + "% base buff potency";
            }
            return selectedRank <= 1
                ? "BASE DAMAGE · NO LEVEL BONUS"
                : "+" + Number(e.bonusPerLevelPercent || 10) + "% base skill damage";
        };

        const title = isSkill
            ? e.name + " · SKILL LV " + selectedRank
            : e.name + " · PASSIVE RANK " + selectedRank;
        const description = isSkill
            ? (skillDescriptions[e.key] || "Improves this custom battle skill.")
            : (passiveDescriptions[e.key] || "Improves this Actor's battle statistics.");

        let status;
        let statusColor = "#a8bac5";
        let costText = "COST: —";
        if (selectedRank < ownedRank) {
            status = "ALREADY OWNED";
            statusColor = window.ColorManager.powerUpColor();
        } else if (selectedRank === ownedRank) {
            status = "CURRENTLY OWNED";
            statusColor = window.ColorManager.powerUpColor();
        } else if (selectedRank > ownedRank + 1) {
            status = "LOCKED · NEED RANK " + (ownedRank + 1);
            costText = "COST: 1 SP";
        } else if (data.unspentSkillPoints < e.cost) {
            status = "NEED " + e.cost + " SP";
            costText = "COST: " + e.cost + " SP";
        } else {
            status = "READY TO LEARN";
            statusColor = "#d6b66f";
            costText = "COST: " + e.cost + " SP";
        }

        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText(title, 8, 0, Math.floor(width * 0.66), "left");
        this.resetTextColor();
        this.drawText(isSkill ? info.role + " ACTIVE SKILL" : "PASSIVE STAT",
            Math.floor(width * 0.68), 0, Math.floor(width * 0.30), "right");

        this.drawWrappedText(description, 8, line, width - 16, 2);

        this.contents.fontSize = 18;
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText("OWNED: " + effectAtRank(ownedRank), 8, line * 3, half - 8, "left");
        this.drawText("SELECTED: " + effectAtRank(selectedRank), half, line * 3, half - 8, "left");
        this.resetTextColor();

        this.contents.fontSize = 16;
        this.changeTextColor(window.ColorManager.systemColor());
        this.drawText("GAIN: " + rankGain(), 8, line * 4, third - 8, "left");
        const nextText = selectedRank >= maxRank
            ? "NEXT: MAX RANK"
            : "NEXT: " + effectAtRank(selectedRank + 1);
        this.drawText(nextText, third, line * 4, third - 8, "left");
        this.changeTextColor(statusColor);
        this.drawText(costText + " · " + status, third * 2, line * 4,
            width - third * 2 - 8, "left");
        this.resetTextColor();
        this.resetFontSettings();
    };

    function nextStatusColor(status) {
        return status.indexOf("READY:") === 0 ? "#d6b66f" : "#a8bac5";
    }

    function Window_CCProgressionTree() { this.initialize(...arguments); }
    Window_CCProgressionTree.prototype = Object.create(window.Window_Selectable.prototype);
    Window_CCProgressionTree.prototype.constructor = Window_CCProgressionTree;
    Window_CCProgressionTree.prototype.initialize = function(rect, scene) {
        this._scene = scene;
        this._info = null;
        this._data = null;
        this._nodes = [];
        this._branchRows = [];
        this._fixedHeaderBitmap = null;
        this._fixedHeaderSprite = null;
        window.Window_Selectable.prototype.initialize.call(this, rect);
        this.createFixedHeader();
        this.refresh();
        this.select(-1);
        this.deactivate();
    };

    // One selectable row represents one branch; six columns represent ranks 0-5.
    // Skill branches use five cells and leave the sixth cell empty.
    Window_CCProgressionTree.prototype.maxCols = function() { return TREE_COLUMNS; };
    Window_CCProgressionTree.prototype.maxItems = function() { return this._nodes.length; };
    Window_CCProgressionTree.prototype.itemHeight = function() { return TREE_ROW_HEIGHT; };
    Window_CCProgressionTree.prototype.maxPageRows = function() {
        // The top header consumes vertical space before the first node row.
        // Count only complete node rows that fit below the header.
        const firstRowBottom = TREE_TOP_CENTER + 18;
        return Math.max(1,
            Math.floor((this.innerHeight - firstRowBottom) / TREE_ROW_HEIGHT) + 1
        );
    };
    Window_CCProgressionTree.prototype.overallHeight = function() {
        // Preserve the old 22px trailing margin after moving the tree down 24px.
        return this._branchRows.length * TREE_ROW_HEIGHT + TREE_TOP_CENTER - 20;
    };
    Window_CCProgressionTree.prototype.createFixedHeader = function() {
        if (!window.Bitmap || !window.Sprite) return;
        const bitmap = new window.Bitmap(Math.max(1, this.innerWidth), TREE_HEADER_HEIGHT);
        const sprite = new window.Sprite(bitmap);
        sprite.x = this.padding;
        sprite.y = this.padding;
        this._fixedHeaderBitmap = bitmap;
        this._fixedHeaderSprite = sprite;

        // Place the fixed header above scrollable contents but below scroll arrows.
        const arrowIndex = this.children.indexOf(this._downArrowSprite);
        if (arrowIndex >= 0 && typeof this.addChildAt === "function") {
            this.addChildAt(sprite, arrowIndex);
        } else {
            this.addChild(sprite);
        }
        this.refreshFixedHeader();
    };
    Window_CCProgressionTree.prototype.refreshFixedHeader = function() {
        const bitmap = this._fixedHeaderBitmap;
        if (!bitmap) return;
        bitmap.clear();
        bitmap.fillRect(0, 0, bitmap.width, TREE_HEADER_HEIGHT, "#101d27");
        bitmap.fillRect(0, TREE_HEADER_HEIGHT - 1, bitmap.width, 1, "#536d7d");
        bitmap.fontFace = window.$gameSystem &&
            typeof window.$gameSystem.mainFontFace === "function"
            ? window.$gameSystem.mainFontFace() : "GameFont";
        bitmap.outlineColor = "rgba(0, 0, 0, 0.75)";
        bitmap.outlineWidth = 3;

        bitmap.fontSize = 14;
        bitmap.textColor = "#d8c28d";
        bitmap.drawText("ACTIVE SKILLS", 8, 0, 150, TREE_HEADER_HEIGHT, "left");

        const legend = [
            { offset: 0, color: "#477d68", text: "UNLOCKED", width: 70 },
            { offset: 101, color: "#b78f4c", text: "NEXT", width: 35 },
            { offset: 174, color: "#748b9b", text: "NEED POINTS", width: 86 },
            { offset: 278, color: "#263744", text: "LOCKED", width: 54 }
        ];
        const systemColor = window.ColorManager &&
            typeof window.ColorManager.systemColor === "function"
            ? window.ColorManager.systemColor() : "#d8c28d";
        const availableWidth = Math.max(1, bitmap.width - 158);
        const legendScale = Math.min(1, availableWidth / 346);
        const legendWidth = 346 * legendScale;
        const legendX = Math.max(150, bitmap.width - 8 - legendWidth);
        bitmap.fontSize = Math.max(8, Math.floor(10 * legendScale));
        bitmap.textColor = systemColor;
        for (const item of legend) {
            const x = legendX + item.offset * legendScale;
            bitmap.drawCircle(
                x + 5 * legendScale,
                TREE_HEADER_HEIGHT / 2,
                Math.max(3, 5 * legendScale),
                item.color
            );
            bitmap.drawText(
                item.text,
                x + 14 * legendScale,
                0,
                item.width * legendScale,
                TREE_HEADER_HEIGHT,
                "left"
            );
        }
    };
    Window_CCProgressionTree.prototype.nodeStep = function(node) {
        return node ? (node.type === "skill" ? node.targetRank - 1 : node.targetRank) : 0;
    };
    Window_CCProgressionTree.prototype.nodeMaxStep = function(node) {
        if (!node) return 1;
        return Math.max(1, node.type === "skill" ? node.maxLevel - 1 : node.maxRank);
    };
    Window_CCProgressionTree.prototype.nodeCenterX = function(step, maxStep) {
        const left = 188;
        const right = Math.max(left + 250, this.contentsWidth() - 30);
        const limit = Math.max(1, Number(maxStep) || 1);
        const progress = Math.max(0, Math.min(limit, Number(step) || 0)) / limit;
        return Math.round(left + (right - left) * progress);
    };
    Window_CCProgressionTree.prototype.itemRect = function(index) {
        const node = this._nodes[index];
        if (!node) return new window.Rectangle(0, -9999, 0, 0);
        const centerX = this.nodeCenterX(this.nodeStep(node), this.nodeMaxStep(node));
        const baseY = typeof this.scrollBaseY === "function"
            ? this.scrollBaseY() : (this._scrollBaseY || 0);
        return new window.Rectangle(
            centerX - 18,
            node.rowY - baseY - 18,
            36,
            36
        );
    };
    const progressionTreeBaseHitTest = window.Window_Selectable.prototype.hitTest;
    Window_CCProgressionTree.prototype.hitTest = function(x, y) {
        // The fixed title / legend strip is visual-only and never selects a node.
        if (y < this.padding + TREE_HEADER_HEIGHT) return -1;
        return progressionTreeBaseHitTest.call(this, x, y);
    };
    Window_CCProgressionTree.prototype.setActorData = function(info, data, selectedIndex) {
        this._info = info;
        this._data = data;
        this._nodes = [];
        this._branchRows = [];

        const skills = data && data.skills || [];
        const passives = data && data.passives || [];
        let rowIndex = 0;

        const addBranch = (entry, type) => {
            const rowY = TREE_TOP_CENTER + rowIndex * TREE_ROW_HEIGHT;
            const branch = Object.assign({}, entry, {
                type,
                rowIndex,
                rowY
            });
            this._branchRows.push(branch);

            for (let column = 0; column < TREE_COLUMNS; column++) {
                let node = null;
                if (type === "skill" && column < entry.maxLevel) {
                    node = Object.assign({}, entry, {
                        type,
                        currentRank: entry.level,
                        targetRank: column + 1,
                        rowIndex,
                        rowY
                    });
                } else if (type === "passive" && column <= entry.maxRank) {
                    node = Object.assign({}, entry, {
                        type,
                        currentRank: entry.rank,
                        targetRank: column,
                        rowIndex,
                        rowY
                    });
                }
                this._nodes.push(node);
            }
            rowIndex++;
        };

        for (const skill of skills) addBranch(skill, "skill");
        for (const passive of passives) addBranch(passive, "passive");

        // Reset to the top whenever a different Actor / refreshed progression is loaded.
        if (typeof this.scrollTo === "function") this.scrollTo(0, 0);
        this.refresh();

        let index = Number.isInteger(selectedIndex) ? selectedIndex : -1;
        if (index < 0 || index >= this.maxItems() || !this._nodes[index]) {
            index = this._nodes.findIndex(node =>
                node && node.targetRank === node.currentRank + 1
            );
        }
        if (index < 0) index = this._nodes.findIndex(Boolean);
        this.select(index);
        this.updateHelp();
    };
    Window_CCProgressionTree.prototype.currentEntry = function() {
        return this._nodes[this.index()] || null;
    };
    Window_CCProgressionTree.prototype.rowKey = function(node) {
        return node ? node.type + ":" + node.rowIndex : "";
    };
    Window_CCProgressionTree.prototype.moveHorizontal = function(delta) {
        const current = this.currentEntry();
        if (!current) return;
        const wantedStep = this.nodeStep(current) + delta;
        const index = this._nodes.findIndex(node =>
            node &&
            this.rowKey(node) === this.rowKey(current) &&
            this.nodeStep(node) === wantedStep
        );
        if (index >= 0) this.select(index);
    };
    Window_CCProgressionTree.prototype.moveVertical = function(delta) {
        const current = this.currentEntry();
        if (!current) return;
        const targetRowIndex = current.rowIndex + delta;
        if (targetRowIndex < 0 || targetRowIndex >= this._branchRows.length) return;

        const currentX = this.nodeCenterX(
            this.nodeStep(current),
            this.nodeMaxStep(current)
        );
        let bestIndex = -1;
        let bestDistance = Infinity;
        const start = targetRowIndex * TREE_COLUMNS;
        for (let column = 0; column < TREE_COLUMNS; column++) {
            const index = start + column;
            const node = this._nodes[index];
            if (!node) continue;
            const nodeX = this.nodeCenterX(
                this.nodeStep(node),
                this.nodeMaxStep(node)
            );
            const distance = Math.abs(nodeX - currentX);
            if (distance < bestDistance) {
                bestDistance = distance;
                bestIndex = index;
            }
        }
        if (bestIndex >= 0) this.select(bestIndex);
    };
    Window_CCProgressionTree.prototype.cursorLeft = function() {
        this.moveHorizontal(-1);
    };
    Window_CCProgressionTree.prototype.cursorRight = function() {
        this.moveHorizontal(1);
    };
    Window_CCProgressionTree.prototype.cursorUp = function() {
        this.moveVertical(-1);
    };
    Window_CCProgressionTree.prototype.cursorDown = function() {
        this.moveVertical(1);
    };

    Window_CCProgressionTree.prototype.drawCircle = function(x, y, radius, color) {
        if (this.contents && typeof this.contents.drawCircle === "function") {
            this.contents.drawCircle(x, y, radius, color);
        } else if (this.contents) {
            this.contents.fillRect(
                x - radius, y - radius, radius * 2, radius * 2, color
            );
        }
    };
    Window_CCProgressionTree.prototype.drawArrowLine = function(x1, tipX, y, color) {
        const bitmap = this.contents;
        const shaftEnd = Math.max(x1, tipX - 8);
        if (shaftEnd > x1) {
            bitmap.fillRect(x1, y - 3, shaftEnd - x1, 6, "#09151e");
            bitmap.fillRect(x1, y - 1, shaftEnd - x1, 2, color);
        }
        for (let dy = -6; dy <= 6; dy += 2) {
            const x = tipX - 8 + (6 - Math.abs(dy));
            bitmap.fillRect(x - 1, y + dy - 1, 4, 4, "#09151e");
            bitmap.fillRect(x, y + dy, 2, 2, color);
        }
    };
    Window_CCProgressionTree.prototype.segmentColor = function(row, endStep) {
        const completedStep = row.type === "skill"
            ? Math.max(0, row.level - 1) : Math.max(0, row.rank);
        if (endStep <= completedStep) return "#5b9277";
        if (endStep === completedStep + 1) {
            return this._data && this._data.unspentSkillPoints >= row.cost
                ? "#d0a85d" : "#748b9b";
        }
        return "#405968";
    };
    Window_CCProgressionTree.prototype.drawTreeRowLabel = function(row, y) {
        this.contents.fontSize = row.name.length > 14 ? 11 : 13;
        this.changeTextColor("#d5e0e7");
        this.drawText(row.name, 8, y - 11, 128, "left");
        this.resetTextColor();
    };
    Window_CCProgressionTree.prototype.drawTreeBackground = function() {
        const bitmap = this.contents;
        const baseY = typeof this.scrollBaseY === "function"
            ? this.scrollBaseY() : (this._scrollBaseY || 0);
        const contentHeight = this.contentsHeight();
        const rows = this._branchRows || [];
        const skillRows = rows.filter(row => row.type === "skill");
        const passiveRows = rows.filter(row => row.type === "passive");
        const passiveHeadingY = skillRows.length && passiveRows.length
            ? Math.round((skillRows[skillRows.length - 1].rowY +
                passiveRows[0].rowY) / 2) - 10 - baseY
            : 4 - baseY;

        if (passiveRows.length) {
            bitmap.fontSize = 14;
            this.changeTextColor("#d8c28d");
            this.drawText("PASSIVE STATS", 8, passiveHeadingY, 150, "left");
            this.resetTextColor();
        }

        const trunkX = 146;
        for (const group of [skillRows, passiveRows]) {
            if (!group.length) continue;
            const topY = Math.max(0, group[0].rowY - baseY);
            const bottomY = Math.min(
                contentHeight,
                group[group.length - 1].rowY - baseY
            );
            if (bottomY >= topY) {
                bitmap.fillRect(trunkX - 1, topY, 3,
                    Math.max(2, bottomY - topY + 1), "#536d7d");
            }

            for (const row of group) {
                const y = row.rowY - baseY;
                if (y < -TREE_ROW_HEIGHT || y > contentHeight + TREE_ROW_HEIGHT) {
                    continue;
                }
                const maxStep = Math.max(
                    1,
                    row.type === "skill" ? row.maxLevel - 1 : row.maxRank
                );
                const startX = this.nodeCenterX(0, maxStep);
                const endX = this.nodeCenterX(maxStep, maxStep);
                bitmap.fillRect(136, y - 19,
                    this.contentsWidth() - 144, 38, "#101d27");

                this.drawArrowLine(trunkX + 5, startX - 19, y, "#8a9eaa");
                for (let step = 0; step < maxStep; step++) {
                    const leftX = this.nodeCenterX(step, maxStep);
                    const rightX = this.nodeCenterX(step + 1, maxStep);
                    this.drawArrowLine(leftX + 19, rightX - 19, y,
                        this.segmentColor(row, step + 1));
                }
                this.drawCircle(trunkX, y, 5, "#b89a60");
                this.drawTreeRowLabel(row, y);
            }
        }
    };
    Window_CCProgressionTree.prototype.drawItemBackground = function() {
        // The branch background is painted as one continuous tree layer.
    };
    Window_CCProgressionTree.prototype.drawItem = function(index) {
        const node = this._nodes[index];
        if (!node) return;
        const rect = this.itemRect(index);
        const cx = rect.x + rect.width / 2;
        const cy = rect.y + rect.height / 2;
        const complete = node.targetRank <= node.currentRank;
        const next = node.targetRank === node.currentRank + 1;
        const affordable = this._data &&
            this._data.unspentSkillPoints >= node.cost;
        let fill = "#263744";
        let ring = "#536a79";
        if (complete) {
            fill = "#477d68";
            ring = "#9ac9ad";
        } else if (next && affordable) {
            fill = "#b78f4c";
            ring = "#f2d69c";
        } else if (next) {
            fill = "#607484";
            ring = "#a4b6c1";
        }

        if (this.index() === index) this.drawCircle(cx, cy, 22, "#e8d4a2");
        this.drawCircle(cx, cy, 18, "#09151e");
        this.drawCircle(cx, cy, 15, ring);
        this.drawCircle(cx, cy, 11, fill);
        this.contents.fontSize = 15;
        this.changeTextColor("#ffffff");
        this.drawText(String(node.targetRank), rect.x, rect.y - 1,
            rect.width, "center");
        this.resetTextColor();
    };
    Window_CCProgressionTree.prototype.paint = function() {
        if (!this.contents) return;
        this.contents.clear();
        if (this.contentsBack) this.contentsBack.clear();
        this.drawTreeBackground();
        this.drawAllItems();
    };
    Window_CCProgressionTree.prototype.refresh = function() {
        if (!this.contents) return;
        this.paint();
        this.refreshCursor();
    };
    const progressionTreeBaseSelect = window.Window_Selectable.prototype.select;
    Window_CCProgressionTree.prototype.select = function(index) {
        progressionTreeBaseSelect.call(this, index);
        if (index >= 0 && this.ensureCursorVisible) {
            this.ensureCursorVisible(true);
        }
        this.paint();
        // Explicitly refresh the detail panel for mouse / touch node selection,
        // not only keyboard cursor movement.
        this.updateHelp();
    };
    Window_CCProgressionTree.prototype.updateHelp = function() {
        if (this._scene &&
            typeof this._scene.updateProgressionDetail === "function") {
            this._scene.updateProgressionDetail(this.currentEntry());
        }
    };

        function Window_CCProgressionConfirm() { this.initialize(...arguments); }
    Window_CCProgressionConfirm.prototype = Object.create(window.Window_Command.prototype);
    Window_CCProgressionConfirm.prototype.constructor = Window_CCProgressionConfirm;
    Window_CCProgressionConfirm.prototype.initialize = function(rect) {
        this._entry = null;
        window.Window_Command.prototype.initialize.call(this, rect);
        this.deactivate();
        this.close();
        this.hide();
    };
    Window_CCProgressionConfirm.prototype.makeCommandList = function() {
        this.addCommand("Yes, spend 1 Skill Point", "confirm");
        this.addCommand("No, go back", "decline");
    };
    Window_CCProgressionConfirm.prototype.itemRect = function(index) {
        const rect = window.Window_Selectable.prototype.itemRect.call(this, index);
        rect.y += this.lineHeight() * 2;
        return rect;
    };
    Window_CCProgressionConfirm.prototype.drawAllItems = function() {
        const e = this._entry;
        const name = e ? e.name : "selected upgrade";
        const rank = e ? e.targetRank : 0;
        const rankText = e && e.type === "skill" ? "Lv. " + rank : "Rank " + rank;
        const title = "LEARN " + name + " — " + rankText + "?";
        this.changeTextColor("#d8c28d");
        this.drawText(title, 8, 0, this.contentsWidth() - 16, "left");
        this.resetTextColor();
        this.drawText("This will spend 1 Skill Point.", 8, this.lineHeight(),
            this.contentsWidth() - 16, "left");
        window.Window_Selectable.prototype.drawAllItems.call(this);
    };
    Window_CCProgressionConfirm.prototype.setEntry = function(entry) {
        this._entry = entry;
        this.refresh();
        this.select(0);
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
        const statusHeight = this.calcWindowHeight(1, false);
        this._statusWindow = new Window_CCProgressionStatus(
            new window.Rectangle(0, top, window.Graphics.boxWidth, statusHeight)
        );
        this.addWindow(this._statusWindow);

        const contentY = top + statusHeight;
        const contentH = Math.max(1, height - statusHeight);
        const gap = 8;
        const totalW = window.Graphics.boxWidth;
        const actorW = Math.floor(totalW * 0.20);
        const rightX = actorW + gap;
        const rightW = totalW - rightX;
        const detailH = Math.min(this.calcWindowHeight(5, false), Math.floor(contentH * 0.42));
        const treeH = Math.max(1, contentH - detailH - gap);

        this._detailWindow = new Window_CCProgressionDetail(new window.Rectangle(
            rightX, contentY + treeH + gap, rightW, detailH
        ));
        this.addWindow(this._detailWindow);

        this._treeWindow = new Window_CCProgressionTree(new window.Rectangle(
            rightX, contentY, rightW, treeH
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

        const dialogW = Math.min(460, totalW - 32);
        const dialogH = this.calcWindowHeight(4, true);
        this._confirmWindow = new Window_CCProgressionConfirm(new window.Rectangle(
            Math.floor((totalW - dialogW) / 2),
            Math.floor((window.Graphics.boxHeight - dialogH) / 2),
            dialogW, dialogH
        ));
        this._confirmWindow.setHandler("confirm", this.onConfirmUpgrade.bind(this));
        this._confirmWindow.setHandler("decline", this.onCancelUpgrade.bind(this));
        this._confirmWindow.setHandler("cancel", this.onCancelUpgrade.bind(this));
        this.addWindow(this._confirmWindow);
        this._pendingUpgrade = null;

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
        this._helpWindow.setText("Choose an Actor on the left, then select a rank node to inspect it.");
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
        this._helpWindow.setText("Select a rank to inspect it. Scroll the tree with the wheel / touch drag; press OK to learn an eligible rank.");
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

        this._pendingUpgrade = {
            actorId: info.actorId,
            role: info.role,
            entry: Object.assign({}, entry)
        };
        this._confirmWindow.setEntry(entry);
        this._confirmWindow.show();
        this._confirmWindow.open();
        this._treeWindow.deactivate();
        this._confirmWindow.activate();
        window.SoundManager.playOk();
        this._helpWindow.setText("Confirm the purchase or choose No to return to the tree.");
    };

    Scene_CCProgression.prototype.onCancelUpgrade = function() {
        if (this._confirmWindow) {
            this._confirmWindow.deactivate();
            this._confirmWindow.close();
            this._confirmWindow.hide();
        }
        this._pendingUpgrade = null;
        window.SoundManager.playCancel();
        this._treeWindow.activate();
        this._helpWindow.setText("Purchase cancelled. Select another rank or press Cancel to return.");
    };

    Scene_CCProgression.prototype.onConfirmUpgrade = function() {
        const pending = this._pendingUpgrade;
        const info = this._selectedInfo;
        const treeIndex = this._treeWindow.index();

        this._confirmWindow.deactivate();
        this._confirmWindow.close();
        this._confirmWindow.hide();
        this._pendingUpgrade = null;

        if (!pending || !info || pending.actorId !== info.actorId) {
            window.SoundManager.playBuzzer();
            this._treeWindow.activate();
            return;
        }

        const fresh = dataFor(info);
        const source = pending.entry;
        const collection = source.type === "skill" ? (fresh && fresh.skills) : (fresh && fresh.passives);
        const latest = (collection || []).find(item => item.key === source.key);
        if (!fresh || !latest) {
            window.SoundManager.playBuzzer();
            this.refreshSelectedActor(treeIndex);
            this._helpWindow.setText("Upgrade data is no longer available. Select the rank again.");
            this._treeWindow.activate();
            return;
        }

        const currentRank = source.type === "skill" ? latest.level : latest.rank;
        const maxRank = source.type === "skill" ? latest.maxLevel : latest.maxRank;
        if (source.targetRank !== currentRank + 1 || source.targetRank > maxRank ||
            fresh.unspentSkillPoints < source.cost) {
            window.SoundManager.playBuzzer();
            this.refreshSelectedActor(treeIndex);
            this._helpWindow.setText("The upgrade is no longer available. Review the updated tree and points.");
            this._treeWindow.activate();
            return;
        }

        const success = source.type === "skill"
            ? PROGRESSION.upgradeSkill(info.actorId, source.key, info.role)
            : PROGRESSION.upgradePassive(info.actorId, source.key, info.role);
        if (!success) {
            window.SoundManager.playBuzzer();
            this.refreshSelectedActor(treeIndex);
            this._helpWindow.setText("Upgrade could not be purchased. No points were spent.");
            this._treeWindow.activate();
            return;
        }

        window.SoundManager.playUseItem();
        this.refreshSelectedActor(treeIndex);
        this._helpWindow.setText(source.name + " rank " + source.targetRank + " learned. One skill point spent.");
        this._treeWindow.activate();
    };

        window.Window_CCProgressionActorList = Window_CCProgressionActorList;
    window.Window_CCProgressionStatus = Window_CCProgressionStatus;
    window.Window_CCProgressionTree = Window_CCProgressionTree;
    window.Window_CCProgressionDetail = Window_CCProgressionDetail;
    window.Window_CCProgressionConfirm = Window_CCProgressionConfirm;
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
        ". Role-gated passives include DEF rating, DMG RES and critical specializations.");
})();