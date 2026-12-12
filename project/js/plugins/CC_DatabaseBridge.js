/*:
 * @target MZ
 * @plugindesc v0.8.9 Full-size shared-cell battler rendering and Warrior ID mapping for CC_Prototype (MZ 1.8.0).
 * @author OpenAI
 *
 * @param EnableDatabaseBridge
 * @text Enable Database Bridge
 * @type boolean
 * @default true
 * @desc Read selected names and default graphics from the RPG Maker database.
 *
 * @param WarriorActorId
 * @text Warrior Actor ID
 * @type actor
 * @default 3
 * @desc Actor database entry used for the WARRIOR battle role. 0 keeps the prototype unit.
 *
 * @param KnightActorId
 * @text Knight Actor ID
 * @type actor
 * @default 2
 * @desc Actor database entry used for the KNIGHT battle role. 0 keeps the prototype unit.
 *
 * @param ArcherActorId
 * @text Archer Actor ID
 * @type actor
 * @default 3
 * @desc Actor database entry used for the ARCHER battle role. 0 keeps the prototype unit.
 *
 * @param MageActorId
 * @text Mage Actor ID
 * @type actor
 * @default 4
 * @desc Actor database entry used for the MAGE battle role. 0 keeps the prototype unit.
 *
 * @param RegularEnemyId
 * @text Regular Enemy ID
 * @type enemy
 * @default 1
 * @desc Enemy database entry for ordinary enemies. 0 keeps prototype names/graphics.
 *
 * @param ScoutEnemyId
 * @text Scout Enemy ID
 * @type enemy
 * @default 2
 * @desc Enemy database entry for Scout enemies. 0 keeps prototype names/graphics.
 *
 * @param BruteEnemyId
 * @text Brute Enemy ID
 * @type enemy
 * @default 3
 * @desc Enemy database entry for Brute enemies. 0 keeps prototype names/graphics.
 *
 * @param BossEnemyId
 * @text Boss Enemy ID
 * @type enemy
 * @default 5
 * @desc Enemy database entry for bosses. 0 keeps prototype names/graphics.
 *
 * @param ShowActorCharacterGraphics
 * @text Show Actor Character Graphics
 * @type boolean
 * @default true
 * @desc Draw the selected Actor's default walking sprite inside its tactical unit card.
 *
 * @param UseActorDatabaseFaces
 * @text Use Actor Database Face Images
 * @type boolean
 * @default true
 * @desc Prefer the selected Actor's Face Image and Face Index in the character inspection portrait panel.
 *
 * @param ShowEnemyBattlerGraphics
 * @text Show Enemy Battler Graphics
 * @type boolean
 * @default true
 * @desc Display the selected Enemy's actual default battler image as a separate battlefield sprite.
 *
 * @help
 * CC_DatabaseBridge.js
 * ---------------------------------------------------------------------------
 * VERSION 0.8.9 - WARRIOR ACTOR ID DEFAULT 3
 * Target engine: RPG Maker MZ 1.8.0 ONLY.
 * Resolution baseline: 1280x720 (16:9).
 *
 * PURPOSE
 * - Reuse existing RPG Maker Actors and Enemies as the names and visual assets
 *   for the custom real-time battle scene.
 * - Keep the battle engine's existing four tactical roles and balance intact.
 * - Do NOT require a new Class list, Troop list, Map per battle, or full database
 *   conversion. Existing maps and event commands continue to start battles.
 * - No new Actors, Classes, Enemies, Troops, or Maps are created by this plugin.
 *
 * DEFAULT MAPPING
 * - Actor 3 -> WARRIOR (requested Rino integration mapping)
 * - Actor 2 -> KNIGHT
 * - Actor 3 -> ARCHER (existing default; set ArcherActorId separately if needed)
 * - Actor 4 -> MAGE
 * - Enemy 1 -> regular enemy
 * - Enemy 2 -> Scout
 * - Enemy 3 -> Brute
 * - Enemy 5 -> Boss
 * These are only default ID selections. Change them in Plugin Manager to use
 * the existing database entries in your project. A missing/empty ID safely
 * leaves the prototype sample unit in place.
 *
 * WHAT IS READ FROM THE DATABASE
 * - Actor: name, characterName, characterIndex, faceName, faceIndex.
 * - Enemy: name, battlerName, battlerHue.
 * - Database enemy battler art is displayed as its own battlefield Sprite,
 *   synchronized to full-size pixel-spaced shared-cell visual anchors.
 *   fitted proportionally to the enemy's footprint rather than drawn into a
 *   tiny 34x46 thumbnail or stretched with the unit card.
 * - Names, HP, status markers, and target emphasis use a standard-size separate plate.
 * - The invisible tactical card remains the core's movement / footprint anchor;
 *   targeting and collision geometry are unchanged.
 * - Actor Face Image / Face Index are used by the existing right-side character
 *   inspection panel when available. A missing face image falls back to the
 *   existing custom portrait/placeholder behavior.
 * - The actor's RPG Maker class does not replace the prototype's tactical role.
 *   The custom roles still control formation, range, AI, skills and skill buttons.
 *
 * OPTIONAL CUSTOM BATTLE NOTETAGS
 * Add only the tags you want in an Actor or Enemy Notes field. Untagged values
 * keep the current prototype balance.
 *
 * Actor tags:
 *   <CCBattleHP:120>
 *   <CCBattleDamage:16>
 *   <CCBattleInterval:0.95>
 *   <CCBattleRange:360>
 *   <CCBattleRangeCells:5>
 *
 * Enemy tags:
 *   <CCBattleHP:80>
 *   <CCBattleDamage:12>
 *   <CCBattleSpeed:40>
 *   <CCBattleAttackInterval:1.1>
 *   <CCBattleAttackRange:120>
 *   <CCBattleAoeDamageRate:0.6>
 *
 * Tags are optional overrides for this custom battle mode. Standard MZ
 * database parameters, level curves, equipment, classes, and normal MZ battle
 * processing are not modified by this bridge.
 *
 * INSTALLATION ORDER
 * 1. CC_Prototype.js
 * 2. CC_CharacterInfo.js
 * 3. CC_SkillChain.js
 * 4. CC_DamagePopup.js
 * 5. CC_Critical.js
 * 6. CC_StatusEffects.js
 * 7. CC_DatabaseBridge.js  <-- this plugin
 *
 * COMPATIBILITY
 * - Uses MZ database globals ($dataActors / $dataEnemies), ImageManager.loadEnemy,
 *   Bitmap.addLoadListener, Bitmap, and Sprite. Enemy art is rendered from the
 *   database battler asset at its native aspect ratio in the battlefield.
 * - No third-party libraries or newer engine APIs.
 * - Does not replace existing movement, targeting, AI, damage, or UI systems.
 */
