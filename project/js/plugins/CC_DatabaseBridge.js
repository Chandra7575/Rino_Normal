/*:
 * @target MZ
 * @plugindesc v0.8.19 Apply CCbattle attack-range note overrides to KNIGHT as well as WARRIOR (MZ 1.8.0).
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
 * @default 2
 * @desc Actor assigned to the original WARRIOR prototype slot. Its RPG Maker Class selects the actual tactical role.
 *
 * @param KnightActorId
 * @text Knight Actor ID
 * @type actor
 * @default 3
 * @desc Actor assigned to the original KNIGHT prototype slot (Shizuru / Actor 3 by default).
 *
 * @param ArcherActorId
 * @text Archer Actor ID
 * @type actor
 * @default 1
 * @desc Actor assigned to the original ARCHER prototype slot. Its RPG Maker Class selects the actual tactical role.
 *
 * @param MageActorId
 * @text Mage Actor ID
 * @type actor
 * @default 4
 * @desc Actor assigned to the original MAGE prototype slot. Its RPG Maker Class selects the actual tactical role.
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
 * VERSION 0.8.19 - KNIGHT BASIC ATTACK RANGE OVERRIDE
 * - Apply <CCBattleAttackRange:...> to KNIGHT and WARRIOR Actor notes.
 * - Keep each role's default strike range in CC_Prototype and preserve its separate engagement range.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.18 - SHIZURU / KNIGHT ACTOR DEFAULT
 * - Assign RPG Maker Actor 3 (Shizuru) to the KNIGHT prototype slot by default.
 * - Keep the selected Actor Class as the source of its tactical role.
 * - Preserve explicit Plugin Manager overrides for existing projects.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.17 - CHARACTER REGISTRY ARCHETYPE INTEGRATION
 * - Prefer CC_CharacterRegistry's normalized Combat Archetype when plugin #15
 *   is enabled and ready.
 * - Support canonical <CCBattleArchetype:...> and legacy <CCBattleRole:...>
 *   with canonical precedence and legacy fallback.
 * - Preserve the original prototype-slot archetype when metadata is missing,
 *   invalid, or the optional registry is unavailable.
 * - Keep Actor-ID-owned animation, Class display, and combat behavior intact.
 *
 * VERSION 0.8.16 - RPG MAKER CLASS-DRIVEN TACTICAL ROLES
 * - Resolve the selected Actor's classId through $dataClasses.
 * - Read <CCBattleRole:...> from Class Notes and assign the tactical role.
 * - Keep the original prototype slot as the Actor-ID lookup key.
 * - Preserve the original role safely when Class data or its role tag is invalid.
 * - Expose the resolved Actor Class through CC_DatabaseBridge diagnostics.
 *
 * VERSION 0.8.15 - KNIGHT CHARACTER GRAPHIC DIAGNOSTICS
 * - Log a specific warning when the KNIGHT Actor ID or Character Image is missing.
 * - Log a load warning if the configured KNIGHT character PNG is unavailable.
 * - Keep KNIGHT static database rendering separate from WARRIOR Saren animation.
 *
 * VERSION 0.8.14 - WARRIOR CLOSE-RANGE ATTACK NOTE
 * - Read <CCBattleAttackRange:42> from the configured WARRIOR Actor Notes.
 * - Keep CCBattleRange / CCBattleRangeCells as the broad engagement and
 *   pursuit range; the new note controls the body-gap strike reach only.
 *
 * VERSION 0.8.13 - ANIMATED ARCHER RINO + WARRIOR SAREN MAPPING
 * Target engine: RPG Maker MZ 1.8.0 ONLY.
 * Resolution baseline: 1280x720 (16:9).
 *
 * PURPOSE
 * - Reuse existing RPG Maker Actors and Enemies as the names and visual assets
 *   for the custom real-time battle scene.
 * - Use each selected Actor's RPG Maker Class Note to choose one of the
 *   battle engine's existing four tactical roles.
 * - Keep existing prototype tuning values and combat systems intact.
 * - Do NOT require a new Class list, Troop list, Map per battle, or full database
 *   conversion. Existing maps and event commands continue to start battles.
 * - No new Actors, Classes, Enemies, Troops, or Maps are created by this plugin.
 *
 * DEFAULT ACTOR-SLOT MAPPING
 * - Original WARRIOR slot -> Actor 2 (Saren)
 * - Original ARCHER slot -> Actor 1 (Rino)
 * - Original KNIGHT slot -> Actor 3 (Shizuru)
 * - Original MAGE slot -> Actor 4
 * These Actor IDs select database identities for the existing prototype slots.
 * The selected Actor's RPG Maker Class Note now determines its final tactical
 * role. Add <CCBattleRole:WARRIOR>, <CCBattleRole:KNIGHT>,
 * <CCBattleRole:ARCHER>, or <CCBattleRole:MAGE> to the corresponding Class.
 * - Enemy 1 -> regular enemy
 * - Enemy 2 -> Scout
 * - Enemy 3 -> Brute
 * - Enemy 5 -> Boss
 * These are only default ID selections. Change them in Plugin Manager to use
 * the existing database entries in your project. A missing/empty ID safely
 * leaves the prototype sample unit in place.
 *
 * WHAT IS READ FROM THE DATABASE
 * - Actor: name, classId, characterName, characterIndex, faceName, faceIndex.
 * - Class: name and <CCBattleRole:...> from its Notes field.
 * - Enemy: name, battlerName, battlerHue.
 * - Database enemy battler art is displayed as its own battlefield Sprite,
 *   synchronized to full-size pixel-spaced shared-cell visual anchors.
 *   fitted proportionally to the enemy's footprint rather than drawn into a
 *   tiny 34x46 thumbnail or stretched with the unit card.
 * - Ally name/HP/status information is moved to the bottom five-card party panel; the
 *   battlefield actor anchor is transparent apart from a small ground marker.
 * - Normal enemy HP bars float above their battlers only after damage or selection.
 *   Boss information is shown by the core's dedicated top boss bar.
 * - The invisible tactical card remains the core's movement / footprint anchor;
 *   targeting and collision geometry are unchanged.
 * - Actor Face Image / Face Index are used by the existing right-side character
 *   inspection panel when available. A missing face image falls back to the
 *   existing custom portrait/placeholder behavior.
 * - The RPG Maker Class Note controls the unit's tactical role. The current
 *   supported tags are WARRIOR, KNIGHT, ARCHER and MAGE. The existing role
 *   systems still control movement, range, AI, skills and skill buttons.
 * - Missing Class data, a missing tag or an unsupported tag logs a warning and
 *   keeps that unit's original prototype role; battle startup is not blocked.
 *
 * CLASS ROLE NOTETAG
 * Add exactly one supported tag to each RPG Maker Class Notes field:
 *   <CCBattleRole:WARRIOR>
 *   <CCBattleRole:KNIGHT>
 *   <CCBattleRole:ARCHER>
 *   <CCBattleRole:MAGE>
 * The tag is case-insensitive. Class names do not determine roles automatically.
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
 *   <CCBattleAttackRange:42>
 *
 * Enemy tags:
 *   <CCBattleHP:80>
 *   <CCBattleDamage:12>
 *   <CCBattleSpeed:40>
 *   <CCBattleAttackInterval:1.1>
 *   <CCBattleAttackRange:120>
 *   <CCBattleAoeDamageRate:0.6>
 *
 * For WARRIOR only, CCBattleRange / CCBattleRangeCells remain the broad
 * engagement and pursuit range. Basic attacks and Power Slash use a separate
 * body-to-body gap limit: 42px by default, adjustable with CCBattleAttackRange.
 * The new tag is ignored by other battle roles.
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
        WARRIOR: idParam(params.WarriorActorId === undefined ? 2 : params.WarriorActorId),
        KNIGHT: idParam(params.KnightActorId === undefined ? 3 : params.KnightActorId),
        ARCHER: idParam(params.ArcherActorId === undefined ? 1 : params.ArcherActorId),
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

    const CLASS_ROLE_TYPES = Object.freeze({
        WARRIOR: "melee",
        KNIGHT: "melee",
        ARCHER: "ranged",
        MAGE: "ranged"
    });
    const SUPPORTED_CLASS_ROLES = Object.freeze(Object.keys(CLASS_ROLE_TYPES));

    function classRoleFromNote(classData, actorId, fallbackRole) {
        // Plugin #15 is loaded after this plugin, but all plugin files are
        // evaluated before the player can start this battle. Use its cached
        // normalized result when ready; never make the registry mandatory.
        const registry = window.CC_CharacterRegistry;
        if (registry && typeof registry.isReady === "function" &&
            typeof registry.getActor === "function") {
            try {
                if (registry.isReady()) {
                    const record = registry.getActor(actorId, fallbackRole);
                    if (record) {
                        const source = String(record.combatArchetypeSource || "");
                        const role = String(record.combatArchetype || "").trim().toUpperCase();
                        if (source === "prototype-slot-fallback") {
                            return {
                                role: "",
                                reason: "missing <CCBattleArchetype:...> or legacy <CCBattleRole:...> tag",
                                source,
                                registryUsed: true
                            };
                        }
                        if (Object.prototype.hasOwnProperty.call(CLASS_ROLE_TYPES, role)) {
                            return { role, reason: "", source, registryUsed: true };
                        }
                    }
                }
            } catch (error) {
                // A registry error must never block the battle or remove the
                // legacy Database Bridge fallback path.
                console.warn(
                    `[${PLUGIN_NAME}] Character Registry lookup failed for Actor ${actorId}; using local Class Note resolution.`,
                    error
                );
            }
        }

        // Compatibility path for projects where optional plugin #15 is
        // disabled, missing, or not ready. It mirrors the registry's rules.
        const note = classData && typeof classData.note === "string" ? classData.note : "";
        const parseTag = tagName => {
            const pattern = new RegExp(`<\\s*${tagName}\\s*:\\s*([^>]*)>`, "gi");
            const values = [];
            let match;
            while ((match = pattern.exec(note)) !== null) {
                values.push(String(match[1] || "").trim().toUpperCase());
            }
            if (values.length === 0) return { state: "missing", value: "" };
            const distinct = Array.from(new Set(values));
            if (distinct.length !== 1 || !distinct[0] ||
                !Object.prototype.hasOwnProperty.call(CLASS_ROLE_TYPES, distinct[0])) {
                return { state: "invalid", value: "" };
            }
            return { state: "valid", value: distinct[0] };
        };

        const canonical = parseTag("CCBattleArchetype");
        const legacy = parseTag("CCBattleRole");
        if (canonical.state === "valid") {
            return {
                role: canonical.value,
                reason: "",
                source: "canonical-class-note",
                registryUsed: false
            };
        }
        if (legacy.state === "valid") {
            return {
                role: legacy.value,
                reason: "",
                source: "legacy-class-note",
                registryUsed: false
            };
        }

        let reason = "missing <CCBattleArchetype:...> or legacy <CCBattleRole:...> tag";
        if (canonical.state === "invalid" || legacy.state === "invalid") {
            reason = "Class archetype tags are invalid or conflicting";
        }
        return {
            role: "",
            reason,
            source: "prototype-slot-fallback",
            registryUsed: false
        };
    }

    function applyActorNoteOverrides(unit, actorData, scene) {
        const note = actorData && actorData.note || "";
        const hp = positiveOverride(note, "CCBattleHP", 1, 999999);
        const damage = positiveOverride(note, "CCBattleDamage", 1, 99999);
        const interval = positiveOverride(note, "CCBattleInterval", 0.1, 60);
        const range = positiveOverride(note, "CCBattleRange", 1, 9999);
        const rangeCells = positiveOverride(note, "CCBattleRangeCells", 1, 20);
        const attackRange = positiveOverride(note, "CCBattleAttackRange", 1, 300);
        if (hp !== null) {
            unit.hp = hp;
            unit.maxHp = hp;
        }
        if (damage !== null) unit.damage = damage;
        if (interval !== null) unit.interval = interval;
        if (range !== null) unit.range = range;
        if (attackRange !== null &&
            (unit.className === "WARRIOR" || unit.className === "KNIGHT")) {
            unit.basicAttackRange = attackRange;
        }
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

    function warnKnightGraphicConfiguration(unit, reason) {
        if (!unit || unit.className !== "KNIGHT") return;
        const key = String(reason || "unknown");
        if (unit._ccKnightGraphicWarning === key) return;
        unit._ccKnightGraphicWarning = key;
        console.warn(
            `[${PLUGIN_NAME}] Shizuru / KNIGHT has no visible database character graphic: ${key}. ` +
            "Set KnightActorId to Shizuru's valid RPG Maker Actor ID and assign a Character Image " +
            "whose PNG exists in img/characters/."
        );
    }

    function warnClassRoleConfiguration(unit, classId, reason) {
        if (!unit) return;
        const key = `${classId}:${reason}`;
        if (unit._ccClassRoleWarning === key) return;
        unit._ccClassRoleWarning = key;
        console.warn(
            `[${PLUGIN_NAME}] Actor ${unit.databaseActorId || 0} (${unit.databaseActorName || unit.name}) ` +
            `has no valid tactical role in RPG Maker Class ${classId || 0}: ${reason}. ` +
            `Keeping original prototype role ${unit.databaseActorSlotRole || unit.className}. ` +
            `Add <CCBattleArchetype:...> (preferred) or legacy <CCBattleRole:...> to that Class's Notes: ${SUPPORTED_CLASS_ROLES.join(", ")}.`
        );
    }

    function bindActor(scene, unit) {
        if (!unit || !ENABLED) return false;
        // Keep the initial prototype role as the Actor-ID slot. Once the
        // RPG Maker Class is resolved, className becomes the effective role.
        if (!unit.databaseActorSlotRole) {
            unit.databaseActorSlotRole = String(unit.className || "").trim().toUpperCase();
        }
        const slotRole = String(unit.databaseActorSlotRole || "").toUpperCase();
        // Reset to the original role before reading the Class so a repeated
        // bind or an invalid Class tag cannot leave a stale resolved role.
        unit.className = slotRole;
        if (CLASS_ROLE_TYPES[slotRole]) unit.role = CLASS_ROLE_TYPES[slotRole];
        const actorId = ACTOR_IDS[slotRole] || 0;
        const data = databaseEntry(window.$dataActors, actorId);
        if (!data) {
            warnKnightGraphicConfiguration(
                unit,
                `Actor ID ${actorId} for prototype slot ${slotRole || "UNKNOWN"} is not a valid database Actor`
            );
            return false;
        }

        unit.databaseActorId = actorId;
        unit.databaseActorName = String(data.name || unit.name || "");
        unit.databaseCharacterName = String(data.characterName || "");
        unit.databaseCharacterIndex = Math.max(0, Math.min(7, Number(data.characterIndex) || 0));
        unit.databaseFaceName = String(data.faceName || "");
        unit.databaseFaceIndex = Math.max(0, Math.min(7, Math.floor(Number(data.faceIndex) || 0)));

        const classId = Math.floor(Number(data.classId) || 0);
        const classData = databaseEntry(window.$dataClasses, classId);
        unit.databaseClassId = classData ? classId : 0;
        unit.databaseClassName = classData ? String(classData.name || "") : "";
        unit.databaseClassRole = "";
        unit.databaseClassRoleSource = "prototype-slot-fallback";
        unit.databaseClassRoleRegistryUsed = false;
        if (!classData) {
            unit.databaseClassRoleSource = "missing-class";
            warnClassRoleConfiguration(unit, classId, "Actor classId does not reference a valid RPG Maker Class");
        } else {
            const roleResult = classRoleFromNote(classData, actorId, slotRole);
            unit.databaseClassRoleSource = roleResult.source || "local-class-note";
            unit.databaseClassRoleRegistryUsed = !!roleResult.registryUsed;
            if (roleResult.role) {
                unit.databaseClassRole = roleResult.role;
                unit.className = roleResult.role;
                unit.role = CLASS_ROLE_TYPES[roleResult.role];
            } else {
                warnClassRoleConfiguration(unit, classId, roleResult.reason);
            }
        }

        if (unit.className === "KNIGHT" && !unit.databaseCharacterName) {
            warnKnightGraphicConfiguration(
                unit,
                `database Actor ${actorId} has an empty Character Image field`
            );
        }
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
        if (isPlayer) {
            // Ally names, HP and status are owned by the bottom party panel.
            // The battlefield sprite remains only as a movement / animation anchor.
            if (typeof bitmap.clear === "function") bitmap.clear();

            if (scene && unit === scene._selectedPlayer) {
                bitmap.fillRect(14, 62, 84, 2, "#ffe28a");
                bitmap.fillRect(14, 72, 84, 2, "#ffe28a");
            }
            return;
        }

        // Retain a readable fallback if a database enemy has no battler graphic.
        const isBoss = !!unit.isBoss;
        const panelFill = isBoss ? "#30213f" : "#512b32";
        const titleColor = isBoss ? "#ffe3a6" : "#ffe0df";
        bitmap.fillRect(40, 4, 68, 64, panelFill);
        bitmap.fontSize = String(unit.name || "").length > 10 ? 9 : 12;
        bitmap.textColor = titleColor;
        bitmap.drawText(String(unit.name || "ENEMY"), 41, 5, 65, 17, "center");
        const status = unit.manualTargetCount > 0 ? `TARGET x${unit.manualTargetCount}` :
            (isBoss ? `BOSS ${unit.footprintKey || ""}` : "ENEMY");
        bitmap.fontSize = 9;
        bitmap.textColor = "#d9e6ee";
        bitmap.drawText(status, 41, 24, 65, 13, "center");
        // Health is displayed by the floating bar above the enemy, not inside
        // this fallback battler card.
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
        if (unit && unit.className === "KNIGHT" && !SHOW_ACTOR_GRAPHICS) {
            warnKnightGraphicConfiguration(unit, "ShowActorCharacterGraphics is disabled");
        }
        if (unit && unit.className === "KNIGHT" && !unit.databaseCharacterName) {
            warnKnightGraphicConfiguration(unit, "database Character Image is empty");
        }
        const hasAnimatedReplacement = window.CC_ActorAnimation &&
            typeof window.CC_ActorAnimation.supportsUnit === "function" &&
            window.CC_ActorAnimation.supportsUnit(unit);
        if (!SHOW_ACTOR_GRAPHICS || !unit.databaseCharacterName || hasAnimatedReplacement ||
            typeof ImageManager === "undefined" || typeof ImageManager.loadCharacter !== "function") return;
        const source = ImageManager.loadCharacter(unit.databaseCharacterName);
        if (!source || typeof source.addLoadListener !== "function") {
            warnKnightGraphicConfiguration(unit, `could not start loading img/characters/${unit.databaseCharacterName}.png`);
            return;
        }
        source.addLoadListener(() => {
            const dest = sprite && sprite.bitmap;
            if (!dest || typeof dest.blt !== "function" || !source.width || !source.height) {
                if ((source.isError && source.isError()) || !source.width || !source.height) {
                    warnKnightGraphicConfiguration(unit, `Character Image ${unit.databaseCharacterName}.png failed to load from img/characters/`);
                }
                return;
            }
            const isBig = typeof ImageManager.isBigCharacter === "function"
                ? ImageManager.isBigCharacter(unit.databaseCharacterName)
                : unit.databaseCharacterName.charAt(0) === "$";
            const frameW = source.width / (isBig ? 3 : 12);
            const frameH = source.height / (isBig ? 4 : 8);
            if (!(frameW > 0 && frameH > 0)) return;
            const index = unit.databaseCharacterIndex || 0;
            const blockX = isBig ? 0 : (index % 4) * frameW * 3;
            const blockY = isBig ? 0 : Math.floor(index / 4) * frameH * 4;
            const sx = blockX + frameW;
            const sy = blockY;
            const fitW = 30, fitH = 45;
            const scale = Math.min(fitW / frameW, fitH / frameH);
            const drawW = Math.max(1, Math.round(frameW * scale));
            const drawH = Math.max(1, Math.round(frameH * scale));
            // Center the static walking graphic on the battlefield anchor.
            dest.blt(source, sx, sy, frameW, frameH,
                56 - drawW / 2, 74 - drawH - 3, drawW, drawH);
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
        if (!unit || !scene || unit.isBoss) {
            if (unit && unit._ccDatabasePlateSprite) unit._ccDatabasePlateSprite.visible = false;
            return null;
        }
        const dimensions = databaseEnemyDimensions(scene, unit);
        const width = Math.round(Math.max(52, Math.min(96, dimensions.width * 0.64)));
        const height = 9;
        const hp = Math.max(0, Math.ceil(Number(unit.hp) || 0));
        const maxHp = Math.max(1, Math.ceil(Number(unit.maxHp) || 1));
        const focused = Array.isArray(scene._players) && scene._players.some(player =>
            player && player.alive && player.manualTargetEnemy === unit);
        const selected = scene._selectedEnemy === unit || focused;
        const show = !!unit.alive && (hp < maxHp || selected);
        const signature = [hp, maxHp, selected, width, show].join("|");

        if (!unit._ccDatabasePlateSprite) {
            const bitmap = new Bitmap(width, height);
            const plate = new Sprite(bitmap);
            if (plate.anchor && typeof plate.anchor.set === "function") plate.anchor.set(0.5, 0.5);
            plate._ccDatabaseEnemyPlate = true;
            unit._ccDatabasePlateSprite = plate;
            unit._ccDatabasePlateSignature = "";
            scene.addChild(plate);
        }
        const plate = unit._ccDatabasePlateSprite;
        if (plate.bitmap.width !== width || plate.bitmap.height !== height) {
            plate.bitmap = new Bitmap(width, height);
            unit._ccDatabasePlateSignature = "";
        }
        if (signature !== unit._ccDatabasePlateSignature) {
            const bitmap = plate.bitmap;
            bitmap.clear();
            bitmap.fillRect(0, 0, width, height, selected ? "#f1d18a" : "#111b25");
            bitmap.fillRect(1, 1, width - 2, height - 2, "#241d25");
            const barWidth = width - 4;
            bitmap.fillRect(2, 2, barWidth, 5, "#3a252b");
            bitmap.fillRect(2, 2, barWidth * Math.max(0, Math.min(1, hp / maxHp)), 5, "#d96a70");
            unit._ccDatabasePlateSignature = signature;
        }
        const anchor = enemyVisualAnchor(unit);
        plate.x = anchor.x;
        // Leave the bar just above the enemy footprint. The small reserved
        // header gap provides room even for enemies in the upper field row.
        plate.y = anchor.y - dimensions.height * 0.5 - height * 0.5 - 5;
        plate.visible = show;
        return plate;
    }

    

    function ensureDatabaseEnemyArtwork(scene, unit) {
        if (!unit || !scene || !unit.sprite) return false;

        // Normal enemy HP bars remain available even if battler art is disabled
        // or missing. When artwork exists, draw the bar after it so the bar layer
        // stays clearly visible above the moving enemy sprite.
        if (!SHOW_ENEMY_GRAPHICS || !unit.databaseBattlerName ||
            typeof ImageManager === "undefined" || typeof ImageManager.loadEnemy !== "function") {
            return !!drawDatabaseEnemyPlate(scene, unit);
        }

        let art = unit._ccDatabaseBattlerSprite;
        const assetKey = `${unit.databaseBattlerName}|${Number(unit.databaseBattlerHue) || 0}`;
        if (!art || unit._ccDatabaseBattlerAssetKey !== assetKey) {
            if (art && art.parent) art.parent.removeChild(art);
            const source = ImageManager.loadEnemy(unit.databaseBattlerName, unit.databaseBattlerHue || 0);
            if (!source || typeof source.addLoadListener !== "function") {
                return !!drawDatabaseEnemyPlate(scene, unit);
            }
            art = new Sprite(source);
            if (art.anchor && typeof art.anchor.set === "function") art.anchor.set(0.5, 0.5);
            art._ccDatabaseEnemyArtwork = true;
            unit._ccDatabaseBattlerSprite = art;
            unit._ccDatabaseBattlerAssetKey = assetKey;
            unit._ccDatabaseArtScaleSignature = "";
            scene.addChild(art);
            source.addLoadListener(() => {
                if (unit._ccDatabaseBattlerSprite !== art || art.bitmap !== source ||
                    !source.width || !source.height) return;
                const dimensions = databaseEnemyDimensions(scene, unit);
                const plateHeight = 0;
                const maxWidth = Math.max(dimensions.sharedCell ? 24 : 40,
                    dimensions.width * (dimensions.sharedCell ? 0.90 : 0.84));
                const maxHeight = dimensions.sharedCell
                    ? Math.max(10, dimensions.height - 2)
                    : Math.max(36, dimensions.height - 8);
                const scaleSignature = `${source.width}x${source.height}:${maxWidth}x${maxHeight}`;
                if (unit._ccDatabaseArtScaleSignature !== scaleSignature) {
                    const scale = Math.min(maxWidth / source.width, maxHeight / source.height);
                    // Uniform scaling keeps each database battler's true aspect ratio.
                    art.scale.x = scale;
                    art.scale.y = scale;
                    unit._ccDatabaseArtScaleSignature = scaleSignature;
                }
                const anchor = enemyVisualAnchor(unit);
                art.x = anchor.x;
                art.y = anchor.y - dimensions.height / 2 + maxHeight / 2 +
                    (dimensions.sharedCell ? 0 : 5);
            });
        }

        const dimensions = databaseEnemyDimensions(scene, unit);
        drawDatabaseEnemyPlate(scene, unit);
        const plateHeight = 0;
        const maxWidth = Math.max(dimensions.sharedCell ? 24 : 40,
            dimensions.width * (dimensions.sharedCell ? 0.90 : 0.84));
        const maxHeight = dimensions.sharedCell
            ? Math.max(10, dimensions.height - 2)
            : Math.max(36, dimensions.height - 8);
        if (art.bitmap && art.bitmap.width > 0 && art.bitmap.height > 0) {
            const scaleSignature = `${art.bitmap.width}x${art.bitmap.height}:${maxWidth}x${maxHeight}`;
            if (unit._ccDatabaseArtScaleSignature !== scaleSignature) {
                const scale = Math.min(maxWidth / art.bitmap.width, maxHeight / art.bitmap.height);
                art.scale.x = scale;
                art.scale.y = scale;
                unit._ccDatabaseArtScaleSignature = scaleSignature;
            }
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
            } else if (!isPlayer && unit && unit.databaseEnemyId &&
                unit.databaseBattlerName && SHOW_ENEMY_GRAPHICS) {
                // Keep the engine's scaled sprite as a transparent tactical
                // footprint / hit anchor. Real battler art and its floating HP
                // bar are independent sprites added after spawn.
                sprite.bitmap = new Bitmap(112, 74);
                sprite._ccDatabaseEnemyHitAnchor = true;
            } else if (!isPlayer && unit && unit.isEnemyUnit) {
                redrawDatabaseCardText(sprite.bitmap, unit, false, this);
            }
            return sprite;
        };
    }

    const originalPositionUnitSprite = proto.positionUnitSprite;
    if (typeof originalPositionUnitSprite === "function") {
        proto.positionUnitSprite = function(unit) {
            const result = originalPositionUnitSprite.call(this, unit);
            const usesEnemyCellPath = unit && unit.isEnemyUnit && !unit.isBoss &&
                !(Number(unit.footprintCols || 1) > 1 || Number(unit.footprintRows || 1) > 1);
            if (!usesEnemyCellPath && unit && unit.isEnemyUnit && unit.sprite) {
                ensureDatabaseEnemyArtwork(this, unit);
            }
            return result;
        };
    }

    const originalPositionEnemyCellSprite = proto.positionEnemyCellSprite;
    if (typeof originalPositionEnemyCellSprite === "function") {
        proto.positionEnemyCellSprite = function(unit) {
            const result = originalPositionEnemyCellSprite.call(this, unit);
            if (unit && unit.isEnemyUnit && unit.sprite) {
                ensureDatabaseEnemyArtwork(this, unit);
            }
            return result;
        };
    }

    const originalRefreshUnitSprite = proto.refreshUnitSprite;
    if (typeof originalRefreshUnitSprite === "function") {
        proto.refreshUnitSprite = function(unit, isPlayer) {
            const result = originalRefreshUnitSprite.call(this, unit, isPlayer);
            if (!isPlayer && unit && unit.isEnemyUnit && unit.sprite) {
                ensureDatabaseEnemyArtwork(this, unit);
            }
            return result;
        };
    }

    const originalDamageEnemy = proto.damageEnemy;
    if (typeof originalDamageEnemy === "function") {
        proto.damageEnemy = function(enemy, amount) {
            const result = originalDamageEnemy.call(this, enemy, amount);
            if (enemy && enemy.isEnemyUnit) {
                if (!enemy.alive || enemy.hp <= 0) removeDatabaseEnemyVisuals(this, enemy);
            }
            return result;
        };
    }

    const originalHandleBaseBreach = proto.handleBaseBreach;
    if (typeof originalHandleBaseBreach === "function") {
        proto.handleBaseBreach = function(enemy) {
            const result = originalHandleBaseBreach.call(this, enemy);
            if (enemy && enemy.isEnemyUnit) removeDatabaseEnemyVisuals(this, enemy);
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
        version: "0.8.19",
        enabled: ENABLED,
        actorIds: ACTOR_IDS,
        actorSlotIds: ACTOR_IDS,
        enemyIds: ENEMY_IDS,
        supportedClassRoles: SUPPORTED_CLASS_ROLES,
        getActorData(id) { return databaseEntry(window.$dataActors, Number(id)); },
        getClassData(id) { return databaseEntry(window.$dataClasses, Number(id)); },
        getEnemyData(id) { return databaseEntry(window.$dataEnemies, Number(id)); }
    });

    console.info(`[${PLUGIN_NAME}] Installed v0.8.19. Actor slot IDs=${JSON.stringify(ACTOR_IDS)}; Enemies=${JSON.stringify(ENEMY_IDS)}.`);
})();