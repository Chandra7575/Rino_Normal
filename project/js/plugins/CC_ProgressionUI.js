/*:
 * @target MZ
 * @plugindesc v0.2.2 Character Info panel with Knight Protection barrier progression (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_ProgressionUI.js
 * ---------------------------------------------------------------------------
 * VERSION 0.2.1 - DAMAGE AND BUFF SKILL UPGRADE DISPLAY
 * - Adds an UPGRADE button to the Character Info showcase.
 * - Lists every skill for the Actor's current RPG Maker Class tactical role.
 * - Lists HP, ATK, DEF rating, DMG RES and SPD passive stat ranks.
 * - WARRIOR / ARCHER / MAGE also receive CRIT RATE and CRIT DAMAGE.
 * - Passive rows are drawn compactly to keep all role branches above the footer.
 * - Each skill level or passive rank costs 1 skill point.
 * - Refreshes the selected Actor's battle-unit stats immediately after a buy.
 *
 * OPEN
 * - Tap an ally portrait in the bottom party panel to open Character Info.
 * - Tap UPGRADE in the top header to switch to progression.
 * - Tap PROFILE or press Cancel to return to Character Info.
 * - Tap the top-right X to close the panel.
 *
 * INSTALLATION
 * - Load after CC_SkillProgression.js as optional plugin 12.
 * - Keep all existing plugin positions unchanged.
 *
 * Target engine: RPG Maker MZ 1.8.0.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_ProgressionUI";
    const VERSION = "0.2.2";
    const PROGRESSION = window.CC_SkillProgression;
    const SceneClass = window.Scene_CCPrototype;

    function versionAtLeast(actual, minimum) {
        const parse = value => String(value || "").split(".").map(part => {
            const number = Number(part);
            return Number.isInteger(number) && number >= 0 ? number : 0;
        });
        const a = parse(actual);
        const b = parse(minimum);
        for (let i = 0; i < Math.max(a.length, b.length); i++) {
            const av = a[i] || 0;
            const bv = b[i] || 0;
            if (av !== bv) return av > bv;
        }
        return true;
    }

    if (!PROGRESSION || !versionAtLeast(PROGRESSION.version, "0.3.4") ||
        typeof PROGRESSION.getActorData !== "function" ||
        typeof PROGRESSION.upgradeSkill !== "function" ||
        typeof PROGRESSION.upgradePassive !== "function") {
        console.error("[" + PLUGIN_NAME + "] CC_SkillProgression.js v0.3.4 or later must load before this plugin.");
        return;
    }
    if (!SceneClass || !SceneClass.prototype) {
        console.error("[" + PLUGIN_NAME + "] CC_Prototype.js must load before this plugin.");
        return;
    }

    const proto = SceneClass.prototype;
    if (proto._ccProgressionUiInstalled) return;
    if (typeof proto.refreshCharacterInfoPanel !== "function" ||
        typeof proto.handleCharacterInfoPointerInput !== "function") {
        console.error("[" + PLUGIN_NAME + "] CC_CharacterInfo.js must load before this plugin.");
        return;
    }

    const HEADER_BUTTON = { x: 162, y: 12, width: 108, height: 24 };
    const originalDrawBase = proto.drawCharacterInfoPanelBase;
    const originalRefresh = proto.refreshCharacterInfoPanel;
    const originalSignature = proto.characterInfoSignature;
    const originalPointerInput = proto.handleCharacterInfoPointerInput;
    const originalOpen = proto.openCharacterInfoPanel;
    const originalClose = proto.closeCharacterInfoPanel;

    function actorIdForUnit(unit) {
        return Math.floor(Number(unit && unit.databaseActorId) || 0);
    }

    function progressionDataForUnit(unit) {
        const id = actorIdForUnit(unit);
        const fallbackRole = String(unit && unit.className || "").toUpperCase();
        return id > 0 ? PROGRESSION.getActorData(id, fallbackRole) : null;
    }

    function drawHeaderButton(scene, bitmap) {
        if (!bitmap || !scene._ccInfoPanelWidth) return;
        const rect = HEADER_BUTTON;
        const menuOpen = !!scene._ccProgressionMenuOpen;
        const data = progressionDataForUnit(scene._ccInfoUnit);
        const label = !data ? "NO ACTOR" : (menuOpen ? "PROFILE" : "UPGRADE");
        const canSpend = !!(data && data.unspentSkillPoints > 0);
        bitmap.fillRect(rect.x, rect.y, rect.width, rect.height, "#071521");
        bitmap.fillRect(rect.x, rect.y, rect.width, 2, data ? (canSpend ? "#d8b66f" : "#526777") : "#526777");
        bitmap.fillRect(rect.x, rect.y + rect.height - 2, rect.width, 2, "#314b5e");
        bitmap.fontSize = 11;
        bitmap.textColor = canSpend ? "#f3e5bf" : "#c6d1d9";
        bitmap.drawText(label, rect.x + 3, rect.y + 2, rect.width - 6, 18, "center");
        if (data && !menuOpen && data.unspentSkillPoints > 0) {
            bitmap.fontSize = 8;
            bitmap.textColor = "#8fd3a9";
            bitmap.drawText(String(data.unspentSkillPoints) + " PT", rect.x + 3, rect.y + 15,
                rect.width - 6, 9, "center");
        }
    }

    function drawRowBackground(bitmap, x, y, width, height, canBuy) {
        bitmap.fillRect(x, y, width, height, "#152635");
        bitmap.fillRect(x, y, width, 1, "#344c60");
        bitmap.fillRect(x, y + height - 1, width, 1, "#0b1722");
        const buttonX = x + width - 47;
        bitmap.fillRect(buttonX, y + 2, 41, height - 4, canBuy ? "#355d73" : "#263744");
        bitmap.fillRect(buttonX, y + 2, 41, 1, canBuy ? "#8cb8cb" : "#435766");
    }

    function drawProgressionPanel(scene) {
        const bitmap = scene._ccInfoPanelBitmap;
        const unit = scene._ccInfoUnit;
        const data = progressionDataForUnit(unit);
        if (!bitmap || !unit || !data) return;

        const w = scene._ccInfoPanelWidth;
        const h = scene._ccInfoPanelHeight;
        const x = 8;
        const top = 44;
        const width = w - 16;
        bitmap.fillRect(x, top, width, h - top - 4, "rgba(8, 17, 27, 0.99)");
        bitmap.fillRect(x, top, width, 2, "#8f7951");

        bitmap.fontSize = 13;
        bitmap.textColor = "#f2dfb5";
        bitmap.drawText("SKILL & PASSIVE GROWTH", 18, 51, w - 36, 19, "left");
        bitmap.fontSize = 11;
        bitmap.textColor = "#dbe6ed";
        bitmap.drawText("LEVEL " + data.level + "     AVAILABLE POINTS: " + data.unspentSkillPoints,
            18, 73, w - 36, 18, "left");

        bitmap.fillRect(18, 96, w - 36, 1, "#344c60");
        bitmap.fontSize = 10;
        bitmap.textColor = "#8fa9b9";
        bitmap.drawText("CLASS SKILLS · ALL AVAILABLE FROM LEVEL 1", 18, 100, w - 36, 16, "left");

        const rowX = 18;
        const rowWidth = w - 36;
        const rowHeight = 27;
        const rowPitch = 30;
        const skillStartY = 118;
        const hitRects = [];
        const actorId = data.actorId;

        for (let i = 0; i < data.skills.length; i++) {
            const skill = data.skills[i];
            const y = skillStartY + i * rowPitch;
            const canBuy = data.unspentSkillPoints >= skill.cost && skill.level < skill.maxLevel;
            drawRowBackground(bitmap, rowX, y, rowWidth, rowHeight, canBuy);

            bitmap.fontSize = skill.name.length > 13 ? 9 : 10;
            bitmap.textColor = "#edf4f8";
            bitmap.drawText(skill.name, rowX + 5, y + 2, 133, 18, "left");
            bitmap.fontSize = 9;
            bitmap.textColor = "#a8bfcd";
            if (skill.kind === "guard") {
                const guardPercent = 50 + (skill.level - 1) * 5;
                bitmap.drawText("GUARD " + guardPercent + "%", rowX + 137, y + 3, 76, 16, "center");
            } else if (skill.kind === "barrier") {
                bitmap.drawText("BARRIER +" + skill.bonusPercent + "%",
                    rowX + 137, y + 3, 76, 16, "center");
            } else if (skill.kind === "buff") {
                bitmap.drawText("BUFF +" + skill.bonusPercent + "%", rowX + 137, y + 3, 76, 16, "center");
            } else {
                bitmap.drawText("DMG +" + skill.bonusPercent + "%", rowX + 137, y + 3, 76, 16, "center");
            }
            bitmap.fontSize = 10;
            bitmap.textColor = canBuy ? "#ffffff" : (skill.level >= skill.maxLevel ? "#85c49b" : "#8295a3");
            bitmap.drawText(skill.level >= skill.maxLevel ? "MAX" : "+",
                rowX + rowWidth - 47, y + 2, 41, 20, "center");
            hitRects.push({
                type: "skill", key: skill.key,
                x: rowX + rowWidth - 47, y: y + 2, width: 41, height: rowHeight - 4,
                maxed: skill.level >= skill.maxLevel
            });
        }

        const statsTitleY = skillStartY + data.skills.length * rowPitch + 8;
        bitmap.fillRect(18, statsTitleY, w - 36, 1, "#344c60");
        bitmap.fontSize = 10;
        bitmap.textColor = "#8fa9b9";
        bitmap.drawText("PASSIVE STATS · RANK 0–5", 18, statsTitleY + 4, w - 36, 16, "left");

        const statsStartY = statsTitleY + 23;
        const passiveRowHeight = 20;
        const passiveRowPitch = 21;
        for (let i = 0; i < data.passives.length; i++) {
            const stat = data.passives[i];
            const y = statsStartY + i * passiveRowPitch;
            const canBuy = data.unspentSkillPoints >= stat.cost && stat.rank < stat.maxRank;
            drawRowBackground(bitmap, rowX, y, rowWidth, passiveRowHeight, canBuy);

            bitmap.fontSize = 9;
            bitmap.textColor = "#edf4f8";
            bitmap.drawText(stat.name, rowX + 5, y + 1, 82, 17, "left");
            bitmap.fontSize = 8;
            bitmap.textColor = "#a8bfcd";
            bitmap.drawText("RANK " + stat.rank + "/" + stat.maxRank,
                rowX + 86, y + 2, 64, 16, "left");

            let statChange;
            if (stat.effectFormat === "multiplier") {
                const value = Number(stat.totalValue) || 0;
                statChange = value > 0 ? "+" + value.toFixed(2) + "x" : "0.00x";
            } else if (stat.effectFormat === "points") {
                const value = Math.round(Number(stat.totalPercent) || 0);
                statChange = value > 0 ? "+" + value + "pp" : "0pp";
            } else {
                const value = Math.round(Number(stat.totalPercent) || 0);
                statChange = value > 0 ? (stat.effectSign || "+") + value + "%" : "0%";
            }
            bitmap.drawText(statChange,
                rowX + 151, y + 2, 52, 16, "center");
            bitmap.fontSize = 9;
            bitmap.textColor = canBuy ? "#ffffff" : (stat.rank >= stat.maxRank ? "#85c49b" : "#8295a3");
            bitmap.drawText(stat.rank >= stat.maxRank ? "MAX" : "+",
                rowX + rowWidth - 47, y + 1, 41, 18, "center");
            hitRects.push({
                type: "passive", key: stat.key,
                x: rowX + rowWidth - 47, y: y + 1, width: 41, height: passiveRowHeight - 2,
                maxed: stat.rank >= stat.maxRank
            });
        }

        bitmap.fillRect(18, h - 43, w - 36, 1, "#344c60");
        bitmap.fontSize = 9;
        bitmap.textColor = "#b7c7d1";
        bitmap.drawText("1 POINT EACH · SKILL MAX LV 5 · PASSIVE MAX RANK 5",
            18, h - 37, w - 36, 14, "center");
        bitmap.textColor = "#8398a7";
        bitmap.drawText("CORE +1% / RANK · CRIT +1pp / +0.02x",
            14, h - 22, w - 28, 12, "center");

        scene._ccProgressionMenuHitRects = hitRects;
    }

    proto._ccProgressionUiInstalled = true;

    proto.openCharacterInfoPanel = function(unit) {
        this._ccProgressionMenuOpen = false;
        this._ccProgressionMenuHitRects = [];
        return originalOpen.call(this, unit);
    };

    proto.closeCharacterInfoPanel = function() {
        this._ccProgressionMenuOpen = false;
        this._ccProgressionMenuHitRects = [];
        return originalClose.call(this);
    };

    if (typeof originalDrawBase === "function") {
        proto.drawCharacterInfoPanelBase = function() {
            const result = originalDrawBase.apply(this, arguments);
            drawHeaderButton(this, this._ccInfoPanelBitmap);
            return result;
        };
    }

    proto.characterInfoSignature = function(unit) {
        const base = typeof originalSignature === "function"
            ? originalSignature.call(this, unit) : "";
        const data = progressionDataForUnit(unit);
        if (!data) return base;
        const skills = data.skills.map(skill => skill.key + ":" + skill.level).join(",");
        const passives = data.passives.map(stat => stat.key + ":" + stat.rank).join(",");
        return base + "|progression:" + data.level + ":" + data.unspentSkillPoints + ":" + skills + ":" + passives;
    };

    proto.refreshCharacterInfoPanel = function(force) {
        const result = originalRefresh.call(this, force);
        if (this._ccProgressionMenuOpen) {
            drawProgressionPanel(this);
        } else if (this._ccInfoPanelBitmap) {
            drawHeaderButton(this, this._ccInfoPanelBitmap);
        }
        return result;
    };

    proto.handleCharacterInfoPointerInput = function() {
        const panel = this._ccInfoPanelSprite;
        if (!panel || !panel.visible) return originalPointerInput.call(this);

        const panelActive = this._ccInfoPanelOpen || panel.x < Graphics.width - 1;
        if (!panelActive) return originalPointerInput.call(this);

        if (Input.isTriggered("cancel") || TouchInput.isCancelled()) {
            if (this._ccProgressionMenuOpen) {
                this._ccProgressionMenuOpen = false;
                this._ccProgressionMenuHitRects = [];
                this._ccInfoSignature = "";
                this.refreshCharacterInfoPanel(true);
                return true;
            }
            return originalPointerInput.call(this);
        }

        if (!TouchInput.isTriggered()) return originalPointerInput.call(this);

        const px = TouchInput.x;
        const py = TouchInput.y;
        const panelLeft = panel.x;
        const panelTop = Number(this._ccInfoPanelTop) || 0;
        const panelRight = panelLeft + this._ccInfoPanelWidth;
        const panelBottom = panelTop + this._ccInfoPanelHeight;
        const insidePanel = px >= panelLeft && px <= panelRight &&
            py >= panelTop && py <= panelBottom;

        if (!insidePanel) {
            this._ccProgressionMenuOpen = false;
            this._ccProgressionMenuHitRects = [];
            return originalPointerInput.call(this);
        }

        const localX = px - panelLeft;
        const localY = py - panelTop;
        const close = this._ccInfoCloseLocalRect;
        const closeHit = localX >= close.x && localX <= close.x + close.width &&
            localY >= close.y && localY <= close.y + close.height;
        if (closeHit) {
            this._ccProgressionMenuOpen = false;
            this._ccProgressionMenuHitRects = [];
            return originalPointerInput.call(this);
        }

        const header = HEADER_BUTTON;
        if (localX >= header.x && localX <= header.x + header.width &&
            localY >= header.y && localY <= header.y + header.height) {
            if (!progressionDataForUnit(this._ccInfoUnit)) {
                this.showStatusMessage("ASSIGN A DATABASE ACTOR TO ENABLE PROGRESSION");
                return true;
            }
            this._ccProgressionMenuOpen = !this._ccProgressionMenuOpen;
            this._ccProgressionMenuHitRects = [];
            this._ccInfoSignature = "";
            this.refreshCharacterInfoPanel(true);
            return true;
        }

        if (this._ccProgressionMenuOpen) {
            const rows = this._ccProgressionMenuHitRects || [];
            const row = rows.find(entry => localX >= entry.x && localX <= entry.x + entry.width &&
                localY >= entry.y && localY <= entry.y + entry.height);
            if (row) {
                const unit = this._ccInfoUnit;
                const actorId = actorIdForUnit(unit);
                const data = progressionDataForUnit(unit);
                if (row.maxed) {
                    this.showStatusMessage("UPGRADE ALREADY AT MAXIMUM");
                } else if (!data || data.unspentSkillPoints <= 0) {
                    this.showStatusMessage("NO SKILL POINTS AVAILABLE");
                } else {
                    const success = row.type === "skill"
                        ? PROGRESSION.upgradeSkill(actorId, row.key, unit && unit.className)
                        : PROGRESSION.upgradePassive(actorId, row.key, unit && unit.className);
                    if (success) {
                        PROGRESSION.syncUnit(this, unit);
                        this._ccInfoSignature = "";
                        if (Array.isArray(this._allyCards)) {
                            // Core skill-button signatures do not include skill
                            // damage/level. Invalidate this Actor's card so the
                            // cached skill config used by long-press previews is
                            // rebuilt immediately after a skill purchase.
                            for (const card of this._allyCards) {
                                if (card && card.unit === unit) card.signature = "";
                            }
                        }
                        this._skillUiSignature = "";
                        if (typeof this.refreshSkillButtons === "function") this.refreshSkillButtons();
                        if (typeof this.refreshRangeDisplay === "function") this.refreshRangeDisplay();
                        this.showStatusMessage(row.type === "skill"
                            ? String(row.key).toUpperCase() + " UPGRADED"
                            : String(row.key).toUpperCase() + " PASSIVE INCREASED");
                    } else {
                        this.showStatusMessage("UPGRADE NOT AVAILABLE");
                    }
                }
                this._ccInfoSignature = "";
                this.refreshCharacterInfoPanel(true);
                return true;
            }
            // Do not allow clicks inside the progression menu to reach battlefield input.
            return true;
        }

        return originalPointerInput.call(this);
    };

    console.info("[" + PLUGIN_NAME + "] Installed v" + VERSION + ". Character Info > UPGRADE uses the shared 1% per-rank passive scale.");
})();