(() => {
    "use strict";

    const PLUGIN_NAME = "CC_DatabaseBridge";
    const params = PluginManager.parameters(PLUGIN_NAME) || {};

    const boolParam = (value, fallback) =>
        value === undefined || value === "" ? fallback : String(value) === "true";
    const idParam = value => {
        const id = Number(value);
        return Number.isInteger(id) && id >= 0 ? id : 0;
    };
    const numberFromNote = (note, tag) => {
        if (typeof note !== "string") return null;
        const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const match = note.match(new RegExp(`<${escaped}\\s*:\\s*(-?\\d+(?:\\.\\d+)?)\\s*>`, "i"));
        if (!match) return null;
        const value = Number(match[1]);
        return Number.isFinite(value) ? value : null;
    };
    const positiveOverride = (note, tag, minimum, maximum) => {
        const value = numberFromNote(note, tag);
        return value !== null && value > 0 ? Math.max(minimum, Math.min(maximum, value)) : null;
    };

    const ENABLED = boolParam(params.EnableDatabaseBridge, true);
    const ACTOR_IDS = Object.freeze({
        WARRIOR: idParam(params.WarriorActorId === undefined ? 3 : params.WarriorActorId),
        KNIGHT: idParam(params.KnightActorId === undefined ? 2 : params.KnightActorId),
        ARCHER: idParam(params.ArcherActorId === undefined ? 3 : params.ArcherActorId),
        MAGE: idParam(params.MageActorId === undefined ? 4 : params.MageActorId)
    });
    const ENEMY_IDS = Object.freeze({
        regular: idParam(params.RegularEnemyId === undefined ? 1 : params.RegularEnemyId),
        scout: idParam(params.ScoutEnemyId === undefined ? 2 : params.ScoutEnemyId),
        brute: idParam(params.BruteEnemyId === undefined ? 3 : params.BruteEnemyId),
        boss: idParam(params.BossEnemyId === undefined ? 5 : params.BossEnemyId)
    });
    const SHOW_ACTOR_GRAPHICS = boolParam(params.ShowActorCharacterGraphics, true);
    const USE_ACTOR_DATABASE_FACES = boolParam(params.UseActorDatabaseFaces, true);
    const SHOW_ENEMY_GRAPHICS = boolParam(params.ShowEnemyBattlerGraphics, true);

    const SceneClass = window.Scene_CCPrototype;
    if (!SceneClass || !SceneClass.prototype) {
        console.error(`[${PLUGIN_NAME}] CC_Prototype.js must be loaded before CC_DatabaseBridge.js.`);
        return;
    }

    const proto = SceneClass.prototype;
    if (proto._ccDatabaseBridgeInstalled) return;
    proto._ccDatabaseBridgeInstalled = true;

    function databaseEntry(array, id) {
        if (!Array.isArray(array) || !Number.isInteger(id) || id <= 0) return null;
        const entry = array[id];
        return entry && entry.id === id ? entry : null;
    }

    function applyActorNoteOverrides(unit, actorData, scene) {
        const note = actorData && actorData.note || "";
        const hp = positiveOverride(note, "CCBattleHP", 1, 999999);
        const damage = positiveOverride(note, "CCBattleDamage", 1, 99999);
        const interval = positiveOverride(note, "CCBattleInterval", 0.1, 60);
        const range = positiveOverride(note, "CCBattleRange", 1, 9999);
        const rangeCells = positiveOverride(note, "CCBattleRangeCells", 1, 20);
        if (hp !== null) {
            unit.hp = hp;
            unit.maxHp = hp;
        }
        if (damage !== null) unit.damage = damage;
        if (interval !== null) unit.interval = interval;
        if (range !== null) unit.range = range;
        if (rangeCells !== null) {
            unit.rangeCells = rangeCells;
            unit.range = scene._layout && scene._layout.cellWidth
                ? scene._layout.cellWidth * rangeCells : unit.range;
        }
    }

    function applyEnemyNoteOverrides(enemy, enemyData) {
        const note = enemyData && enemyData.note || "";
        const hp = positiveOverride(note, "CCBattleHP", 1, 9999999);
        const damage = positiveOverride(note, "CCBattleDamage", 1, 999999);
        const speed = positiveOverride(note, "CCBattleSpeed", 1, 9999);
        const interval = positiveOverride(note, "CCBattleAttackInterval", 0.1, 60);
        const range = positiveOverride(note, "CCBattleAttackRange", 1, 9999);
        const aoeRate = positiveOverride(note, "CCBattleAoeDamageRate", 0.01, 5);
        if (hp !== null) {
            enemy.hp = hp;
            enemy.maxHp = hp;
        }
        if (damage !== null) enemy.damage = damage;
        if (speed !== null) enemy.speed = speed;
        if (interval !== null) enemy.attackInterval = interval;
        if (range !== null) enemy.attackRange = range;
        if (aoeRate !== null) enemy.aoeDamageRate = aoeRate;
    }

    function bindActor(scene, unit) {
        if (!unit || !ENABLED) return false;
        const actorId = ACTOR_IDS[unit.className] || 0;
        const data = databaseEntry(window.$dataActors, actorId);
        if (!data) return false;

        unit.databaseActorId = actorId;
        unit.databaseActorName = String(data.name || unit.name || "");
        unit.databaseCharacterName = String(data.characterName || "");
        unit.databaseCharacterIndex = Math.max(0, Math.min(7, Number(data.characterIndex) || 0));
        unit.databaseFaceName = String(data.faceName || "");
        unit.databaseFaceIndex = Math.max(0, Math.min(7, Math.floor(Number(data.faceIndex) || 0)));
        if (unit.databaseActorName) unit.name = unit.databaseActorName;
        applyActorNoteOverrides(unit, data, scene);
        return true;
    }

    function enemyDatabaseRole(enemy) {
        if (enemy.isBoss) return "boss";
        if (enemy.isRangedEnemy) return "scout";
        if (enemy.attackPattern === "lane") return "brute";
        return "regular";
    }

    function bindEnemy(enemy) {
        if (!enemy || !ENABLED) return false;
        const role = enemyDatabaseRole(enemy);
        const enemyId = ENEMY_IDS[role] || 0;
        const data = databaseEntry(window.$dataEnemies, enemyId);
        if (!data) return false;

        enemy.databaseEnemyId = enemyId;
        enemy.databaseEnemyRole = role;
        enemy.databaseEnemyName = String(data.name || enemy.name || "");
        enemy.databaseBattlerName = String(data.battlerName || "");
        enemy.databaseBattlerHue = Number.isFinite(Number(data.battlerHue)) ? Number(data.battlerHue) : 0;
        if (enemy.databaseEnemyName) enemy.name = enemy.databaseEnemyName;
        applyEnemyNoteOverrides(enemy, data);
        return true;
    }

    function redrawDatabaseCardText(bitmap, unit, isPlayer, scene) {
        if (!bitmap || typeof bitmap.fillRect !== "function" || typeof bitmap.drawText !== "function") return;
        const isBoss = !isPlayer && !!unit.isBoss;
        const panelFill = isPlayer ? "#173b50" : (isBoss ? "#30213f" : "#512b32");
        const titleColor = isPlayer ? "#d5f2ff" : (isBoss ? "#ffe3a6" : "#ffe0df");

        if (isPlayer) {
            // The core card already draws its own full-width HP number and bar
            // (x=4..108 / x=8..104). Painting a second, narrower database bar
            // over only the right panel leaves the old left-hand section visible,
            // which looks like a split/glitching HP bar. Rebuild the entire actor
            // card before drawing the database layout so no old pixels survive.
            if (typeof bitmap.clear === "function") bitmap.clear();
            bitmap.fillRect(0, 0, 112, 74, "#0b1520");
            bitmap.fillRect(2, 2, 108, 70, "#276c91");
            // Dedicated artwork well. The Actor's walking graphic is blitted into
            // this left region by drawActorGraphic() after this function returns.
            bitmap.fillRect(4, 4, 32, 66, "#142635");
            bitmap.fillRect(40, 4, 68, 64, panelFill);
            if (scene && unit === scene._selectedPlayer) {
                bitmap.fillRect(0, 0, 112, 3, "#ffe28a");
                bitmap.fillRect(0, 71, 112, 3, "#ffe28a");
                bitmap.fillRect(0, 0, 3, 74, "#ffe28a");
                bitmap.fillRect(109, 0, 3, 74, "#ffe28a");
            }
        } else {
            // Enemy fallback cards keep the original engine artwork and only
            // replace their compact text area.
            bitmap.fillRect(40, 4, 68, 64, panelFill);
        }

        bitmap.fontSize = String(unit.name || "").length > 10 ? 9 : 12;
        bitmap.textColor = titleColor;
        bitmap.drawText(String(unit.name || "UNIT"), 41, 5, 65, 17, "center");

        let status = isPlayer ? String(unit.className || "") :
            (unit.manualTargetCount > 0 ? `TARGET x${unit.manualTargetCount}` :
                (isBoss ? `BOSS ${unit.footprintKey || ""}` : "ENEMY"));
        if (isPlayer && unit.guardTimer > 0) status = "GUARD ACTIVE";
        else if (isPlayer && unit.damageBoostTimer > 0) status = "POWER ACTIVE";
        bitmap.fontSize = 9;
        bitmap.textColor = "#d9e6ee";
        bitmap.drawText(status, 41, 24, 65, 13, "center");

        bitmap.fontSize = 10;
        bitmap.textColor = "#ffffff";
        bitmap.drawText(`${Math.max(0, Math.ceil(Number(unit.hp) || 0))}/${Math.max(1, Number(unit.maxHp) || 1)}`,
            41, 40, 65, 14, "center");
        bitmap.fillRect(44, 60, 60, 7, "#351f26");
        const hpRate = Math.max(0, Math.min(1, (Number(unit.hp) || 0) / Math.max(1, Number(unit.maxHp) || 1)));
        bitmap.fillRect(44, 60, 60 * hpRate, 7, isPlayer ? "#62d18a" : "#dd6b72");

        // Status-effect markers are redrawn after the full Actor card clear.
        const effects = unit._ccStatusEffects || {};
        if (effects.poison && effects.poison.remaining > 0) {
            bitmap.fillRect(94, 10, 6, 6, "#C58BFF");
            bitmap.fillRect(95, 11, 4, 4, "#E6C9FF");
        }
        if (effects.burn && effects.burn.remaining > 0) {
            bitmap.fillRect(102, 10, 6, 6, "#FF985C");
            bitmap.fillRect(103, 11, 4, 4, "#FFD0A8");
        }
    }

    function drawActorGraphic(sprite, unit) {
        if (!SHOW_ACTOR_GRAPHICS || !unit.databaseCharacterName ||
            typeof ImageManager === "undefined" || typeof ImageManager.loadCharacter !== "function") return;
        const source = ImageManager.loadCharacter(unit.databaseCharacterName);
        if (!source || typeof source.addLoadListener !== "function") return;
        source.addLoadListener(() => {
            const dest = sprite && sprite.bitmap;
            if (!dest || typeof dest.blt !== "function" || !source.width || !source.height) return;
            const isBig = typeof ImageManager.isBigCharacter === "function"
                ? ImageManager.isBigCharacter(unit.databaseCharacterName)
                : unit.databaseCharacterName.charAt(0) === "$";
            const frameW = source.width / (isBig ? 3 : 12);
            const frameH = source.height / (isBig ? 4 : 8);
            if (!(frameW > 0 && frameH > 0)) return;
            const index = unit.databaseCharacterIndex || 0;
            const blockX = isBig ? 0 : (index % 4) * frameW * 3;
            const blockY = isBig ? 0 : Math.floor(index / 4) * frameH * 4;
            // Use the middle walking pattern and the down-facing row. This is
            // a still tactical portrait, not an animated map character.
            const sx = blockX + frameW;
            const sy = blockY;
            const fitW = 30;
            const fitH = 45;
            const scale = Math.min(fitW / frameW, fitH / frameH);
            const drawW = Math.max(1, Math.round(frameW * scale));
            const drawH = Math.max(1, Math.round(frameH * scale));
            dest.blt(source, sx, sy, frameW, frameH,
                5 + (fitW - drawW) / 2, 15 + (fitH - drawH) / 2, drawW, drawH);
        });
    }


    function databaseFaceDimensions() {
        return {
            width: Math.max(1, Number(ImageManager.faceWidth) || 144),
            height: Math.max(1, Number(ImageManager.faceHeight) || 144)
        };
    }

    function drawDatabaseActorFace(targetBitmap, source, rect, faceIndex) {
        if (!targetBitmap || !source || typeof targetBitmap.blt !== "function" ||
            !source.width || !source.height || !rect) return false;
        const face = databaseFaceDimensions();
        const columns = Math.max(1, Math.floor(source.width / face.width));
        const rows = Math.max(1, Math.floor(source.height / face.height));
        const index = Math.max(0, Math.min(columns * rows - 1, Math.floor(Number(faceIndex) || 0)));
        const sx = (index % columns) * face.width;
        const sy = Math.floor(index / columns) * face.height;
        if (sx + face.width > source.width || sy + face.height > source.height) return false;

        // Default MZ face images are square. Contain-fit the selected frame into
        // the wide showcase so the full face/hair remains visible at 1280x720.
        const scale = Math.min(rect.width / face.width, rect.height / face.height);
        const drawWidth = Math.max(1, Math.round(face.width * scale));
        const drawHeight = Math.max(1, Math.round(face.height * scale));
        const dx = Math.round(rect.x + (rect.width - drawWidth) / 2);
        const dy = Math.round(rect.y + (rect.height - drawHeight) / 2);
        targetBitmap.blt(source, sx, sy, face.width, face.height,
            dx, dy, drawWidth, drawHeight);
        return true;
    }

    function installDatabaseActorFacePortrait() {
        if (!USE_ACTOR_DATABASE_FACES || typeof proto.drawCharacterPortraitIntoPanel !== "function") return;

        // Keep the original portrait filename resolver untouched. It only accepts
        // safe filename tokens for img/cc/portraits/. The database face is loaded
        // separately below through ImageManager.loadFace(), which resolves to
        // img/faces/<faceName>.png. Returning a DATABASE_FACE sentinel here would
        // make CharacterInfo try to load that sentinel as a PNG file.
        const originalSignature = proto.characterInfoSignature;
        if (typeof originalSignature === "function" && !proto._ccDatabaseFaceSignatureWrapped) {
            proto.characterInfoSignature = function(unit) {
                const base = originalSignature.call(this, unit);
                const faceName = unit && unit.databaseFaceName ? String(unit.databaseFaceName) : "";
                const faceIndex = unit && Number.isFinite(Number(unit.databaseFaceIndex))
                    ? Math.max(0, Math.min(7, Math.floor(Number(unit.databaseFaceIndex)))) : 0;
                return `${base}|DBFACE:${faceName}:${faceIndex}`;
            };
            proto._ccDatabaseFaceSignatureWrapped = true;
        }

        const originalDrawPortrait = proto.drawCharacterPortraitIntoPanel;
        proto.drawCharacterPortraitIntoPanel = function(targetBitmap, unit, rect) {
            if (!unit || !unit.databaseFaceName || typeof ImageManager === "undefined" ||
                typeof ImageManager.loadFace !== "function") {
                return originalDrawPortrait.call(this, targetBitmap, unit, rect);
            }

            const faceName = String(unit.databaseFaceName);
            const faceIndex = Math.max(0, Math.min(7, Number(unit.databaseFaceIndex) || 0));
            const source = ImageManager.loadFace(faceName);
            if (!source || (typeof source.isError === "function" && source.isError())) {
                return originalDrawPortrait.call(this, targetBitmap, unit, rect);
            }

            const ready = typeof source.isReady === "function"
                ? source.isReady()
                : !!(source.width && source.height);
            if (ready) {
                if (drawDatabaseActorFace(targetBitmap, source, rect, faceIndex)) return true;
                return originalDrawPortrait.call(this, targetBitmap, unit, rect);
            }

            // Keep the existing portrait/placeholder visible while the database
            // face sheet loads, then redraw the panel once the bitmap is ready.
            originalDrawPortrait.call(this, targetBitmap, unit, rect);
            this._ccDatabaseFacePending = this._ccDatabaseFacePending || {};
            const actorId = Number(unit.databaseActorId) || 0;
            const pendingKey = `${actorId}:${faceName}:${faceIndex}`;
            if (!this._ccDatabaseFacePending[pendingKey] && typeof source.addLoadListener === "function") {
                this._ccDatabaseFacePending[pendingKey] = true;
                source.addLoadListener(() => {
                    delete this._ccDatabaseFacePending[pendingKey];
                    if (!this._ccInfoPanelOpen || this._ccInfoUnit !== unit) return;
                    this._ccInfoSignature = "";
                    if (typeof this.refreshCharacterInfoPanel === "function") {
                        this.refreshCharacterInfoPanel(true);
                    }
                });
            }
            return false;
        };
    }

    function databaseEnemyDimensions(scene, unit) {
        // Shared-cell membership changes only the visual anchor position, never
        // the artwork or information-plate dimensions. A battler therefore has
        // the same presentation size alone or beside other enemies.
        const width = typeof scene.enemyWidthPx === "function"
            ? Math.max(48, Number(scene.enemyWidthPx(unit)) || 112)
            : 112 * Math.max(1, Number(unit.footprintCols) || 1);
        const height = typeof scene.enemyHeightPx === "function"
            ? Math.max(48, Number(scene.enemyHeightPx(unit)) || 74)
            : 74 * Math.max(1, Number(unit.footprintRows) || 1);
        return { width, height, sharedCell: false };
    }

    function enemyVisualAnchor(unit) {
        const sprite = unit && unit.sprite;
        return {
            x: sprite && Number.isFinite(Number(sprite.x)) ? Number(sprite.x) : Number(unit && unit.x) || 0,
            y: sprite && Number.isFinite(Number(sprite.y)) ? Number(sprite.y) : Number(unit && unit.y) || 0
        };
    }

    function drawDatabaseEnemyPlate(scene, unit) {
        const dimensions = databaseEnemyDimensions(scene, unit);
        const isBoss = !!unit.isBoss;
        const width = dimensions.sharedCell
            ? Math.round(Math.max(44, Math.min(76, dimensions.width * 0.98)))
            : Math.round(Math.max(88, Math.min(isBoss ? 236 : 152, dimensions.width * 0.80)));
        const height = dimensions.sharedCell ? 18 : (isBoss ? 48 : 38);
        const targetCount = Array.isArray(scene._players)
            ? scene._players.filter(player => player && player.alive && player.manualTargetEnemy === unit).length
            : 0;
        const effects = unit._ccStatusEffects || {};
        const hasPoison = !!(effects.poison && effects.poison.remaining > 0);
        const hasBurn = !!(effects.burn && effects.burn.remaining > 0);
        const signature = [
            unit.name, Math.ceil(Number(unit.hp) || 0), Math.max(1, Number(unit.maxHp) || 1),
            unit.footprintKey || "", targetCount, hasPoison, hasBurn, width, height
        ].join("|");

        if (!unit._ccDatabasePlateSprite) {
            const bitmap = new Bitmap(width, height);
            const plate = new Sprite(bitmap);
            if (plate.anchor && typeof plate.anchor.set === "function") plate.anchor.set(0.5, 0.5);
            plate._ccDatabaseEnemyPlate = true;
            unit._ccDatabasePlateSprite = plate;
            scene.addChild(plate);
            unit._ccDatabasePlateSignature = "";
        }

        const plate = unit._ccDatabasePlateSprite;
        if (plate.bitmap.width !== width || plate.bitmap.height !== height) {
            plate.bitmap = new Bitmap(width, height);
            unit._ccDatabasePlateSignature = "";
        }
        if (signature !== unit._ccDatabasePlateSignature) {
            const bitmap = plate.bitmap;
            bitmap.clear();
            const border = targetCount > 0 ? "#ffe28a" : (isBoss ? "#f3d17b" : "#9e6670");
            const fill = "rgba(5, 12, 22, 0.94)";
            bitmap.fillRect(0, 0, width, height, border);
            bitmap.fillRect(2, 2, width - 4, height - 4, fill);

            const markerWidth = (hasPoison ? 8 : 0) + (hasBurn ? 8 : 0);
            const nameWidth = Math.max(dimensions.sharedCell ? 22 : 42,
                width - 12 - markerWidth);
            bitmap.fontSize = dimensions.sharedCell
                ? Math.max(6, Math.min(8, Math.floor((nameWidth - 4) /
                    Math.max(5, String(unit.name || "ENEMY").length * 0.62))))
                : Math.max(9, Math.min(isBoss ? 14 : 12,
                    Math.floor((nameWidth - 8) / Math.max(8, String(unit.name || "ENEMY").length * 0.62))));
            bitmap.textColor = isBoss ? "#ffe3a6" : "#ffe0df";
            bitmap.outlineColor = "rgba(0,0,0,0.9)";
            bitmap.outlineWidth = dimensions.sharedCell ? 1 : 3;
            bitmap.drawText(String(unit.name || "ENEMY"), 5,
                dimensions.sharedCell ? 0 : 3, nameWidth,
                dimensions.sharedCell ? 8 : 15, "center");

            let markerX = width - (dimensions.sharedCell ? 7 : 10);
            if (hasBurn) {
                const markerSize = dimensions.sharedCell ? 4 : 6;
                bitmap.fillRect(markerX, dimensions.sharedCell ? 2 : 7, markerSize, markerSize, "#FF985C");
                bitmap.fillRect(markerX + 1, (dimensions.sharedCell ? 2 : 7) + 1,
                    Math.max(2, markerSize - 2), Math.max(2, markerSize - 2), "#FFD0A8");
                markerX -= dimensions.sharedCell ? 6 : 9;
            }
            if (hasPoison) {
                const markerSize = dimensions.sharedCell ? 4 : 6;
                bitmap.fillRect(markerX, dimensions.sharedCell ? 2 : 7, markerSize, markerSize, "#C58BFF");
                bitmap.fillRect(markerX + 1, (dimensions.sharedCell ? 2 : 7) + 1,
                    Math.max(2, markerSize - 2), Math.max(2, markerSize - 2), "#E6C9FF");
            }

            const hpText = `${Math.max(0, Math.ceil(Number(unit.hp) || 0))}/${Math.max(1, Number(unit.maxHp) || 1)}`;
            bitmap.fontSize = dimensions.sharedCell ? 6 : (isBoss ? 10 : 9);
            bitmap.textColor = "#ffffff";
            const statusText = isBoss ? `BOSS ${unit.footprintKey || ""}  ${hpText}` : hpText;
            bitmap.drawText(statusText, 4, dimensions.sharedCell ? 8 : 18,
                width - 8, dimensions.sharedCell ? 6 : 12, "center");
            const hpRate = Math.max(0, Math.min(1,
                (Number(unit.hp) || 0) / Math.max(1, Number(unit.maxHp) || 1)));
            const barX = dimensions.sharedCell ? 4 : 8;
            const barY = height - (dimensions.sharedCell ? 3 : 9);
            const barWidth = width - (dimensions.sharedCell ? 8 : 16);
            const barHeight = dimensions.sharedCell ? 2 : 4;
            bitmap.fillRect(barX, barY, barWidth, barHeight, "#351f26");
            bitmap.fillRect(barX, barY, barWidth * hpRate, barHeight, "#dd6b72");
            unit._ccDatabasePlateSignature = signature;
        }

        const anchor = enemyVisualAnchor(unit);
        plate.x = anchor.x;
        plate.y = anchor.y + dimensions.height / 2 - height / 2 - (dimensions.sharedCell ? 1 : 2);
        plate.visible = !!unit.alive;
        return plate;
    }

    function ensureDatabaseEnemyArtwork(scene, unit) {
        if (!SHOW_ENEMY_GRAPHICS || !unit || !unit.databaseBattlerName ||
            typeof ImageManager === "undefined" || typeof ImageManager.loadEnemy !== "function" ||
            !unit.sprite || !scene) return false;

        let art = unit._ccDatabaseBattlerSprite;
        const assetKey = `${unit.databaseBattlerName}|${Number(unit.databaseBattlerHue) || 0}`;
        if (!art || unit._ccDatabaseBattlerAssetKey !== assetKey) {
            if (art && art.parent) art.parent.removeChild(art);
            const source = ImageManager.loadEnemy(unit.databaseBattlerName, unit.databaseBattlerHue || 0);
            if (!source || typeof source.addLoadListener !== "function") return false;
            art = new Sprite(source);
            if (art.anchor && typeof art.anchor.set === "function") art.anchor.set(0.5, 0.5);
            art._ccDatabaseEnemyArtwork = true;
            unit._ccDatabaseBattlerSprite = art;
            unit._ccDatabaseBattlerAssetKey = assetKey;
            scene.addChild(art);
            source.addLoadListener(() => {
                if (unit._ccDatabaseBattlerSprite !== art || art.bitmap !== source ||
                    !source.width || !source.height) return;
                const dimensions = databaseEnemyDimensions(scene, unit);
                const plateHeight = dimensions.sharedCell ? 18 : (unit.isBoss ? 48 : 38);
                const maxWidth = Math.max(dimensions.sharedCell ? 24 : 40,
                    dimensions.width * (dimensions.sharedCell ? 0.90 : 0.84));
                const maxHeight = dimensions.sharedCell
                    ? Math.max(10, dimensions.height - plateHeight - 2)
                    : Math.max(36, dimensions.height - plateHeight - 12);
                const scale = Math.min(maxWidth / source.width, maxHeight / source.height);
                // Uniform scaling keeps each database battler's true aspect ratio.
                art.scale.x = scale;
                art.scale.y = scale;
                const anchor = enemyVisualAnchor(unit);
                art.x = anchor.x;
                art.y = anchor.y - dimensions.height / 2 + maxHeight / 2 +
                    (dimensions.sharedCell ? 0 : 5);
            });
        }

        const dimensions = databaseEnemyDimensions(scene, unit);
        const plate = drawDatabaseEnemyPlate(scene, unit);
        const plateHeight = dimensions.sharedCell ? 18 : (unit.isBoss ? 48 : 38);
        const maxWidth = Math.max(dimensions.sharedCell ? 24 : 40,
            dimensions.width * (dimensions.sharedCell ? 0.90 : 0.84));
        const maxHeight = dimensions.sharedCell
            ? Math.max(10, dimensions.height - plateHeight - 2)
            : Math.max(36, dimensions.height - plateHeight - 12);
        if (art.bitmap && art.bitmap.width > 0 && art.bitmap.height > 0) {
            const scale = Math.min(maxWidth / art.bitmap.width, maxHeight / art.bitmap.height);
            art.scale.x = scale;
            art.scale.y = scale;
        }
        const anchor = enemyVisualAnchor(unit);
        art.x = anchor.x;
        art.y = anchor.y - dimensions.height / 2 + maxHeight / 2 + (dimensions.sharedCell ? 0 : 5);
        art.visible = !!unit.alive;
        art.opacity = unit.sprite.opacity === undefined ? 255 : unit.sprite.opacity;
        // Do not reorder the plate on refresh: the damage-popup plugin may have
        // deliberately raised its own layer above every unit visual. New plates
        // are already created after their own battler sprite and need no reordering.
        return true;
    }

    function removeDatabaseEnemyVisuals(scene, unit) {
        if (!unit) return;
        for (const key of ["_ccDatabaseBattlerSprite", "_ccDatabasePlateSprite"]) {
            const sprite = unit[key];
            if (sprite && sprite.parent && scene && typeof scene.removeChild === "function") {
                scene.removeChild(sprite);
            }
            unit[key] = null;
        }
        unit._ccDatabasePlateSignature = "";
    }

    function cleanupDatabaseEnemyVisuals(scene) {
        for (const enemy of scene && scene._enemies || []) {
            removeDatabaseEnemyVisuals(scene, enemy);
        }
    }

    const originalCreatePlayers = proto.createPlayers;
    if (typeof originalCreatePlayers === "function") {
        proto.createPlayers = function() {
            const result = originalCreatePlayers.call(this);
            if (!ENABLED || !Array.isArray(this._players)) return result;
            for (const unit of this._players) {
                if (bindActor(this, unit) && typeof this.refreshUnitSprite === "function") {
                    this.refreshUnitSprite(unit, true);
                }
            }
            return result;
        };
    }

    const originalCreateEnemyQueue = proto.createEnemyQueue;
    if (typeof originalCreateEnemyQueue === "function") {
        proto.createEnemyQueue = function() {
            const result = originalCreateEnemyQueue.call(this);
            if (!ENABLED || !Array.isArray(this._enemies)) return result;
            for (const enemy of this._enemies) bindEnemy(enemy);
            return result;
        };
    }

    const originalMakeUnitSprite = proto.makeUnitSprite;
    if (typeof originalMakeUnitSprite === "function") {
        proto.makeUnitSprite = function(unit, isPlayer) {
            const sprite = originalMakeUnitSprite.call(this, unit, isPlayer);
            if (!ENABLED || !sprite || !sprite.bitmap) return sprite;
            if (isPlayer && unit && unit.databaseActorId && unit.databaseCharacterName) {
                redrawDatabaseCardText(sprite.bitmap, unit, true, this);
                drawActorGraphic(sprite, unit);
            } else if (!isPlayer && unit && unit.databaseEnemyId && unit.databaseBattlerName) {
                // Keep the engine's scaled sprite as a transparent tactical
                // footprint / hit anchor. Real battler art and the info plaque
                // are separate, independently-sized sprites added after spawn.
                sprite.bitmap = new Bitmap(112, 74);
                sprite._ccDatabaseEnemyHitAnchor = true;
            } else if (!isPlayer && unit && unit.databaseEnemyId) {
                redrawDatabaseCardText(sprite.bitmap, unit, false, this);
            }
            return sprite;
        };
    }

    const originalPositionUnitSprite = proto.positionUnitSprite;
    if (typeof originalPositionUnitSprite === "function") {
        proto.positionUnitSprite = function(unit) {
            const result = originalPositionUnitSprite.call(this, unit);
            if (unit && unit.databaseEnemyId && unit.databaseBattlerName && unit.sprite) {
                ensureDatabaseEnemyArtwork(this, unit);
            }
            return result;
        };
    }

    const originalPositionEnemyCellSprite = proto.positionEnemyCellSprite;
    if (typeof originalPositionEnemyCellSprite === "function") {
        proto.positionEnemyCellSprite = function(unit) {
            const result = originalPositionEnemyCellSprite.call(this, unit);
            if (unit && unit.databaseEnemyId && unit.databaseBattlerName && unit.sprite) {
                ensureDatabaseEnemyArtwork(this, unit);
            }
            return result;
        };
    }

    const originalRefreshUnitSprite = proto.refreshUnitSprite;
    if (typeof originalRefreshUnitSprite === "function") {
        proto.refreshUnitSprite = function(unit, isPlayer) {
            const result = originalRefreshUnitSprite.call(this, unit, isPlayer);
            if (!isPlayer && unit && unit.databaseEnemyId && unit.databaseBattlerName && unit.sprite) {
                ensureDatabaseEnemyArtwork(this, unit);
            }
            return result;
        };
    }

    const originalDamageEnemy = proto.damageEnemy;
    if (typeof originalDamageEnemy === "function") {
        proto.damageEnemy = function(enemy, amount) {
            const result = originalDamageEnemy.call(this, enemy, amount);
            if (enemy && enemy.databaseEnemyId) {
                if (!enemy.alive || enemy.hp <= 0) removeDatabaseEnemyVisuals(this, enemy);
                else if (enemy.sprite) ensureDatabaseEnemyArtwork(this, enemy);
            }
            return result;
        };
    }

    const originalHandleBaseBreach = proto.handleBaseBreach;
    if (typeof originalHandleBaseBreach === "function") {
        proto.handleBaseBreach = function(enemy) {
            const result = originalHandleBaseBreach.call(this, enemy);
            if (enemy && enemy.databaseEnemyId) removeDatabaseEnemyVisuals(this, enemy);
            return result;
        };
    }

    const originalTerminate = proto.terminate;
    if (typeof originalTerminate === "function") {
        proto.terminate = function() {
            cleanupDatabaseEnemyVisuals(this);
            if (typeof originalTerminate === "function") return originalTerminate.call(this);
        };
    }

    installDatabaseActorFacePortrait();

    window.CC_DatabaseBridge = Object.freeze({
        version: "0.8.8",
        enabled: ENABLED,
        actorIds: ACTOR_IDS,
        enemyIds: ENEMY_IDS,
        getActorData(id) { return databaseEntry(window.$dataActors, Number(id)); },
        getEnemyData(id) { return databaseEntry(window.$dataEnemies, Number(id)); }
    });

    console.info(`[${PLUGIN_NAME}] Installed v0.8.8. Actors=${JSON.stringify(ACTOR_IDS)}; Enemies=${JSON.stringify(ENEMY_IDS)}.`);
})();