/*:
 * @target MZ
 * @plugindesc v0.1.7 Maps Shizuru's Protection Skill 168 into custom battle metadata (MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_SkillDatabaseAdapter.js
 * ---------------------------------------------------------------------------
 * VERSION 0.1.8 - SHIZURU PROTECTION SKILL 168
 * - Map the unique knightSaintHeal key and compact HEAL label to native Skill 167.
 * - Retire native database adapter keys for the removed Guard / Arcane Nova records.
 * - Keep native Skill metadata read-only; tactical behavior remains owned by plugins #17 / #18.
 * ---------------------------------------------------------------------------
 * VERSION 0.1.2 - READ-ONLY DATABASE SKILL METADATA
 *
 * Maps the existing custom battle skills to RPG Maker MZ $dataSkills records
 * through one Note tag on each corresponding database Skill:
 *
 *   <CCBattleSkill:warriorPowerSlash>
 *   <CCBattleSkill:warriorSwordOfPhoenix>
 *   <CCBattleSkill:knightSaintHeal>
 *   <CCBattleSkill:knightProtection>
 *   <CCBattleSkill:archerVolley>
 *   <CCBattleSkill:archerPiercingShot>
 *   <CCBattleSkill:archerArrowStorm>
 *
 * Each battle key must appear on exactly one database Skill. Duplicate keys
 * are rejected rather than choosing an arbitrary record. Unknown keys and
 * multiple different CC battle tags on one record are ignored with warnings.
 *
 * The adapter reads ONLY:
 *   - id
 *   - name
 *   - iconIndex
 *   - description
 *
 * These values are used for battle skill labels and the long-press preview.
 * Compact labels use stable legacy keys: knightSaintHeal=HEAL,
 * archerVolley=CONC, archerArrowStorm=BREAK and archerPiercingShot=RAIN.
 * Actor-owned definitions read native Skill metadata directly in plugin #18;
 * this adapter remains the metadata bridge for legacy/class fallback configs.
 * The current tactical battle configuration remains authoritative for:
 * mana cost, cooldown, targeting, effect, damage, radius, duration and AI.
 *
 * Native RPG Maker MP / TP costs, damage formulas, scopes, effects, occasions,
 * weapon requirements and learned-skill state are NOT used. Existing custom
 * class skills remain available at their current progression levels.
 *
 * Database lookup is lazy because $dataSkills is loaded after plugins execute.
 * No RPG Maker database JSON files are modified by this plugin. Add the Note
 * tags above to the corresponding records in Database > Skills.
 *
 * Installation:
 * - Load after CC_Prototype.js, CC_DatabaseBridge.js, CC_SkillProgression.js,
 *   CC_ProgressionUI.js and CC_ProgressionMenu.js.
 * - Optional plugin position 14.
 * - Keep plugin positions 1-13 unchanged.
 *
 * Target engine: RPG Maker MZ 1.8.0.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_SkillDatabaseAdapter";
    const VERSION = "0.1.8";
    const PROGRESSION = window.CC_SkillProgression;
    const SCENE = window.Scene_CCPrototype;

    const SKILL_KEYS = Object.freeze([
        "warriorPowerSlash",
        "warriorElegantAir",
        "warriorSwordOfPhoenix",
        "knightSaintHeal",
        "knightProtection",
        "knightSacredPunish",
        "archerVolley",
        "archerPiercingShot",
        "archerArrowStorm"
    ]);
    const KEY_LOOKUP = Object.freeze(
        Object.fromEntries(SKILL_KEYS.map(key => [key.toLowerCase(), key]))
    );
    const SHORT_LABELS = Object.freeze({
        warriorPowerSlash: "SLASH",
        warriorElegantAir: "AIR",
        warriorSwordOfPhoenix: "PHOENIX",
        knightSaintHeal: "HEAL",
        knightProtection: "WARD",
        knightSacredPunish: "PUNISH",
        archerVolley: "CONC",
        archerPiercingShot: "RAIN",
        archerArrowStorm: "BREAK"
    });
    const NOTE_TAG = /<CCBattleSkill\s*:\s*([A-Za-z0-9_]+)\s*>/gi;

    function versionAtLeast(actual, minimum) {
        const parse = value => String(value || "").split(".").map(part => {
            const number = Number(part);
            return Number.isInteger(number) && number >= 0 ? number : 0;
        });
        const a = parse(actual);
        const b = parse(minimum);
        for (let index = 0; index < Math.max(a.length, b.length); index++) {
            if ((a[index] || 0) !== (b[index] || 0)) {
                return (a[index] || 0) > (b[index] || 0);
            }
        }
        return true;
    }

    if (!PROGRESSION || !versionAtLeast(PROGRESSION.version, "0.3.2") ||
        !SCENE || !SCENE.prototype ||
        typeof SCENE.prototype.getSkillSlotConfig !== "function") {
        console.error(
            "[" + PLUGIN_NAME + "] Load CC_Prototype and CC_SkillProgression v0.3.2 or later before this adapter."
        );
        return;
    }

    let skillIndex = null;
    let skillIndexSummaryLogged = false;
    let duplicateKeys = [];
    let invalidSkillIds = [];

    function normalizeKey(value) {
        return KEY_LOOKUP[String(value || "").trim().toLowerCase()] || "";
    }

    function databaseSkills() {
        const skills = window.$dataSkills;
        return Array.isArray(skills) && skills.length > 1 ? skills : null;
    }

    function buildSkillIndex() {
        if (skillIndex) return skillIndex;
        const skills = databaseSkills();
        if (!skills) return null;

        const candidates = new Map();
        const invalidKeys = new Set();
        duplicateKeys = [];
        invalidSkillIds = [];

        for (let index = 1; index < skills.length; index++) {
            const skill = skills[index];
            if (!skill || typeof skill !== "object") continue;
            const recordId = Number(skill.id);
            if (!Number.isSafeInteger(recordId) || recordId !== index) {
                invalidSkillIds.push(index);
                console.warn(
                    "[" + PLUGIN_NAME + "] Database Skill array entry " + index +
                    " has mismatched or invalid id " + String(skill.id) + "; all of its mappings were rejected."
                );
                continue;
            }

            const note = typeof skill.note === "string" ? skill.note : "";
            const matches = Array.from(note.matchAll(NOTE_TAG));
            if (!matches.length) continue;

            const keys = Array.from(new Set(matches.map(match =>
                normalizeKey(match[1])
            ).filter(Boolean)));

            for (const match of matches) {
                if (!normalizeKey(match[1])) {
                    console.warn(
                        "[" + PLUGIN_NAME + "] Skill ID " + index +
                        " has an unsupported <CCBattleSkill:" + match[1] + "> tag."
                    );
                }
            }

            if (keys.length > 1) {
                invalidSkillIds.push(index);
                for (const key of keys) invalidKeys.add(key);
                console.warn(
                    "[" + PLUGIN_NAME + "] Skill ID " + index +
                    " has more than one distinct CC battle-skill tag; all of its mappings were rejected."
                );
                continue;
            }
            if (!keys.length) continue;

            const key = keys[0];
            if (!candidates.has(key)) candidates.set(key, []);
            candidates.get(key).push(skill);
        }

        const indexByKey = new Map();
        for (const key of SKILL_KEYS) {
            const entries = candidates.get(key) || [];
            if (invalidKeys.has(key)) continue;
            if (entries.length === 1) {
                indexByKey.set(key, entries[0]);
            } else if (entries.length > 1) {
                duplicateKeys.push(key);
                console.warn(
                    "[" + PLUGIN_NAME + "] Duplicate <CCBattleSkill:" + key +
                    "> tags found; this mapping is disabled until only one Skill record uses it."
                );
            }
        }

        skillIndex = indexByKey;
        if (!skillIndexSummaryLogged) {
            skillIndexSummaryLogged = true;
            const missing = SKILL_KEYS.filter(key => !skillIndex.has(key));
            console.info(
                "[" + PLUGIN_NAME + "] Indexed " + skillIndex.size + "/" +
                SKILL_KEYS.length + " custom battle skills. Missing mappings: " +
                (missing.length ? missing.join(", ") : "none") + "."
            );
        }
        return skillIndex;
    }

    function databaseSkillForKey(key) {
        const canonical = normalizeKey(key);
        if (!canonical) return null;
        const index = buildSkillIndex();
        return index ? index.get(canonical) || null : null;
    }

    function metadataForSkill(skill, fallbackConfig) {
        if (!skill) return fallbackConfig;
        const config = Object.assign({}, fallbackConfig);
        const id = Math.floor(Number(skill.id) || 0);
        const iconIndex = Math.max(0, Math.floor(Number(skill.iconIndex) || 0));
        const name = String(skill.name || fallbackConfig.name || "").trim();
        const description = String(skill.description || fallbackConfig.description || "").trim();

        config.databaseSkillId = id;
        config.iconIndex = iconIndex;
        config.name = name || fallbackConfig.name;
        config.description = description || fallbackConfig.description;
        const legacyKey = normalizeKey(fallbackConfig && fallbackConfig.legacyBattleKey) ||
            normalizeKey(fallbackConfig && fallbackConfig.effect);
        config.shortName = SHORT_LABELS[legacyKey] || config.name;
        return config;
    }

    function iconBitmapForScene(scene) {
        const manager = window.ImageManager;
        if (!manager || typeof manager.loadSystem !== "function") return null;
        const bitmap = manager.loadSystem("IconSet");
        if (!bitmap) return null;
        const ready = typeof bitmap.isReady === "function"
            ? bitmap.isReady() : !!(bitmap.width && bitmap.height);
        if (!ready && !scene._ccSkillDbIconLoadPending &&
            typeof bitmap.addLoadListener === "function") {
            scene._ccSkillDbIconLoadPending = true;
            bitmap.addLoadListener(() => {
                scene._ccSkillDbIconLoadPending = false;
                for (const card of scene._allyCards || []) card.signature = "";
                if (typeof scene.refreshSkillButtons === "function") {
                    scene.refreshSkillButtons();
                }
                const press = scene._skillPointerPress;
                if (press && press.preview && press.entry &&
                    typeof scene.showSkillPreview === "function") {
                    scene.showSkillPreview(press.entry);
                }
            });
        }
        return ready ? bitmap : null;
    }

    function iconDimensions() {
        const manager = window.ImageManager || {};
        return {
            width: Math.max(1, Number(manager.iconWidth) || 32),
            height: Math.max(1, Number(manager.iconHeight) || 32)
        };
    }

    function drawDatabaseIcon(scene, targetBitmap, iconIndex, x, y, size) {
        const id = Math.floor(Number(iconIndex) || 0);
        if (id <= 0 || !targetBitmap || typeof targetBitmap.blt !== "function") return false;
        const icons = iconBitmapForScene(scene);
        if (!icons) return false;
        const dimensions = iconDimensions();
        const sx = (id % 16) * dimensions.width;
        const sy = Math.floor(id / 16) * dimensions.height;
        targetBitmap.blt(
            icons, sx, sy, dimensions.width, dimensions.height,
            x, y, size, size
        );
        return true;
    }

    function fitLabel(bitmap, value, maxWidth) {
        let label = String(value || "");
        if (maxWidth <= 0 || typeof bitmap.measureTextWidth !== "function") return label;
        const original = label;
        while (label.length > 2 && bitmap.measureTextWidth(label) > maxWidth) {
            label = label.slice(0, -1);
        }
        if (label !== original && label.length > 2) {
            label = label.slice(0, -1) + "…";
        }
        return label;
    }

    const sceneProto = SCENE.prototype;
    if (!sceneProto._ccSkillDatabaseMetadataInstalled) {
        const originalGetSkillSlotConfig = sceneProto.getSkillSlotConfig;
        sceneProto.getSkillSlotConfig = function(unit, slotIndex) {
            const config = originalGetSkillSlotConfig.call(this, unit, slotIndex);
            if (!config) return config;
            const legacyKey = normalizeKey(config.legacyBattleKey) || normalizeKey(config.effect);
            if (!legacyKey) return config;
            const skill = databaseSkillForKey(legacyKey);
            return skill ? metadataForSkill(skill, config) : config;
        };
        Object.defineProperty(sceneProto, "_ccSkillDatabaseMetadataInstalled", {
            value: true, configurable: false, enumerable: false, writable: false
        });
    }

    if (typeof sceneProto.drawAllySkillSlot === "function" &&
        !sceneProto._ccSkillDatabaseButtonUiInstalled) {
        const originalDrawAllySkillSlot = sceneProto.drawAllySkillSlot;
        sceneProto.drawAllySkillSlot = function(bitmap, rect, card, unit, config, slotIndex) {
            const result = originalDrawAllySkillSlot.call(
                this, bitmap, rect, card, unit, config, slotIndex
            );
            if (!config || !config.databaseSkillId || !bitmap || !card || !card.rect) return result;

            const x = rect.x - card.rect.x;
            const y = rect.y - card.rect.y;
            const width = rect.width;
            const passive = typeof this.isPassiveSkillConfig === "function"
                ? this.isPassiveSkillConfig(config) : false;

            let fill = "#34536a";
            if (!unit || !config) fill = "#1c2b38";
            else if (!unit.alive) fill = "#303943";
            else if (passive) fill = "#4a4660";
            else if (this._mana < Math.max(0, Number(config.cost) || 0)) fill = "#37414b";
            else if (typeof this.skillCooldownRemaining === "function" &&
                this.skillCooldownRemaining(unit, slotIndex) > 0) fill = "#46505b";

            // Redraw only the label strip so the native skill icon and a compact
            // name fit without disturbing the custom mana / cooldown state row.
            bitmap.fillRect(x + 2, y + 4, width - 4, 20, fill);
            const iconSize = Math.min(18, Math.max(12, Math.floor(width * 0.30)));
            const hasIcon = drawDatabaseIcon(
                this, bitmap, config.iconIndex, x + 4, y + 5, iconSize
            );
            bitmap.fontSize = width < 52 ? 6 : 7;
            bitmap.textColor = unit && unit.alive ? "#f3f7fa" : "#a9b2ba";
            const label = fitLabel(
                bitmap,
                config.shortName || config.name,
                Math.max(8, width - (hasIcon ? iconSize + 12 : 8))
            );
            const textX = hasIcon ? x + iconSize + 8 : x + 4;
            const textWidth = Math.max(8, width - (textX - x) - 4);
            bitmap.drawText(
                label, textX, y + 5, textWidth, 18,
                hasIcon ? "left" : "center"
            );
            return result;
        };
        Object.defineProperty(sceneProto, "_ccSkillDatabaseButtonUiInstalled", {
            value: true, configurable: false, enumerable: false, writable: false
        });
    }

    if (typeof sceneProto.showSkillPreview === "function" &&
        !sceneProto._ccSkillDatabasePreviewUiInstalled) {
        const originalShowSkillPreview = sceneProto.showSkillPreview;
        sceneProto.showSkillPreview = function(entry) {
            const result = originalShowSkillPreview.call(this, entry);
            if (!entry || !entry.unit || !this._skillPreviewBitmap) return result;
            const config = this.getSkillSlotConfig(entry.unit, entry.slotIndex);
            if (!config || !config.databaseSkillId) return result;

            const bitmap = this._skillPreviewBitmap;
            // The original preview already paints the panel and description.
            // Replace only its heading row with an icon + full database name.
            bitmap.fillRect(8, 6, 242, 21, "#263e50");
            const hasIcon = drawDatabaseIcon(
                this, bitmap, config.iconIndex, 10, 7, 20
            );
            bitmap.fontSize = 13;
            bitmap.textColor = "#ffffff";
            bitmap.drawText(
                config.name || "SKILL",
                hasIcon ? 35 : 10,
                7,
                hasIcon ? 213 : 238,
                18,
                "left"
            );
            return result;
        };
        Object.defineProperty(sceneProto, "_ccSkillDatabasePreviewUiInstalled", {
            value: true, configurable: false, enumerable: false, writable: false
        });
    }

    window.CC_SkillDatabaseAdapter = Object.freeze({
        version: VERSION,
        skillKeys: SKILL_KEYS,
        getSkillByBattleKey(key) {
            const skill = databaseSkillForKey(key);
            if (!skill) return null;
            return Object.freeze({
                id: Math.floor(Number(skill.id) || 0),
                name: String(skill.name || ""),
                iconIndex: Math.max(0, Math.floor(Number(skill.iconIndex) || 0)),
                description: String(skill.description || "")
            });
        },
        diagnostics() {
            const index = buildSkillIndex();
            return Object.freeze({
                version: VERSION,
                ready: !!index,
                mappedKeys: Object.freeze(index ? Array.from(index.keys()) : []),
                missingKeys: Object.freeze(index
                    ? SKILL_KEYS.filter(key => !index.has(key)) : SKILL_KEYS.slice()),
                duplicateKeys: Object.freeze(duplicateKeys.slice()),
                invalidSkillIds: Object.freeze(invalidSkillIds.slice())
            });
        }
    });

    console.info("[" + PLUGIN_NAME + "] Installed v" + VERSION +
        ". Native database skill metadata is read-only; custom tactical battle rules are unchanged.");
})();
