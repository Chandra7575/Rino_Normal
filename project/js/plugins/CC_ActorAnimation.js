/*:
 * @target MZ
 * @plugindesc v0.9.1.20 Supports per-slot source-facing and forward art offsets (MZ 1.8.0).
 * @author OpenAI
 *
 * @param Enabled
 * @text Enable Animated Actor
 * @type boolean
 * @default true
 *
 * @help
 * CC_ActorAnimation.js v0.9.1.20
 * ---------------------------------------------------------------------------
 * VERSION 0.9.1.20 - PER-SLOT SKILL FACING
 * - Support skillSourceFacingBySlot overrides for differently oriented skill atlases.
 * - Apply skill art offsets along defaultFacing, independent of atlas mirroring.
 * - Retain the ±400px validated per-slot offset range.
 * - Support optional profile skillArtOffsetXBySlot values (1-based skill slots).
 * - Apply the configured X offset along the actor's current facing direction.
 * - Limit the correction to that skill clip; logical roots, movement, collision,
 *   targeting, popups and every other action keep their existing positions.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.1.18 - CURRENT FRAME VISIBLE ART BOUNDS
 * - Retain each frame's alpha-cropped visible rectangle in compact-atlas metadata.
 * - Expose scene-space bounds that account for scale and facing flip.
 * - Support Shizuru's fixed-cell renderer without changing its authored pivots.
 * - Keep animation rendering, timing, movement and combat behavior unchanged.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.1.16 - SHIZURU ALL-CLIP FIXED-CELL TEST
 * - Extend fixed-cell source rendering to every Shizuru action sheet.
 * - Preserve original cell coordinates and one normalized profile pivot.
 * - Handle the 965px-wide Shizuru Skill 3 cells using normalized pivot X.
 * - Keep Rino and Saren on the compact renderer.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.1.15 - SHIZURU FIXED-CELL IDLE ALIGNMENT
 * - Bypass per-frame alpha trimming for Shizuru's idle atlas only.
 * - Draw each original 540x640 source cell intact at one shared scale.
 * - Use one constant profile-pivot offset across all idle frames.
 * - Keep the original compact/cropped renderer for every other clip.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.1.13 - PER-SHEET ATLAS CELL WIDTHS
 * - Support optional profile sheetCellWidths for non-standard 6x5 source atlases.
 * - Preserve the standard 540x640 cell default for Rino and Saren.
 * - Keep frame sampling, compact atlas extraction, pivot offsets and playback generic.
 * - Add Shizuru / Actor 3 / KNIGHT without Actor-specific renderer branches.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.1.12 - GENERIC ANIMATION FRAME CALLBACKS
 * - Report every completed attack / skill frame through onActorAnimationFrame.
 * - Preserve the existing selective onActorAnimationFrameComplete callbacks used by projectiles.
 * - Generic frame callbacks fire after the frame has remained visible for its full duration.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.1.10 - SLOT 1 SKILL FRAME-15 CALLBACK
 * - Report completion of Slot 1's 15th visible skill frame to the projectile add-on.
 * - Keep the existing normal-attack frame-20 callback and Slot 2 / Slot 3 clips unchanged.
 * - The callback is emitted once per Slot 1 skill playback after the frame has remained visible for its full frame duration.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.1.9 - SKILL ANIMATION PRIORITY
 * - Preserve an active skill clip when a nonlethal incoming hit requests the damage animation.
 * - Keep HP loss, damage popups, hit-stun timers and all gameplay effects unchanged.
 * - Lethal damage still switches immediately to the death clip; basic-attack interruption is unchanged.
 * ---------------------------------------------------------------------------
 * VERSION 0.9.1.8 - ACTOR-ID-OWNED ANIMATION PROFILES
 * - Resolve configured database Actors by Actor ID before tactical role.
 * - Keep the assigned animation profile when an Actor's RPG Maker Class changes.
 * - Use tactical-role lookup only for units without a database Actor ID.
 * - Preserve Rino / Saren assets, pivot, facing, skill sheets and hit timing.
 * ---------------------------------------------------------------------------
 * OPTIONAL ADD-ON for the Chain Chronicle-inspired CC_Prototype battle scene.
 * Target engine: RPG Maker MZ 1.8.0.
 *
 * LOAD ORDER
 * Keep the stable eight-plugin order unchanged, then load this plugin AFTER:
 *   1. CC_Prototype
 *   2. CC_CharacterInfo
 *   3. CC_SkillChain
 *   4. CC_DamagePopup
 *   5. CC_Critical
 *   6. CC_StatusEffects
 *   7. CC_DatabaseBridge
 *   8. CC_BuffDebuff
 *   9. CC_ActorAnimation
 *
 * ASSET INSTALLATION
 * Copy the complete actor_01, actor_02 and actor_03 folders from
 * project/img/actor-animations/ into the game's img/actor-animations/ folder.
 * Keep all atlas PNG filenames unchanged.
 *
 * ATLAS MAPPING (6 columns x 5 rows; default cells are 540x640)
 *   Rino profile (database Actor ID 1): all nine action sheets use 540x640
 *     cells; death uses cells 0-13 and holds cell 13.
 *   Saren profile (database Actor ID selected by WarriorActorId): all nine
 *     action sheets use 540x640 cells and 30 frames.
 *   Shizuru profile (database Actor ID selected by KnightActorId): eight
 *     sheets use 540x640 cells; actor_03_skill2 uses six 965x640 cells per
 *     row (5790x3200 total). The optional per-sheet width is declared in data.
 *   All supported ally profiles share the same
 *     default-facing setting, enabled by default toward the enemy side; the
 *     visible artwork mirrors during backward horizontal movement.
 *
 * v0.9.1.6: successful basic-attack resolver calls trigger the actor's attack
 * clip directly. The attack-timer transition hook remains as a compatibility
 * fallback for integrations that bypass the core resolver.
 *
 * The add-on draws the animated figure centered on the actor's battlefield
 * anchor. Ally name, HP, status and skill controls are presented in the bottom
 * party panel; the transparent battlefield anchor preserves movement, collision,
 * targeting, damage popups, buff/debuff indicators and plugin load order.
 * Pointer selection and dragging accept both the normal battlefield-root hitbox
 * and robust world/local bounds of the displayed animated artwork. This remains
 * reliable across frame updates, crop changes, mirroring and sprite scaling.
 * Normal attacks and skills use short one-shot animations; idle and walk loop.
 * Rino's normal-attack animation keeps its original 30 FPS playback; Saren's
 * sword attack also uses the 30 FPS one-shot timing.
 * MOVEMENT FACING
 * Each profile records source direction separately for its run, idle, and
 * attack/skill artwork. The current ally run atlases face right; idle atlases
 * face right; attack/skill source art faces left. Idle returns to left, while
 * attacks and skills use the default right-facing combat direction.
 * During horizontal movement, the run artwork faces the direction of travel.
 * Vertical-only movement does not change facing; when movement stops, idle
 * returns to its configured direction. Set allowMovementFlip: false when a
 * profile's locomotion artwork should never be mirrored.
 * Shadows, battlefield anchors, actor UI, damage popups and projectiles are
 * not mirrored by this feature.
 *
 * GROUNDING
 * Each profile declares one fixed source-cell pivot and a shared grounding
 * configuration with a default mode and optional per-state overrides.
 * perFrame preserves each frame's authored position relative to the fixed
 * pivot. idleReference uses the first visible idle frame as the crop reference
 * for states that need compatibility normalization.
 * Supported states: idle, walk, attack, skill, damage, death, result.
 * Per-frame artistic corrections remain in frameArtOffsetYByState.
 * Omitted art offsets default to neutral (0, 0); visual corrections belong
 * in profile data and should be small after pivot calibration.
 *
 * DEBUG GUIDES
 * Options > Ground Pivot Guides displays cyan logical-root markers and amber
 * profile-pivot markers after visual offsets. Guides default OFF and are
 * persisted in the normal RPG Maker MZ configuration.
 * One-shot action completion is reported after the final frame has been
 * displayed for its full duration.
 * A defeated actor holds the final death frame, then fades out over 1.2 seconds.
 * Its current and pending formation cells are released as the fade begins.
 *
 * The source images are 3240x3200 atlases. Rino's death uses cells 0-13 and
 * holds cell 13; Saren's death uses all 30 cells. Other action sheets use 30.
 * Large source PNGs are decoded one at a time and compacted to quality-
 * dependent runtime atlases, then destroyed. Low uses the baseline texture
 * resolution; Medium and High use 1.5x and 2x source-pixel density. Compact
 * atlases are shared by actors using the same profile and action. One
 * half-resolution full-atlas alpha readback replaces 30 per-cell reads.
 * Compact runtime atlases stay cached for the plugin session to avoid repeated
 * PNG decoding and compaction when an actor returns to a previously used action.
 * Each character's idle atlas establishes that character's display
 * scale; action sheets wait for that calibration to prevent zoom changes.
 *
 * OPTIONS
 * Animation Quality provides Low / Medium / High texture presets. Ground Pivot
 * Guides can be toggled independently for calibration. Both settings are
 * saved through RPG Maker MZ configuration; guides default OFF.
 *
 * DEATH AND VICTORY
 * The appropriate death atlas plays when an animated unit reaches zero HP,
 * then holds its final pose and fades out. On VICTORY, each living animated
 * actor plays its own result atlas.
 *
 * Actor profile assignments are loaded from data/CC_AnimationProfiles.json.
 * The manifest maps configured database Actor IDs to stable profile IDs.
 * CC_DatabaseBridge Actor-slot parameters select the database Actor; this
 * add-on then resolves animation by that Actor ID, independently of its
 * current RPG Maker Class / tactical role. Tactical-role lookup is retained
 * only as a compatibility fallback for units without a database Actor ID.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_ActorAnimation";
    const params = PluginManager.parameters(PLUGIN_NAME);
    const ENABLED = String(params.Enabled ?? "true").toLowerCase() !== "false";
    // Actor profile and database-ID assignments are loaded from the JSON manifest.
    // DatabaseBridge remains the source of truth for configurable RPG Maker Actor IDs.

    // Actor profiles declare their normal battle-facing direction in the manifest.
    // This prevents old saved Plugin Manager booleans from reversing the ally roster.

    const FRAME_COLUMNS = 6;
    const FRAME_ROWS = 5;
    const FRAME_WIDTH = 540;
    const FRAME_HEIGHT = 640;
    const FRAME_COUNT = FRAME_COLUMNS * FRAME_ROWS;
    // Diagnostic build: test full source-cell rendering for every Shizuru clip.
    // Keep the fixed-cell path profile-scoped; all other actors remain unchanged.
    const FIXED_CELL_TEST_PROFILE = "shizuru";
    // Source PNGs contain large transparent margins. Frames are alpha-trimmed
    // before drawing, then the visible character is fitted into this larger box.
    // Shared positioning origin for the transparent backdrop and sprite anchor.
    const ART_OFFSET_X = 0;
    // Generic display-fit fallback. Per-profile dimensions are stored in the manifest.
    const DEFAULT_DISPLAY_WIDTH = 172;
    const DEFAULT_DISPLAY_HEIGHT = 150;
    const FALLBACK_ART_OFFSET_X = 0;
    const FALLBACK_ART_BOTTOM_OFFSET = 0;
    let DEFAULT_ART_OFFSETS = Object.freeze({ x: FALLBACK_ART_OFFSET_X, bottom: FALLBACK_ART_BOTTOM_OFFSET });

    const BACKDROP_WIDTH = 92;
    const BACKDROP_HEIGHT = 112;
    const COMPACT_ATLAS_CACHE = new Map();
    let COMPACT_ATLAS_CACHE_CLOCK = 0;
    // Large source atlases are decoded serially. All actors waiting for the
    // same action share one load and one compact runtime atlas.
    const PENDING_ATLAS_LOADS = new Map();
    const ATLAS_LOAD_QUEUE = [];
    let ACTIVE_ATLAS_LOAD = "";
    let QUALITY_GENERATION = 0;

    // Every action atlas shares one pixels-to-screen scale per character.
    // Rino and Saren can have different native proportions without changing
    // zoom between that character's idle, run, attack, skill and death poses.
    const FRAME_SCALE_BY_PROFILE = new Map();
    // The first visible idle frame is cached per profile; state-driven
    // grounding modes decide which states reuse this reference.
    const IDLE_REFERENCE_BY_PROFILE = new Map();

    const QUALITY_SYMBOL = "ccAnimationQuality";
    const GROUND_GUIDE_SYMBOL = "ccAnimationGroundGuides";
    const DEFAULT_ANIMATION_QUALITY = "low";
    const QUALITY_PRESETS = Object.freeze({
        low: Object.freeze({ label: "Low", resolutionMultiplier: 1 }),
        medium: Object.freeze({ label: "Medium", resolutionMultiplier: 1.5 }),
        high: Object.freeze({ label: "High", resolutionMultiplier: 2 })
    });
    const QUALITY_ORDER = Object.freeze(["low", "medium", "high"]);

    function normalizeAnimationQuality(value) {
        const quality = String(value || "").toLowerCase();
        return Object.prototype.hasOwnProperty.call(QUALITY_PRESETS, quality)
            ? quality : DEFAULT_ANIMATION_QUALITY;
    }
    function currentAnimationQuality() {
        return typeof ConfigManager !== "undefined"
            ? normalizeAnimationQuality(ConfigManager[QUALITY_SYMBOL])
            : DEFAULT_ANIMATION_QUALITY;
    }
    function groundGuidesEnabled() {
        return typeof ConfigManager !== "undefined" &&
            ConfigManager[GROUND_GUIDE_SYMBOL] === true;
    }
    function animationAtlasKey(bitmapName, quality, generation, profile) {
        const identity = profile && profile.profileId ? profile.profileId : (profile && profile.assetFolder) || "shared";
        return String(generation) + ":" + quality + ":" + identity + ":" + bitmapName;
    }
    // Compact atlases remain cached for the plugin session. Repeatedly evicting
    // and rebuilding common idle/run/skill sheets can cause visible stutter.
    function retainCompactAtlasReference(animation, atlasKey, entry) {
        if (!animation || !entry) return;
        if (animation.currentAtlasKey !== atlasKey) {
            const previous = animation.currentAtlasKey
                ? COMPACT_ATLAS_CACHE.get(animation.currentAtlasKey) : null;
            if (previous) previous.referenceCount = Math.max(0, (Number(previous.referenceCount) || 0) - 1);
            animation.currentAtlasKey = atlasKey;
            entry.referenceCount = Math.max(0, Number(entry.referenceCount) || 0) + 1;
        }
        entry.lastUsed = ++COMPACT_ATLAS_CACHE_CLOCK;
    }
    function releaseCompactAtlasReference(animation) {
        if (!animation || !animation.currentAtlasKey) return;
        const entry = COMPACT_ATLAS_CACHE.get(animation.currentAtlasKey);
        if (entry) entry.referenceCount = Math.max(0, (Number(entry.referenceCount) || 0) - 1);
        animation.currentAtlasKey = "";
    }
    function invalidateCompactAtlasCache() {
        QUALITY_GENERATION += 1;
        ATLAS_LOAD_QUEUE.length = 0;
        for (const [atlasKey, pending] of PENDING_ATLAS_LOADS) {
            pending.waiters.clear();
            if (!pending.started) PENDING_ATLAS_LOADS.delete(atlasKey);
        }
        // Textures still displayed by sprites remain pinned until the new
        // quality atlas is ready and replaces them.
    }
    function nextAnimationQuality(value, direction) {
        const index = QUALITY_ORDER.indexOf(normalizeAnimationQuality(value));
        return QUALITY_ORDER[(index + direction + QUALITY_ORDER.length) % QUALITY_ORDER.length];
    }

    // Persist quality and pivot-guide visibility in RPG Maker MZ configuration.
    if (typeof ConfigManager !== "undefined") {
        let storedAnimationQuality = DEFAULT_ANIMATION_QUALITY;
        let storedGroundGuides = false;
        Object.defineProperty(ConfigManager, QUALITY_SYMBOL, {
            configurable: true, enumerable: true,
            get() { return storedAnimationQuality; },
            set(value) {
                const next = normalizeAnimationQuality(value);
                if (next !== storedAnimationQuality) {
                    storedAnimationQuality = next;
                    invalidateCompactAtlasCache();
                }
            }
        });
        Object.defineProperty(ConfigManager, GROUND_GUIDE_SYMBOL, {
            configurable: true, enumerable: true,
            get() { return storedGroundGuides; },
            set(value) { storedGroundGuides = value === true; }
        });
        const originalMakeConfigData = ConfigManager.makeData;
        if (typeof originalMakeConfigData === "function") {
            ConfigManager.makeData = function() {
                const config = originalMakeConfigData.apply(this, arguments);
                config[QUALITY_SYMBOL] = this[QUALITY_SYMBOL];
                config[GROUND_GUIDE_SYMBOL] = this[GROUND_GUIDE_SYMBOL];
                return config;
            };
        }
        const originalApplyConfigData = ConfigManager.applyData;
        if (typeof originalApplyConfigData === "function") {
            ConfigManager.applyData = function(config) {
                const result = originalApplyConfigData.apply(this, arguments);
                this[QUALITY_SYMBOL] = config && config[QUALITY_SYMBOL] != null
                    ? config[QUALITY_SYMBOL] : DEFAULT_ANIMATION_QUALITY;
                this[GROUND_GUIDE_SYMBOL] = !!(config && config[GROUND_GUIDE_SYMBOL] === true);
                return result;
            };
        }
    }

    // Add texture quality and optional pivot guides to the normal MZ Options screen.
    if (typeof Window_Options !== "undefined" && Window_Options.prototype) {
        const optionsProto = Window_Options.prototype;
        const originalAddGeneralOptions = optionsProto.addGeneralOptions;
        if (typeof originalAddGeneralOptions === "function") {
            optionsProto.addGeneralOptions = function() {
                originalAddGeneralOptions.apply(this, arguments);
                if (ENABLED) {
                    this.addCommand("Animation Quality", QUALITY_SYMBOL);
                    this.addCommand("Ground Pivot Guides", GROUND_GUIDE_SYMBOL);
                }
            };
        }
        const originalStatusText = optionsProto.statusText;
        if (typeof originalStatusText === "function") {
            optionsProto.statusText = function(index) {
                const symbol = this.commandSymbol(index);
                if (symbol === QUALITY_SYMBOL) return QUALITY_PRESETS[currentAnimationQuality()].label;
                if (symbol === GROUND_GUIDE_SYMBOL) return groundGuidesEnabled() ? "ON" : "OFF";
                return originalStatusText.apply(this, arguments);
            };
        }
        const originalProcessOk = optionsProto.processOk;
        if (typeof originalProcessOk === "function") {
            optionsProto.processOk = function() {
                const symbol = this.commandSymbol(this.index());
                if (symbol === QUALITY_SYMBOL) {
                    this.changeValue(QUALITY_SYMBOL, nextAnimationQuality(ConfigManager[QUALITY_SYMBOL], 1));
                    return;
                }
                if (symbol === GROUND_GUIDE_SYMBOL) {
                    this.changeValue(GROUND_GUIDE_SYMBOL, !groundGuidesEnabled());
                    return;
                }
                return originalProcessOk.apply(this, arguments);
            };
        }
        const originalCursorRight = optionsProto.cursorRight;
        if (typeof originalCursorRight === "function") {
            optionsProto.cursorRight = function(wrap) {
                const symbol = this.commandSymbol(this.index());
                if (symbol === QUALITY_SYMBOL) {
                    this.changeValue(QUALITY_SYMBOL, nextAnimationQuality(ConfigManager[QUALITY_SYMBOL], 1));
                    return;
                }
                if (symbol === GROUND_GUIDE_SYMBOL) {
                    this.changeValue(GROUND_GUIDE_SYMBOL, true);
                    return;
                }
                return originalCursorRight.apply(this, arguments);
            };
        }
        const originalCursorLeft = optionsProto.cursorLeft;
        if (typeof originalCursorLeft === "function") {
            optionsProto.cursorLeft = function(wrap) {
                const symbol = this.commandSymbol(this.index());
                if (symbol === QUALITY_SYMBOL) {
                    this.changeValue(QUALITY_SYMBOL, nextAnimationQuality(ConfigManager[QUALITY_SYMBOL], -1));
                    return;
                }
                if (symbol === GROUND_GUIDE_SYMBOL) {
                    this.changeValue(GROUND_GUIDE_SYMBOL, false);
                    return;
                }
                return originalCursorLeft.apply(this, arguments);
            };
        }
    }

    // A shared half-scale readback canvas keeps alpha-bound sampling light.
    // It resizes per sheet for optional non-standard source cell widths.
    const BOUNDS_SAMPLE_HEIGHT = Math.ceil(FRAME_HEIGHT / 2);
    const FRAME_BOUNDS_CANVAS = typeof document !== "undefined"
        ? document.createElement("canvas") : null;
    const FRAME_BOUNDS_CONTEXT = FRAME_BOUNDS_CANVAS
        ? FRAME_BOUNDS_CANVAS.getContext("2d") : null;

    let sharedBackdropBitmap = null;
    function getSharedBackdropBitmap() {
        if (!sharedBackdropBitmap) {
            // This shared bitmap is intentionally transparent. It remains as
            // a lightweight positioning / layer-order companion for the art,
            // but no longer paints a large solid rectangle behind the actor.
            sharedBackdropBitmap = new Bitmap(BACKDROP_WIDTH, BACKDROP_HEIGHT);
        }
        return sharedBackdropBitmap;
    }

    // Each atlas contains a complete 6x5 action sequence. Share this immutable
    // frame index list across actors and action states.
    const ALL_FRAMES = Object.freeze(Array.from({ length: FRAME_COUNT }, (_, index) => index));
    // Preserve the requested logical death frame 2-8 (cell 13) as the final
    // downed pose; play the preceding frames as the transition into it.
    const DEATH_FRAMES = Object.freeze(ALL_FRAMES.slice(0, 14));
    // Fade defeated animated actors over 72 scene updates (about 1.2 seconds at 60 Hz).
    const DEATH_FADE_DURATION_FRAMES = 72;

    function normalizeFrameList(value, fallback = ALL_FRAMES) {
        if (value === "all" || value == null) return fallback;
        if (!Array.isArray(value) || value.length === 0) throw new Error("Invalid animation frame list.");
        const frames = value.map(Number);
        if (frames.some(i => !Number.isInteger(i) || i < 0 || i >= FRAME_COUNT)) throw new Error("Animation frame index is outside the configured atlas.");
        return Object.freeze(frames);
    }
    function normalizeSheetName(value, label) {
        const sheet = String(value || "");
        if (!/^[A-Za-z0-9_-]+$/.test(sheet)) throw new Error("Invalid sheet name for " + label + ": " + sheet);
        return sheet;
    }
    function createClipDefinition(raw, label) {
        if (!raw || typeof raw !== "object") throw new Error("Missing " + label + " clip definition.");
        const fps = Number(raw.fps);
        if (!Number.isFinite(fps) || fps <= 0 || fps > 120) throw new Error("Invalid FPS for " + label + " clip.");
        return Object.freeze({ base: normalizeSheetName(raw.sheet, label), frames: normalizeFrameList(raw.frames), fps, loop: raw.loop === true });
    }

    const GROUNDING_STATES = Object.freeze(["idle", "walk", "attack", "skill", "damage", "death", "result"]);
    const GROUNDING_MODES = Object.freeze(["perFrame", "idleReference"]);
    function normalizeFacing(value, fallback, label) {
        const facing = value == null ? fallback : String(value).trim().toLowerCase();
        if (facing !== "left" && facing !== "right") {
            throw new Error("Invalid facing direction for " + label + ": " + facing);
        }
        return facing;
    }

    function createFrameArtOffsetConfig(raw, profileId) {
        if (raw == null) return Object.freeze({});
        if (typeof raw !== "object" || Array.isArray(raw)) {
            throw new Error("Invalid frameArtOffsetYByState for " + profileId);
        }
        const result = {};
        for (const [state, frameOffsets] of Object.entries(raw)) {
            if (!GROUNDING_STATES.includes(state) ||
                !frameOffsets || typeof frameOffsets !== "object" || Array.isArray(frameOffsets)) {
                throw new Error("Invalid frame art offset state for " + profileId + ": " + state);
            }
            const normalizedOffsets = {};
            for (const [frame, value] of Object.entries(frameOffsets)) {
                const frameIndex = Number(frame);
                const offset = Number(value);
                if (!/^(0|[1-9][0-9]*)$/.test(frame) ||
                    !Number.isInteger(frameIndex) || frameIndex < 0 || frameIndex >= FRAME_COUNT ||
                    !Number.isFinite(offset)) {
                    throw new Error("Invalid frame art offset for " + profileId + " " + state + " frame " + frame);
                }
                normalizedOffsets[frameIndex] = offset;
            }
            result[state] = Object.freeze(normalizedOffsets);
        }
        return Object.freeze(result);
    }

    function createSkillArtOffsetConfig(raw, profileId) {
        if (raw == null) return Object.freeze({});
        if (typeof raw !== "object" || Array.isArray(raw)) {
            throw new Error("Invalid skillArtOffsetXBySlot for " + profileId);
        }
        const result = {};
        for (const [slot, value] of Object.entries(raw)) {
            const slotNumber = Number(slot);
            const offset = Number(value);
            if (!/^[1-3]$/.test(slot) || !Number.isFinite(offset) || Math.abs(offset) > 400) {
                throw new Error("Invalid skill art offset for " + profileId + " slot " + slot);
            }
            result[slotNumber - 1] = offset;
        }
        return Object.freeze(result);
    }

    function createSkillSourceFacingConfig(raw, profileId) {
        if (raw == null) return Object.freeze({});
        if (typeof raw !== "object" || Array.isArray(raw)) {
            throw new Error("Invalid skillSourceFacingBySlot for " + profileId);
        }
        const result = {};
        for (const [slot, value] of Object.entries(raw)) {
            const slotNumber = Number(slot);
            const facing = String(value || "").trim().toLowerCase();
            if (!/^[1-3]$/.test(slot) || (facing !== "left" && facing !== "right")) {
                throw new Error("Invalid skill source facing for " + profileId + " slot " + slot);
            }
            result[slotNumber - 1] = facing;
        }
        return Object.freeze(result);
    }

    function createGroundingConfig(profileData, defaultData, profileId) {
        const profileConfig = profileData && typeof profileData === "object" ? profileData : {};
        const defaultsConfig = defaultData && typeof defaultData === "object" ? defaultData : {};
        const defaultMode = String(profileConfig.defaultMode || defaultsConfig.defaultMode || "idleReference");
        if (!GROUNDING_MODES.includes(defaultMode)) {
            throw new Error("Invalid default grounding mode for " + profileId + ": " + defaultMode);
        }
        const states = Object.assign({}, defaultsConfig.states || {}, profileConfig.states || {});
        for (const [state, value] of Object.entries(states)) {
            const mode = String(value);
            if (!GROUNDING_STATES.includes(state) || !GROUNDING_MODES.includes(mode)) {
                throw new Error("Invalid grounding override for " + profileId + ": " + state + " = " + mode);
            }
            states[state] = mode;
        }
        return Object.freeze({ defaultMode, states: Object.freeze(states) });
    }

    function createActorProfile(profileId, role, actorId, data, defaults) {
        if (!data || typeof data !== "object") throw new Error("Missing profile data: " + profileId);
        const assetFolder = String(data.assetRoot || "");
        if (!/^img\/actor-animations\/[A-Za-z0-9_-]+\/$/.test(assetFolder)) {
            throw new Error("Invalid assetRoot for " + profileId);
        }
        const sourceFacing = normalizeFacing(data.sourceFacing, "right", profileId + " sourceFacing");
        const walkSourceFacing = normalizeFacing(data.walkSourceFacing, sourceFacing, profileId + " walkSourceFacing");
        const idleSourceFacing = normalizeFacing(data.idleSourceFacing, sourceFacing, profileId + " idleSourceFacing");
        const idleFacing = normalizeFacing(data.idleFacing, "left", profileId + " idleFacing");
        const defaultFacing = normalizeFacing(data.defaultFacing, "left", profileId + " defaultFacing");
        const anchor = data.anchor;
        if (!anchor || typeof anchor !== "object" || Array.isArray(anchor)) throw new Error("Missing or invalid anchor for " + profileId);
        const anchorType = String(anchor.type || "ground").toLowerCase();
        const nx = Number(anchor.x), ny = Number(anchor.y);
        if (!["ground", "shadow"].includes(anchorType) ||
            !Number.isFinite(nx) || !Number.isFinite(ny) || nx < 0 || nx > 1 || ny < 0 || ny > 1) {
            throw new Error("Invalid normalized anchor for " + profileId);
        }
        const rawArtOffset = data.artOffset == null ? (defaults.artOffset || {}) : data.artOffset;
        if (!rawArtOffset || typeof rawArtOffset !== "object" || Array.isArray(rawArtOffset)) {
            throw new Error("Invalid visual art offsets for " + profileId);
        }
        const artOffsetX = rawArtOffset.x == null ? 0 : Number(rawArtOffset.x);
        const artOffsetBottom = rawArtOffset.bottom == null ? 0 : Number(rawArtOffset.bottom);
        if (!Number.isFinite(artOffsetX) || !Number.isFinite(artOffsetBottom)) {
            throw new Error("Invalid visual art offsets for " + profileId);
        }
        const grounding = createGroundingConfig(data.grounding, defaults.grounding, profileId);
        const displayBounds = data.displayBounds == null ? (defaults.displayBounds || {}) : data.displayBounds;
        if (!displayBounds || typeof displayBounds !== "object" || Array.isArray(displayBounds)) {
            throw new Error("Invalid displayBounds for " + profileId);
        }
        const displayWidth = Number(displayBounds.width), displayHeight = Number(displayBounds.height);
        if (!Number.isFinite(displayWidth) || !Number.isFinite(displayHeight) ||
            !(displayWidth > 0) || !(displayHeight > 0)) {
            throw new Error("Invalid displayBounds for " + profileId);
        }
        const clips = data.clips || {};
        const idle = createClipDefinition(clips.idle, profileId + " idle");
        const walk = createClipDefinition(clips.walk, profileId + " walk");
        const attack = createClipDefinition(clips.attack, profileId + " attack");
        const skillData = clips.skill;
        if (!skillData || !Array.isArray(skillData.sheets) || skillData.sheets.length !== 3) throw new Error("Exactly three skill sheets required for " + profileId);
        const skillSheets = Object.freeze(skillData.sheets.map((sheet, i) => normalizeSheetName(sheet, profileId + " skill " + (i + 1))));
        const skillFps = Number(skillData.fps);
        if (!Number.isFinite(skillFps) || skillFps <= 0 || skillFps > 120) throw new Error("Invalid skill FPS for " + profileId);
        const skill = Object.freeze({ base: skillSheets[0], frames: normalizeFrameList(skillData.frames), fps: skillFps, loop: skillData.loop === true });
        const damage = createClipDefinition(clips.damage, profileId + " damage");
        const death = createClipDefinition(clips.death, profileId + " death");
        const result = createClipDefinition(clips.result, profileId + " result");
        const declaredSheetNames = [
            idle.base, walk.base, attack.base,
            ...skillSheets, damage.base, death.base, result.base
        ];
        const rawSheetCellWidths = data.sheetCellWidths == null ? {} : data.sheetCellWidths;
        if (!rawSheetCellWidths || typeof rawSheetCellWidths !== "object" || Array.isArray(rawSheetCellWidths)) {
            throw new Error("Invalid sheetCellWidths for " + profileId);
        }
        const sheetCellWidths = Object.create(null);
        for (const [sheetName, rawWidth] of Object.entries(rawSheetCellWidths)) {
            if (!declaredSheetNames.includes(sheetName)) throw new Error("sheetCellWidths references an undeclared sheet for " + profileId + ": " + sheetName);
            const width = Number(rawWidth);
            if (!Number.isInteger(width) || width < 64 || width > 2048) throw new Error("Invalid source cell width for " + profileId + " / " + sheetName);
            sheetCellWidths[sheetName] = width;
        }
        const offsets = createFrameArtOffsetConfig(data.frameArtOffsetYByState, profileId);
        const skillArtOffsets = createSkillArtOffsetConfig(data.skillArtOffsetXBySlot, profileId);
        const skillSourceFacings = createSkillSourceFacingConfig(data.skillSourceFacingBySlot, profileId);
        const attackHitFrame = data.attackHitFrame == null ? 0 : Number(data.attackHitFrame);
        const attackAdvanceX = data.attackAdvanceX == null ? 0 : Number(data.attackAdvanceX);
        if (!Number.isInteger(attackHitFrame) || attackHitFrame < 0 ||
            attackHitFrame > FRAME_COUNT || !Number.isFinite(attackAdvanceX) ||
            attackAdvanceX < 0 || attackAdvanceX > 80) {
            throw new Error("Invalid attack timing / visual advance for " + profileId);
        }
        return Object.freeze({
            profileId, actorClass: role, actorId, archetype: String(data.archetype || "custom"),
            sourceFacing, walkSourceFacing, idleSourceFacing, idleFacing, defaultFacing, assetFolder,
            idleFacingFlip: idleSourceFacing !== idleFacing,
            defaultFacingFlip: sourceFacing !== defaultFacing,
            allowMovementFlip: data.allowMovementFlip !== false,
            pivot: Object.freeze({ type: anchorType, x: nx * FRAME_WIDTH, y: ny * FRAME_HEIGHT, normalizedX: nx, normalizedY: ny }),
            displayWidth, displayHeight,
            artOffsetX,
            artBottomOffset: artOffsetBottom,
            grounding,
            attackHitFrame, attackAdvanceX,
            frameArtOffsetYByState: offsets,
            skillArtOffsetXBySlot: skillArtOffsets,
            skillSourceFacingBySlot: skillSourceFacings,
            skillSheets,
            sheetCellWidths: Object.freeze(sheetCellWidths),
            animations: Object.freeze({ idle, walk, attack, skill, damage, death, result })
        });
    }
    let ACTOR_PROFILES = Object.freeze({});
    let ACTOR_PROFILES_BY_ID = new Map();
    let ACTOR_PROFILES_BY_ROLE = new Map();
    let PROFILE_MANIFEST_STATE = "loading";
    let PROFILE_MANIFEST_ERROR = "";
    function installAnimationManifest(manifest) {
        if (!manifest || Number(manifest.schemaVersion) !== 2 || !manifest.profiles || !Array.isArray(manifest.actorMappings) || !manifest.actorMappings.length) throw new Error("Unsupported or incomplete CC_AnimationProfiles.json (schemaVersion 2 required).");
        const defaults = manifest.defaults || {}, roleProfiles = {}, idProfiles = new Map(), roleMap = new Map();
        const bridgeIds = window.CC_DatabaseBridge && window.CC_DatabaseBridge.actorIds ? window.CC_DatabaseBridge.actorIds : {};
        for (const mapping of manifest.actorMappings) {
            const role = String(mapping.role || "").trim().toUpperCase(), profileId = String(mapping.profileId || "").trim(), defaultId = Number(mapping.defaultDatabaseId);
            if (!/^[A-Z0-9_]+$/.test(role) || !/^[a-z0-9_-]+$/.test(profileId) || !Number.isInteger(defaultId) || defaultId < 0) throw new Error("Invalid actorMappings entry.");
            if (!Object.prototype.hasOwnProperty.call(manifest.profiles, profileId)) throw new Error("Missing mapped profile: " + profileId);
            const configuredId = Number(bridgeIds[role]), effectiveId = Number.isInteger(configuredId) && configuredId > 0 ? configuredId : defaultId;
            // A zero default means this role is opt-in and requires an explicit
            // DatabaseBridge Actor ID. This keeps an unassigned KNIGHT from
            // silently taking the WARRIOR actor's database identity.
            if (!Number.isInteger(effectiveId) || effectiveId <= 0) continue;
            if (roleMap.has(role)) throw new Error("Duplicate actor role mapping: " + role);
            const existingProfile = idProfiles.get(effectiveId);
            if (existingProfile && existingProfile.profileId !== profileId) {
                throw new Error("Conflicting animation profiles for Actor ID " + effectiveId);
            }
            // Multiple battle roles may intentionally use one Actor ID and one
            // profile. Reuse the same object instead of treating that alias as a
            // duplicate; separately configured IDs get separate profile objects.
            const profile = existingProfile || createActorProfile(profileId, role, effectiveId, manifest.profiles[profileId], defaults);
            idProfiles.set(effectiveId, profile); roleMap.set(role, profile); roleProfiles[role] = profile;
        }
        if (!Object.keys(roleProfiles).length) throw new Error("No valid actor profiles in manifest.");
        ACTOR_PROFILES = Object.freeze(roleProfiles); ACTOR_PROFILES_BY_ID = idProfiles; ACTOR_PROFILES_BY_ROLE = roleMap;
        const offset = defaults.artOffset || {};
        DEFAULT_ART_OFFSETS = Object.freeze({ x: Number.isFinite(Number(offset.x)) ? Number(offset.x) : FALLBACK_ART_OFFSET_X, bottom: Number.isFinite(Number(offset.bottom)) ? Number(offset.bottom) : FALLBACK_ART_BOTTOM_OFFSET });
        PROFILE_MANIFEST_STATE = "ready"; PROFILE_MANIFEST_ERROR = "";
        const ids = Object.fromEntries(Array.from(roleMap.entries()).map(entry => [entry[0], entry[1].actorId]));
        console.info("[" + PLUGIN_NAME + "] Loaded " + Object.keys(roleProfiles).length + " actor profiles. Actor IDs: " + JSON.stringify(ids));
        const scene = typeof SceneManager !== "undefined" ? SceneManager._scene : null;
        if (scene && Array.isArray(scene._players)) for (const unit of scene._players) {
            if (!actorProfileForUnit(unit)) continue;
            if (typeof scene.refreshUnitSprite === "function") scene.refreshUnitSprite(unit, true);
            createAnimation(scene, unit);
        }
    }
    function loadAnimationManifest() {
        if (typeof XMLHttpRequest === "undefined") { PROFILE_MANIFEST_STATE = "error"; PROFILE_MANIFEST_ERROR = "XMLHttpRequest unavailable"; console.warn("[" + PLUGIN_NAME + "] " + PROFILE_MANIFEST_ERROR + ". Using database graphics."); return; }
        const xhr = new XMLHttpRequest();
        try {
            xhr.open("GET", "data/CC_AnimationProfiles.json"); xhr.overrideMimeType("application/json");
            xhr.onload = function() { try {
                if (xhr.status >= 400 || !xhr.responseText) throw new Error("HTTP " + xhr.status + " while loading animation profile manifest.");
                installAnimationManifest(JSON.parse(xhr.responseText));
            } catch (error) { PROFILE_MANIFEST_STATE = "error"; PROFILE_MANIFEST_ERROR = String(error && error.message || error); console.warn("[" + PLUGIN_NAME + "] Manifest load failed: " + PROFILE_MANIFEST_ERROR + ". Using database graphics."); } };
            xhr.onerror = function() { PROFILE_MANIFEST_STATE = "error"; PROFILE_MANIFEST_ERROR = "Request failed for data/CC_AnimationProfiles.json"; console.warn("[" + PLUGIN_NAME + "] " + PROFILE_MANIFEST_ERROR + ". Using database graphics."); };
            xhr.send();
        } catch (error) { PROFILE_MANIFEST_STATE = "error"; PROFILE_MANIFEST_ERROR = String(error && error.message || error); console.warn("[" + PLUGIN_NAME + "] Manifest request failed: " + PROFILE_MANIFEST_ERROR + ". Using database graphics."); }
    }

    const SceneClass = window.Scene_CCPrototype;
    if (!SceneClass || !SceneClass.prototype) {
        console.error(`[${PLUGIN_NAME}] CC_Prototype.js must be loaded before CC_ActorAnimation.js.`);
        return;
    }

    const proto = SceneClass.prototype;
    if (proto._ccActorAnimationInstalled) {
        console.warn(`[${PLUGIN_NAME}] Add-on is already installed; duplicate load ignored.`);
        return;
    }
    proto._ccActorAnimationInstalled = true;

    function actorProfileForUnit(unit) {
        if (!unit || PROFILE_MANIFEST_STATE !== "ready") return null;
        // A real database Actor owns its animation profile independently of
        // the tactical role derived from its RPG Maker Class. This lets (for
        // example) Actor 1 keep Rino's animation after becoming WARRIOR or MAGE.
        const databaseActorId = Number(unit.databaseActorId) || 0;
        if (databaseActorId > 0) {
            return ACTOR_PROFILES_BY_ID.get(databaseActorId) || null;
        }
        // Prototype-only units without a database Actor retain the legacy
        // tactical-role lookup as a compatibility fallback.
        const role = String(unit.className || "").trim().toUpperCase();
        return ACTOR_PROFILES_BY_ROLE.get(role) || null;
    }

    function isTargetActor(unit) {
        return !!actorProfileForUnit(unit);
    }

    function isDeadUnit(unit) {
        if (!unit) return false;
        if (unit.alive === false) return true;
        const hp = Number(unit.hp);
        return Number.isFinite(hp) && hp <= 0;
    }

    function frameBitmapName(state, animation = null) {
        const animations = animation && animation.profile
            ? animation.profile.animations : null;
        const definition = animations
            ? (animations[state] || animations.idle) : null;
        return animation && animation.sheetName
            ? animation.sheetName : (definition ? definition.base : "");
    }

    function atlasCellWidth(profile, bitmapName) {
        const configured = profile && profile.sheetCellWidths ? Number(profile.sheetCellWidths[bitmapName]) : FRAME_WIDTH;
        return Number.isInteger(configured) && configured >= 64 && configured <= 2048 ? configured : FRAME_WIDTH;
    }
    function atlasCellOrigin(frameIndex, frameWidth = FRAME_WIDTH, frameHeight = FRAME_HEIGHT) {
        const index = Math.max(0, Math.min(FRAME_COUNT - 1, Math.floor(Number(frameIndex) || 0)));
        return { x:(index % FRAME_COLUMNS)*frameWidth, y:Math.floor(index / FRAME_COLUMNS)*frameHeight };
    }
    function getAtlasFrameBounds(source, frameWidth = FRAME_WIDTH, frameHeight = FRAME_HEIGHT) {
        const sampleWidth=Math.ceil(frameWidth/2), sampleHeight=Math.ceil(frameHeight/2);
        const atlasSampleWidth=sampleWidth*FRAME_COLUMNS, atlasSampleHeight=sampleHeight*FRAME_ROWS;
        if(FRAME_BOUNDS_CANVAS && (FRAME_BOUNDS_CANVAS.width!==atlasSampleWidth || FRAME_BOUNDS_CANVAS.height!==atlasSampleHeight)){
            FRAME_BOUNDS_CANVAS.width=atlasSampleWidth; FRAME_BOUNDS_CANVAS.height=atlasSampleHeight;
        }
        const fallbackBounds=Array.from({length:FRAME_COUNT},(_,i)=>{
            const origin=atlasCellOrigin(i,frameWidth,frameHeight);
            return {x:0,y:0,width:frameWidth,height:frameHeight,cellX:origin.x,cellY:origin.y};
        });
        const sourceCanvas=source && (source.canvas || source._canvas);
        if(!FRAME_BOUNDS_CONTEXT || !sourceCanvas || sourceCanvas.width<FRAME_COLUMNS*frameWidth || sourceCanvas.height<FRAME_ROWS*frameHeight) return fallbackBounds;
        try{
            FRAME_BOUNDS_CONTEXT.clearRect(0,0,atlasSampleWidth,atlasSampleHeight);
            FRAME_BOUNDS_CONTEXT.drawImage(sourceCanvas,0,0,FRAME_COLUMNS*frameWidth,FRAME_ROWS*frameHeight,0,0,atlasSampleWidth,atlasSampleHeight);
            const pixels=FRAME_BOUNDS_CONTEXT.getImageData(0,0,atlasSampleWidth,atlasSampleHeight).data;
            const scaleX=frameWidth/sampleWidth,scaleY=frameHeight/sampleHeight,results=new Array(FRAME_COUNT);
            for(let i=0;i<FRAME_COUNT;i++){
                const origin=atlasCellOrigin(i,frameWidth,frameHeight);
                const col=i%FRAME_COLUMNS,row=Math.floor(i/FRAME_COLUMNS),sx=col*sampleWidth,sy=row*sampleHeight;
                let minX=sampleWidth,minY=sampleHeight,maxX=-1,maxY=-1;
                for(let y=0;y<sampleHeight;y++){
                    const rowOffset=((sy+y)*atlasSampleWidth+sx)*4+3;
                    for(let x=0;x<sampleWidth;x++) if(pixels[rowOffset+x*4]>8){
                        if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
                    }
                }
                if(maxX<minX || maxY<minY){results[i]={...fallbackBounds[i],empty:true};continue;}
                const pad=6;
                minX=Math.max(0,Math.floor(minX*scaleX)-pad);minY=Math.max(0,Math.floor(minY*scaleY)-pad);
                maxX=Math.min(frameWidth-1,Math.ceil((maxX+1)*scaleX)-1+pad);maxY=Math.min(frameHeight-1,Math.ceil((maxY+1)*scaleY)-1+pad);
                results[i]={x:minX,y:minY,width:maxX-minX+1,height:maxY-minY+1,cellX:origin.x,cellY:origin.y};
            }
            return results;
        }catch(error){console.warn(`[${PLUGIN_NAME}] Could not inspect atlas transparency; using full frame bounds.`,error);return fallbackBounds;}
    }
    // Build a compact 6x5 atlas once per action sheet. A single global scale
    // is established from the first atlas for this profile and reused by every action sheet.
    // The compact cells retain the scaled source-cell dimensions, so even a
    // wider attack pose cannot be clipped when it exceeds the reference pose.
    // Cropped frame bounds and center-bottom anchor compensation are preserved.
    function buildCompactAtlas(source, bitmapName, quality, profile) {
        const frameWidth = atlasCellWidth(profile, bitmapName);
        const frameBounds = getAtlasFrameBounds(source, frameWidth, FRAME_HEIGHT);
        const fixedCellShizuruTest = !!(profile &&
            profile.profileId === FIXED_CELL_TEST_PROFILE);
        let maxFrameWidth = 0;
        let maxFrameHeight = 0;

        // Inspect all 30 cells before drawing so one frame cannot receive a
        // different zoom factor from another frame in the same atlas.
        for (let frameIndex = 0; frameIndex < FRAME_COUNT; frameIndex++) {
            const bounds = frameBounds[frameIndex];
            if (!bounds.empty) {
                maxFrameWidth = Math.max(maxFrameWidth, bounds.width);
                maxFrameHeight = Math.max(maxFrameHeight, bounds.height);
            }
        }

        if (!(maxFrameWidth > 0) || !(maxFrameHeight > 0)) {
            throw new Error("The source atlas contains no visible animation frames.");
        }

        // The first requested sheet (normally idle) defines this character's
        // pixels-to-screen ratio. All of that character's action atlases reuse it.
        const profileKey = profile && profile.profileId
            ? profile.profileId : "DEFAULT";
        let displayScale = FRAME_SCALE_BY_PROFILE.get(profileKey) || 0;
        const establishesDisplayScale = !(displayScale > 0);
        if (establishesDisplayScale) {
            displayScale = Math.min(
                (profile && profile.displayWidth || DEFAULT_DISPLAY_WIDTH) / maxFrameWidth,
                (profile && profile.displayHeight || DEFAULT_DISPLAY_HEIGHT) / maxFrameHeight
            );
        }

        const normalizedQuality = normalizeAnimationQuality(quality);
        const qualityMultiplier = QUALITY_PRESETS[normalizedQuality].resolutionMultiplier;
        const textureScale = displayScale * qualityMultiplier;
        // Higher presets add source pixels but are scaled down by the inverse
        // sprite factor, so the battler occupies exactly the same screen area.
        const cellWidth = Math.max(1, Math.ceil(frameWidth * textureScale));
        const cellHeight = Math.max(1, Math.ceil(FRAME_HEIGHT * textureScale));
        const compact = new Bitmap(
            FRAME_COLUMNS * cellWidth,
            FRAME_ROWS * cellHeight
        );
        compact.smooth = true;
        const anchors = new Array(FRAME_COUNT);
        const visibleBounds = new Array(FRAME_COUNT);
        const fixedCellPivot = fixedCellShizuruTest ? profile.pivot : null;
        // Use normalized pivot coordinates so the wider 965px Skill 3 cells
        // retain the same relative anchor as the standard 540px-wide sheets.
        const fixedCellAnchor = fixedCellShizuruTest ? {
            centerX: (frameWidth * 0.5 - fixedCellPivot.normalizedX * frameWidth) *
                (cellWidth / frameWidth / qualityMultiplier),
            bottomY: (FRAME_HEIGHT - fixedCellPivot.normalizedY * FRAME_HEIGHT) *
                (cellHeight / FRAME_HEIGHT / qualityMultiplier)
        } : null;

        try {
            const sourceCanvas = source.canvas || source._canvas;
            const compactContext = compact.context || compact._context;
            if (!sourceCanvas || !compactContext) {
                throw new Error("A source or destination canvas is unavailable for atlas compaction.");
            }

            for (let frameIndex = 0; frameIndex < FRAME_COUNT; frameIndex++) {
                const bounds = frameBounds[frameIndex];
                const col = frameIndex % FRAME_COLUMNS;
                const row = Math.floor(frameIndex / FRAME_COLUMNS);

                // Fixed-cell test path: preserve the authored source-cell coordinates.
                // No alpha crop or per-frame center/bottom compensation is used.
                if (fixedCellShizuruTest) {
                    anchors[frameIndex] = fixedCellAnchor;
                    if (!bounds.empty) {
                        // Shizuru retains the full source cell; map its alpha
                        // bounds into the compact cell for accurate visual anchors.
                        visibleBounds[frameIndex] = {
                            x: bounds.x * (cellWidth / frameWidth),
                            y: bounds.y * (cellHeight / FRAME_HEIGHT),
                            width: bounds.width * (cellWidth / frameWidth),
                            height: bounds.height * (cellHeight / FRAME_HEIGHT)
                        };
                        compactContext.drawImage(
                            sourceCanvas,
                            bounds.cellX, bounds.cellY, frameWidth, FRAME_HEIGHT,
                            col * cellWidth, row * cellHeight, cellWidth, cellHeight
                        );
                    } else {
                        visibleBounds[frameIndex] = null;
                    }
                    continue;
                }

                if (bounds.empty) {
                    anchors[frameIndex] = { centerX: 0, bottomY: 0 };
                    visibleBounds[frameIndex] = null;
                    continue;
                }

                // All poses use the same pixels-to-screen scale. Only their
                // transparent crop bounds differ; crop alignment never changes
                // the character's actual zoom.
                const drawWidth = Math.max(1, Math.round(bounds.width * textureScale));
                const drawHeight = Math.max(1, Math.round(bounds.height * textureScale));
                // Store crop-anchor offsets in logical screen pixels, not in
                // high-resolution texture pixels, so positioning is unchanged.
                const pivot = profile && profile.pivot;
                if (!pivot) throw new Error("Profile " + (profile && profile.profileId || "unknown") + " has no fixed pivot.");
                // Store each trimmed crop's location relative to one invariant
                // profile pivot, not relative to that frame's alpha-box origin.
                const pivotX = pivot.normalizedX * frameWidth;
                const pivotY = pivot.normalizedY * FRAME_HEIGHT;
                const cropPivotOffsetX =
                    (bounds.x + bounds.width * 0.5 - pivotX) * displayScale;
                const cropPivotOffsetY =
                    (bounds.y + bounds.height - pivotY) * displayScale;
                // The declared pivot is the actual positioning origin. The crop
                // bottom is positioned relative to this point so the same shadow /
                // ground anchor lands at the battlefield root in every frame.

                // Center horizontally and align the crop bottom inside each
                // identically-sized compact cell. Compensate back to the
                // original source-cell center-bottom anchor when positioning.
                const dx = col * cellWidth + Math.round((cellWidth - drawWidth) / 2);
                const dy = row * cellHeight + cellHeight - drawHeight;
                // Record the exact destination rectangle of the cropped pose.
                visibleBounds[frameIndex] = {
                    x: dx - col * cellWidth,
                    y: dy - row * cellHeight,
                    width: drawWidth,
                    height: drawHeight
                };
                anchors[frameIndex] = {
                    centerX: cropPivotOffsetX,
                    bottomY: cropPivotOffsetY
                };

                compactContext.drawImage(
                    sourceCanvas,
                    bounds.cellX + bounds.x,
                    bounds.cellY + bounds.y,
                    bounds.width,
                    bounds.height,
                    dx,
                    dy,
                    drawWidth,
                    drawHeight
                );
            }

            if (establishesDisplayScale) {
                FRAME_SCALE_BY_PROFILE.set(profileKey, displayScale);
                console.info(
                    `[${PLUGIN_NAME}] ${profileKey} frame scale established from ${bitmapName || "first-loaded-atlas"}: ${displayScale.toFixed(4)}.`
                );
            }

            // Keep the first visible idle pose as the default reference for
            // other actions, preserving the previously tuned idle placement.
            if (profile && profile.animations &&
                bitmapName === profile.animations.idle.base) {
                const referenceFrameIndex = frameBounds.findIndex(bounds => bounds && !bounds.empty);
                const referenceAnchor = referenceFrameIndex >= 0
                    ? anchors[referenceFrameIndex] : null;
                if (referenceAnchor && Number.isFinite(Number(referenceAnchor.bottomY))) {
                    IDLE_REFERENCE_BY_PROFILE.set(profileKey, Number(referenceAnchor.bottomY));
                }
            }

            // Upload the completed texture once rather than once per frame.
            if (compact.baseTexture && typeof compact.baseTexture.update === "function") {
                compact.baseTexture.update();
            }
            return {
                bitmap: compact,
                anchors,
                visibleBounds,
                cellWidth,
                cellHeight,
                scale: displayScale,
                quality: normalizedQuality,
                qualityMultiplier
            };
        } catch (error) {
            if (typeof compact.destroy === "function") compact.destroy();
            throw error;
        }
    }

    function failCompactAtlasLoad(atlasKey, pending, error = null) {
        if (PENDING_ATLAS_LOADS.get(atlasKey) !== pending) return;
        PENDING_ATLAS_LOADS.delete(atlasKey);
        if (ACTIVE_ATLAS_LOAD === atlasKey) ACTIVE_ATLAS_LOAD = "";
        const source = pending && pending.source;
        if (source && typeof source.destroy === "function") source.destroy();

        for (const [animation, unit] of pending.waiters) {
            if (unit && unit._ccActorAnimation === animation &&
                animation.pendingAtlasKey === atlasKey) {
                animation.pendingSheetName = "";
                animation.pendingAtlasKey = "";
                animation.failedSheetName = atlasKey;
            }
        }
        if (error) console.error(
            `[${PLUGIN_NAME}] Atlas load failed: ${pending.bitmapName} (${pending.quality}).`, error
        );
    }

    function startNextCompactAtlasLoad() {
        if (ACTIVE_ATLAS_LOAD) return;

        while (ATLAS_LOAD_QUEUE.length > 0) {
            const atlasKey = ATLAS_LOAD_QUEUE.shift();
            const pending = PENDING_ATLAS_LOADS.get(atlasKey);
            if (!pending || pending.started) continue;
            if (pending.waiters.size === 0 && !pending.isProfileCalibration) {
                PENDING_ATLAS_LOADS.delete(atlasKey);
                continue;
            }

            if (typeof Bitmap.load !== "function") {
                failCompactAtlasLoad(atlasKey, pending,
                    new Error("Bitmap.load is unavailable in this RPG Maker MZ runtime."));
                continue;
            }

            pending.started = true;
            ACTIVE_ATLAS_LOAD = atlasKey;
            try {
                const source = Bitmap.load(pending.assetFolder + pending.bitmapName + ".png");
                if (!source || typeof source.addLoadListener !== "function") {
                    failCompactAtlasLoad(atlasKey, pending,
                        new Error("Bitmap.load did not return a loadable Bitmap."));
                    continue;
                }
                pending.source = source;
                source.addLoadListener(() => finishCompactAtlasLoad(atlasKey, pending));
                return;
            } catch (error) {
                failCompactAtlasLoad(atlasKey, pending, error);
            }
        }
    }

    function finishCompactAtlasLoad(atlasKey, pending) {
        if (PENDING_ATLAS_LOADS.get(atlasKey) !== pending) return;
        const source = pending.source;
        let compact = null;
        const generationIsCurrent = pending.qualityGeneration === QUALITY_GENERATION &&
            pending.quality === currentAnimationQuality();
        const hasCurrentWaiter = generationIsCurrent &&
            Array.from(pending.waiters.entries()).some(([animation, unit]) =>
                unit && unit._ccActorAnimation === animation &&
                animation.pendingAtlasKey === atlasKey &&
                animation.pendingSheetName === pending.bitmapName
            );
        const needsProfileCalibration = generationIsCurrent &&
            pending.isProfileCalibration && !profileCalibrationReady(pending.profile);

        try {
            if (hasCurrentWaiter || needsProfileCalibration) {
                compact = buildCompactAtlas(source, pending.bitmapName, pending.quality, pending.profile);
                compact.referenceCount = 0;
                compact.lastUsed = ++COMPACT_ATLAS_CACHE_CLOCK;
                COMPACT_ATLAS_CACHE.set(atlasKey, compact);
            }
        } catch (error) {
            console.error(
                `[${PLUGIN_NAME}] Could not compact atlas ${pending.bitmapName}.`, error
            );
        } finally {
            PENDING_ATLAS_LOADS.delete(atlasKey);
            if (ACTIVE_ATLAS_LOAD === atlasKey) ACTIVE_ATLAS_LOAD = "";
            // Keep only the compact, quality-specific atlas in memory.
            if (source && typeof source.destroy === "function") source.destroy();
        }

        if (compact) {
            for (const [animation, unit] of pending.waiters) {
                if (!unit || unit._ccActorAnimation !== animation ||
                    animation.pendingAtlasKey !== atlasKey) continue;
                animation.pendingSheetName = "";
                animation.pendingAtlasKey = "";
                animation.failedSheetName = "";
                applyAnimationFrame(unit, animation);
            }
        } else {
            for (const [animation, unit] of pending.waiters) {
                if (unit && unit._ccActorAnimation === animation &&
                    animation.pendingAtlasKey === atlasKey) {
                    animation.pendingSheetName = "";
                    animation.pendingAtlasKey = "";
                    animation.failedSheetName = atlasKey;
                }
            }
        }

        // Only one large source PNG is decoded at a time, even when different
        // quality presets request the same action during a scene transition.
        startNextCompactAtlasLoad();
    }

    function profileCalibrationReady(profile) {
        const profileKey = profile && profile.profileId ? profile.profileId : "DEFAULT";
        return (Number(FRAME_SCALE_BY_PROFILE.get(profileKey)) || 0) > 0 &&
            IDLE_REFERENCE_BY_PROFILE.has(profileKey);
    }
    function ensureProfileIdleCalibration(profile, quality) {
        if (!profile || profileCalibrationReady(profile)) return;
        const idleName = profile.animations.idle.base;
        const idleKey = animationAtlasKey(idleName, quality, QUALITY_GENERATION, profile);
        if (COMPACT_ATLAS_CACHE.has(idleKey)) return;
        let pending = PENDING_ATLAS_LOADS.get(idleKey);
        if (pending) {
            pending.isProfileCalibration = true;
            if (!pending.started) {
                const queuedIndex = ATLAS_LOAD_QUEUE.indexOf(idleKey);
                if (queuedIndex > 0) {
                    ATLAS_LOAD_QUEUE.splice(queuedIndex, 1);
                    ATLAS_LOAD_QUEUE.unshift(idleKey);
                }
            }
            return;
        }
        pending = {
            bitmapName: idleName,
            assetFolder: profile.assetFolder,
            profile,
            quality,
            qualityGeneration: QUALITY_GENERATION,
            source: null,
            started: false,
            isProfileCalibration: true,
            waiters: new Map()
        };
        PENDING_ATLAS_LOADS.set(idleKey, pending);
        ATLAS_LOAD_QUEUE.unshift(idleKey);
        startNextCompactAtlasLoad();
    }

    function requestCompactAtlas(unit, animation, bitmapName, quality, atlasKey) {
        const profile = animation.profile;
        const idleName = profile.animations.idle.base;
        // The idle atlas establishes scale and idle-reference grounding. Load it
        // first even if the actor changes state before the first image is ready.
        if (bitmapName !== idleName && !profileCalibrationReady(profile)) {
            ensureProfileIdleCalibration(profile, quality);
        }

        removePendingAtlasWaiter(animation, atlasKey);
        animation.pendingSheetName = bitmapName;
        animation.pendingAtlasKey = atlasKey;
        let pending = PENDING_ATLAS_LOADS.get(atlasKey);
        if (pending) {
            pending.waiters.set(animation, unit);
            if (bitmapName === idleName) pending.isProfileCalibration = true;
            return;
        }

        pending = {
            bitmapName,
            assetFolder: profile.assetFolder,
            profile,
            quality,
            qualityGeneration: QUALITY_GENERATION,
            source: null,
            started: false,
            isProfileCalibration: bitmapName === idleName,
            waiters: new Map([[animation, unit]])
        };
        PENDING_ATLAS_LOADS.set(atlasKey, pending);
        if (pending.isProfileCalibration) ATLAS_LOAD_QUEUE.unshift(atlasKey);
        else ATLAS_LOAD_QUEUE.push(atlasKey);
        startNextCompactAtlasLoad();
    }

    function updateFailedAtlasLoads() {
        if (!ACTIVE_ATLAS_LOAD) return;
        const atlasKey = ACTIVE_ATLAS_LOAD;
        const pending = PENDING_ATLAS_LOADS.get(atlasKey);
        const source = pending && pending.source;
        if (!source || typeof source.isError !== "function" || !source.isError()) return;
        failCompactAtlasLoad(atlasKey, pending,
            new Error("The PNG could not be decoded or loaded."));
        startNextCompactAtlasLoad();
    }

    function removeChildIfAttached(scene, child) {
        if (child && child.parent && scene && typeof scene.removeChild === "function") {
            scene.removeChild(child);
        }
    }

    function removePendingAtlasWaiter(animation, keepAtlasKey = "", cancelCalibrationIfUnused = false) {
        if (!animation) return;
        for (const [atlasKey, pending] of PENDING_ATLAS_LOADS) {
            if (atlasKey === keepAtlasKey) continue;
            pending.waiters.delete(animation);
            if (pending.waiters.size !== 0) continue;
            if (cancelCalibrationIfUnused && pending.isProfileCalibration) {
                pending.isProfileCalibration = false;
            }
            if (!pending.started && !pending.isProfileCalibration) {
                PENDING_ATLAS_LOADS.delete(atlasKey);
                const queueIndex = ATLAS_LOAD_QUEUE.indexOf(atlasKey);
                if (queueIndex >= 0) ATLAS_LOAD_QUEUE.splice(queueIndex, 1);
            }
        }
    }

    // The core moves a selected unit card above the battlefield sprites. Keep
    // the animated replacement directly above that card, not behind it, while
    // leaving later UI / popup layers in their existing order.
    function raiseAnimationAboveCard(scene, unit) {
        const animation = unit && unit._ccActorAnimation;
        const card = unit && unit.sprite;
        if (!scene || !animation || !card || card.parent !== scene ||
            typeof scene.addChildAt !== "function") return;

        removeChildIfAttached(scene, animation.backdrop);
        removeChildIfAttached(scene, animation.art);
        const guides = animation.groundGuides;
        if (guides) {
            removeChildIfAttached(scene, guides.root);
            removeChildIfAttached(scene, guides.pivot);
        }
        let cardIndex = scene.children.indexOf(card);
        if (cardIndex < 0) return;
        scene.addChildAt(animation.backdrop, Math.min(cardIndex + 1, scene.children.length));
        cardIndex = scene.children.indexOf(card);
        scene.addChildAt(animation.art, Math.min(cardIndex + 2, scene.children.length));
        if (guides) {
            let artIndex = scene.children.indexOf(animation.art);
            scene.addChildAt(guides.root, Math.min(artIndex + 1, scene.children.length));
            artIndex = scene.children.indexOf(guides.root);
            scene.addChildAt(guides.pivot, Math.min(artIndex + 1, scene.children.length));
        }
    }

    function createAnimation(scene, unit) {
        const profile = actorProfileForUnit(unit);
        if (!profile || !scene) return null;
        if (unit._ccActorAnimation) return unit._ccActorAnimation;
        const card = unit.sprite || null;

        // Keep the shared transparent alignment layer for stable sprite order;
        // the visible ground shadow remains on the separate unit anchor.
        const backdrop = new Sprite(getSharedBackdropBitmap());
        if (backdrop.anchor && typeof backdrop.anchor.set === "function") {
            backdrop.anchor.set(0.5, 0.5);
        }
        backdrop._ccActorAnimationBackdrop = true;

        const art = new Sprite();
        if (art.anchor && typeof art.anchor.set === "function") {
            // The visible crop is bottom-center anchored. syncAnimationPosition
            // compensates for the crop's offset from the shared source-canvas
            // center-bottom anchor, keeping every pose on the same battler root.
            art.anchor.set(0.5, 1.0);
        }
        art._ccActorAnimationArt = true;

        scene.addChild(backdrop);
        scene.addChild(art);

        // The actor-card width is compressed to fit a battlefield cell. That
        // compression must not shrink the independent animated character.
        const scaleX = 1;
        const scaleY = 1;
        const animation = {
            ownerScene: scene,
            profile,
            backdrop,
            art,
            groundGuides: null,
            state: "idle",
            sheetName: profile.animations.idle.base,
            frames: profile.animations.idle.frames,
            skillSlot: 0,
            pendingBasicAttack: null,
            attackAdvanceDirection: 0,
            pendingSheetName: "",
            pendingAtlasKey: "",
            frame: 0,
            ticks: 0,
            loop: true,
            finished: false,
            deathFadeFrame: 0,
            deathFadeFinished: false,
            deathCellReleased: false,
            lastX: card ? (Number(card.x) || 0) : (Number(unit.x) || 0),
            lastY: card ? (Number(card.y) || 0) : (Number(unit.y) || 0),
            lastCardOpacity: null,
            lastAliveState: null,
            currentFrameAnchor: null,
            currentFrameVisibleBounds: null,
            currentFrameCellWidth: 0,
            currentFrameCellHeight: 0,
            currentAtlasKey: "",
            lastSyncedFrameAnchor: null,
            lastSyncedFacingFlip: null,
            lastSyncedActionOffsetX: null,
            facingFlip: profile.idleFacingFlip,
            lastSyncedGroundingMode: null,
            lastSyncedFrameArtOffsetY: null,
            syncedFrameBounds: null,
            hasSyncedPosition: false,
            failedSheetName: "",
            scaleX,
            scaleY
        };
        unit._ccActorAnimation = animation;
        // Trim the initial idle frame too; otherwise frame 000 briefly appears
        // at the old full-canvas size until the first animation tick.
        applyAnimationFrame(unit, animation);
        return animation;
    }

    function createGroundGuideMarker(color, size) {
        const bitmap = new Bitmap(size, size);
        const center = Math.floor(size / 2);
        const stroke = Math.max(1, Math.floor(size / 12));
        const dot = Math.max(4, Math.floor(size / 3));
        const inner = Math.max(2, Math.floor(dot / 2));
        bitmap.fillRect(center - Math.floor(stroke / 2), 0, stroke, size, color);
        bitmap.fillRect(0, center - Math.floor(stroke / 2), size, stroke, color);
        bitmap.fillRect(center - Math.floor(dot / 2), center - Math.floor(dot / 2), dot, dot, "#FFFFFF");
        bitmap.fillRect(center - Math.floor(inner / 2), center - Math.floor(inner / 2), inner, inner, color);
        const marker = new Sprite(bitmap);
        if (marker.anchor && typeof marker.anchor.set === "function") marker.anchor.set(0.5, 0.5);
        marker.visible = false;
        marker._ccActorAnimationGroundGuide = true;
        return marker;
    }

    function ensureGroundGuides(animation) {
        if (!animation || !animation.ownerScene) return null;
        if (animation.groundGuides) return animation.groundGuides;
        const scene = animation.ownerScene;
        if (typeof scene.addChild !== "function") return null;
        const root = createGroundGuideMarker("#00DFFF", 24);
        const pivot = createGroundGuideMarker("#FFB52E", 18);
        if (Array.isArray(scene.children) && typeof scene.addChildAt === "function") {
            const artIndex = scene.children.indexOf(animation.art);
            if (artIndex >= 0) {
                scene.addChildAt(root, Math.min(artIndex + 1, scene.children.length));
                const rootIndex = scene.children.indexOf(root);
                scene.addChildAt(pivot, Math.min(rootIndex + 1, scene.children.length));
            } else {
                scene.addChild(root);
                scene.addChild(pivot);
            }
        } else {
            scene.addChild(root);
            scene.addChild(pivot);
        }
        animation.groundGuides = { root, pivot };
        return animation.groundGuides;
    }

    function syncGroundGuides(animation, rootX, rootY, offsetX, offsetBottom, frameOffsetY, opacity, alive) {
        const existing = animation && animation.groundGuides;
        if (!groundGuidesEnabled() || !alive) {
            if (existing) {
                existing.root.visible = false;
                existing.pivot.visible = false;
            }
            return;
        }
        const guides = ensureGroundGuides(animation);
        if (!guides) return;
        guides.root.x = rootX;
        guides.root.y = rootY;
        guides.root.opacity = opacity;
        guides.root.visible = true;
        guides.pivot.x = rootX + offsetX;
        guides.pivot.y = rootY + offsetBottom + frameOffsetY;
        guides.pivot.opacity = opacity;
        guides.pivot.visible = true;
    }

    function syncAnimationPosition(unit, animation) {
        if (!animation) return;
        const card = unit && unit.sprite;
        const cardX = card ? (Number(card.x) || 0) : animation.lastX;
        const cardY = card ? (Number(card.y) || 0) : animation.lastY;
        const opacity = card && Number.isFinite(Number(card.opacity)) ? Number(card.opacity) : 255;
        const alive = !!(unit && unit.alive);
        const frameAnchor = animation.currentFrameAnchor || null;
        const profile = animation.profile;
        const idleReferenceAnchor = profile && IDLE_REFERENCE_BY_PROFILE.has(profile.profileId)
            ? IDLE_REFERENCE_BY_PROFILE.get(profile.profileId) : null;
        const groundingMode = profile && profile.grounding
            ? (profile.grounding.states[animation.state] || profile.grounding.defaultMode)
            : "perFrame";
        const frameIndex = Array.isArray(animation.frames) ? animation.frames[animation.frame] : animation.frame;
        const offsetsForState = profile && profile.frameArtOffsetYByState
            ? profile.frameArtOffsetYByState[animation.state] : null;
        const frameArtOffsetY = offsetsForState && Number.isFinite(Number(offsetsForState[frameIndex]))
            ? Number(offsetsForState[frameIndex]) : 0;
        const artOffsetX = profile && Number.isFinite(Number(profile.artOffsetX))
            ? Number(profile.artOffsetX) : FALLBACK_ART_OFFSET_X;
        const artBottomOffset = profile && Number.isFinite(Number(profile.artBottomOffset))
            ? Number(profile.artBottomOffset) : FALLBACK_ART_BOTTOM_OFFSET;
        const flipHorizontally = !!animation.facingFlip;
        const attackAdvanceMagnitude = animation.state === "attack" && profile
            ? Math.max(0, Number(profile.attackAdvanceX) || 0) : 0;
        const attackAdvanceDirection = animation.attackAdvanceDirection === -1 ||
            animation.attackAdvanceDirection === 1
            ? animation.attackAdvanceDirection
            : (flipHorizontally ? -1 : 1);
        const attackAdvanceX = attackAdvanceMagnitude * attackAdvanceDirection;
        const configuredSkillOffset = animation.state === "skill" && profile && profile.skillArtOffsetXBySlot
            ? Number(profile.skillArtOffsetXBySlot[animation.skillSlot]) : 0;
        // Source-facing plus the flip flag identifies the direction the artwork faces.
        // Apply the profile correction along that direction, and only for that skill slot.
        // A skill's visual correction follows the actor's configured combat
        // facing, not the source orientation of its atlas. Those are separate:
        // skillSourceFacingBySlot controls mirroring; defaultFacing controls
        // which side is forward in the battlefield.
        const skillFacesRight = profile ? profile.defaultFacing === "right" : true;
        const skillArtOffsetX = Number.isFinite(configuredSkillOffset)
            ? configuredSkillOffset * (skillFacesRight ? 1 : -1) : 0;
        const visualActionOffsetX = attackAdvanceX + skillArtOffsetX;
        const rootX = cardX + ART_OFFSET_X;
        const rootY = cardY;

        syncGroundGuides(animation, rootX, rootY, artOffsetX + visualActionOffsetX, artBottomOffset,
            frameArtOffsetY, opacity, alive);

        const positionChanged = !animation.hasSyncedPosition || cardX !== animation.lastX || cardY !== animation.lastY;
        const frameChanged = frameAnchor !== animation.lastSyncedFrameAnchor;
        const groundingModeChanged = groundingMode !== animation.lastSyncedGroundingMode;
        const frameArtOffsetChanged = frameArtOffsetY !== animation.lastSyncedFrameArtOffsetY;
        const facingChanged = flipHorizontally !== animation.lastSyncedFacingFlip;
        const attackAdvanceChanged = visualActionOffsetX !== animation.lastSyncedActionOffsetX;
        const opacityChanged = opacity !== animation.lastCardOpacity;
        const lifeStateChanged = alive !== animation.lastAliveState;
        if (!positionChanged && !frameChanged && !groundingModeChanged &&
            !frameArtOffsetChanged && !facingChanged && !attackAdvanceChanged &&
            !opacityChanged && !lifeStateChanged) return;

        animation.lastX = cardX;
        animation.lastY = cardY;
        animation.lastCardOpacity = opacity;
        animation.lastAliveState = alive;
        animation.lastSyncedFrameAnchor = frameAnchor;
        animation.lastSyncedFacingFlip = flipHorizontally;
        animation.lastSyncedActionOffsetX = attackAdvanceX;
        animation.lastSyncedGroundingMode = groundingMode;
        animation.lastSyncedFrameArtOffsetY = frameArtOffsetY;
        animation.hasSyncedPosition = true;

        const anchorX = frameAnchor ? frameAnchor.centerX : 0;
        const frameBottomAnchor = frameAnchor && Number.isFinite(Number(frameAnchor.bottomY))
            ? Number(frameAnchor.bottomY) : 0;
        const anchorY = groundingMode === "idleReference" && Number.isFinite(idleReferenceAnchor)
            ? idleReferenceAnchor : frameBottomAnchor;

        animation.backdrop.x = rootX;
        animation.backdrop.y = rootY;
        animation.backdrop.opacity = alive ? opacity : 0;
        animation.art.x = rootX + artOffsetX + visualActionOffsetX +
            (flipHorizontally ? -anchorX : anchorX);
        animation.art.y = rootY + artBottomOffset + anchorY + frameArtOffsetY;
        const qualityMultiplier = animation.qualityMultiplier || 1;
        animation.art.scale.x = (flipHorizontally ? -1 : 1) / qualityMultiplier;
        animation.art.scale.y = 1 / qualityMultiplier;
        animation.art.opacity = 255;
    }
    function applyAnimationFrame(unit, animation) {
        if (!animation) return;
        const bitmapName = frameBitmapName(animation.state, animation);
        const quality = currentAnimationQuality();
        const atlasKey = animationAtlasKey(bitmapName, quality, QUALITY_GENERATION, animation.profile);
        if (animation.failedSheetName === atlasKey) return;
        const compactEntry = COMPACT_ATLAS_CACHE.get(atlasKey);
        if (!compactEntry) {
            requestCompactAtlas(unit, animation, bitmapName, quality, atlasKey);
            return;
        }

        animation.pendingSheetName = "";
        animation.pendingAtlasKey = "";
        animation.qualityMultiplier = compactEntry.qualityMultiplier;
        const current = unit && unit._ccActorAnimation;
        const frameIndex = animation.frames[animation.frame];
        if (!current || current !== animation ||
            frameBitmapName(current.state, current) !== bitmapName ||
            current.frames[current.frame] !== frameIndex) return;

        retainCompactAtlasReference(animation, atlasKey, compactEntry);
        if (animation.art.bitmap !== compactEntry.bitmap) {
            animation.art.bitmap = compactEntry.bitmap;
        }
        animation.currentFrameAnchor = compactEntry.anchors[frameIndex] || null;
        animation.currentFrameVisibleBounds = compactEntry.visibleBounds
            ? (compactEntry.visibleBounds[frameIndex] || null) : null;
        animation.currentFrameCellWidth = compactEntry.cellWidth;
        animation.currentFrameCellHeight = compactEntry.cellHeight;
        if (typeof animation.art.setFrame === "function") {
            const col = frameIndex % FRAME_COLUMNS;
            const row = Math.floor(frameIndex / FRAME_COLUMNS);
            const cellWidth = compactEntry.cellWidth;
            const cellHeight = compactEntry.cellHeight;
            animation.art.setFrame(
                col * cellWidth,
                row * cellHeight,
                cellWidth,
                cellHeight
            );
        }
        syncAnimationPosition(unit, animation);
    }
    function setAnimation(unit, state, forceRestart = false, skillSlot = 0) {
        const animation = unit && unit._ccActorAnimation;
        const profile = animation && animation.profile;
        const definition = profile && profile.animations[state];
        if (!animation || !profile || !definition) return;
        if (animation.state === "death" && state !== "death") return;
        const safeSkillSlot = Math.max(0, Math.min(profile.skillSheets.length - 1,
            Math.floor(Number(skillSlot) || 0)));
        // Idle retains its dedicated source-facing rule. Attacks use the
        // profile-wide source direction; skills may override source facing
        // per slot when an atlas was authored in the opposite direction.
        if (state === "idle") {
            animation.facingFlip = profile.idleFacingFlip;
        } else if (state === "attack") {
            animation.facingFlip = profile.defaultFacingFlip;
        } else if (state === "skill") {
            const skillSourceFacing = profile.skillSourceFacingBySlot
                ? profile.skillSourceFacingBySlot[safeSkillSlot] : null;
            animation.facingFlip = (skillSourceFacing || profile.sourceFacing) !== profile.defaultFacing;
        }
        if (animation.state === "attack" && state !== "attack") {
            animation.pendingBasicAttack = null;
            animation.attackAdvanceDirection = 0;
        }
        if (((animation.state === "attack" && state !== "attack") ||
             (animation.state === "skill" && state !== "skill")) &&
            animation.ownerScene &&
            typeof animation.ownerScene.onActorAnimationInterrupted === "function") {
            animation.ownerScene.onActorAnimationInterrupted(
                unit, animation.state, state
            );
        }
        const nextSheet = state === "skill"
            ? profile.skillSheets[safeSkillSlot] : definition.base;
        const sameAction = animation.state === state &&
            animation.loop === definition.loop &&
            animation.sheetName === nextSheet;
        if (!forceRestart && sameAction) return;

        animation.state = state;
        animation.sheetName = nextSheet;
        animation.frames = definition.frames;
        animation.skillSlot = state === "skill" ? safeSkillSlot : 0;
        animation.frame = 0;
        animation.ticks = 0;
        animation.loop = definition.loop;
        animation.finished = false;
        if (state === "death") {
            unit.deathCellReserved = true;
            animation.deathFadeFrame = 0;
            animation.deathFadeFinished = false;
            animation.deathCellReleased = false;
        }
        applyAnimationFrame(unit, animation);
    }

    function updateFacingFromMovement(animation, deltaX) {
        const profile = animation && animation.profile;
        if (!profile || profile.allowMovementFlip !== true ||
            !Number.isFinite(deltaX) || Math.abs(deltaX) <= 0.15) return;
        const movementFacing = deltaX < 0 ? "left" : "right";
        animation.facingFlip = profile.walkSourceFacing !== movementFacing;
    }

    function playAction(unit, state, skillSlot = 0) {
        const profile = actorProfileForUnit(unit);
        if (!profile || !profile.animations[state]) return;
        if (!unit._ccActorAnimation) return;
        const animation = unit._ccActorAnimation;
        if (animation.state === "death") return;
        if (state !== "death" && isDeadUnit(unit)) return;
        if (animation.state === "result" && state !== "death" && state !== "result") return;
        // A committed skill clip has visual priority over ordinary damage flinch.
        // HP loss, popups and hit-stun are resolved before this visual hook; a
        // lethal hit requests "death" and is intentionally allowed through.
        if (animation.state === "skill" && state === "damage") return;
        if (animation.state === "skill" && state === "attack") return;
        // Do not restart an in-progress attack/flinch on every closely spaced
        // hit. Let the full one-shot finish instead of snapping to its opening pose.
        if ((state === "attack" || state === "damage") &&
            animation.state === state && !animation.loop && !animation.finished &&
            animation.frame < Math.max(0, animation.frames.length - 4)) return;
        setAnimation(unit, state, true, skillSlot);
    }

    function stepAnimation(scene, unit, animation) {
        if (!animation) return;

        // Keep the final death pose for one complete playback, then release
        // the unit's formation reservations as the visual fade begins. This
        // lets Auto Battle reassign the freed cell while the sprite disappears.
        if (animation.state === "death" && animation.finished) {
            if (!animation.deathCellReleased) {
                unit.deathCellReserved = false;
                animation.deathCellReleased = true;
                if (scene && scene._autoBattle) {
                    scene._autoPlanForced = true;
                    scene._autoPlanTimer = 0;
                }
            }
            if (animation.deathFadeFinished) return;

            animation.deathFadeFrame = Math.min(
                DEATH_FADE_DURATION_FRAMES,
                Math.max(0, Math.floor(Number(animation.deathFadeFrame) || 0)) + 1
            );
            const remaining = 1 - animation.deathFadeFrame / DEATH_FADE_DURATION_FRAMES;
            animation.art.opacity = Math.max(0, Math.round(255 * remaining));

            if (animation.deathFadeFrame >= DEATH_FADE_DURATION_FRAMES) {
                animation.art.opacity = 0;
                animation.art.visible = false;
                animation.backdrop.visible = false;
                animation.deathFadeFinished = true;
                removeChildIfAttached(scene, animation.backdrop);
                removeChildIfAttached(scene, animation.art);
            }
            return;
        }

        if (animation.finished) return;
        // Keep the opening pose until the selected atlas is ready. Slow first
        // loads must not consume an action's frames before they can be shown.
        if (animation.pendingSheetName &&
            animation.pendingSheetName === animation.sheetName) return;
        const definitions = animation.profile.animations;
        const definition = definitions[animation.state] || definitions.idle;
        const ticksPerFrame = Math.max(1, Math.round(60 / definition.fps));
        animation.ticks += 1;
        if (animation.ticks < ticksPerFrame) return;
        animation.ticks = 0;
        // The current frame has now remained visible for its full duration.
        // Report completion of attack frame 20 before advancing to frame 21.
        if (animation.state === "attack" && animation.frame === 19 &&
            scene && typeof scene.onActorAnimationFrameComplete === "function") {
            scene.onActorAnimationFrameComplete(unit, "attack", 20);
        }
        // Generic visual listeners receive every completed one-shot action
        // frame. The callback runs after the frame's full display duration.
        const completedActionFrame = animation.frame + 1;
        if ((animation.state === "attack" || animation.state === "skill") &&
            scene && typeof scene.onActorAnimationFrame === "function") {
            scene.onActorAnimationFrame(
                unit, animation.state, completedActionFrame,
                animation.state === "skill" ? animation.skillSlot : 0
            );
        }

        // Preserve the selective release callback used by existing projectile
        // skills. Its listeners still receive only their authored release frames.
        const isBreakArrowRelease = animation.state === "skill" &&
            animation.skillSlot === 0 && completedActionFrame === 15;
        const isArrowRainRelease = animation.state === "skill" &&
            animation.skillSlot === 2 &&
            (completedActionFrame === 11 || completedActionFrame === 12 ||
             completedActionFrame === 13);
        if ((isBreakArrowRelease || isArrowRainRelease) &&
            scene && typeof scene.onActorAnimationFrameComplete === "function") {
            scene.onActorAnimationFrameComplete(
                unit, "skill", completedActionFrame, animation.skillSlot
            );
        }
        animation.frame += 1;
        const attackHitFrame = Number(animation.profile && animation.profile.attackHitFrame) || 0;
        if (animation.state === "attack" && attackHitFrame > 0 &&
            animation.frame === attackHitFrame - 1) {
            const pending = animation.pendingBasicAttack;
            animation.pendingBasicAttack = null;
            if (pending && unit.alive && pending.target &&
                pending.target.active && pending.target.alive && !pending.target.isEntering) {
                // Applying the real HP change here also creates CC_DamagePopup's
                // number in the same update that makes the configured hit frame visible.
                originalPerformPlayerBasicAttack.call(scene, unit,
                    pending.target, pending.amount);
            }
        }
        const frameCount = Array.isArray(animation.frames) ? animation.frames.length : 0;
        if (animation.frame >= frameCount) {
            if (animation.loop) {
                animation.frame = 0;
            } else if (animation.state === "death" || animation.state === "result") {
                animation.frame = Math.max(0, frameCount - 1);
                animation.finished = true;
            } else {
                const completedState = animation.state;
                // Notify optional add-ons only after the final action frame
                // has remained visible for its full frame duration.
                if (scene && typeof scene.onActorAnimationComplete === "function") {
                    scene.onActorAnimationComplete(unit, completedState);
                }
                setAnimation(unit, "idle");
                return;
            }
        }
        applyAnimationFrame(unit, animation);
    }

    proto.updateActorAnimations = function() {
        if (!ENABLED || !Array.isArray(this._players)) return;
        updateFailedAtlasLoads();
        for (const unit of this._players) {
            if (!isTargetActor(unit)) continue;
            const animation = createAnimation(this, unit);
            if (!animation) continue;

            const card = unit.sprite;
            const currentX = card ? (Number(card.x) || 0) : (Number(unit.x) || 0);
            const currentY = card ? (Number(card.y) || 0) : (Number(unit.y) || 0);
            const deltaX = currentX - animation.lastX;
            const deltaY = currentY - animation.lastY;
            // Locomotion alone controls movement-facing. One-shot actions and
            // hit reactions keep their authored combat-facing orientation.
            if (animation.loop && !isDeadUnit(unit)) {
                updateFacingFromMovement(animation, deltaX);
            }
            if (card) syncAnimationPosition(unit, animation);

            if (isDeadUnit(unit)) {
                if (animation.state !== "death") setAnimation(unit, "death", true);
                animation.backdrop.visible = false;
                animation.art.visible = !animation.deathFadeFinished;
            } else {
                animation.backdrop.visible = true;
                animation.art.visible = true;
                if (animation.loop) {
                    const moved = Math.abs(deltaX) > 0.15 || Math.abs(deltaY) > 0.15;
                    setAnimation(unit, moved ? "walk" : "idle");
                }
            }

            stepAnimation(this, unit, animation);
        }
    };

    const originalCreatePlayers = proto.createPlayers;
    if (typeof originalCreatePlayers === "function") {
        proto.createPlayers = function() {
            const result = originalCreatePlayers.apply(this, arguments);
            if (ENABLED && Array.isArray(this._players)) {
                for (const unit of this._players) {
                    if (isTargetActor(unit)) createAnimation(this, unit);
                }
            }
            return result;
        };
    }

    const originalSelectedPlayerSpriteToTop = proto.selectedPlayerSpriteToTop;
    if (typeof originalSelectedPlayerSpriteToTop === "function") {
        proto.selectedPlayerSpriteToTop = function(unit) {
            const result = originalSelectedPlayerSpriteToTop.apply(this, arguments);
            if (isTargetActor(unit)) raiseAnimationAboveCard(this, unit);
            return result;
        };
    }

    const originalUpdate = proto.update;
    if (typeof originalUpdate === "function") {
        proto.update = function() {
            const result = originalUpdate.apply(this, arguments);
            this.updateActorAnimations();
            return result;
        };
    }

    // Start the animation at the successful basic-attack resolver, rather
    // than relying only on an inferred cooldown-timer transition. Buffs,
    // debuffs and timer normalization may alter that transition without
    // changing whether an attack actually resolved.
    const originalPerformPlayerBasicAttack = proto.performPlayerBasicAttack;
    if (typeof originalPerformPlayerBasicAttack === "function") {
        proto.performPlayerBasicAttack = function(unit, enemy, amount) {
            const profile = ENABLED ? actorProfileForUnit(unit) : null;
            const validTarget = !!(enemy && enemy.active && enemy.alive && !enemy.isEntering);
            if (profile && profile.attackHitFrame > 0 && validTarget) {
                const animation = unit._ccActorAnimation || createAnimation(this, unit);
                if (animation) {
                    animation.pendingBasicAttack = { target: enemy, amount };
                    animation.attackAdvanceDirection =
                        Number.isFinite(Number(enemy.x)) && Number.isFinite(Number(unit.x))
                            ? (Number(enemy.x) < Number(unit.x) ? -1 : 1)
                            : (animation.facingFlip ? -1 : 1);
                    playAction(unit, "attack");
                    if (animation.state === "attack") return true;
                    animation.pendingBasicAttack = null;
                    animation.attackAdvanceDirection = 0;
                }
            }
            const result = originalPerformPlayerBasicAttack.apply(this, arguments);
            if (result === true && isTargetActor(unit)) {
                playAction(unit, "attack");
            }
            return result;
        };
    }

    const originalUpdatePlayerAttacks = proto.updatePlayerAttacks;
    if (typeof originalUpdatePlayerAttacks === "function") {
        proto.updatePlayerAttacks = function(dt) {
            for (const unit of this._players || []) {
                const animation = unit && unit._ccActorAnimation;
                if (animation) animation.attackTimerBeforeUpdate = Number(unit.attackTimer) || 0;
            }
            const result = originalUpdatePlayerAttacks.apply(this, arguments);
            const delta = Math.max(0, Number(dt) || 0);
            for (const unit of this._players || []) {
                const animation = unit && unit._ccActorAnimation;
                const oldTimer = animation ? Number(animation.attackTimerBeforeUpdate) : NaN;
                if (animation) delete animation.attackTimerBeforeUpdate;
                if (!unit.alive || !isTargetActor(unit)) continue;
                const newTimer = Number(unit.attackTimer) || 0;
                const interval = Math.max(0, Number(unit.interval) || 0);
                const attackResolved = Number.isFinite(oldTimer) &&
                    oldTimer <= delta + 0.0001 &&
                    interval > 0 &&
                    newTimer >= Math.max(0.16, interval * 0.75);
                if (attackResolved) playAction(unit, "attack");
            }
            return result;
        };
    }

    const originalActivateSkill = proto.activateSkill;
    if (typeof originalActivateSkill === "function") {
        proto.activateSkill = function(unit, chosenTarget = null, skillSlot = 0) {
            const result = originalActivateSkill.call(this, unit, chosenTarget, skillSlot);
            if (result) playAction(unit, "skill", skillSlot);
            return result;
        };
    }

    const originalDamagePlayer = proto.damagePlayer;
    if (typeof originalDamagePlayer === "function") {
        proto.damagePlayer = function(unit) {
            const wasAlive = !!(unit && unit.alive);
            const oldHp = unit ? Number(unit.hp) || 0 : 0;
            const result = originalDamagePlayer.apply(this, arguments);
            const hpAfter = unit ? Number(unit.hp) : NaN;
            const tookDamage = unit && Number.isFinite(oldHp) &&
                Number.isFinite(hpAfter) && hpAfter < oldHp;
            const skipDamageFlinch = !!(unit && unit._ccSkipDamageAnimationOnce);
            if (unit) unit._ccSkipDamageAnimationOnce = false;
            if (wasAlive && tookDamage && isTargetActor(unit)) {
                if (isDeadUnit(unit)) {
                    if (!unit._ccActorAnimation) createAnimation(this, unit);
                    unit.deathCellReserved = true;
                    playAction(unit, "death");
                } else if (!skipDamageFlinch) {
                    if (!unit._ccActorAnimation) createAnimation(this, unit);
                    playAction(unit, "damage");
                }
            }
            return result;
        };
    }

    const originalShowResult = proto.showResult;
    if (typeof originalShowResult === "function") {
        proto.showResult = function(title, message) {
            const result = originalShowResult.apply(this, arguments);
            if (String(title || "").trim().toUpperCase() === "VICTORY" &&
                !this._ccWinResultAnimationPlayed) {
                this._ccWinResultAnimationPlayed = true;
                for (const unit of this._players || []) {
                    if (!isTargetActor(unit) || isDeadUnit(unit)) continue;
                    const animation = unit._ccActorAnimation || createAnimation(this, unit);
                    if (!animation) continue;
                    animation.backdrop.visible = true;
                    animation.art.visible = true;
                    playAction(unit, "result");
                    if (animation.backdrop.parent === this) this.addChild(animation.backdrop);
                    if (animation.art.parent === this) this.addChild(animation.art);
                }
            }
            return result;
        };
    }

    const originalTerminate = proto.terminate;
    if (typeof originalTerminate === "function") {
        proto.terminate = function() {
            for (const unit of this._players || []) {
                const animation = unit && unit._ccActorAnimation;
                if (!animation) continue;
                removePendingAtlasWaiter(animation, "", true);
                if (animation.art) animation.art.bitmap = null;
                releaseCompactAtlasReference(animation);
                removeChildIfAttached(this, animation.backdrop);
                removeChildIfAttached(this, animation.art);
                if (animation.groundGuides) {
                    for (const marker of [animation.groundGuides.root, animation.groundGuides.pivot]) {
                        removeChildIfAttached(this, marker);
                        if (marker && marker.bitmap && typeof marker.bitmap.destroy === "function") {
                            marker.bitmap.destroy();
                        }
                    }
                    animation.groundGuides = null;
                }
                delete unit._ccActorAnimation;
            }
            return originalTerminate.apply(this, arguments);
        };
    }

    function mappedRoleValues(selector) { const result = {}; for (const [role, profile] of Object.entries(ACTOR_PROFILES)) result[role] = selector(profile); return Object.freeze(result); }
    window.CC_ActorAnimation = Object.freeze({
        version: "0.9.1.20",
        get actorArtHorizontalOffsets() { return mappedRoleValues(profile => profile.artOffsetX); },
        get actorArtBottomOffsets() { return mappedRoleValues(profile => profile.artBottomOffset); },
        get defaultAllyArtOffsets() { return DEFAULT_ART_OFFSETS; },
        get actorPivots() { return mappedRoleValues(profile => profile.pivot); },
        get actorGroundingModes() {
            return mappedRoleValues(profile => Object.freeze({
                defaultMode: profile.grounding.defaultMode,
                states: profile.grounding.states
            }));
        },
        get groundGuidesEnabled() { return groundGuidesEnabled(); },
        get actorFrameArtYOffsetByState() { return mappedRoleValues(profile => profile.frameArtOffsetYByState); },
        get actorId() { return ACTOR_PROFILES.ARCHER ? ACTOR_PROFILES.ARCHER.actorId : 0; },
        actorClass: "ARCHER",
        get actorIds() { return Object.freeze(Object.fromEntries(Object.entries(ACTOR_PROFILES).map(entry => [entry[0], entry[1].actorId]))); },
        get profileManifestState() { return PROFILE_MANIFEST_STATE; },
        get profileManifestError() { return PROFILE_MANIFEST_ERROR; },
        enabled: ENABLED,
        skillReleaseFrames: Object.freeze({
            slot1: 15,
            slot3: Object.freeze([11, 12, 13])
        }),
        get allyAnimationsFlipped() { return !!(ACTOR_PROFILES.ARCHER && ACTOR_PROFILES.ARCHER.defaultFacingFlip); },
        get allyDefaultFacingFlipped() { return !!(ACTOR_PROFILES.ARCHER && ACTOR_PROFILES.ARCHER.defaultFacingFlip); },
        get allyDefaultFacing() { return ACTOR_PROFILES.ARCHER ? ACTOR_PROFILES.ARCHER.defaultFacing : "left"; },
        supportsUnit(unit) { return ENABLED && !!actorProfileForUnit(unit); },
        visibleArtBoundsForUnit(unit) {
            const animation = unit && unit._ccActorAnimation;
            const art = animation && animation.art;
            const bounds = animation && animation.currentFrameVisibleBounds;
            const cellWidth = Number(animation && animation.currentFrameCellWidth);
            const cellHeight = Number(animation && animation.currentFrameCellHeight);
            if (!art || art.visible === false || !bounds ||
                ![bounds.x, bounds.y, bounds.width, bounds.height, cellWidth, cellHeight]
                    .every(value => Number.isFinite(Number(value))) ||
                Number(bounds.width) <= 0 || Number(bounds.height) <= 0 ||
                cellWidth <= 0 || cellHeight <= 0) return null;

            const anchor = art.anchor || {};
            const rawAnchorX = Number(anchor.x);
            const rawAnchorY = Number(anchor.y);
            const anchorX = Number.isFinite(rawAnchorX) ? rawAnchorX : 0.5;
            const anchorY = Number.isFinite(rawAnchorY) ? rawAnchorY : 1;
            const left = Number(bounds.x) - cellWidth * anchorX;
            const top = Number(bounds.y) - cellHeight * anchorY;
            const right = left + Number(bounds.width);
            const bottom = top + Number(bounds.height);
            const localCorners = [
                { x: left, y: top },
                { x: right, y: top },
                { x: right, y: bottom },
                { x: left, y: bottom }
            ];
            let worldCorners = null;

            // PIXI's transform includes scale, facing flip and the live parent chain.
            if (typeof art.toGlobal === "function" &&
                typeof PIXI !== "undefined" && typeof PIXI.Point === "function") {
                try {
                    worldCorners = localCorners.map(point => {
                        const world = art.toGlobal(new PIXI.Point(point.x, point.y));
                        return { x: Number(world && world.x), y: Number(world && world.y) };
                    });
                } catch (error) {
                    worldCorners = null;
                }
            }

            // Lightweight fallback for test scenes without PIXI.Point.
            if (!worldCorners || !worldCorners.every(point =>
                Number.isFinite(point.x) && Number.isFinite(point.y))) {
                const scale = art.scale || {};
                const scaleX = Number.isFinite(Number(scale.x)) ? Number(scale.x) : 1;
                const scaleY = Number.isFinite(Number(scale.y)) ? Number(scale.y) : 1;
                const artX = Number(art.x);
                const artY = Number(art.y);
                if (![scaleX, scaleY, artX, artY].every(Number.isFinite)) return null;
                worldCorners = localCorners.map(point => ({
                    x: artX + point.x * scaleX,
                    y: artY + point.y * scaleY
                }));
            }

            const xs = worldCorners.map(point => point.x);
            const ys = worldCorners.map(point => point.y);
            const minX = Math.min(...xs);
            const minY = Math.min(...ys);
            const maxX = Math.max(...xs);
            const maxY = Math.max(...ys);
            if (![minX, minY, maxX, maxY].every(Number.isFinite) ||
                maxX <= minX || maxY <= minY) return null;
            return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
        },
        containsPoint(unit, x, y) {
            const animation = unit && unit._ccActorAnimation;
            const art = animation && animation.art;
            const px = Number(x);
            const py = Number(y);
            if (!art || art.visible === false ||
                !Number.isFinite(px) || !Number.isFinite(py)) return false;

            // Prefer PIXI's world-space bounds. This works with the actual
            // rendered sprite position, anchor, crop, flip and scale.
            if (typeof art.getBounds === "function") {
                try {
                    const bounds = art.getBounds();
                    const left = Number(bounds && bounds.x);
                    const top = Number(bounds && bounds.y);
                    const width = Number(bounds && bounds.width);
                    const height = Number(bounds && bounds.height);
                    if ([left, top, width, height].every(Number.isFinite) &&
                        width > 0 && height > 0 &&
                        px >= left - 6 && px <= left + width + 6 &&
                        py >= top - 6 && py <= top + height + 6) return true;
                } catch (error) {
                    // Try the local-space and direct-sprite fallbacks below.
                }
            }

            // Some MZ / PIXI builds update world bounds later in the frame.
            // Convert the pointer to the sprite's local space as a second test.
            if (typeof art.toLocal === "function" &&
                typeof art.getLocalBounds === "function" &&
                typeof PIXI !== "undefined" && typeof PIXI.Point === "function") {
                try {
                    const localPoint = art.toLocal(new PIXI.Point(px, py));
                    const localBounds = art.getLocalBounds();
                    const left = Number(localBounds && localBounds.x);
                    const top = Number(localBounds && localBounds.y);
                    const width = Number(localBounds && localBounds.width);
                    const height = Number(localBounds && localBounds.height);
                    if ([localPoint.x, localPoint.y, left, top, width, height].every(Number.isFinite) &&
                        width > 0 && height > 0 &&
                        localPoint.x >= left - 6 && localPoint.x <= left + width + 6 &&
                        localPoint.y >= top - 6 && localPoint.y <= top + height + 6) return true;
                } catch (error) {
                    // Fall through to the sprite's own displayed rectangle.
                }
            }

            // Final fallback for lightweight PIXI stubs / early sprite frames:
            // Sprite x/y is its anchor location in the scene; width/height are
            // display-sized, and remain valid when the artwork is horizontally flipped.
            const width = Math.abs(Number(art.width));
            const height = Math.abs(Number(art.height));
            const anchorX = art.anchor ? Number(art.anchor.x) : 0.5;
            const anchorY = art.anchor ? Number(art.anchor.y) : 1;
            const left = Number(art.x) - width * (Number.isFinite(anchorX) ? anchorX : 0.5);
            const top = Number(art.y) - height * (Number.isFinite(anchorY) ? anchorY : 1);
            return [left, top, width, height].every(Number.isFinite) &&
                width > 0 && height > 0 &&
                px >= left - 6 && px <= left + width + 6 &&
                py >= top - 6 && py <= top + height + 6;
        },
        play(unit, state, skillSlot = 0) { const profile = actorProfileForUnit(unit); if (!profile || !profile.animations[state]) return false; playAction(unit, state, skillSlot); return !!unit._ccActorAnimation; },
        profileForUnit(unit) { const profile = actorProfileForUnit(unit); return profile ? Object.freeze({ profileId: profile.profileId, actorId: profile.actorId, archetype: profile.archetype, pivot: profile.pivot, sourceFacing: profile.sourceFacing, skillSourceFacingBySlot: profile.skillSourceFacingBySlot, skillArtOffsetXBySlot: profile.skillArtOffsetXBySlot, walkSourceFacing: profile.walkSourceFacing, defaultFacing: profile.defaultFacing, attackHitFrame: profile.attackHitFrame, attackAdvanceX: profile.attackAdvanceX, allowMovementFlip: profile.allowMovementFlip }) : null; }
    });
    console.info("[" + PLUGIN_NAME + "] Installed v0.9.1.20. Current-frame visible-art bounds are available; animation behavior is unchanged.");
    loadAnimationManifest();
})();
