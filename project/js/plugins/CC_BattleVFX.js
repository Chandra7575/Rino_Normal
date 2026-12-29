/*:
 * @target MZ
 * @plugindesc v0.8.40 Adds a localized gold Sacred Punish target impact while preserving self-barrier VFX (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_BattleVFX.js v0.8.40
 * ---------------------------------------------------------------------------
 * VERSION 0.8.39 - DATA-DRIVEN SELF-BARRIER CAPTURE
 * - Capture Actor-owned physical barriers that are applied on a delayed skill
 *   impact frame, then bind the persistent shell to that exact barrier object.
 * - Keep Shizuru's Sacred Punish personal shell and existing Protection's
 *   multi-recipient shells on the same stable ground-pivot / durability renderer.
 * - Preserve the existing Protection fallback event and all other presets.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.38 - PROTECTION SHIELD DURABILITY COLOR
 * - Gradually reduce the golden Protection shell's saturation and brightness
 *   as its exact barrier loses capacity; full capacity keeps the original look.
 * - Preserve shell alpha, scale, position, particles, timing and all gameplay.
 * - Keep the existing shell fade when a barrier expires, breaks or is replaced.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.37 - SHIZURU SELF-VFX GROUND-PIVOT ANCHOR
 * - Route Shizuru's Saint Heal / Protection caster motes through the stable
 *   profile-based battlefield ground pivot instead of the animated bitmap bottom.
 * - Use the same stable pivot for Shizuru when she is Saint Heal's recipient.
 * - Keep other Actors on their existing art-ground anchor and preserve preset
 *   offsets, particle motion, event frames, timing and gameplay.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.36 - HEAL POPUP RECEIVER ART ANCHOR + EARLIER TIMING
 * - Position the delayed HEAL popup from the receiver's live custom-art bounds,
 *   not the compact party-card sprite position.
 * - Release the popup as soon as the final receiver convergence sparkles finish
 *   fading (tick 72 of the existing 84-tick effect), six ticks earlier.
 * - Preserve the existing receiver / caster VFX, particle tuning and lifetime.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.35 - LATE SAINT HEAL POPUP TIMING
 * - Claim the queued actual-heal popup when the receiver-anchored healRise begins.
 * - Release it six simulation ticks before the healRise visual lifetime ends,
 *   after the final convergence sparkles have faded.
 * - Keep the restored HP value, receiver anchor, existing VFX frames / lifetime,
 *   caster motes, Protection shell and every other preset unchanged.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.34 - STABLE PROTECTION GROUND-PIVOT ANCHOR
 * - Anchor each recipient shell and its attached motes to the stable logical
 *   floor pivot used by CC_ActorAnimation, not the crop-adjusted sprite bottom.
 * - Prevent the foot ring from drifting vertically as animation frames change.
 * - Preserve live ally tracking, exact barrier references and all fade behavior.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.33 - RELIABLE PROTECTION RECIPIENT CAPTURE
 * - Capture each barrier at the moment Protection applies it, including a
 *   barrier that is consumed before the recipient-shell animation event.
 * - Show a brief break/fade shell for early-depleted recipients, while keeping
 *   active shells only for their exact current barrier object.
 * - Dispatch the shell event when the animation completes / is interrupted
 *   before frame 25, avoiding a missed event on shortened clips.
 * - Preserve the dedicated persistent updater, golden caster motes and Saint Heal.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.29 - SHIZURU PROTECTION GOLDEN BARRIER VFX
 * - Reuse Saint Heal gathering particles with a preset-controlled golden tint.
 * - Add a translucent target-following shield shell for allies that received
 *   Shizuru Skill 168 barriers, with a restrained foot ring and rising motes.
 * - Trigger caster motes during visible skill1 frames 12-24 and recipient
 *   barriers after completed frame 25; preserve Saint Heal unchanged.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.28 - STABLE SAINT HEAL RECEIVER ANCHOR
 * - Keep receiver VFX horizontal placement on the target's stable battlefield
 *   pivot instead of the crop-adjusted animation sprite X position.
 * - Prevent the skill-to-idle facing flip from shifting late healing particles
 *   across the battlefield when the animation crop anchor changes.
 * - Retain live movement tracking and the art-ground Y coordinate.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.27 - SOFTER, LOWER SAINT HEAL RECEIVER
 * - Add preset-controlled burstOpacity so receiver sparkles can be toned down.
 * - Keep the five falling streaks, halo and pulse independently adjustable.
 * - No changes to target tracking, event timing, gameplay or caster particles.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.26 - STRONGER LIGHTFALL & RESTORATION BURST
 * - Make the descending lights larger and visibly elongated, with five streaks
 *   arriving in a staggered sequence instead of three tiny dots.
 * - Add an expanding chest halo, a brighter central restoration flash and a
 *   short outward sparkle burst at convergence.
 * - Keep all receiver visuals attached to the recipient's live art-ground point.
 * - Preserve Shizuru's approved caster particle emitter and all other presets.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.20 - SHIZURU SAINT HEAL CASTING PARTICLES
 * - Add the source-anchored healGather emitter to Shizuru's Saint Heal preset.
 * - Emit small green-white healing motes from completed skill0 frame 11 through
 *   frame 25, then fade out particles already released by the emitter.
 * - Retain the target-anchored healRise glow, wisps and motes from frame 10.
 * - Preserve all existing preset types, event dispatch, skill behavior and VFX.
 * ---------------------------------------------------------------------------
 * VERSION 0.8.17 - WIND GATHER PRESET VALIDATION FIX
 * - Strengthen Rino's pale-cyan bow charge with a brighter core, larger ribbon,
 *   stronger opacity and clearer inward motes; render it as a managed charge loop.
 * - Begin after completed Slot 3 frame 1 and fade it after frame 10; retain the
 *   compact release flare on frame 11 and the existing 3 / 3 / 4 arrow waves.
 * - Keep the shared ultimate_activation dim composed onto every successful
 *   Slot 3 activation, including custom presets and skills without a custom VFX.
 * - Preserve the same 0.40 peak dim, 12-tick fade-in, 12-tick hold and 60-tick
 *   fade-out used by Saren's Sword of Phoenix. Do not add duplicate overlays.
 * - Allow windGather to use persistent start / stop events so the complete
 *   Arrow Rain preset library loads instead of rejecting every VFX preset.
 * - Preserve the red Concentration spiral, Break Arrow effects and gameplay.
 *
 * OPTIONAL SHARED PRESENTATION ENGINE.
 *
 * Preset data:
 *   data/CC_BattleVFXPresets.json
 *
 * Skill definitions reference a preset through:
 *   presentation: { actionCue: "skill", vfxPreset: "fiery_slash" }
 *
 * The engine owns procedural textures, rendering layers, particles, update
 * lifecycles, animation-frame event dispatch and scene cleanup. Presets own
 * event frames and component tuning. No Actor ID, class name, Skill ID or
 * individual Actor plugin is hard-coded into this engine.
 *
 * Supported reusable components:
 *   flameGather, precisionGather, precisionBurst, slashArc, spriteSheet,
 *   groundBurst, ultimatePulse, phoenixCharge, phoenixChargeBurst,
 *   phoenixFlameWave, phoenixSpeedLines, buffRise, healRise, healGather, sceneDim, screenFlash
 *
 * Preset events:
 *   start  - starts a persistent gather component (flameGather / windGather / precisionGather / healGather)
 *   stop   - stops a persistent component and fades it out
 *   play   - plays a one-shot component (including spriteSheet / ultimatePulse / overlays)
 *
 * Generic animation events are received after the selected attack / skill
 * atlas frame has remained visible for its complete display duration.
 *
 * LOAD ORDER
 *   #20, after CC_LeaderSkill.js (#19).
 *   CC_ActorAnimation.js and CC_DamagePopup.js must already be enabled.
 *
 * Target engine: RPG Maker MZ 1.8.0. No third-party libraries.
 * ---------------------------------------------------------------------------
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_BattleVFX";
    const VERSION = "0.8.40";
    const PRESET_FILE = "data/CC_BattleVFXPresets.json";
    const MAX_ACTIVE_SEQUENCES = 8;
    const MAX_ACTIVE_BASIC_ATTACK_SEQUENCES = 12;
    const MAX_PARTICLES_PER_SEQUENCE = 80;

    // Explicit asset allow-list: preset data selects a known sheet ID, never an
    // arbitrary filesystem path. Cell geometry is defined once per asset.
    const SPRITE_SHEET_ASSETS = Object.freeze({
        fire_slash: Object.freeze({
            url: "img/skill-effects/fire_slash.png",
            columns: 6,
            rows: 3,
            frameCount: 18,
            cellWidth: 512,
            cellHeight: 512
        }),
        fire_cleave: Object.freeze({
            url: "img/skill-effects/fire_cleave.png",
            columns: 6,
            rows: 5,
            frameCount: 30,
            cellWidth: 192,
            cellHeight: 192
        })
    });
    const spriteSheetBitmaps = new Map();

    const proto = window.Scene_CCPrototype && window.Scene_CCPrototype.prototype;
    let presetState = "loading";
    let presetPayload = null;
    let presets = new Map();
    let loadIssues = [];
    let textureCache = null;
    let textureCacheReady = false;
    let activationSequence = 0;
    let installed = false;
    const warnedPresets = new Set();
    let lastActivation = null;
    let lastAnimationFrame = null;
    let lastGroundAura = null;
    let lastProtectionShell = null;

    const COMPONENT_TYPES = ["flameGather", "windGather", "precisionGather", "precisionBurst", "slashArc",
        "groundBurst", "spriteSheet", "ultimatePulse", "phoenixCharge",
        "phoenixChargeBurst", "phoenixFlameWave", "phoenixSpeedLines",
        "buffRise", "healRise", "healGather", "protectionShell", "sceneDim", "screenFlash"];
    const ANCHORS = ["source", "target", "between"];
    const EVENT_ACTIONS = ["start", "stop", "play"];
    const PERSISTENT_GATHER_TYPES = Object.freeze(["flameGather", "windGather", "precisionGather", "healGather"]);
    const BASIC_ATTACK_VFX_SYMBOL = "ccBasicAttackVfx";
    const DEFAULT_BASIC_ATTACK_VFX_ENABLED = true;

    function isBasicAttackVfxEnabled() {
        return typeof ConfigManager === "undefined"
            ? DEFAULT_BASIC_ATTACK_VFX_ENABLED
            : ConfigManager[BASIC_ATTACK_VFX_SYMBOL] !== false;
    }

    // Keep basic-attack presentation optional and persisted through MZ's normal
    // config file. Turning it OFF prevents basic-VFX sequence / sprite creation.
    if (typeof ConfigManager !== "undefined") {
        let storedBasicAttackVfxEnabled = DEFAULT_BASIC_ATTACK_VFX_ENABLED;
        Object.defineProperty(ConfigManager, BASIC_ATTACK_VFX_SYMBOL, {
            configurable: true,
            enumerable: true,
            get() {
                return storedBasicAttackVfxEnabled;
            },
            set(value) {
                storedBasicAttackVfxEnabled = value !== false;
            }
        });

        const originalMakeConfigData = ConfigManager.makeData;
        if (typeof originalMakeConfigData === "function") {
            ConfigManager.makeData = function() {
                const config = originalMakeConfigData.apply(this, arguments);
                config[BASIC_ATTACK_VFX_SYMBOL] = this[BASIC_ATTACK_VFX_SYMBOL];
                return config;
            };
        }

        const originalApplyConfigData = ConfigManager.applyData;
        if (typeof originalApplyConfigData === "function") {
            ConfigManager.applyData = function(config) {
                const result = originalApplyConfigData.apply(this, arguments);
                this[BASIC_ATTACK_VFX_SYMBOL] =
                    config && config[BASIC_ATTACK_VFX_SYMBOL] != null
                        ? config[BASIC_ATTACK_VFX_SYMBOL]
                        : DEFAULT_BASIC_ATTACK_VFX_ENABLED;
                return result;
            };
        }
    }

    if (typeof Window_Options !== "undefined" && Window_Options.prototype) {
        const optionsProto = Window_Options.prototype;
        const originalAddGeneralOptions = optionsProto.addGeneralOptions;
        if (typeof originalAddGeneralOptions === "function") {
            optionsProto.addGeneralOptions = function() {
                originalAddGeneralOptions.apply(this, arguments);
                if (!this._list || !this._list.some(command =>
                    command && command.symbol === BASIC_ATTACK_VFX_SYMBOL)) {
                    this.addCommand("Basic Attack VFX", BASIC_ATTACK_VFX_SYMBOL);
                }
            };
        }

        const originalStatusText = optionsProto.statusText;
        if (typeof originalStatusText === "function") {
            optionsProto.statusText = function(index) {
                if (this.commandSymbol(index) === BASIC_ATTACK_VFX_SYMBOL) {
                    return isBasicAttackVfxEnabled() ? "ON" : "OFF";
                }
                return originalStatusText.apply(this, arguments);
            };
        }

        const originalProcessOk = optionsProto.processOk;
        if (typeof originalProcessOk === "function") {
            optionsProto.processOk = function() {
                if (this.commandSymbol(this.index()) === BASIC_ATTACK_VFX_SYMBOL) {
                    this.changeValue(BASIC_ATTACK_VFX_SYMBOL,
                        !isBasicAttackVfxEnabled());
                    return;
                }
                return originalProcessOk.apply(this, arguments);
            };
        }

        const originalCursorRight = optionsProto.cursorRight;
        if (typeof originalCursorRight === "function") {
            optionsProto.cursorRight = function(wrap) {
                if (this.commandSymbol(this.index()) === BASIC_ATTACK_VFX_SYMBOL) {
                    this.changeValue(BASIC_ATTACK_VFX_SYMBOL, true);
                    return;
                }
                return originalCursorRight.apply(this, arguments);
            };
        }

        const originalCursorLeft = optionsProto.cursorLeft;
        if (typeof originalCursorLeft === "function") {
            optionsProto.cursorLeft = function(wrap) {
                if (this.commandSymbol(this.index()) === BASIC_ATTACK_VFX_SYMBOL) {
                    this.changeValue(BASIC_ATTACK_VFX_SYMBOL, false);
                    return;
                }
                return originalCursorLeft.apply(this, arguments);
            };
        }
    }

    function clamp(value, minimum, maximum) {
        return Math.max(minimum, Math.min(maximum, value));
    }

    function smoothStep01(value) {
        const t = clamp(finite(value, 0), 0, 1);
        return t * t * (3 - 2 * t);
    }

    function finite(value, fallback) {
        const number = Number(value);
        return Number.isFinite(number) ? number : fallback;
    }

    function isObject(value) {
        return !!value && typeof value === "object" && !Array.isArray(value);
    }

    function positiveInteger(value, maximum) {
        return Number.isSafeInteger(value) && value > 0 && value <= maximum;
    }

    function validUnit(unit) {
        return !!(unit && unit.alive !== false && unit.active !== false &&
            unit.isEntering !== true);
    }

    function reportIssue(code, message) {
        loadIssues.push(Object.freeze({ code, message }));
        console.warn("[" + PLUGIN_NAME + "] " + message);
    }

    function deepFreeze(value) {
        if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
        Object.keys(value).forEach(key => deepFreeze(value[key]));
        return Object.freeze(value);
    }

    function validateComponent(id, component, presetId) {
        if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(id) || !isObject(component) ||
            !COMPONENT_TYPES.includes(component.type) ||
            !ANCHORS.includes(component.anchor)) {
            throw new Error("Preset " + presetId + " has an invalid component " + id + ".");
        }
        if (["flameGather", "windGather", "precisionGather", "precisionBurst", "healGather"].includes(component.type) &&
            component.anchor !== "source") {
            throw new Error(component.type + " component " + id + " must use source anchor.");
        }
        if (component.type === "slashArc" && !["source", "between", "target"].includes(component.anchor)) {
            throw new Error("slashArc component " + id + " must use source, between, or target anchor.");
        }
        if (component.type === "groundBurst" && component.anchor !== "target") {
            throw new Error("groundBurst component " + id + " must use target anchor.");
        }
        if (component.type === "spriteSheet" &&
            !["source", "target", "between"].includes(component.anchor)) {
            throw new Error("spriteSheet component " + id +
                " must use source, target, or between anchor.");
        }
        if (["ultimatePulse", "phoenixCharge", "phoenixChargeBurst", "phoenixFlameWave", "phoenixSpeedLines",
            "buffRise", "sceneDim", "screenFlash"].includes(component.type) && component.anchor !== "source") {
            throw new Error(component.type + " component " + id + " must use source anchor.");
        }
        if (component.type === "healRise" && component.anchor !== "target") {
            throw new Error("healRise component " + id + " must use target anchor.");
        }
        if (component.type === "protectionShell" && component.anchor !== "target") {
            throw new Error("protectionShell component " + id + " must use target anchor.");
        }
        if (component.type === "spriteSheet" &&
            (typeof component.asset !== "string" ||
                !Object.prototype.hasOwnProperty.call(SPRITE_SHEET_ASSETS, component.asset))) {
            throw new Error("spriteSheet component " + id + " references an unsupported asset.");
        }

        if (component.flipX !== undefined && typeof component.flipX !== "boolean") {
            throw new Error("Preset " + presetId + " component " + id +
                " has an invalid flipX flag.");
        }

        const numericRanges = {
            offsetX: [-500, 500], offsetY: [-900, 500],
            scale: [0.05, 4], scaleY: [0.05, 4],
            durationTicks: [1, 600], dustDurationTicks: [1, 600],
            emitEveryTicks: [1, 60], particleCount: [0, 32],
            particleScale: [0.05, 1], particleLifeTicks: [1, 180],
            groundScale: [0.1, 3], groundOpacity: [0.05, 1],
            groundOffsetX: [-300, 300], groundOffsetY: [-300, 300],
            groundParticleScale: [0.05, 1],
            minDistanceScale: [0.1, 2], maxDistanceScale: [0.1, 2],
            referenceDistancePx: [10, 2000],
            scaleX: [0.1, 3], opacity: [0.05, 1], tint: [0, 16777215], glowIntensity: [0, 2],
            trailOpacity: [0, 1],
            upperTipBend: [0, 1], lowerTipBend: [0, 1], tipClosure: [0, 0.8],
            sweepAngleDeg: [-35, 35], sweepDistanceScale: [0.1, 1.5],
            alphaBoost: [0.8, 1.1],
            trailEmitEveryTicks: [1, 60], trailParticleScale: [0.05, 1],
            trailParticleLifeTicks: [1, 180],
            startOffsetY: [-200, 250], riseDistance: [80, 500],
            particleStaggerTicks: [0, 60], footDurationTicks: [1, 120],
            footGrowTicks: [1, 120], upperGlowDelayTicks: [0, 120],
            upperGlowFadeInTicks: [1, 120],
            spiralWidth: [0, 100], spiralTurns: [0.25, 2],
            dropStartHeight: [80, 250], dropDurationTicks: [1, 120],
            dropStaggerTicks: [0, 60], dropScale: [0.05, 1],
            dropOpacity: [0, 1], dropFadeOutTicks: [1, 60],
            pulseDelayTicks: [0, 120], pulseFadeInTicks: [0, 120],
            pulseFadeOutTicks: [0, 120], pulseScale: [0.1, 3],
            pulseOpacity: [0.05, 1], pulseStartScale: [0.05, 2],
            pulseGrowTicks: [1, 60], haloScaleX: [0.1, 3],
            haloScaleY: [0.1, 3], haloOpacity: [0.05, 1],
            haloStartScale: [0.05, 2], haloGrowTicks: [1, 60],
            burstCount: [0, 16], burstLifeTicks: [1, 60],
            burstScale: [0.05, 1], burstSpeed: [0.1, 5],
            burstOpacity: [0.05, 1],
            initialScaleX: [0.05, 4], initialScaleY: [0.05, 4],
            finalScaleX: [0.05, 5], finalScaleY: [0.05, 5],
            fadeTicks: [1, 120],
            fadeInTicks: [0, 120], fadeOutTicks: [0, 120],
            debrisCount: [0, 24], debrisLifeTicks: [1, 180],
            debrisScale: [0.05, 1.5], debrisSpeed: [0.1, 8],
            debrisDelayTicks: [0, 40], growTicks: [1, 120]
        };
        for (const key of Object.keys(numericRanges)) {
            if (component[key] === undefined) continue;
            const value = Number(component[key]);
            const range = numericRanges[key];
            if (!Number.isFinite(value) || value < range[0] || value > range[1] ||
                (key.endsWith("Ticks") || key === "particleCount" || key === "emitEveryTicks" || key === "debrisCount" || key === "tint"
                    ? !Number.isSafeInteger(Number(component[key])) : false)) {
                throw new Error("Preset " + presetId + " component " + id +
                    " has an invalid " + key + ".");
            }
        }
        return component;
    }

    function validatePreset(presetId, preset) {
        if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(presetId) || !isObject(preset) ||
            !isObject(preset.components) || !Array.isArray(preset.events) ||
            preset.events.length === 0 || preset.events.length > 48) {
            throw new Error("Invalid preset record: " + presetId + ".");
        }
        const componentIds = Object.keys(preset.components);
        if (componentIds.length === 0 || componentIds.length > 16) {
            throw new Error("Preset " + presetId + " must define 1 to 16 components.");
        }
        for (const id of componentIds) {
            validateComponent(id, preset.components[id], presetId);
        }

        let previousFrame = 0;
        preset.events.forEach((event, index) => {
            if (!isObject(event) || !positiveInteger(event.frame, 60) ||
                event.frame < previousFrame || !EVENT_ACTIONS.includes(event.action) ||
                typeof event.component !== "string" ||
                !Object.prototype.hasOwnProperty.call(preset.components, event.component)) {
                throw new Error("Preset " + presetId + " has an invalid event at index " + index + ".");
            }
            const type = preset.components[event.component].type;
            if ((event.action === "start" || event.action === "stop") &&
                !PERSISTENT_GATHER_TYPES.includes(type)) {
                throw new Error("Preset " + presetId +
                    " start / stop events may only target persistent gather components.");
            }
            if (event.action === "play" &&
                PERSISTENT_GATHER_TYPES.includes(type)) {
                throw new Error("Preset " + presetId +
                    " must use start / stop for persistent gather components.");
            }
            previousFrame = event.frame;
        });
        return deepFreeze(preset);
    }

    function loadSpriteSheetBitmap(assetId) {
        const asset = SPRITE_SHEET_ASSETS[assetId];
        if (!asset || typeof Bitmap === "undefined" || typeof Bitmap.load !== "function") {
            return null;
        }
        if (spriteSheetBitmaps.has(assetId)) return spriteSheetBitmaps.get(assetId);
        try {
            const bitmap = Bitmap.load(asset.url);
            spriteSheetBitmaps.set(assetId, bitmap);
            return bitmap;
        } catch (error) {
            reportIssue("spritesheet-load-failed",
                "Could not start loading sprite sheet " + assetId + ": " +
                String(error && error.message || error));
            return null;
        }
    }

    function preloadPresetSpriteSheets() {
        for (const preset of presets.values()) {
            for (const component of Object.values(preset.components)) {
                if (component.type === "spriteSheet") loadSpriteSheetBitmap(component.asset);
            }
        }
    }

    function installPresets(raw) {
        loadIssues = [];
        presets = new Map();
        if (!isObject(raw) || raw.schemaVersion !== 1 ||
            raw.presetSet !== "cc-battle-vfx-presets" || !isObject(raw.presets)) {
            throw new Error("Preset file root or schema version is invalid.");
        }
        const ids = Object.keys(raw.presets);
        if (ids.length > 128) throw new Error("Preset file exceeds the 128-preset limit.");
        for (const id of ids) {
            presets.set(id, validatePreset(id, raw.presets[id]));
        }
        presetPayload = deepFreeze(raw);
        preloadPresetSpriteSheets();
        preloadPresetTextures();
        presetState = "ready";
        console.info("[" + PLUGIN_NAME + "] Loaded " + presets.size + " reusable VFX preset(s).");
    }

    function loadPresets() {
        if (typeof XMLHttpRequest === "undefined") {
            presetState = "error";
            reportIssue("xhr-unavailable", "XMLHttpRequest is unavailable; VFX presets were not loaded.");
            return;
        }
        const xhr = new XMLHttpRequest();
        try {
            xhr.open("GET", PRESET_FILE);
            xhr.overrideMimeType("application/json");
            xhr.onload = function() {
                try {
                    if (xhr.status >= 400 || !xhr.responseText) {
                        throw new Error("HTTP " + xhr.status + " while loading " + PRESET_FILE + ".");
                    }
                    installPresets(JSON.parse(xhr.responseText));
                } catch (error) {
                    presetState = "error";
                    reportIssue("preset-load-failed", String(error && error.message || error));
                }
            };
            xhr.onerror = function() {
                presetState = "error";
                reportIssue("preset-request-failed", "Request failed for " + PRESET_FILE + ".");
            };
            xhr.send();
        } catch (error) {
            presetState = "error";
            reportIssue("preset-request-exception", String(error && error.message || error));
        }
    }

    function makeTexture(width, height, draw) {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas 2D context is unavailable.");
        draw(context, width, height);
        const texture = PIXI.Texture.from(canvas);
        if (texture && texture.baseTexture && PIXI.SCALE_MODES) {
            texture.baseTexture.scaleMode = PIXI.SCALE_MODES.LINEAR;
        }
        return texture;
    }

    function createFlameTexture() {
        return makeTexture(48, 68, (ctx, w, h) => {
            const gradient = ctx.createLinearGradient(0, 2, 0, h);
            gradient.addColorStop(0, "rgba(255,250,190,0.98)");
            gradient.addColorStop(0.22, "rgba(255,218,75,0.98)");
            gradient.addColorStop(0.58, "rgba(255,119,22,0.90)");
            gradient.addColorStop(1, "rgba(205,42,12,0.02)");
            ctx.shadowColor = "rgba(255,126,22,0.75)";
            ctx.shadowBlur = 15;
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.moveTo(w * 0.50, h * 0.02);
            ctx.bezierCurveTo(w * 0.76, h * 0.30, w * 0.98, h * 0.53, w * 0.72, h * 0.84);
            ctx.bezierCurveTo(w * 0.62, h * 0.98, w * 0.26, h * 0.98, w * 0.18, h * 0.77);
            ctx.bezierCurveTo(w * 0.02, h * 0.53, w * 0.38, h * 0.32, w * 0.50, h * 0.02);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
            const core = ctx.createRadialGradient(w * 0.49, h * 0.62, 1, w * 0.49, h * 0.62, w * 0.22);
            core.addColorStop(0, "rgba(255,255,225,0.95)");
            core.addColorStop(1, "rgba(255,230,130,0)");
            ctx.fillStyle = core;
            ctx.fillRect(w * 0.2, h * 0.34, w * 0.6, h * 0.56);
        });
    }

    function createChargeTexture() {
        return makeTexture(190, 94, (ctx, w, h) => {
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            const glow = ctx.createRadialGradient(w * 0.55, h * 0.55, 2, w * 0.55, h * 0.55, w * 0.52);
            glow.addColorStop(0, "rgba(255,176,34,0.48)");
            glow.addColorStop(0.52, "rgba(255,112,18,0.22)");
            glow.addColorStop(1, "rgba(255,70,0,0)");
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);
            const ribbon = ctx.createLinearGradient(8, h * 0.68, w - 12, h * 0.24);
            ribbon.addColorStop(0, "rgba(235,68,12,0)");
            ribbon.addColorStop(0.28, "rgba(255,110,18,0.58)");
            ribbon.addColorStop(0.65, "rgba(255,197,57,0.94)");
            ribbon.addColorStop(1, "rgba(255,244,165,0.02)");
            ctx.shadowColor = "rgba(255,112,14,0.68)";
            ctx.shadowBlur = 18;
            ctx.strokeStyle = ribbon;
            ctx.lineWidth = 22;
            ctx.beginPath();
            ctx.moveTo(8, 65);
            ctx.bezierCurveTo(50, 18, 112, 87, 182, 20);
            ctx.stroke();
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.moveTo(18, 78);
            ctx.bezierCurveTo(72, 40, 112, 76, 172, 38);
            ctx.stroke();
            ctx.shadowBlur = 0;
        });
    }


    function createWindChargeTexture() {
        return makeTexture(224, 132, (ctx, w, h) => {
            const tipX = w * 0.73;
            const tipY = h * 0.50;
            const glow = ctx.createRadialGradient(tipX, tipY, 2, tipX, tipY, 82);
            glow.addColorStop(0, "rgba(255,255,255,0.98)");
            glow.addColorStop(0.16, "rgba(220,251,255,0.92)");
            glow.addColorStop(0.42, "rgba(105,218,246,0.54)");
            glow.addColorStop(0.72, "rgba(44,153,199,0.20)");
            glow.addColorStop(1, "rgba(28,112,165,0)");
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);

            ctx.save();
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            const ribbon = ctx.createLinearGradient(12, h * 0.76, w - 12, h * 0.24);
            ribbon.addColorStop(0, "rgba(55,156,204,0)");
            ribbon.addColorStop(0.22, "rgba(93,213,244,0.76)");
            ribbon.addColorStop(0.56, "rgba(224,251,255,0.98)");
            ribbon.addColorStop(0.86, "rgba(255,255,255,0.78)");
            ribbon.addColorStop(1, "rgba(120,220,246,0.06)");
            ctx.strokeStyle = ribbon;
            ctx.shadowColor = "rgba(105,222,255,0.98)";
            ctx.shadowBlur = 22;
            ctx.lineWidth = 20;
            ctx.beginPath();
            ctx.moveTo(6, 91);
            ctx.bezierCurveTo(38, 5, 93, 112, 156, 44);
            ctx.bezierCurveTo(179, 20, 195, 37, 213, 60);
            ctx.stroke();

            ctx.shadowBlur = 15;
            ctx.lineWidth = 9;
            ctx.beginPath();
            ctx.moveTo(10, 39);
            ctx.bezierCurveTo(63, 105, 107, 14, 160, 68);
            ctx.bezierCurveTo(180, 86, 198, 61, 214, 54);
            ctx.stroke();

            ctx.shadowBlur = 7;
            ctx.strokeStyle = "rgba(247,255,255,0.98)";
            ctx.lineWidth = 3.6;
            ctx.beginPath();
            ctx.moveTo(76, tipY + 5);
            ctx.quadraticCurveTo(132, tipY - 16, 210, tipY - 1);
            ctx.stroke();

            const orb = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, 20);
            orb.addColorStop(0, "rgba(255,255,255,1)");
            orb.addColorStop(0.34, "rgba(235,253,255,0.98)");
            orb.addColorStop(0.72, "rgba(112,225,250,0.76)");
            orb.addColorStop(1, "rgba(80,185,220,0)");
            ctx.shadowColor = "rgba(125,232,255,1)";
            ctx.shadowBlur = 14;
            ctx.fillStyle = orb;
            ctx.beginPath();
            ctx.arc(tipX, tipY, 17, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "rgba(255,255,255,0.98)";
            ctx.beginPath();
            ctx.moveTo(219, tipY - 1);
            ctx.lineTo(200, tipY - 12);
            ctx.lineTo(205, tipY - 1);
            ctx.lineTo(200, tipY + 9);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        });
    }

    function createWindSparkTexture() {
        return makeTexture(36, 36, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 17);
            glow.addColorStop(0, "rgba(255,255,255,1)");
            glow.addColorStop(0.24, "rgba(204,249,255,0.92)");
            glow.addColorStop(0.62, "rgba(75,194,230,0.42)");
            glow.addColorStop(1, "rgba(38,130,180,0)");
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(-0.18);
            ctx.lineCap = "round";
            ctx.shadowColor = "rgba(130,232,255,0.88)";
            ctx.shadowBlur = 7;
            ctx.strokeStyle = "rgba(250,255,255,0.96)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-10, 2);
            ctx.quadraticCurveTo(0, -3, 10, -1);
            ctx.stroke();
            ctx.restore();
        });
    }

    function createPrecisionChargeTexture() {
        return makeTexture(196, 126, (ctx, w, h) => {
            const cx = w * 0.68;
            const cy = h * 0.49;

            // Red body aura: saturated crimson perimeter and warm-white core.
            const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 76);
            halo.addColorStop(0, "rgba(255,218,210,0.72)");
            halo.addColorStop(0.22, "rgba(255,82,94,0.52)");
            halo.addColorStop(0.58, "rgba(190,12,34,0.24)");
            halo.addColorStop(1, "rgba(105,0,18,0)");
            ctx.fillStyle = halo;
            ctx.fillRect(0, 0, w, h);

            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            const ribbon = ctx.createLinearGradient(8, h * 0.76, w - 8, h * 0.20);
            ribbon.addColorStop(0, "rgba(190,10,30,0)");
            ribbon.addColorStop(0.28, "rgba(255,48,66,0.58)");
            ribbon.addColorStop(0.68, "rgba(255,220,210,0.96)");
            ribbon.addColorStop(1, "rgba(255,245,235,0.16)");
            ctx.shadowColor = "rgba(255,36,58,0.94)";
            ctx.shadowBlur = 17;
            ctx.strokeStyle = ribbon;
            ctx.lineWidth = 13;
            ctx.beginPath();
            ctx.moveTo(12, 83);
            ctx.bezierCurveTo(43, 17, 93, 107, 181, 42);
            ctx.stroke();
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(30, 103);
            ctx.bezierCurveTo(70, 55, 118, 92, 184, 57);
            ctx.stroke();

            const shaft = ctx.createLinearGradient(54, cy + 4, 178, cy - 3);
            shaft.addColorStop(0, "rgba(190,18,36,0)");
            shaft.addColorStop(0.42, "rgba(255,104,112,0.90)");
            shaft.addColorStop(1, "rgba(255,248,238,1)");
            ctx.strokeStyle = shaft;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(53, cy + 4);
            ctx.lineTo(174, cy - 3);
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.fillStyle = "rgba(255,244,235,0.98)";
            ctx.beginPath();
            ctx.moveTo(184, cy - 3);
            ctx.lineTo(164, cy - 15);
            ctx.lineTo(169, cy - 2);
            ctx.lineTo(164, cy + 10);
            ctx.closePath();
            ctx.fill();
        });
    }

    function createPrecisionSparkTexture() {
        return makeTexture(42, 42, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 20);
            glow.addColorStop(0, "rgba(255,248,240,1)");
            glow.addColorStop(0.24, "rgba(255,132,137,0.96)");
            glow.addColorStop(0.62, "rgba(230,35,54,0.54)");
            glow.addColorStop(1, "rgba(155,12,28,0)");
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);
            ctx.shadowColor = "rgba(255,42,62,0.98)";
            ctx.shadowBlur = 9;
            ctx.fillStyle = "rgba(255,238,230,0.98)";
            ctx.beginPath();
            ctx.moveTo(cx, 4);
            ctx.lineTo(cx + 4, cy - 3);
            ctx.lineTo(w - 4, cy);
            ctx.lineTo(cx + 4, cy + 3);
            ctx.lineTo(cx, h - 4);
            ctx.lineTo(cx - 4, cy + 3);
            ctx.lineTo(4, cy);
            ctx.lineTo(cx - 4, cy - 3);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
        });
    }

    function createPrecisionGroundTexture() {
        return makeTexture(208, 74, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(1, 0.48);

            // Crimson-red floor aura with a restrained warm-white center.
            const pool = ctx.createRadialGradient(0, 0, 8, 0, 0, 94);
            pool.addColorStop(0, "rgba(255,104,110,0.42)");
            pool.addColorStop(0.48, "rgba(235,45,58,0.28)");
            pool.addColorStop(0.78, "rgba(180,18,35,0.13)");
            pool.addColorStop(1, "rgba(125,8,22,0)");
            ctx.fillStyle = pool;
            ctx.beginPath();
            ctx.ellipse(0, 0, 94, 27, 0, 0, Math.PI * 2);
            ctx.fill();

            // Bright red outer contact ring and a deeper inner guide.
            ctx.lineCap = "round";
            ctx.shadowColor = "rgba(255,55,70,0.98)";
            ctx.shadowBlur = 18;
            const outer = ctx.createLinearGradient(-92, 0, 92, 0);
            outer.addColorStop(0, "rgba(180,20,38,0)");
            outer.addColorStop(0.14, "rgba(255,72,82,0.92)");
            outer.addColorStop(0.50, "rgba(255,242,230,1)");
            outer.addColorStop(0.86, "rgba(255,72,82,0.92)");
            outer.addColorStop(1, "rgba(180,20,38,0)");
            ctx.strokeStyle = outer;
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.ellipse(0, 0, 86, 20, 0, 0, Math.PI * 2);
            ctx.stroke();

            ctx.shadowBlur = 0;
            ctx.strokeStyle = "rgba(255,48,64,0.94)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(0, 0, 65, 13, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Small warm-white contact points keep the ring readable.
            ctx.fillStyle = "rgba(255,238,230,0.98)";
            [-72, -36, 36, 72].forEach(x => {
                ctx.beginPath();
                ctx.ellipse(x, 0, 3.4, 2.4, 0, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.restore();
        });
    }

    function createPrecisionGroundSparkTexture() {
        return makeTexture(42, 42, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 20);
            glow.addColorStop(0, "rgba(255,248,240,1)");
            glow.addColorStop(0.24, "rgba(255,130,135,0.96)");
            glow.addColorStop(0.62, "rgba(235,35,55,0.52)");
            glow.addColorStop(1, "rgba(160,12,30,0)");
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);
            ctx.shadowColor = "rgba(255,45,65,0.98)";
            ctx.shadowBlur = 9;
            ctx.fillStyle = "rgba(255,236,228,0.98)";
            ctx.beginPath();
            ctx.moveTo(cx, 4);
            ctx.lineTo(cx + 4, cy - 3);
            ctx.lineTo(w - 4, cy);
            ctx.lineTo(cx + 4, cy + 3);
            ctx.lineTo(cx, h - 4);
            ctx.lineTo(cx - 4, cy + 3);
            ctx.lineTo(4, cy);
            ctx.lineTo(cx - 4, cy - 3);
            ctx.closePath();
            ctx.fill();
            ctx.shadowBlur = 0;
        });
    }

    function createPrecisionBurstTexture() {
        return makeTexture(184, 144, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 70);
            glow.addColorStop(0, "rgba(248,255,255,0.78)");
            glow.addColorStop(0.18, "rgba(144,237,255,0.46)");
            glow.addColorStop(0.52, "rgba(42,167,255,0.16)");
            glow.addColorStop(1, "rgba(32,125,255,0)");
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);

            ctx.save();
            ctx.lineCap = "round";
            ctx.shadowColor = "rgba(99,221,255,0.86)";
            ctx.shadowBlur = 13;
            const ring = ctx.createLinearGradient(16, cy, w - 16, cy);
            ring.addColorStop(0, "rgba(70,194,255,0)");
            ring.addColorStop(0.22, "rgba(119,228,255,0.78)");
            ring.addColorStop(0.50, "rgba(245,255,255,0.98)");
            ring.addColorStop(0.78, "rgba(119,228,255,0.78)");
            ring.addColorStop(1, "rgba(70,194,255,0)");
            ctx.strokeStyle = ring;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 68, 34, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 47, 22, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = "rgba(240,254,255,0.92)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cx - 61, cy);
            ctx.lineTo(cx + 61, cy);
            ctx.stroke();
            ctx.restore();
        });
    }


    function createBuffRiseTexture() {
        return makeTexture(144, 256, (ctx, w, h) => {
            const cx = w * 0.5;
            // A curved spirit ribbon. Motion is supplied by the reusable
            // component update, not baked into a static beam or floor aura.
            ctx.save();
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            const ribbon = ctx.createLinearGradient(cx, h - 4, cx, 4);
            ribbon.addColorStop(0, "rgba(105,0,18,0)");
            ribbon.addColorStop(0.16, "rgba(165,0,28,0.46)");
            ribbon.addColorStop(0.36, "rgba(220,18,45,0.82)");
            ribbon.addColorStop(0.58, "rgba(255,130,148,0.98)");
            ribbon.addColorStop(0.78, "rgba(210,12,42,0.72)");
            ribbon.addColorStop(1, "rgba(105,0,18,0)");

            ctx.strokeStyle = ribbon;
            ctx.shadowColor = "rgba(255,24,58,0.92)";
            ctx.shadowBlur = 22;
            ctx.lineWidth = 22;
            ctx.beginPath();
            ctx.moveTo(cx + 5, h - 5);
            ctx.bezierCurveTo(cx - 57, h - 72, cx + 54, h - 133,
                cx - 8, h - 187);
            ctx.bezierCurveTo(cx - 30, h - 216, cx + 8, h - 238,
                cx + 27, 7);
            ctx.stroke();

            const core = ctx.createLinearGradient(cx, h - 6, cx, 5);
            core.addColorStop(0, "rgba(145,0,24,0)");
            core.addColorStop(0.28, "rgba(235,54,78,0.72)");
            core.addColorStop(0.58, "rgba(255,236,240,0.98)");
            core.addColorStop(0.84, "rgba(255,105,128,0.78)");
            core.addColorStop(1, "rgba(145,0,24,0)");
            ctx.strokeStyle = core;
            ctx.shadowColor = "rgba(255,92,119,0.92)";
            ctx.shadowBlur = 10;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(cx + 4, h - 8);
            ctx.bezierCurveTo(cx - 34, h - 74, cx + 37, h - 135,
                cx - 3, h - 188);
            ctx.bezierCurveTo(cx - 16, h - 216, cx + 11, h - 237,
                cx + 20, 8);
            ctx.stroke();

            ctx.globalAlpha = 0.62;
            ctx.strokeStyle = "rgba(255,66,91,0.82)";
            ctx.shadowColor = "rgba(255,28,62,0.88)";
            ctx.shadowBlur = 9;
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(cx + 5, h - 7);
            ctx.bezierCurveTo(cx + 34, h - 40, cx + 22, h - 61,
                cx + 11, h - 81);
            ctx.stroke();
            ctx.restore();
        });
    }

    function createBuffSparkTexture() {
        return makeTexture(28, 28, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 13);
            glow.addColorStop(0, "rgba(255,246,248,1)");
            glow.addColorStop(0.28, "rgba(255,92,118,0.96)");
            glow.addColorStop(0.62, "rgba(190,0,34,0.50)");
            glow.addColorStop(1, "rgba(120,0,20,0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.moveTo(cx, 1);
            ctx.lineTo(cx + 2.2, cy - 2.2);
            ctx.lineTo(w - 1, cy);
            ctx.lineTo(cx + 2.2, cy + 2.2);
            ctx.lineTo(cx, h - 1);
            ctx.lineTo(cx - 2.2, cy + 2.2);
            ctx.lineTo(1, cy);
            ctx.lineTo(cx - 2.2, cy - 2.2);
            ctx.closePath();
            ctx.fill();
        });
    }

    function createHealRiseTexture() {
        return makeTexture(132, 224, (ctx, w, h) => {
            const cx = w * 0.5;
            ctx.save();

            // One soft tapered column: a stable healing bloom, not crossing ribbons.
            const outer = ctx.createLinearGradient(0, h, 0, 0);
            outer.addColorStop(0, "rgba(108,202,137,0)");
            outer.addColorStop(0.12, "rgba(139,232,164,0.18)");
            outer.addColorStop(0.36, "rgba(185,250,202,0.38)");
            outer.addColorStop(0.58, "rgba(223,255,226,0.46)");
            outer.addColorStop(0.86, "rgba(159,235,179,0.24)");
            outer.addColorStop(1, "rgba(113,207,146,0)");
            ctx.shadowColor = "rgba(169,255,192,0.72)";
            ctx.shadowBlur = 18;
            ctx.fillStyle = outer;
            ctx.beginPath();
            ctx.moveTo(cx - 2, h - 2);
            ctx.bezierCurveTo(cx - 48, h * 0.72, cx - 39, h * 0.34, cx - 15, 6);
            ctx.quadraticCurveTo(cx, -7, cx + 15, 6);
            ctx.bezierCurveTo(cx + 39, h * 0.34, cx + 48, h * 0.72, cx + 2, h - 2);
            ctx.closePath();
            ctx.fill();

            const core = ctx.createLinearGradient(0, h - 2, 0, 0);
            core.addColorStop(0, "rgba(255,255,246,0)");
            core.addColorStop(0.18, "rgba(242,255,240,0.26)");
            core.addColorStop(0.48, "rgba(255,255,249,0.92)");
            core.addColorStop(0.78, "rgba(230,255,230,0.64)");
            core.addColorStop(1, "rgba(255,255,249,0)");
            ctx.shadowColor = "rgba(240,255,228,0.88)";
            ctx.shadowBlur = 10;
            ctx.fillStyle = core;
            ctx.beginPath();
            ctx.moveTo(cx - 3, h - 4);
            ctx.bezierCurveTo(cx - 18, h * 0.72, cx - 14, h * 0.30, cx - 5, 12);
            ctx.quadraticCurveTo(cx, 4, cx + 5, 12);
            ctx.bezierCurveTo(cx + 14, h * 0.30, cx + 18, h * 0.72, cx + 3, h - 4);
            ctx.closePath();
            ctx.fill();

            // Two faint side rays give the rising column a layered silhouette.
            ctx.save();
            ctx.lineCap = "round";
            const sideRay = ctx.createLinearGradient(0, h, 0, 0);
            sideRay.addColorStop(0, "rgba(166,245,184,0)");
            sideRay.addColorStop(0.22, "rgba(199,255,211,0.48)");
            sideRay.addColorStop(0.72, "rgba(243,255,239,0.72)");
            sideRay.addColorStop(1, "rgba(197,255,210,0)");
            ctx.strokeStyle = sideRay;
            ctx.shadowColor = "rgba(177,255,198,0.64)";
            ctx.shadowBlur = 8;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(cx - 31, h - 8);
            ctx.bezierCurveTo(cx - 42, h * 0.66, cx - 20, h * 0.35, cx - 27, 10);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx + 31, h - 8);
            ctx.bezierCurveTo(cx + 42, h * 0.66, cx + 20, h * 0.35, cx + 27, 10);
            ctx.stroke();
            ctx.restore();
            ctx.restore();
        });
    }

    function createHealSparkTexture() {
        return makeTexture(30, 30, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 14);
            glow.addColorStop(0, "rgba(255,255,247,1)");
            glow.addColorStop(0.30, "rgba(225,255,226,0.98)");
            glow.addColorStop(0.66, "rgba(153,238,177,0.58)");
            glow.addColorStop(1, "rgba(132,225,164,0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.moveTo(cx, 1);
            ctx.lineTo(cx + 2.4, cy - 2.4);
            ctx.lineTo(w - 1, cy);
            ctx.lineTo(cx + 2.4, cy + 2.4);
            ctx.lineTo(cx, h - 1);
            ctx.lineTo(cx - 2.4, cy + 2.4);
            ctx.lineTo(1, cy);
            ctx.lineTo(cx - 2.4, cy - 2.4);
            ctx.closePath();
            ctx.fill();
        });
    }

    function createHealDropTexture() {
        return makeTexture(56, 132, (ctx, w, h) => {
            const cx = w * 0.5;
            // A visible comet-like streak: long feathered tail above a brighter
            // pointed head. Its elongated silhouette remains readable in motion.
            const tail = ctx.createLinearGradient(cx, 4, cx, h - 8);
            tail.addColorStop(0, "rgba(129,223,155,0)");
            tail.addColorStop(0.18, "rgba(159,239,178,0.16)");
            tail.addColorStop(0.46, "rgba(210,255,219,0.56)");
            tail.addColorStop(0.78, "rgba(247,255,239,0.82)");
            tail.addColorStop(1, "rgba(255,255,250,0.12)");
            ctx.shadowColor = "rgba(170,255,192,0.82)";
            ctx.shadowBlur = 12;
            ctx.fillStyle = tail;
            ctx.beginPath();
            ctx.moveTo(cx, 3);
            ctx.bezierCurveTo(cx + 5, 24, cx + 8, 46, cx + 8, 72);
            ctx.bezierCurveTo(cx + 8, 93, cx + 3, 116, cx, 127);
            ctx.bezierCurveTo(cx - 3, 116, cx - 8, 93, cx - 8, 72);
            ctx.bezierCurveTo(cx - 8, 46, cx - 5, 24, cx, 3);
            ctx.closePath();
            ctx.fill();

            const core = ctx.createLinearGradient(cx, 36, cx, 119);
            core.addColorStop(0, "rgba(255,255,250,0)");
            core.addColorStop(0.42, "rgba(246,255,241,0.84)");
            core.addColorStop(0.72, "rgba(255,255,252,1)");
            core.addColorStop(1, "rgba(199,255,215,0.16)");
            ctx.shadowColor = "rgba(235,255,237,0.95)";
            ctx.shadowBlur = 9;
            ctx.fillStyle = core;
            ctx.beginPath();
            ctx.ellipse(cx, 94, 7.5, 23, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.shadowBlur = 0;
            const head = ctx.createRadialGradient(cx, 93, 1, cx, 93, 22);
            head.addColorStop(0, "rgba(255,255,255,1)");
            head.addColorStop(0.36, "rgba(244,255,239,0.96)");
            head.addColorStop(0.72, "rgba(165,244,185,0.42)");
            head.addColorStop(1, "rgba(143,230,169,0)");
            ctx.fillStyle = head;
            ctx.beginPath();
            ctx.arc(cx, 93, 22, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function createHealPulseTexture() {
        return makeTexture(164, 164, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 78);
            halo.addColorStop(0, "rgba(255,255,252,0.98)");
            halo.addColorStop(0.18, "rgba(247,255,242,0.88)");
            halo.addColorStop(0.48, "rgba(205,255,216,0.48)");
            halo.addColorStop(0.76, "rgba(151,235,176,0.18)");
            halo.addColorStop(1, "rgba(134,226,160,0)");
            ctx.fillStyle = halo;
            ctx.fillRect(0, 0, w, h);

            ctx.save();
            ctx.translate(cx, cy);
            ctx.shadowColor = "rgba(218,255,225,0.88)";
            ctx.shadowBlur = 15;
            for (let i = 0; i < 8; i++) {
                ctx.save();
                ctx.rotate(i * Math.PI / 4);
                const ray = ctx.createLinearGradient(0, -70, 0, 70);
                ray.addColorStop(0, "rgba(255,255,246,0)");
                ray.addColorStop(0.42, "rgba(255,255,251,0.88)");
                ray.addColorStop(0.58, "rgba(217,255,225,0.92)");
                ray.addColorStop(1, "rgba(255,255,246,0)");
                ctx.fillStyle = ray;
                ctx.beginPath();
                ctx.moveTo(0, -72);
                ctx.quadraticCurveTo(8, -18, 0, 0);
                ctx.quadraticCurveTo(-8, -18, 0, -72);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
            ctx.restore();

            const core = ctx.createRadialGradient(cx, cy, 1, cx, cy, 26);
            core.addColorStop(0, "rgba(255,255,255,1)");
            core.addColorStop(0.45, "rgba(242,255,242,0.98)");
            core.addColorStop(1, "rgba(174,247,193,0)");
            ctx.fillStyle = core;
            ctx.beginPath();
            ctx.arc(cx, cy, 26, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function createHealHaloTexture() {
        return makeTexture(208, 132, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const haze = ctx.createRadialGradient(cx, cy, 12, cx, cy, 96);
            haze.addColorStop(0, "rgba(244,255,239,0.48)");
            haze.addColorStop(0.55, "rgba(177,245,194,0.22)");
            haze.addColorStop(1, "rgba(142,227,165,0)");
            ctx.fillStyle = haze;
            ctx.fillRect(0, 0, w, h);

            ctx.save();
            ctx.lineWidth = 8;
            ctx.shadowColor = "rgba(195,255,209,0.88)";
            ctx.shadowBlur = 14;
            const ring = ctx.createLinearGradient(0, cy, w, cy);
            ring.addColorStop(0, "rgba(176,241,190,0)");
            ring.addColorStop(0.18, "rgba(214,255,220,0.68)");
            ring.addColorStop(0.50, "rgba(255,255,250,0.98)");
            ring.addColorStop(0.82, "rgba(214,255,220,0.68)");
            ring.addColorStop(1, "rgba(176,241,190,0)");
            ctx.strokeStyle = ring;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 84, 36, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        });
    }

    function createHealGlowTexture() {
        return makeTexture(188, 224, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 94);
            halo.addColorStop(0, "rgba(248,255,232,0.50)");
            halo.addColorStop(0.34, "rgba(206,255,216,0.30)");
            halo.addColorStop(0.72, "rgba(139,235,171,0.12)");
            halo.addColorStop(1, "rgba(116,220,151,0)");
            ctx.fillStyle = halo;
            ctx.fillRect(0, 0, w, h);

            const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 52);
            core.addColorStop(0, "rgba(255,255,245,0.40)");
            core.addColorStop(0.50, "rgba(224,255,225,0.16)");
            core.addColorStop(1, "rgba(183,245,199,0)");
            ctx.fillStyle = core;
            ctx.fillRect(0, 0, w, h);
        });
    }

    function createPhoenixChargeTexture() {
        return makeTexture(180, 150, (ctx, w, h) => {
            const cx = w * 0.50;
            const cy = h * 0.50;
            const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 72);
            halo.addColorStop(0, "rgba(255,255,222,0.92)");
            halo.addColorStop(0.24, "rgba(255,233,105,0.88)");
            halo.addColorStop(0.58, "rgba(255,155,24,0.46)");
            halo.addColorStop(1, "rgba(255,95,8,0)");
            ctx.fillStyle = halo;
            ctx.fillRect(0, 0, w, h);

            const orb = ctx.createRadialGradient(cx - 10, cy - 10, 2, cx, cy, 31);
            orb.addColorStop(0, "rgba(255,255,246,1)");
            orb.addColorStop(0.24, "rgba(255,255,197,1)");
            orb.addColorStop(0.60, "rgba(255,215,70,1)");
            orb.addColorStop(0.88, "rgba(255,145,17,0.96)");
            orb.addColorStop(1, "rgba(255,105,5,0)");
            ctx.shadowColor = "rgba(255,194,45,0.95)";
            ctx.shadowBlur = 18;
            ctx.fillStyle = orb;
            ctx.beginPath();
            ctx.arc(cx, cy, 34, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.lineCap = "round";
            const sparks = [
                [cx - 46, cy - 31, cx - 62, cy - 49, 2.8],
                [cx - 49, cy + 13, cx - 68, cy + 20, 2.2],
                [cx + 34, cy - 39, cx + 45, cy - 55, 2.4],
                [cx + 48, cy + 24, cx + 66, cy + 31, 2.0],
                [cx - 10, cy - 55, cx - 14, cy - 70, 2.0]
            ];
            for (const spark of sparks) {
                ctx.strokeStyle = "rgba(255,210,83,0.88)";
                ctx.lineWidth = spark[4];
                ctx.beginPath();
                ctx.moveTo(spark[0], spark[1]);
                ctx.lineTo(spark[2], spark[3]);
                ctx.stroke();
            }
            const motes = [[cx - 70, cy - 23, 4], [cx + 73, cy - 17, 3],
                [cx - 60, cy + 49, 3], [cx + 57, cy + 48, 4]];
            ctx.fillStyle = "rgba(255,197,66,0.88)";
            for (const mote of motes) {
                ctx.beginPath();
                ctx.arc(mote[0], mote[1], mote[2], 0, Math.PI * 2);
                ctx.fill();
            }
        });
    }

    function createPhoenixChargeBurstTexture() {
        return makeTexture(260, 240, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 116);
            glow.addColorStop(0, "rgba(255,255,238,1)");
            glow.addColorStop(0.20, "rgba(255,239,148,0.98)");
            glow.addColorStop(0.55, "rgba(255,177,38,0.66)");
            glow.addColorStop(1, "rgba(255,112,12,0)");
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(-0.14);
            const gradient = ctx.createRadialGradient(0, 0, 2, 0, 0, 102);
            gradient.addColorStop(0, "rgba(255,255,249,1)");
            gradient.addColorStop(0.30, "rgba(255,247,174,1)");
            gradient.addColorStop(0.72, "rgba(255,193,55,0.94)");
            gradient.addColorStop(1, "rgba(255,130,20,0.12)");
            ctx.beginPath();
            for (let i = 0; i < 24; i++) {
                const angle = i * Math.PI / 12;
                const radius = i % 2 === 0 ? 104 : 39;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.shadowColor = "rgba(255,190,45,0.95)";
            ctx.shadowBlur = 24;
            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.strokeStyle = "rgba(255,255,240,0.96)";
            ctx.lineWidth = 3;
            for (let i = 0; i < 8; i++) {
                const angle = i * Math.PI / 4;
                ctx.beginPath();
                ctx.moveTo(Math.cos(angle) * 44, Math.sin(angle) * 44);
                ctx.lineTo(Math.cos(angle) * 128, Math.sin(angle) * 128);
                ctx.stroke();
            }
            ctx.restore();
        });
    }

    function createPhoenixFlameWaveTexture() {
        return makeTexture(1080, 720, (ctx, w, h) => {
            const haze = ctx.createRadialGradient(w * 0.72, h * 0.45, 40,
                w * 0.72, h * 0.45, 620);
            haze.addColorStop(0, "rgba(255,224,35,0.36)");
            haze.addColorStop(0.52, "rgba(255,126,11,0.28)");
            haze.addColorStop(1, "rgba(255,69,0,0)");
            ctx.fillStyle = haze;
            ctx.fillRect(0, 0, w, h);

            const outer = ctx.createLinearGradient(110, 680, 900, 35);
            outer.addColorStop(0, "rgba(255,104,8,0.98)");
            outer.addColorStop(0.24, "rgba(255,132,8,1)");
            outer.addColorStop(0.58, "rgba(255,158,10,1)");
            outer.addColorStop(1, "rgba(255,192,32,0.98)");
            ctx.beginPath();
            ctx.moveTo(0, 690);
            ctx.bezierCurveTo(128, 594, 214, 390, 365, 216);
            ctx.bezierCurveTo(503, 58, 659, -24, 817, 26);
            ctx.bezierCurveTo(944, 62, 1032, 171, 1080, 292);
            ctx.lineTo(1080, 715);
            ctx.bezierCurveTo(806, 724, 383, 722, 0, 690);
            ctx.closePath();
            ctx.shadowColor = "rgba(255,106,5,0.96)";
            ctx.shadowBlur = 36;
            ctx.fillStyle = outer;
            ctx.fill();
            ctx.shadowBlur = 0;

            const core = ctx.createLinearGradient(260, 636, 860, 82);
            core.addColorStop(0, "rgba(255,193,18,0.98)");
            core.addColorStop(0.32, "rgba(255,225,28,1)");
            core.addColorStop(0.68, "rgba(255,242,48,1)");
            core.addColorStop(1, "rgba(255,250,112,0.98)");
            ctx.beginPath();
            ctx.moveTo(55, 680);
            ctx.bezierCurveTo(190, 578, 289, 402, 427, 246);
            ctx.bezierCurveTo(565, 91, 690, 31, 820, 75);
            ctx.bezierCurveTo(933, 113, 1010, 211, 1047, 318);
            ctx.lineTo(1048, 690);
            ctx.bezierCurveTo(740, 697, 376, 701, 55, 680);
            ctx.closePath();
            ctx.shadowColor = "rgba(255,230,42,0.95)";
            ctx.shadowBlur = 22;
            ctx.fillStyle = core;
            ctx.fill();
            ctx.shadowBlur = 0;

            const tongues = [
                [222, 530, 70, 1.0], [310, 420, 74, 0.9],
                [404, 304, 80, 1.1], [502, 207, 66, 0.9],
                [604, 127, 58, 1.0], [705, 72, 46, 0.8]
            ];
            for (const t of tongues) {
                const x = t[0], y = t[1], len = t[2], k = t[3];
                ctx.fillStyle = "rgba(255,123,5,0.96)";
                ctx.beginPath();
                ctx.moveTo(x - 28, y + 38);
                ctx.quadraticCurveTo(x - 12, y - len * 0.18,
                    x + len * 0.38, y - len * k);
                ctx.quadraticCurveTo(x + len * 0.76, y - len * 0.24,
                    x + 29, y + 45);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = "rgba(255,220,25,0.96)";
                ctx.beginPath();
                ctx.moveTo(x - 10, y + 30);
                ctx.quadraticCurveTo(x + 1, y - len * 0.10,
                    x + len * 0.42, y - len * 0.62);
                ctx.quadraticCurveTo(x + len * 0.55, y + 2,
                    x + 11, y + 34);
                ctx.closePath();
                ctx.fill();
            }

            ctx.lineCap = "round";
            for (let i = 0; i < 7; i++) {
                const x = 210 + i * 95;
                const y = 630 - i * 77;
                const streak = ctx.createLinearGradient(x, y, x + 270, y - 205);
                streak.addColorStop(0, "rgba(255,241,100,0)");
                streak.addColorStop(0.48, "rgba(255,248,122,0.48)");
                streak.addColorStop(1, "rgba(255,255,194,0)");
                ctx.strokeStyle = streak;
                ctx.lineWidth = 10 + (i % 3) * 3;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.quadraticCurveTo(x + 120, y - 100, x + 270, y - 205);
                ctx.stroke();
            }

            const base = ctx.createLinearGradient(0, 0, w, 0);
            base.addColorStop(0, "rgba(255,101,6,0.0)");
            base.addColorStop(0.18, "rgba(255,136,8,0.88)");
            base.addColorStop(0.62, "rgba(255,181,15,0.94)");
            base.addColorStop(1, "rgba(255,127,6,0.76)");
            ctx.strokeStyle = base;
            ctx.lineWidth = 15;
            ctx.beginPath();
            ctx.moveTo(26, 687);
            ctx.quadraticCurveTo(520, 718, 1068, 694);
            ctx.stroke();
        });
    }

    function createPhoenixSpeedLinesTexture(width, height) {
        const w = Math.max(1, Math.floor(width));
        const h = Math.max(1, Math.floor(height));
        return makeTexture(w, h, (ctx) => {
            const lines = 34;
            for (let i = 0; i < lines; i++) {
                const p = i / (lines - 1);
                const x = w * (0.30 + p * 0.78);
                const y = h * (0.78 - p * 0.76) + ((i % 5) - 2) * h * 0.025;
                const len = w * (0.10 + (i % 6) * 0.025);
                ctx.strokeStyle = i % 3 === 0
                    ? "rgba(12,8,5,0.82)" : "rgba(27,17,9,0.56)";
                ctx.lineWidth = 1.5 + (i % 4) * 1.25;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + len, y - len * 0.63);
                ctx.stroke();
            }
            ctx.strokeStyle = "rgba(8,6,5,0.68)";
            ctx.lineWidth = 4.5;
            const rays = [
                [w * 0.47, h * 0.58, w * 0.76, h * 0.02],
                [w * 0.56, h * 0.74, w * 0.98, h * 0.17],
                [w * 0.68, h * 0.87, w * 1.05, h * 0.45],
                [w * 0.32, h * 0.60, w * 0.60, h * 0.04]
            ];
            for (const r of rays) {
                ctx.beginPath();
                ctx.moveTo(r[0], r[1]);
                ctx.lineTo(r[2], r[3]);
                ctx.stroke();
            }
        });
    }

    const phoenixSpeedLinesTextureCache = new Map();

    function phoenixSpeedLinesTextureFor(width, height) {
        const w = Math.max(1, Math.floor(finite(width, 1280)));
        const h = Math.max(1, Math.floor(finite(height, 720)));
        const key = w + "x" + h;
        if (phoenixSpeedLinesTextureCache.has(key)) {
            return phoenixSpeedLinesTextureCache.get(key);
        }
        const texture = createPhoenixSpeedLinesTexture(w, h);
        // The project's output resolution is stable while a battle is running.
        // Retain a few variants for editor / future multi-resolution sessions.
        if (phoenixSpeedLinesTextureCache.size < 4) {
            phoenixSpeedLinesTextureCache.set(key, texture);
        }
        return texture;
    }

    function createPhoenixDebrisTexture() {
        return makeTexture(40, 34, (ctx) => {
            ctx.beginPath();
            ctx.moveTo(4, 20);
            ctx.lineTo(10, 5);
            ctx.lineTo(22, 2);
            ctx.lineTo(36, 11);
            ctx.lineTo(31, 26);
            ctx.lineTo(17, 32);
            ctx.lineTo(3, 27);
            ctx.closePath();
            ctx.fillStyle = "rgba(34,29,25,0.98)";
            ctx.fill();
            ctx.strokeStyle = "rgba(112,82,52,0.72)";
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(10, 8);
            ctx.lineTo(21, 11);
            ctx.lineTo(17, 23);
            ctx.closePath();
            ctx.fillStyle = "rgba(91,69,48,0.62)";
            ctx.fill();
        });
    }

    function createSolidTexture() {
        return makeTexture(2, 2, (ctx, w, h) => {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
        });
    }

    function createSlashTexture(upperTipBend, lowerTipBend, tipClosure, glowIntensity) {
        const glow = clamp(finite(glowIntensity, 1), 0, 2);
        const upperBend = clamp(finite(upperTipBend, 0.8), 0, 1) * 22;
        const lowerBend = clamp(finite(lowerTipBend, 0.8), 0, 1) * 18;
        const arcFullness = clamp(finite(tipClosure, 0.45), 0, 0.8) * 18;
        return makeTexture(360, 280, (ctx, w, h) => {
            // A single diagonal sword trail: it starts behind the ally's
            // left shoulder and finishes on the right/front side.
            // The reveal mask follows this path from texture-left to right.
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            ctx.beginPath();
            ctx.moveTo(24, 24);
            ctx.bezierCurveTo(
                112, -10 - upperBend,
                260, 10 - upperBend * 0.78,
                338, 194
            );
            ctx.bezierCurveTo(
                258, 55 + arcFullness * 0.15 + lowerBend * 0.55,
                120, 30 + arcFullness * 0.15 + lowerBend * 0.3,
                24, 24
            );
            ctx.closePath();

            const body = ctx.createLinearGradient(24, 10, 338, 210);
            body.addColorStop(0, "rgba(255,126,20,0.76)");
            body.addColorStop(0.34, "rgba(255,166,38,0.94)");
            body.addColorStop(0.70, "rgba(255,230,136,1)");
            body.addColorStop(1, "rgba(255,143,26,0.90)");
            ctx.shadowColor = "rgba(255,120,22,0.92)";
            ctx.shadowBlur = 18 * glow;
            ctx.fillStyle = body;
            ctx.fill();

            // Bright cutting edge traces the outside of the swing.
            ctx.shadowBlur = 8 * glow;
            ctx.strokeStyle = "rgba(255,249,214,0.98)";
            ctx.lineWidth = 3.4;
            ctx.beginPath();
            ctx.moveTo(27, 27);
            ctx.bezierCurveTo(
                112, -6 - upperBend,
                258, 14 - upperBend * 0.78,
                335, 191
            );
            ctx.stroke();

            // A thinner inner edge makes the swept curve read as a sword cut.
            ctx.shadowBlur = 3 * glow;
            ctx.strokeStyle = "rgba(255,222,124,0.82)";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(333, 196);
            ctx.bezierCurveTo(
                256, 58 + arcFullness * 0.15 + lowerBend * 0.55,
                120, 34 + arcFullness * 0.15 + lowerBend * 0.3,
                26, 29
            );
            ctx.stroke();

            ctx.shadowBlur = 0;
            const haze = ctx.createRadialGradient(w * 0.66, h * 0.57, 2, w * 0.66, h * 0.57, 140);
            haze.addColorStop(0, "rgba(255,169,48,0.14)");
            haze.addColorStop(1, "rgba(255,87,8,0)");
            ctx.fillStyle = haze;
            ctx.fillRect(0, 0, w, h);
        });
    }

    function createGroundBurstTexture() {
        return makeTexture(300, 120, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.54;
            const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.48);
            glow.addColorStop(0, "rgba(255,245,176,0.78)");
            glow.addColorStop(0.24, "rgba(255,190,59,0.42)");
            glow.addColorStop(0.66, "rgba(255,118,19,0.16)");
            glow.addColorStop(1, "rgba(255,89,10,0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.ellipse(cx, cy, w * 0.48, h * 0.43, 0, 0, Math.PI * 2);
            ctx.fill();
            const ring = ctx.createLinearGradient(0, cy, w, cy);
            ring.addColorStop(0, "rgba(255,145,20,0)");
            ring.addColorStop(0.16, "rgba(255,174,39,0.82)");
            ring.addColorStop(0.48, "rgba(255,238,143,0.98)");
            ring.addColorStop(0.78, "rgba(255,166,31,0.76)");
            ring.addColorStop(1, "rgba(255,112,12,0)");
            ctx.shadowColor = "rgba(255,174,38,0.72)";
            ctx.shadowBlur = 18;
            ctx.strokeStyle = ring;
            ctx.lineWidth = 13;
            ctx.beginPath();
            ctx.ellipse(cx, cy, w * 0.43, h * 0.25, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
            const core = ctx.createRadialGradient(cx, cy, 1, cx, cy, 42);
            core.addColorStop(0, "rgba(255,255,228,0.95)");
            core.addColorStop(0.38, "rgba(255,224,112,0.72)");
            core.addColorStop(1, "rgba(255,153,30,0)");
            ctx.fillStyle = core;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 52, 17, 0, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function createUltimatePulseTexture() {
        return makeTexture(240, 120, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.54;
            const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 104);
            halo.addColorStop(0, "rgba(227,242,255,0.22)");
            halo.addColorStop(0.42, "rgba(190,221,255,0.12)");
            halo.addColorStop(1, "rgba(144,190,245,0)");
            ctx.fillStyle = halo;
            ctx.fillRect(0, 0, w, h);

            const ring = ctx.createLinearGradient(0, cy, w, cy);
            ring.addColorStop(0, "rgba(173,215,255,0)");
            ring.addColorStop(0.18, "rgba(194,225,255,0.48)");
            ring.addColorStop(0.50, "rgba(239,248,255,0.76)");
            ring.addColorStop(0.82, "rgba(194,225,255,0.48)");
            ring.addColorStop(1, "rgba(173,215,255,0)");
            ctx.strokeStyle = ring;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.ellipse(cx, cy, w * 0.39, h * 0.24, 0, 0, Math.PI * 2);
            ctx.stroke();

            const inner = ctx.createRadialGradient(cx, cy, 2, cx, cy, 66);
            inner.addColorStop(0, "rgba(234,245,255,0.14)");
            inner.addColorStop(1, "rgba(234,245,255,0)");
            ctx.fillStyle = inner;
            ctx.beginPath();
            ctx.ellipse(cx, cy, 72, 27, 0, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function createProtectionShellTexture() {
        return makeTexture(180, 190, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = 88;
            const rx = 66;
            const ry = 78;

            // A light, translucent enclosure keeps the recipient clearly visible.
            const fill = ctx.createLinearGradient(18, cy, w - 18, cy);
            fill.addColorStop(0, "rgba(255,220,135,0.025)");
            fill.addColorStop(0.24, "rgba(255,219,132,0.09)");
            fill.addColorStop(0.50, "rgba(255,241,190,0.12)");
            fill.addColorStop(0.76, "rgba(255,219,132,0.09)");
            fill.addColorStop(1, "rgba(255,220,135,0.025)");
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
            ctx.fillStyle = fill;
            ctx.fill();

            const edge = ctx.createLinearGradient(18, 18, 162, 166);
            edge.addColorStop(0, "rgba(255,239,177,0.40)");
            edge.addColorStop(0.25, "rgba(255,210,104,0.94)");
            edge.addColorStop(0.52, "rgba(255,246,204,0.84)");
            edge.addColorStop(0.78, "rgba(242,185,72,0.84)");
            edge.addColorStop(1, "rgba(255,224,135,0.28)");
            ctx.save();
            ctx.lineWidth = 2.8;
            ctx.strokeStyle = edge;
            ctx.shadowColor = "rgba(255,211,112,0.46)";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();

            // A finer inner contour gives the shield a layered glass-like edge.
            ctx.save();
            ctx.lineWidth = 1.1;
            ctx.strokeStyle = "rgba(255,245,207,0.36)";
            ctx.beginPath();
            ctx.ellipse(cx, cy, rx - 7, ry - 8, 0, 0, Math.PI * 2);
            ctx.stroke();

            // Sparse geometric facets suggest a ward without forming a dense grid.
            const drawHex = (x, y, radius, alpha) => {
                ctx.globalAlpha = alpha;
                ctx.beginPath();
                for (let i = 0; i < 6; i++) {
                    const angle = Math.PI / 3 * i - Math.PI / 6;
                    const px = x + Math.cos(angle) * radius;
                    const py = y + Math.sin(angle) * radius;
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.lineWidth = 1.1;
                ctx.strokeStyle = "rgba(255,237,176,0.76)";
                ctx.stroke();
            };
            drawHex(43, 77, 8, 0.68);
            drawHex(137, 77, 8, 0.68);
            drawHex(90, 116, 10, 0.48);
            ctx.restore();

            // Two restrained side glints travel upward along the shell edges.
            ctx.save();
            ctx.lineCap = "round";
            const side = ctx.createLinearGradient(0, 28, 0, 158);
            side.addColorStop(0, "rgba(255,230,158,0)");
            side.addColorStop(0.42, "rgba(255,231,159,0.46)");
            side.addColorStop(0.78, "rgba(255,246,211,0.20)");
            side.addColorStop(1, "rgba(255,230,158,0)");
            ctx.strokeStyle = side;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(34, 150);
            ctx.bezierCurveTo(20, 104, 47, 56, 55, 34);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(146, 150);
            ctx.bezierCurveTo(160, 104, 133, 56, 125, 34);
            ctx.stroke();
            ctx.restore();

            // A soft elliptical seal sits at the feet, not under the whole party.
            const ringGlow = ctx.createRadialGradient(cx, 174, 2, cx, 174, 58);
            ringGlow.addColorStop(0, "rgba(255,224,139,0.16)");
            ringGlow.addColorStop(0.58, "rgba(255,207,101,0.10)");
            ringGlow.addColorStop(1, "rgba(255,194,83,0)");
            ctx.fillStyle = ringGlow;
            ctx.beginPath();
            ctx.ellipse(cx, 174, 58, 12, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "rgba(255,226,145,0.82)";
            ctx.shadowColor = "rgba(255,205,91,0.42)";
            ctx.shadowBlur = 7;
            ctx.beginPath();
            ctx.ellipse(cx, 174, 48, 8, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        });
    }

    function createDustTexture() {
        return makeTexture(150, 92, (ctx, w, h) => {
            const puffs = [[0.27, 0.63, 34], [0.48, 0.42, 40], [0.69, 0.59, 36], [0.85, 0.70, 23]];
            for (const puff of puffs) {
                const x = w * puff[0], y = h * puff[1], radius = puff[2];
                const gradient = ctx.createRadialGradient(x, y, 2, x, y, radius);
                gradient.addColorStop(0, "rgba(190,112,48,0.30)");
                gradient.addColorStop(0.55, "rgba(137,82,48,0.18)");
                gradient.addColorStop(1, "rgba(90,60,45,0)");
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    }

    const TEXTURE_FACTORIES = Object.freeze({
        flame: createFlameTexture,
        charge: createChargeTexture,
        windCharge: createWindChargeTexture,
        windSpark: createWindSparkTexture,
        precisionCharge: createPrecisionChargeTexture,
        precisionSpark: createPrecisionSparkTexture,
        precisionGround: createPrecisionGroundTexture,
        precisionGroundSpark: createPrecisionGroundSparkTexture,
        precisionBurst: createPrecisionBurstTexture,
        buffRise: createBuffRiseTexture,
        buffSpark: createBuffSparkTexture,
        healRise: createHealRiseTexture,
        healSpark: createHealSparkTexture,
        healDrop: createHealDropTexture,
        healPulse: createHealPulseTexture,
        healHalo: createHealHaloTexture,
        healGlow: createHealGlowTexture,
        protectionShell: createProtectionShellTexture,
        phoenixCharge: createPhoenixChargeTexture,
        phoenixChargeBurst: createPhoenixChargeBurstTexture,
        phoenixFlameWave: createPhoenixFlameWaveTexture,
        debris: createPhoenixDebrisTexture,
        solid: createSolidTexture,
        groundBurst: createGroundBurstTexture,
        ultimatePulse: createUltimatePulseTexture,
        dust: createDustTexture
    });

    const COMPONENT_TEXTURE_REQUIREMENTS = Object.freeze({
        flameGather: Object.freeze(["flame", "charge"]),
        windGather: Object.freeze(["windCharge", "windSpark"]),
        precisionGather: Object.freeze(["precisionCharge", "precisionSpark", "precisionGround", "precisionGroundSpark"]),
        precisionBurst: Object.freeze(["precisionBurst"]),
        buffRise: Object.freeze(["buffRise", "buffSpark"]),
        healRise: Object.freeze(["healDrop", "healPulse", "healHalo", "healSpark"]),
        healGather: Object.freeze(["healSpark"]),
        protectionShell: Object.freeze(["protectionShell", "healSpark"]),
        groundBurst: Object.freeze(["groundBurst", "dust", "flame"]),
        ultimatePulse: Object.freeze(["ultimatePulse"]),
        phoenixCharge: Object.freeze(["phoenixCharge"]),
        phoenixChargeBurst: Object.freeze(["phoenixChargeBurst"]),
        phoenixFlameWave: Object.freeze(["phoenixFlameWave", "debris", "flame"]),
        sceneDim: Object.freeze(["solid"]),
        screenFlash: Object.freeze(["solid"])
    });

    function textures() {
        if (textureCache) return textureCache;
        textureCache = {};
        for (const name of Object.keys(TEXTURE_FACTORIES)) {
            Object.defineProperty(textureCache, name, {
                enumerable: true,
                configurable: true,
                get() {
                    const texture = TEXTURE_FACTORIES[name]();
                    Object.defineProperty(textureCache, name, {
                        value: texture,
                        enumerable: true,
                        configurable: false,
                        writable: false
                    });
                    return texture;
                }
            });
        }
        return textureCache;
    }

    function preloadPresetTextures() {
        const required = new Set();
        let preloadSucceeded = true;
        for (const preset of presets.values()) {
            for (const component of Object.values(preset.components)) {
                const names = COMPONENT_TEXTURE_REQUIREMENTS[component.type] || [];
                for (const name of names) required.add(name);
                try {
                    if (component.type === "slashArc") {
                        slashTextureFor(component);
                    } else if (component.type === "phoenixSpeedLines") {
                        const graphics = window.Graphics || {};
                        const width = Math.max(1, finite(graphics.width,
                            finite(graphics.boxWidth, 1280)));
                        const height = Math.max(1, finite(graphics.height,
                            finite(graphics.boxHeight, 720)));
                        phoenixSpeedLinesTextureFor(width, height);
                    }
                } catch (error) {
                    preloadSucceeded = false;
                    reportIssue("component-texture-preload-failed",
                        "Could not preload " + component.type + " texture: " +
                        String(error && error.message || error));
                }
            }
        }

        const cache = textures();
        for (const name of required) {
            try {
                // Create only textures referenced by loaded presets. This moves
                // Canvas drawing / PIXI texture upload out of skill activation.
                void cache[name];
            } catch (error) {
                preloadSucceeded = false;
                reportIssue("texture-preload-failed",
                    "Could not preload VFX texture " + name + ": " +
                    String(error && error.message || error));
            }
        }
        textureCacheReady = preloadSucceeded;
    }

    const slashTextureCache = new Map();

    function slashTextureFor(config) {
        const upperTipBend = clamp(finite(config.upperTipBend, 0.8), 0, 1);
        const lowerTipBend = clamp(finite(config.lowerTipBend, 0.8), 0, 1);
        const tipClosure = clamp(finite(config.tipClosure, 0.5), 0, 0.8);
        const glowIntensity = clamp(finite(config.glowIntensity, 1), 0, 2);
        const key = upperTipBend.toFixed(2) + ":" + lowerTipBend.toFixed(2) +
            ":" + tipClosure.toFixed(2) + ":" + glowIntensity.toFixed(2);
        if (slashTextureCache.has(key)) return slashTextureCache.get(key);
        const texture = createSlashTexture(upperTipBend, lowerTipBend, tipClosure, glowIntensity);
        if (slashTextureCache.size < 64) slashTextureCache.set(key, texture);
        return texture;
    }

    function ensureVfxLayer(scene) {
        if (!scene) return null;
        let layer = scene._ccBattleVfxLayer;
        const host = scene._ccDamagePopupLayer &&
            typeof scene._ccDamagePopupLayer.addChild === "function"
            ? scene._ccDamagePopupLayer : scene;
        if (!layer) {
            layer = new PIXI.Container();
            layer._ccBattleVfxLayer = true;
            layer.interactive = false;
            layer.interactiveChildren = false;
            layer.buttonMode = false;
            scene._ccBattleVfxLayer = layer;
        }
        if (layer.parent !== host) host.addChild(layer);
        if (host === scene._ccDamagePopupLayer &&
            typeof host.setChildIndex === "function" &&
            typeof host.getChildIndex === "function" &&
            host.getChildIndex(layer) !== 0) {
            host.setChildIndex(layer, 0);
        }
        scene._ccBattleVfxHost = host;
        if (!Array.isArray(scene._ccBattleVfxSequences)) scene._ccBattleVfxSequences = [];
        return layer;
    }

    function removeSprite(sprite) {
        if (sprite && sprite.parent && typeof sprite.parent.removeChild === "function") {
            sprite.parent.removeChild(sprite);
        }
    }

    function addSprite(scene, sequence, texture, x, y, kind, durationTicks, config) {
        const layer = ensureVfxLayer(scene);
        if (!layer) return null;
        const sprite = new PIXI.Sprite(texture);
        if (sprite.anchor && typeof sprite.anchor.set === "function") sprite.anchor.set(0.5, 0.5);
        sprite.x = x;
        sprite.y = y;
        sprite.alpha = 0;
        if (window.PIXI && PIXI.BLEND_MODES) sprite.blendMode = PIXI.BLEND_MODES.ADD;
        layer.addChild(sprite);
        const entry = {
            sprite, kind, age: 0, duration: durationTicks,
            config: config || {}
        };
        sequence.visuals.push(entry);
        return entry;
    }

    function addParticle(scene, sequence, x, y, vx, vy, life, scale, rotation, alpha,
        texture, kind, gravity, delayTicks) {
        if (sequence.particles.length >= MAX_PARTICLES_PER_SEQUENCE) return;
        const layer = ensureVfxLayer(scene);
        if (!layer) return;
        const sprite = new PIXI.Sprite(texture || textures().flame);
        if (sprite.anchor && typeof sprite.anchor.set === "function") sprite.anchor.set(0.5, 0.5);
        sprite.x = x;
        sprite.y = y;
        sprite.rotation = rotation || 0;
        sprite.scale.set(scale, scale);
        const baseAlpha = clamp(finite(alpha, 218 / 255), 0, 1);
        sprite.alpha = baseAlpha;
        if (window.PIXI && PIXI.BLEND_MODES) {
            sprite.blendMode = kind === "debris" || kind === "healOrbit"
                ? PIXI.BLEND_MODES.NORMAL : PIXI.BLEND_MODES.ADD;
        }
        layer.addChild(sprite);
        const particle = {
            sprite, vx, vy, life, age: 0, baseScale: scale, baseAlpha,
            kind: kind || "flame",
            gravity: Number.isFinite(Number(gravity)) ? Number(gravity) : -0.012,
            delayTicks: Math.max(0, Math.floor(finite(delayTicks, 0))),
            rotationSpeed: (sequence.particles.length % 2 === 0 ? 1 : -1) *
                (kind === "debris" ? 0.075 : 0.025)
        };
        sequence.particles.push(particle);
        return particle;
    }

    function unitPoint(unit) {
        return {
            x: finite(unit && unit.x, NaN),
            y: finite(unit && unit.y, NaN)
        };
    }

    function actorGroundPoint(unit) {
        const source = unitPoint(unit);
        const animation = unit && unit._ccActorAnimation;
        const art = animation && animation.art;

        // CC_ActorAnimation positions its visible crop with anchor (0.5, 1.0).
        // Therefore art.x / art.y are the exact rendered bottom-center point.
        // Use that live point instead of reconstructing it from the actor card:
        // profile offsets alone omit the compact atlas frame's crop alignment.
        if (art && Number.isFinite(Number(art.x)) &&
            Number.isFinite(Number(art.y))) {
            return {
                x: Number(art.x),
                y: Number(art.y)
            };
        }

        const profile = animation && animation.profile;
        if (!profile) {
            const fallbackHeight = Number(unit && unit.sprite && unit.sprite.height) || 0;
            return {
                x: source.x,
                y: source.y + fallbackHeight * 0.5
            };
        }

        const artOffsetX = Number.isFinite(Number(profile.artOffsetX))
            ? Number(profile.artOffsetX) : 0;
        const artBottomOffset = Number.isFinite(Number(profile.artBottomOffset))
            ? Number(profile.artBottomOffset) : 0;
        return {
            x: source.x + artOffsetX,
            y: source.y + artBottomOffset
        };
    }

    function healTargetGroundPoint(unit) {
        const animation = unit && unit._ccActorAnimation;
        const profile = animation && animation.profile;

        // Shizuru uses a fixed-cell renderer with an authored internal pivot.
        // animation.art.y is the bottom of that full source cell, not the logical
        // battlefield floor pivot. Use the same stable profile-based point as
        // Protection's confirmed foot-ring anchor for her caster and recipient VFX.
        // Other Actors retain the existing live art-ground behavior.
        if (profile && profile.profileId === "shizuru") {
            return protectionGroundPoint(unit);
        }

        const point = actorGroundPoint(unit);
        const root = unitPoint(unit);
        const artOffsetX = profile && Number.isFinite(Number(profile.artOffsetX))
            ? Number(profile.artOffsetX) : 0;

        // Unlike animation.art.x, the tactical actor X is not shifted by the
        // compacted frame's crop center when the art flips between skill and idle.
        // Keep the accurate live art-ground Y so vertical frame grounding is retained.
        return {
            x: Number.isFinite(root.x) ? root.x + artOffsetX : point.x,
            y: point.y
        };
    }

    function protectionGroundPoint(unit) {
        const animation = unit && unit._ccActorAnimation;
        const profile = animation && animation.profile;
        if (!animation || !profile) return healTargetGroundPoint(unit);

        // Match CC_ActorAnimation.syncGroundGuides: use the logical battler root
        // plus fixed profile offsets and the authored per-frame correction.
        // animation.art.y is the bottom of the cropped bitmap, not the floor
        // pivot; it also includes frameAnchor.bottomY and therefore shifts as
        // different animation crops are displayed.
        const source = unitPoint(unit);
        const card = unit && unit.sprite;
        const rootX = card && Number.isFinite(Number(card.x))
            ? Number(card.x) : source.x;
        const rootY = card && Number.isFinite(Number(card.y))
            ? Number(card.y) : source.y;
        if (!Number.isFinite(rootX) || !Number.isFinite(rootY)) {
            return { x: NaN, y: NaN };
        }

        const artOffsetX = Number.isFinite(Number(profile.artOffsetX))
            ? Number(profile.artOffsetX) : 0;
        const artBottomOffset = Number.isFinite(Number(profile.artBottomOffset))
            ? Number(profile.artBottomOffset) : 0;
        const frameIndex = Array.isArray(animation.frames)
            ? animation.frames[animation.frame] : animation.frame;
        const offsetsForState = profile.frameArtOffsetYByState
            ? profile.frameArtOffsetYByState[animation.state] : null;
        const rawFrameOffset = offsetsForState
            ? offsetsForState[frameIndex] : null;
        const frameArtOffsetY = Number.isFinite(Number(rawFrameOffset))
            ? Number(rawFrameOffset) : 0;

        return {
            x: rootX + artOffsetX,
            y: rootY + artBottomOffset + frameArtOffsetY
        };
    }

    function resolvePresentation(config) {
        const configuredPresentation = config && isObject(config.presentation)
            ? config.presentation : null;
        if (configuredPresentation && String(configuredPresentation.vfxPreset || "").trim()) {
            return {
                presentation: configuredPresentation,
                source: "runtime-config",
                definition: null
            };
        }

        // Some valid legacy/class-based slot configs contain the mapped native
        // Skill ID but do not carry the Actor-owned definition's presentation
        // metadata. Resolve the same validated definition by Skill ID so an
        // optional VFX reference is not lost at the adapter boundary.
        const skillId = Math.max(0, Math.floor(Number(
            config && (config.skillId || config.databaseSkillId)
        ) || 0));
        const definitions = window.CC_BattleSkillDefinitions;
        const definition = skillId > 0 && definitions &&
            typeof definitions.getDefinition === "function"
            ? definitions.getDefinition(skillId) : null;
        const definitionPresentation = definition && isObject(definition.presentation)
            ? definition.presentation : null;
        if (definitionPresentation &&
            String(definitionPresentation.vfxPreset || "").trim()) {
            return {
                presentation: definitionPresentation,
                source: "tactical-definition",
                definition
            };
        }
        return {
            presentation: configuredPresentation,
            source: configuredPresentation ? "runtime-config-no-preset" : "missing",
            definition
        };
    }

    function targetConfigForPresentation(config, resolution) {
        const result = Object.assign({}, config || {});
        const definitionTargeting = resolution && resolution.definition &&
            resolution.definition.targeting;
        if (!result.targetType && definitionTargeting && definitionTargeting.type) {
            result.targetType = definitionTargeting.type;
        }
        return result;
    }

    function resolveTarget(scene, unit, chosenTarget, config) {
        if (config && config.targetType === "self") return unit;
        if (validUnit(chosenTarget)) return chosenTarget;
        if (scene && typeof scene.currentSkillTarget === "function") {
            const target = scene.currentSkillTarget(unit, config);
            if (validUnit(target)) return target;
        }
        if (scene && typeof scene.skillEffectTargets === "function") {
            const candidates = scene.skillEffectTargets(unit, config);
            if (Array.isArray(candidates)) {
                const target = candidates.find(validUnit);
                if (target) return target;
            }
        }
        return null;
    }

    function anchorPoint(sequence, anchor) {
        const source = unitPoint(sequence.unit);
        const target = validUnit(sequence.target) ? unitPoint(sequence.target) : {
            x: sequence.targetX, y: sequence.targetY
        };
        if (Number.isFinite(target.x) && Number.isFinite(target.y)) {
            sequence.targetX = target.x;
            sequence.targetY = target.y;
        }
        if (anchor === "source") return source;
        if (anchor === "between") {
            return {
                x: (source.x + sequence.targetX) * 0.5,
                y: (source.y + sequence.targetY) * 0.5
            };
        }
        return { x: sequence.targetX, y: sequence.targetY };
    }

    function startFlameGather(scene, sequence, componentId, config) {
        if (sequence.loops.has(componentId)) return;
        const source = anchorPoint(sequence, "source");
        const offsetX = finite(config.offsetX, -34) * sequence.direction;
        const offsetY = finite(config.offsetY, -43);
        const entry = addSprite(scene, sequence, textures().charge,
            source.x + offsetX, source.y + offsetY, "chargeLoop", 9999, config);
        if (!entry) return;
        entry.sprite.alpha = 0;
        const loop = {
            componentId,
            config,
            sprite: entry.sprite,
            age: 0,
            stopped: false,
            fadeAge: 0,
            particleIndex: 0
        };
        sequence.loops.set(componentId, loop);
        sequence.loopVisualEntries.set(componentId, entry);
    }

    function startWindGather(scene, sequence, componentId, config) {
        if (sequence.loops.has(componentId)) return;
        const source = anchorPoint(sequence, "source");
        const offsetX = finite(config.offsetX, 32) * sequence.direction;
        const offsetY = finite(config.offsetY, -66);
        const entry = addSprite(scene, sequence, textures().windCharge,
            source.x + offsetX, source.y + offsetY, "chargeLoop", 9999, config);
        if (!entry) return;
        entry.sprite.alpha = 0;
        const loop = {
            componentId,
            kind: "windGather",
            config,
            sprite: entry.sprite,
            age: 0,
            stopped: false,
            fadeAge: 0,
            particleIndex: 0
        };
        sequence.loops.set(componentId, loop);
        sequence.loopVisualEntries.set(componentId, entry);
    }

    function startPrecisionGather(scene, sequence, componentId, config) {
        if (sequence.loops.has(componentId)) return;
        const source = anchorPoint(sequence, "source");
        const offsetX = finite(config.offsetX, 24) * sequence.direction;
        const offsetY = finite(config.offsetY, -72);
        const entry = addSprite(scene, sequence, textures().precisionCharge,
            source.x + offsetX, source.y + offsetY, "precisionGatherLoop", 9999, config);
        if (!entry) return;
        entry.sprite.alpha = 0;

        // Keep the charge glow at the bow, but give it a separate floor-contact
        // ring. The ground point follows the active Actor Animation profile's
        // art-bottom offset, including frame-specific vertical corrections.
        const ground = actorGroundPoint(sequence.unit);
        const groundEntry = addSprite(scene, sequence, textures().precisionGround,
            ground.x + finite(config.groundOffsetX, 0),
            ground.y + finite(config.groundOffsetY, 0),
            "precisionGroundLoop", 9999, config);
        if (groundEntry) {
            const visualIndex = sequence.visuals.indexOf(groundEntry);
            if (visualIndex >= 0) sequence.visuals.splice(visualIndex, 1);
            groundEntry.sprite.alpha = 0;
            groundEntry.sprite.scale.set(
                finite(config.groundScale, 1),
                finite(config.groundScale, 1)
            );
        }

        const loop = {
            componentId,
            kind: "precisionGather",
            config,
            sprite: entry.sprite,
            groundSprite: groundEntry ? groundEntry.sprite : null,
            age: 0,
            stopped: false,
            fadeAge: 0,
            particleIndex: 0
        };
        const art = sequence.unit && sequence.unit._ccActorAnimation &&
            sequence.unit._ccActorAnimation.art;
        const layer = scene && scene._ccBattleVfxLayer;
        const host = scene && scene._ccBattleVfxHost;
        lastGroundAura = {
            sequenceId: sequence.id,
            skillId: sequence.skillId,
            unitName: String(sequence.unit && sequence.unit.name || ""),
            status: groundEntry ? "created" : "create-failed",
            ageTicks: 0,
            actorRoot: { x: finite(sequence.unit && sequence.unit.x, NaN),
                y: finite(sequence.unit && sequence.unit.y, NaN) },
            actorArtBottom: {
                x: art ? finite(art.x, NaN) : null,
                y: art ? finite(art.y, NaN) : null
            },
            groundAnchor: { x: ground.x, y: ground.y },
            groundSprite: groundEntry ? {
                x: groundEntry.sprite.x,
                y: groundEntry.sprite.y,
                alpha: groundEntry.sprite.alpha,
                scaleX: groundEntry.sprite.scale.x,
                scaleY: groundEntry.sprite.scale.y,
                textureWidth: finite(groundEntry.sprite.texture && groundEntry.sprite.texture.width, 0),
                textureHeight: finite(groundEntry.sprite.texture && groundEntry.sprite.texture.height, 0),
                parented: !!groundEntry.sprite.parent,
                parentIsVfxLayer: groundEntry.sprite.parent === layer
            } : null,
            vfxLayer: layer ? {
                parentIsDamagePopupLayer: !!(host && host === scene._ccDamagePopupLayer),
                x: finite(layer.x, 0),
                y: finite(layer.y, 0),
                visible: layer.visible !== false,
                alpha: finite(layer.alpha, 1)
            } : null
        };
        sequence.loops.set(componentId, loop);
        sequence.loopVisualEntries.set(componentId, entry);
    }

    function startHealGather(scene, sequence, componentId, config) {
        if (sequence.loops.has(componentId)) return;
        const source = anchorPoint(sequence, "source");
        const offsetX = finite(config.offsetX, 0) * sequence.direction;
        const offsetY = finite(config.offsetY, -66);
        // The emitter handle is intentionally invisible; its particles are
        // spawned from the source actor's live ground point and rise upward.
        const entry = addSprite(scene, sequence, textures().healSpark,
            source.x + offsetX, source.y + offsetY, "healGatherEmitter", 9999, config);
        if (!entry) return;
        entry.sprite.alpha = 0;
        entry.sprite.scale.set(0.001, 0.001);
        const loop = {
            componentId,
            kind: "healGather",
            config,
            sprite: entry.sprite,
            age: 0,
            stopped: false,
            fadeAge: 0,
            particleIndex: 0
        };
        sequence.loops.set(componentId, loop);
        sequence.loopVisualEntries.set(componentId, entry);
    }

    function stopFlameGather(sequence, componentId) {
        const loop = sequence.loops.get(componentId);
        if (loop && !loop.stopped) {
            loop.stopped = true;
            loop.fadeAge = 0;
        }
    }

    function addBitmapSprite(scene, sequence, bitmap, x, y, kind, durationTicks, config, frameWidth, frameHeight) {
        const layer = ensureVfxLayer(scene);
        if (!layer || typeof Sprite !== "function") return null;
        const sprite = new Sprite(bitmap);
        if (sprite.anchor && typeof sprite.anchor.set === "function") sprite.anchor.set(0.5, 0.5);
        if (typeof sprite.setFrame === "function") sprite.setFrame(0, 0, frameWidth, frameHeight);
        sprite.x = x;
        sprite.y = y;
        sprite.alpha = 0;
        if (window.PIXI && PIXI.BLEND_MODES) sprite.blendMode = PIXI.BLEND_MODES.ADD;
        layer.addChild(sprite);
        const entry = {
            sprite, kind, age: 0, duration: durationTicks,
            config: config || {}
        };
        sequence.visuals.push(entry);
        return entry;
    }

    function playSpriteSheet(scene, sequence, config) {
        const asset = SPRITE_SHEET_ASSETS[config.asset];
        if (!asset) return;
        const bitmap = loadSpriteSheetBitmap(config.asset);
        if (!bitmap) {
            reportIssue("spritesheet-unavailable",
                "Sprite sheet " + config.asset + " is unavailable; this VFX instance was skipped.");
            return;
        }
        if (typeof bitmap.isError === "function" && bitmap.isError()) {
            reportIssue("spritesheet-failed",
                "Sprite sheet " + config.asset + " failed to load: " + asset.url);
            return;
        }
        if (typeof bitmap.isReady === "function" && bitmap.isReady() &&
            (bitmap.width !== asset.columns * asset.cellWidth ||
                bitmap.height !== asset.rows * asset.cellHeight)) {
            reportIssue("spritesheet-dimensions",
                "Sprite sheet " + config.asset + " must be " +
                (asset.columns * asset.cellWidth) + "x" +
                (asset.rows * asset.cellHeight) + " pixels.");
            return;
        }
        const anchor = config.anchor || "source";
        const point = anchorPoint(sequence, anchor);
        const direction = sequence.direction < 0 ? -1 : 1;
        const offsetX = finite(config.offsetX, 92);
        const offsetY = finite(config.offsetY, -15);
        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 30)));
        const entry = addBitmapSprite(
            scene, sequence, bitmap,
            point.x + offsetX * direction,
            point.y + offsetY,
            "spriteSheet", duration, config, asset.cellWidth, asset.cellHeight
        );
        if (!entry) return;

        const scaleX = clamp(finite(config.scaleX, 0.62), 0.1, 3);
        const scaleY = clamp(finite(config.scaleY, 0.62), 0.1, 3);
        const angle = clamp(finite(config.sweepAngleDeg, 0), -35, 35) *
            Math.PI / 180 * direction;
        entry.sheet = {
            asset,
            anchor,
            direction,
            offsetX,
            offsetY,
            scaleX,
            scaleY,
            angle,
            opacity: clamp(finite(config.opacity, 1), 0.05, 1),
            alphaBoost: clamp(finite(config.alphaBoost, 1), 0.8, 1.1),
            flipX: config.flipX === true,
            currentFrame: -1
        };
        entry.sprite.scale.set(scaleX * direction * (entry.sheet.flipX ? -1 : 1), scaleY);
        entry.sprite.rotation = angle;
    }

    function playSlashArc(scene, sequence, config) {
        const point = anchorPoint(sequence, config.anchor || "source");
        const direction = sequence.direction < 0 ? -1 : 1;
        const scaleX = clamp(finite(config.scaleX, 0.90), 0.1, 3);
        const scaleY = clamp(finite(config.scaleY, 0.82), 0.1, 3);
        const offsetX = finite(config.offsetX, 92) * direction;
        const offsetY = finite(config.offsetY, -15);
        const centerX = point.x + offsetX;
        const centerY = point.y + offsetY;
        const angleRadians = clamp(finite(config.sweepAngleDeg, 8), -35, 35) *
            Math.PI / 180;
        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 30)));
        const entry = addSprite(scene, sequence, slashTextureFor(config),
            centerX, centerY, "slashArc", duration, config);
        if (!entry) return;

        entry.baseScaleX = scaleX * direction;
        entry.baseScaleY = scaleY;
        entry.sprite.scale.set(entry.baseScaleX, scaleY);
        entry.sprite.rotation = angleRadians * direction;
        entry.reveal = {
            direction,
            offsetX: finite(config.offsetX, 92),
            offsetY,
            angleRadians,
            opacity: clamp(finite(config.opacity, 1), 0.05, 1),
            emitEveryTicks: Math.max(1, Math.floor(finite(config.trailEmitEveryTicks, 2))),
            particleScale: clamp(finite(config.trailParticleScale, 0.17), 0.05, 1),
            particleLifeTicks: Math.max(1, Math.floor(finite(config.trailParticleLifeTicks, 18))),
            particleOpacity: clamp(finite(config.trailOpacity, 0.85), 0, 1)
        };

        // The mask advances along the sword stroke from the ally's rear shoulder
        // toward the right/front side. The slash stays attached to the ally.
        const layer = ensureVfxLayer(scene);
        if (layer && typeof PIXI.Graphics === "function") {
            entry.revealMask = new PIXI.Graphics();
            layer.addChild(entry.revealMask);
            entry.sprite.mask = entry.revealMask;
        }
    }

    function playGroundBurst(scene, sequence, config) {
        const point = anchorPoint(sequence, "target");
        const groundY = point.y + finite(config.offsetY, 5);
        const tint = Number(config.tint);
        const hasTint = Number.isSafeInteger(tint) && tint >= 0 && tint <= 0xffffff;
        const burst = addSprite(scene, sequence, textures().groundBurst,
            point.x, groundY, "groundBurst", finite(config.durationTicks, 40), config);
        if (burst) {
            if (hasTint) burst.sprite.tint = tint;
            burst.sprite.scale.set(
                finite(config.initialScaleX, 0.34),
                finite(config.initialScaleY, 0.44)
            );
        }
        const dust = addSprite(scene, sequence, textures().dust,
            point.x, groundY - 6, "dustPuff",
            finite(config.dustDurationTicks, 48), config);
        if (dust) dust.sprite.blendMode = PIXI.BLEND_MODES.NORMAL;

        const count = Math.floor(finite(config.particleCount, 8));
        const angles = [-2.82, -2.46, -2.10, -1.78, -1.40, -1.04, -0.70, -0.34];
        for (let i = 0; i < count; i++) {
            const angle = angles[i % angles.length];
            const speed = 1.0 + (i % 3) * 0.38;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * (1.35 + (i % 2) * 0.42);
            const particle = addParticle(scene, sequence, point.x, groundY - 5, vx, vy,
                finite(config.particleLifeTicks, 30),
                finite(config.particleScale, 0.24), angle);
            if (particle && hasTint) particle.sprite.tint = tint;
        }
    }


    function playPhoenixCharge(scene, sequence, config) {
        const source = anchorPoint(sequence, "source");
        const direction = sequence.direction < 0 ? -1 : 1;
        const offsetX = finite(config.offsetX, -34);
        const offsetY = finite(config.offsetY, -82);
        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 33)));
        const entry = addSprite(scene, sequence, textures().phoenixCharge,
            source.x + offsetX * direction, source.y + offsetY,
            "phoenixCharge", duration, config);
        if (!entry) return;
        entry.direction = direction;
        entry.offsetX = offsetX;
        entry.offsetY = offsetY;
        entry.baseScaleX = clamp(finite(config.scaleX, 0.72), 0.1, 3);
        entry.baseScaleY = clamp(finite(config.scaleY, 0.72), 0.1, 3);
    }

    function playPhoenixChargeBurst(scene, sequence, config) {
        const source = anchorPoint(sequence, "source");
        const direction = sequence.direction < 0 ? -1 : 1;
        const offsetX = finite(config.offsetX, -34);
        const offsetY = finite(config.offsetY, -82);
        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 12)));
        const entry = addSprite(scene, sequence, textures().phoenixChargeBurst,
            source.x + offsetX * direction, source.y + offsetY,
            "phoenixChargeBurst", duration, config);
        if (!entry) return;
        entry.direction = direction;
        entry.offsetX = offsetX;
        entry.offsetY = offsetY;
        entry.baseScaleX = clamp(finite(config.scaleX, 0.74), 0.1, 3);
        entry.baseScaleY = clamp(finite(config.scaleY, 0.74), 0.1, 3);
    }

    function playPhoenixFlameWave(scene, sequence, config) {
        const source = anchorPoint(sequence, "source");
        const direction = sequence.direction < 0 ? -1 : 1;
        const offsetX = finite(config.offsetX, 42);
        const offsetY = finite(config.offsetY, -620);
        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 60)));
        const entry = addSprite(scene, sequence, textures().phoenixFlameWave,
            source.x + offsetX * direction, source.y + offsetY,
            "phoenixFlameWave", duration, config);
        if (!entry) return;

        entry.direction = direction;
        entry.offsetX = offsetX;
        entry.offsetY = offsetY;
        entry.baseScaleX = clamp(finite(config.scaleX, 1.05), 0.1, 3);
        entry.baseScaleY = clamp(finite(config.scaleY, 0.87), 0.1, 3);
        if (entry.sprite.anchor && typeof entry.sprite.anchor.set === "function") {
            entry.sprite.anchor.set(0, 0);
        }
        entry.sprite.scale.set(entry.baseScaleX * 0.18 * direction, entry.baseScaleY * 0.18);

        const count = Math.floor(finite(config.debrisCount, 24));
        const speed = finite(config.debrisSpeed, 5.0);
        const delayStep = finite(config.debrisDelayTicks, 10) / Math.max(1, count - 1);
        for (let i = 0; i < count; i++) {
            const p = (i + 0.5) / Math.max(1, count);
            const lane = ((i % 5) - 2) * 25;
            const x = source.x + (45 + p * 900) * direction;
            const y = source.y - (18 + p * 520) + lane;
            const vx = direction * speed * (0.72 + (i % 5) * 0.10);
            const vy = -speed * (0.46 + (i % 4) * 0.11);
            const life = Math.floor(finite(config.debrisLifeTicks, 30) +
                (i % 4) * 2);
            const scale = finite(config.debrisScale, 0.68) *
                (0.72 + (i % 5) * 0.12);
            addParticle(scene, sequence, x, y, vx, vy, life, scale,
                (i % 2 === 0 ? 1 : -1) * (0.08 + (i % 3) * 0.045),
                0.98, textures().debris, "debris", 0.16,
                Math.floor(i * delayStep));
        }
        for (let i = 0; i < 8; i++) {
            const p = (i + 1) / 9;
            addParticle(scene, sequence,
                source.x + (80 + p * 660) * direction,
                source.y - (65 + p * 390),
                -direction * (0.34 + (i % 3) * 0.10),
                -0.62 - (i % 2) * 0.15,
                22 + (i % 3) * 3, 0.16 + (i % 2) * 0.04,
                -direction * 0.18, 0.88);
        }
    }

    function playPhoenixSpeedLines(scene, sequence, config) {
        const graphics = window.Graphics || {};
        const width = Math.max(1, finite(graphics.width, finite(graphics.boxWidth, 1280)));
        const height = Math.max(1, finite(graphics.height, finite(graphics.boxHeight, 720)));
        const texture = phoenixSpeedLinesTextureFor(width, height);
        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 10)));
        const entry = addSprite(scene, sequence, texture,
            width * 0.5, height * 0.5, "phoenixSpeedLines", duration, config);
        if (!entry) return;
        entry.sprite.blendMode = window.PIXI && PIXI.BLEND_MODES
            ? PIXI.BLEND_MODES.NORMAL : entry.sprite.blendMode;
        entry.opacity = clamp(finite(config.opacity, 0.84), 0, 1);
        entry.fadeInTicks = Math.max(0, Math.floor(finite(config.fadeInTicks, 1)));
        entry.fadeOutTicks = Math.max(0, Math.floor(finite(config.fadeOutTicks, 8)));
    }

    function playUltimatePulse(scene, sequence, config) {
        const source = anchorPoint(sequence, "source");
        const direction = sequence.direction < 0 ? -1 : 1;
        const offsetX = finite(config.offsetX, 0);
        const offsetY = finite(config.offsetY, 14);
        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 22)));
        const entry = addSprite(scene, sequence, textures().ultimatePulse,
            source.x + offsetX * direction, source.y + offsetY,
            "ultimatePulse", duration, config);
        if (!entry) return;

        entry.direction = direction;
        entry.offsetX = offsetX;
        entry.offsetY = offsetY;
        entry.baseScaleX = clamp(finite(config.scaleX, 0.90), 0.1, 3);
        entry.baseScaleY = clamp(finite(config.scaleY, 0.58), 0.05, 4);
        entry.opacity = clamp(finite(config.opacity, 0.24), 0, 1);
        entry.fadeInTicks = Math.max(0, Math.floor(finite(config.fadeInTicks, 2)));
        entry.fadeOutTicks = Math.max(0, Math.floor(finite(config.fadeOutTicks, 14)));
        if (window.PIXI && PIXI.BLEND_MODES) {
            entry.sprite.blendMode = PIXI.BLEND_MODES.NORMAL;
        }
    }

    function playScreenOverlay(scene, sequence, config, kind, tint) {
        const graphics = window.Graphics || {};
        const width = Math.max(1, finite(graphics.width, finite(graphics.boxWidth, 1280)));
        const height = Math.max(1, finite(graphics.height, finite(graphics.boxHeight, 720)));
        const duration = Math.max(1, Math.floor(finite(config.durationTicks,
            kind === "screenFlash" ? 6 : 90)));
        const entry = addSprite(scene, sequence, textures().solid,
            width * 0.5, height * 0.5, kind, duration, config);
        if (!entry) return;
        entry.sprite.tint = tint;
        if (window.PIXI && PIXI.BLEND_MODES) {
            entry.sprite.blendMode = PIXI.BLEND_MODES.NORMAL;
        }
        entry.sprite.scale.set(width * 0.5, height * 0.5);
        entry.opacity = clamp(finite(config.opacity, kind === "screenFlash" ? 0.92 : 0.70), 0, 1);
        entry.fadeInTicks = Math.max(0, Math.floor(finite(config.fadeInTicks,
            kind === "screenFlash" ? 1 : 5)));
        entry.fadeOutTicks = Math.max(0, Math.floor(finite(config.fadeOutTicks,
            kind === "screenFlash" ? 5 : 24)));
    }

    function playSceneDim(scene, sequence, config) {
        playScreenOverlay(scene, sequence, config, "sceneDim", 0x000000);
    }

    function playScreenFlash(scene, sequence, config) {
        playScreenOverlay(scene, sequence, config, "screenFlash", 0xfff4d8);
    }


    function playBuffRise(scene, sequence, config) {
        const source = anchorPoint(sequence, "source");
        const direction = sequence.direction < 0 ? -1 : 1;
        const offsetX = finite(config.offsetX, 0);
        const offsetY = finite(config.offsetY, -62);
        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 96)));
        const startOffsetY = finite(config.startOffsetY, 112);
        const riseDistance = clamp(finite(config.riseDistance, 248), 80, 500);
        const spiralWidth = clamp(finite(config.spiralWidth, 38), 0, 100);
        const spiralTurns = clamp(finite(config.spiralTurns, 1.05), 0.25, 2);
        const fadeInTicks = Math.max(0, Math.floor(finite(config.fadeInTicks, 6)));
        const fadeOutTicks = Math.max(0, Math.floor(finite(config.fadeOutTicks, 18)));
        const opacity = clamp(finite(config.opacity, 0.76), 0.05, 1);

        // Three translucent spirits weave upward across the actor silhouette.
        // Their phases and staggered starts create a rising helix, not a fixed orbit.
        const delays = [0, 7, 14];
        const phases = [0, Math.PI * 2 / 3, Math.PI * 4 / 3];
        const scaleFactors = [0.92, 1.0, 0.88];
        for (let i = 0; i < delays.length; i++) {
            const delay = delays[i];
            const entry = addSprite(
                scene, sequence, textures().buffRise,
                source.x + offsetX * direction,
                source.y + offsetY + startOffsetY,
                "buffWisp", duration + delay, config
            );
            if (!entry) continue;

            entry.direction = direction;
            entry.offsetX = offsetX;
            entry.offsetY = offsetY;
            entry.startOffsetY = startOffsetY;
            entry.riseDistance = riseDistance;
            entry.spiralWidth = spiralWidth * (i === 1 ? 1.0 : 0.88);
            entry.spiralTurns = spiralTurns;
            entry.phase = phases[i];
            entry.startDelay = delay;
            entry.wispDuration = duration;
            entry.baseScaleX = clamp(finite(config.scaleX, 0.72) * scaleFactors[i], 0.1, 3);
            entry.baseScaleY = clamp(finite(config.scaleY, 0.84) * scaleFactors[i], 0.1, 3);
            entry.opacity = opacity * (i === 1 ? 1.0 : 0.88);
            entry.fadeInTicks = fadeInTicks;
            entry.fadeOutTicks = fadeOutTicks;
            entry.sprite.alpha = 0;
        }

        // Small gold / pale-cyan motes drift between the wisps. Their lives are
        // capped to the final wisp's one-shot tail, so nothing becomes persistent.
        const count = Math.max(0, Math.min(32, Math.floor(finite(config.particleCount, 24))));
        const requestedLife = Math.max(1, Math.floor(finite(config.particleLifeTicks, 48)));
        const totalDuration = duration + delays[delays.length - 1];
        const maxDelay = Math.max(0, totalDuration - requestedLife - 2);
        const particleScale = clamp(finite(config.particleScale, 0.15), 0.05, 1);
        for (let i = 0; i < count; i++) {
            const progress = count > 1 ? i / (count - 1) : 0;
            const angle = i * 2.399963229728653;
            const x = source.x + offsetX * direction +
                Math.sin(angle) * spiralWidth * 0.72;
            const y = source.y + offsetY + startOffsetY +
                Math.floor(i / 8) * 15 + (i % 4) * 4;
            const delay = Math.floor(progress * maxDelay);
            const life = Math.max(1, Math.min(requestedLife, totalDuration - delay - 2));
            const vx = Math.cos(angle) * 0.11 + (i % 2 === 0 ? -0.025 : 0.025);
            const vy = -0.70 - (i % 4) * 0.075;
            addParticle(
                scene, sequence, x, y, vx, vy, life,
                particleScale * (0.88 + (i % 3) * 0.10),
                (i % 2 === 0 ? -1 : 1) * 0.12,
                0.82, textures().buffSpark, "buffSpark", -0.012, delay
            );
        }
    }

    function claimPendingHealPopup(scene, sequence) {
        const queue = scene && scene._ccPendingHealPopups;
        if (!Array.isArray(queue) || !sequence) return null;
        const index = queue.findIndex(entry => entry &&
            entry.target === sequence.target && entry.source === sequence.unit);
        if (index < 0) return null;
        return queue.splice(index, 1)[0] || null;
    }

    function playHealRise(scene, sequence, config) {
        const target = validUnit(sequence.target)
            ? healTargetGroundPoint(sequence.target) : null;
        if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) return;

        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 84)));
        const offsetX = finite(config.offsetX, 0);
        const chestOffsetY = finite(config.offsetY, -76);
        const startHeight = clamp(finite(config.dropStartHeight, 168), 80, 250);
        const dropDuration = Math.max(1,
            Math.floor(finite(config.dropDurationTicks, 36)));
        const dropStagger = Math.max(0,
            Math.floor(finite(config.dropStaggerTicks, 3)));
        const dropScale = clamp(finite(config.dropScale, 0.76), 0.05, 1);
        const dropOpacity = clamp(finite(config.dropOpacity, 1), 0, 1);
        const dropFadeOut = Math.max(1,
            Math.floor(finite(config.dropFadeOutTicks, 7)));

        // Five larger falling light streaks create a readable staged descent.
        // They converge close together rather than stopping at separate points.
        const starts = [
            { x: -52, y: -8 },
            { x: -26, y: -20 },
            { x: 0, y: -2 },
            { x: 26, y: -20 },
            { x: 52, y: -8 }
        ];
        const ends = [
            { x: -16, y: 0 },
            { x: -8, y: -4 },
            { x: 0, y: -8 },
            { x: 8, y: -4 },
            { x: 16, y: 0 }
        ];
        for (let i = 0; i < starts.length; i++) {
            const delay = i * dropStagger;
            const entry = addSprite(scene, sequence, textures().healDrop,
                target.x + offsetX + starts[i].x,
                target.y + chestOffsetY - startHeight + starts[i].y,
                "healConverge", dropDuration + delay, config);
            if (!entry) continue;
            entry.offsetX = offsetX;
            entry.chestOffsetY = chestOffsetY;
            entry.startX = starts[i].x;
            entry.startY = -startHeight + starts[i].y;
            entry.endX = ends[i].x;
            entry.endY = ends[i].y;
            entry.startDelayTicks = delay;
            entry.dropDurationTicks = dropDuration;
            entry.dropFadeOutTicks = dropFadeOut;
            entry.opacity = dropOpacity;
            entry.baseScale = dropScale * (i === 2 ? 1.08 : (i === 1 || i === 3 ? 0.96 : 0.90));
            entry.sprite.alpha = 0;
            entry.sprite.scale.set(entry.baseScale, entry.baseScale);
        }

        // The last light reaches the torso at this point. The expanding oval
        // halo and bright center flare make convergence visible as a heal event.
        const convergenceDelay = dropDuration + dropStagger * (starts.length - 1) - 2;
        const burstLife = Math.max(1,
            Math.floor(finite(config.burstLifeTicks, 26)));
        const pendingHealPopup = claimPendingHealPopup(scene, sequence);
        if (pendingHealPopup) {
            sequence.deferredHealPopup = {
                target: pendingHealPopup.target,
                amount: pendingHealPopup.amount,
                remainingTicks: Math.max(
                    convergenceDelay + burstLife,
                    duration - 12
                )
            };
        }
        const halo = addSprite(scene, sequence, textures().healHalo,
            target.x + offsetX, target.y + chestOffsetY,
            "healGlow", duration, config);
        if (halo) {
            halo.offsetX = offsetX;
            halo.offsetY = chestOffsetY;
            halo.baseScaleX = clamp(finite(config.haloScaleX, 1.12), 0.1, 3);
            halo.baseScaleY = clamp(finite(config.haloScaleY, 0.78), 0.1, 3);
            halo.opacity = clamp(finite(config.haloOpacity, 0.82), 0.05, 1);
            halo.fadeInTicks = Math.max(0, Math.floor(finite(config.pulseFadeInTicks, 3)));
            halo.startDelayTicks = Math.max(0, Math.floor(finite(config.pulseDelayTicks, convergenceDelay)));
            halo.fadeOutTicks = Math.max(0, Math.floor(finite(config.pulseFadeOutTicks, 22)));
            halo.expandFrom = clamp(finite(config.haloStartScale, 0.22), 0.05, 2);
            halo.expandTo = 1.0;
            halo.expandTicks = Math.max(1, Math.floor(finite(config.haloGrowTicks, 14)));
            halo.sprite.alpha = 0;
        }

        const pulse = addSprite(scene, sequence, textures().healPulse,
            target.x + offsetX, target.y + chestOffsetY,
            "healGlow", duration, config);
        if (pulse) {
            pulse.offsetX = offsetX;
            pulse.offsetY = chestOffsetY;
            pulse.baseScaleX = clamp(finite(config.pulseScale, 0.92), 0.1, 3);
            pulse.baseScaleY = pulse.baseScaleX;
            pulse.opacity = clamp(finite(config.pulseOpacity, 0.96), 0.05, 1);
            pulse.fadeInTicks = Math.max(0, Math.floor(finite(config.pulseFadeInTicks, 3)));
            pulse.startDelayTicks = Math.max(0, Math.floor(finite(config.pulseDelayTicks, convergenceDelay)));
            pulse.fadeOutTicks = Math.max(0, Math.floor(finite(config.pulseFadeOutTicks, 22)));
            pulse.expandFrom = clamp(finite(config.pulseStartScale, 0.18), 0.05, 2);
            pulse.expandTo = 1.12;
            pulse.expandTicks = Math.max(1, Math.floor(finite(config.pulseGrowTicks, 12)));
            pulse.sprite.alpha = 0;
        }

        // A brief burst of eight small sparkles radiates from the convergence
        // point. Their origin follows the moving recipient throughout the burst.
        const burstCount = Math.max(0, Math.min(16,
            Math.floor(finite(config.burstCount, 8))));
        const burstScale = clamp(finite(config.burstScale, 0.28), 0.05, 1);
        const burstSpeed = clamp(finite(config.burstSpeed, 1.55), 0.1, 5);
        const burstOpacity = clamp(finite(config.burstOpacity, 0.92), 0.05, 1);
        for (let i = 0; i < burstCount; i++) {
            const angle = (Math.PI * 2 * i) / Math.max(1, burstCount) + Math.PI / 8;
            const particle = addParticle(
                scene, sequence,
                target.x + offsetX, target.y + chestOffsetY,
                Math.cos(angle) * burstSpeed,
                Math.sin(angle) * burstSpeed * 0.68,
                burstLife, burstScale * (i % 3 === 0 ? 1.15 : 0.92),
                angle, burstOpacity, textures().healSpark, "healBurst", 0,
                convergenceDelay
            );
            if (particle) {
                particle.followAnchor = {
                    offsetX,
                    offsetY: chestOffsetY
                };
            }
        }
    }

    function playProtectionShell(scene, sequence, config) {
        sequence.protectionShellEventFired = true;
        sequence.protectionCapturePending = false;
        const sourceActorId = Math.max(0,
            Math.floor(Number(sequence.unit && sequence.unit.databaseActorId) || 0));
        if (!scene || sourceActorId <= 0 || !Array.isArray(scene._players)) return;

        // Use the exact barrier objects granted by this cast. A later refresh
        // must not inherit this shell just because it uses the same source Actor.
        const barrierRefs = sequence.protectionBarrierRefs instanceof Map
            ? sequence.protectionBarrierRefs : null;
        const recipients = Array.isArray(sequence.protectionRecipients)
            ? sequence.protectionRecipients.filter(ally => {
                const expectedBarrier = barrierRefs && barrierRefs.get(ally);
                return validUnit(ally) && !!expectedBarrier &&
                    Number(expectedBarrier.sourceActorId) === sourceActorId;
            }) : [];
        const offsetX = finite(config.offsetX, 0);
        const offsetY = finite(config.offsetY, -85);
        const baseScaleX = clamp(finite(config.scaleX, 1), 0.1, 3);
        const baseScaleY = clamp(finite(config.scaleY, 1), 0.1, 3);
        const initialScaleX = clamp(finite(config.initialScaleX, 0.68), 0.05, 4);
        const initialScaleY = clamp(finite(config.initialScaleY, 0.72), 0.05, 4);
        const finalScaleX = clamp(finite(config.finalScaleX, 1), 0.05, 5);
        const finalScaleY = clamp(finite(config.finalScaleY, 1), 0.05, 5);
        const opacity = clamp(finite(config.opacity, 0.56), 0.05, 1);
        const fadeInTicks = Math.max(0, Math.floor(finite(config.fadeInTicks, 8)));
        const fadeOutTicks = Math.max(0, Math.floor(finite(config.fadeOutTicks, 22)));
        const growTicks = Math.max(1, Math.floor(finite(config.growTicks, 16)));
        if (!Array.isArray(scene._ccBattleVfxProtectionShells)) {
            scene._ccBattleVfxProtectionShells = [];
        }

        let createdCount = 0;
        for (const ally of recipients) {
            // Keep the exact object granted by this cast even if it was consumed
            // or replaced before the shell event. The persistent updater will
            // immediately run its ordinary dismissal fade for a non-current
            // barrier, preserving Protection's early-break confirmation.
            const barrier = barrierRefs && barrierRefs.get(ally);
            if (!barrier || Number(barrier.sourceActorId) !== sourceActorId) continue;
            const ground = protectionGroundPoint(ally);
            if (!ground || !Number.isFinite(ground.x) || !Number.isFinite(ground.y)) continue;
            const entry = addSprite(scene, sequence, textures().protectionShell,
                ground.x + offsetX, ground.y + offsetY,
                "protectionShell", Number.MAX_SAFE_INTEGER, config);
            if (!entry) continue;

            // Persistent shields are scene-owned, not tied to the eight-entry
            // transient skill VFX pool. The skill sequence can finish normally.
            const sequenceIndex = sequence.visuals.indexOf(entry);
            if (sequenceIndex >= 0) sequence.visuals.splice(sequenceIndex, 1);
            scene._ccBattleVfxProtectionShells.push(entry);
            createdCount++;

            entry.targetUnit = ally;
            entry.barrierRef = barrier;
            entry.dismissed = false;
            entry.dismissAge = 0;
            entry.offsetX = offsetX;
            entry.offsetY = offsetY;
            entry.baseScaleX = baseScaleX;
            entry.baseScaleY = baseScaleY;
            entry.initialScaleX = initialScaleX;
            entry.initialScaleY = initialScaleY;
            entry.finalScaleX = finalScaleX;
            entry.finalScaleY = finalScaleY;
            entry.opacity = opacity;
            entry.fadeInTicks = fadeInTicks;
            entry.fadeOutTicks = fadeOutTicks;
            entry.growTicks = growTicks;
            entry.sprite.scale.set(baseScaleX * initialScaleX, baseScaleY * initialScaleY);
            entry.sprite.alpha = 0;

            // A few low-opacity sparks form the shield; the shell and foot ring
            // remain visible after these short-lived motes have faded.
            for (let i = 0; i < 4; i++) {
                const side = i % 2 === 0 ? -1 : 1;
                const spread = 37 + (i % 2) * 12;
                const riseOffset = -26 - Math.floor(i / 2) * 47;
                const particle = addParticle(scene, sequence,
                    ground.x + side * spread, ground.y + riseOffset,
                    side * (0.035 + (i % 2) * 0.025),
                    -0.34 - (i % 2) * 0.10,
                    34, 0.12 + (i % 2) * 0.025, 0, 0.40,
                    textures().healSpark, "protectionMote", 0, i * 2);
                if (particle) {
                    particle.sprite.tint = 0xffdf92;
                    particle.followUnit = ally;
                    particle.followOffsetX = side * spread;
                    particle.followOffsetY = riseOffset;
                }
            }
        }
        lastProtectionShell = Object.freeze({
            status: createdCount > 0 ? "created" :
                (recipients.length > 0 ? "sprite-create-failed" : "no-captured-recipient"),
            trigger: sequence.protectionShellTrigger || "frame-25",
            sourceActorId,
            capturedRecipientCount: Number(sequence.protectionCapturedRecipientCount) || 0,
            recipientCount: recipients.length,
            createdCount,
            activeShellCount: scene._ccBattleVfxProtectionShells.length
        });
    }

    function fireEvent(scene, sequence, event) {
        const config = sequence.preset.components[event.component];
        if (!config) return;
        if (event.action === "start" && config.type === "flameGather") {
            startFlameGather(scene, sequence, event.component, config);
        } else if (event.action === "start" && config.type === "windGather") {
            startWindGather(scene, sequence, event.component, config);
        } else if (event.action === "start" && config.type === "precisionGather") {
            startPrecisionGather(scene, sequence, event.component, config);
        } else if (event.action === "start" && config.type === "healGather") {
            startHealGather(scene, sequence, event.component, config);
        } else if (event.action === "stop") {
            stopFlameGather(sequence, event.component);
        } else if (event.action === "play") {
            if (config.type === "slashArc") playSlashArc(scene, sequence, config);
            else if (config.type === "spriteSheet") playSpriteSheet(scene, sequence, config);
            else if (config.type === "groundBurst") playGroundBurst(scene, sequence, config);
            else if (config.type === "ultimatePulse") playUltimatePulse(scene, sequence, config);
            else if (config.type === "precisionBurst") playPrecisionBurst(scene, sequence, config);
            else if (config.type === "phoenixCharge") playPhoenixCharge(scene, sequence, config);
            else if (config.type === "phoenixChargeBurst") playPhoenixChargeBurst(scene, sequence, config);
            else if (config.type === "phoenixFlameWave") playPhoenixFlameWave(scene, sequence, config);
            else if (config.type === "phoenixSpeedLines") playPhoenixSpeedLines(scene, sequence, config);
            else if (config.type === "buffRise") playBuffRise(scene, sequence, config);
            else if (config.type === "healRise") playHealRise(scene, sequence, config);
            else if (config.type === "protectionShell") playProtectionShell(scene, sequence, config);
            else if (config.type === "sceneDim") playSceneDim(scene, sequence, config);
            else if (config.type === "screenFlash") playScreenFlash(scene, sequence, config);
        }
        sequence.eventsFired++;
    }

    function playPrecisionBurst(scene, sequence, config) {
        const source = anchorPoint(sequence, "source");
        const direction = sequence.direction < 0 ? -1 : 1;
        const offsetX = finite(config.offsetX, 24);
        const offsetY = finite(config.offsetY, -72);
        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 15)));
        const entry = addSprite(scene, sequence, textures().precisionBurst,
            source.x + offsetX * direction, source.y + offsetY,
            "precisionBurst", duration, config);
        if (!entry) return;
        entry.direction = direction;
        entry.offsetX = offsetX;
        entry.offsetY = offsetY;
        entry.baseScaleX = clamp(finite(config.scaleX, 0.88), 0.1, 3);
        entry.baseScaleY = clamp(finite(config.scaleY, 0.72), 0.1, 3);
        entry.opacity = clamp(finite(config.opacity, 0.76), 0.05, 1);
        entry.fadeInTicks = Math.max(0, Math.floor(finite(config.fadeInTicks, 1)));
        entry.fadeOutTicks = Math.max(0, Math.floor(finite(config.fadeOutTicks, 11)));
    }

    function updateLoops(scene, sequence) {
        for (const [componentId, loop] of sequence.loops) {
            loop.age++;
            const point = anchorPoint(sequence, "source");
            const config = loop.config;
            const offsetX = finite(config.offsetX, -34) * sequence.direction;
            const offsetY = finite(config.offsetY, -43);
            loop.sprite.x = point.x + offsetX;
            loop.sprite.y = point.y + offsetY;
            if (loop.groundSprite) {
                const ground = actorGroundPoint(sequence.unit);
                const groundPulse = 0.96 + Math.sin(loop.age * 0.24) * 0.04;
                const groundScale = finite(config.groundScale, 1) * groundPulse;
                loop.groundSprite.x = ground.x + finite(config.groundOffsetX, 0);
                loop.groundSprite.y = ground.y + finite(config.groundOffsetY, 0);
                loop.groundSprite.scale.set(groundScale, groundScale);
                const art = sequence.unit && sequence.unit._ccActorAnimation &&
                    sequence.unit._ccActorAnimation.art;
                if (lastGroundAura && lastGroundAura.sequenceId === sequence.id) {
                    lastGroundAura = Object.assign({}, lastGroundAura, {
                        status: loop.stopped ? "fading" : "visible",
                        ageTicks: loop.age,
                        actorRoot: {
                            x: finite(sequence.unit && sequence.unit.x, NaN),
                            y: finite(sequence.unit && sequence.unit.y, NaN)
                        },
                        actorArtBottom: {
                            x: art ? finite(art.x, NaN) : null,
                            y: art ? finite(art.y, NaN) : null
                        },
                        groundAnchor: { x: ground.x, y: ground.y },
                        groundSprite: Object.assign({}, lastGroundAura.groundSprite || {}, {
                            x: loop.groundSprite.x,
                            y: loop.groundSprite.y,
                            alpha: loop.groundSprite.alpha,
                            assignedAlpha: loop.groundSprite.alpha,
                            scaleX: loop.groundSprite.scale.x,
                            scaleY: loop.groundSprite.scale.y,
                            visible: loop.groundSprite.visible !== false,
                            renderable: loop.groundSprite.renderable !== false,
                            textureWidth: finite(loop.groundSprite.texture && loop.groundSprite.texture.width, 0),
                            textureHeight: finite(loop.groundSprite.texture && loop.groundSprite.texture.height, 0),
                            parented: !!loop.groundSprite.parent,
                            parentIsVfxLayer: loop.groundSprite.parent === scene._ccBattleVfxLayer
                        })
                    });
                }
                if (loop.stopped) {
                    const groundFadeTicks = Math.max(1,
                        Math.floor(finite(config.fadeTicks, 12)));
                    loop.groundSprite.alpha = finite(config.groundOpacity, 0.58) *
                        (1 - clamp(loop.fadeAge / groundFadeTicks, 0, 1));
                } else {
                    const groundBuild = clamp(loop.age / 7, 0, 1);
                    loop.groundSprite.alpha = finite(config.groundOpacity, 0.95) *
                        groundBuild * (0.94 + Math.sin(loop.age * 0.20) * 0.06);
                }
                if (lastGroundAura && lastGroundAura.sequenceId === sequence.id) {
                    const alpha = finite(loop.groundSprite.alpha, 0);
                    lastGroundAura = Object.assign({}, lastGroundAura, {
                        status: loop.stopped ? "fading" : "visible",
                        maxObservedAlpha: Math.max(
                            finite(lastGroundAura.maxObservedAlpha, 0), alpha
                        ),
                        groundSprite: Object.assign({}, lastGroundAura.groundSprite || {}, {
                            alpha,
                            assignedAlpha: alpha,
                            visible: loop.groundSprite.visible !== false,
                            renderable: loop.groundSprite.renderable !== false,
                            parented: !!loop.groundSprite.parent,
                            parentIsVfxLayer: loop.groundSprite.parent === scene._ccBattleVfxLayer
                        }),
                        hostLayer: {
                            visible: scene._ccDamagePopupLayer
                                ? scene._ccDamagePopupLayer.visible !== false : null,
                            alpha: scene._ccDamagePopupLayer
                                ? finite(scene._ccDamagePopupLayer.alpha, 1) : null,
                            x: scene._ccDamagePopupLayer
                                ? finite(scene._ccDamagePopupLayer.x, 0) : null,
                            y: scene._ccDamagePopupLayer
                                ? finite(scene._ccDamagePopupLayer.y, 0) : null
                        }
                    });
                }
            }
            const emitInterval = Math.max(1, Math.floor(finite(config.emitEveryTicks, 4)));
            if (!loop.stopped && loop.age % emitInterval === 0) {
                const index = loop.particleIndex++;
                if (loop.kind === "healGather") {
                    const angle = index * 2.399963229728653;
                    const ground = healTargetGroundPoint(sequence.unit);
                    const radiusX = 14 + (index % 4) * 7;
                    const x = ground.x + offsetX + Math.sin(angle) * radiusX;
                    const y = ground.y - 3 + (index % 3) * 2;
                    const vx = Math.sin(index * 1.73) * 0.22 +
                        (index % 2 === 0 ? -0.06 : 0.06);
                    const vy = -2.20 - (index % 3) * 0.28;
                    const particle = addParticle(scene, sequence, x, y, vx, vy,
                        finite(config.particleLifeTicks, 38),
                        finite(config.particleScale, 0.62) * (0.94 + (index % 3) * 0.10),
                        angle * 0.18, finite(config.opacity, 0.98),
                        textures().healSpark, "heal", -0.012, 0);
                    const tint = Number(config.tint);
                    if (particle && Number.isSafeInteger(tint) && tint >= 0 && tint <= 0xffffff) {
                        particle.sprite.tint = tint;
                    }
                } else if (loop.kind === "precisionGather") {
                    const angle = index * 2.399963229728653;
                    const radiusX = 24 + (index % 3) * 5;
                    const radiusY = 15 + (index % 2) * 5;
                    const x = point.x + offsetX + Math.cos(angle) * radiusX;
                    const y = point.y + offsetY + Math.sin(angle) * radiusY;
                    const vx = -Math.cos(angle) * 0.68 - Math.sin(angle) * 0.18;
                    const vy = -Math.sin(angle) * 0.52 + Math.cos(angle) * 0.16;
                    addParticle(scene, sequence, x, y, vx, vy,
                        finite(config.particleLifeTicks, 20),
                        finite(config.particleScale, 0.13), angle, 0.82,
                        textures().precisionSpark, "precision", 0, 0);

                    // A few finer motes rise from the grounded ring toward the
                    // bow charge, visually joining the floor aura to the orb.
                    if (index % 2 === 1) {
                        const ground = actorGroundPoint(sequence.unit);
                        const spread = ((index % 4) - 1.5) * 16;
                        const riseX = ground.x + spread;
                        const riseY = ground.y - 3;
                        addParticle(scene, sequence, riseX, riseY,
                            sequence.direction * (0.12 + (index % 3) * 0.08),
                            -1.35 - (index % 2) * 0.18,
                            18,
                            finite(config.groundParticleScale, 0.14),
                            0, 0.62, textures().precisionGroundSpark, "precision", 0, 0);
                    }
                } else if (loop.kind === "windGather") {
                    const angle = index * 2.399963229728653;
                    const radiusX = 20 + (index % 3) * 5;
                    const radiusY = 11 + (index % 2) * 4;
                    const x = point.x + offsetX + Math.cos(angle) * radiusX;
                    const y = point.y + offsetY + Math.sin(angle) * radiusY;
                    const vx = -Math.cos(angle) * 0.72 + sequence.direction * 0.16;
                    const vy = -Math.sin(angle) * 0.48;
                    addParticle(scene, sequence, x, y, vx, vy,
                        finite(config.particleLifeTicks, 16),
                        finite(config.particleScale, 0.19),
                        angle, 0.88, textures().windSpark, "wind", 0, 0);
                } else {
                    const back = 18 + (index % 5) * 8;
                    const rise = 28 + (index % 4) * 10;
                    const x = point.x - sequence.direction * back;
                    const y = point.y - rise;
                    const vx = sequence.direction * (0.48 + (index % 3) * 0.18);
                    const vy = -0.64 - (index % 4) * 0.12;
                    addParticle(scene, sequence, x, y, vx, vy,
                        finite(config.particleLifeTicks, 30),
                        finite(config.particleScale, 0.28),
                        sequence.direction * -0.18);
                }
            }
            if (loop.stopped) {
                loop.fadeAge++;
                const fadeTicks = Math.max(1, Math.floor(finite(config.fadeTicks, 12)));
                const stoppedBaseAlpha = loop.kind === "windGather"
                    ? clamp(finite(config.opacity, 0.92), 0.05, 1)
                    : (loop.kind === "healGather" ? 0 : (150 / 255));
                loop.sprite.alpha = stoppedBaseAlpha *
                    (1 - clamp(loop.fadeAge / fadeTicks, 0, 1));
                if (loop.fadeAge >= fadeTicks) {
                    removeSprite(loop.sprite);
                    removeSprite(loop.groundSprite);
                    if (lastGroundAura && lastGroundAura.sequenceId === sequence.id) {
                        lastGroundAura = Object.assign({}, lastGroundAura, {
                            status: "removed",
                            groundSprite: Object.assign({}, lastGroundAura.groundSprite || {}, {
                                alpha: 0,
                                parented: false,
                                parentIsVfxLayer: false
                            })
                        });
                    }
                    sequence.loops.delete(componentId);
                    const loopEntry = sequence.loopVisualEntries.get(componentId);
                    if (loopEntry) {
                        const visualIndex = sequence.visuals.indexOf(loopEntry);
                        if (visualIndex >= 0) sequence.visuals.splice(visualIndex, 1);
                    }
                    sequence.loopVisualEntries.delete(componentId);
                }
            } else if (loop.kind === "healGather") {
                loop.sprite.alpha = 0;
                loop.sprite.scale.set(0.001, 0.001);
            } else if (loop.kind === "precisionGather") {
                const build = clamp(loop.age / 27, 0, 1);
                const pulse = 0.98 + Math.sin(loop.age * 0.30) * 0.035;
                const scale = finite(config.scale, 0.92) *
                    (0.68 + 0.36 * build) * pulse;
                loop.sprite.alpha = 0.34 + 0.24 * build;
                loop.sprite.scale.set(scale * sequence.direction, scale * 0.92);
                loop.sprite.rotation = sequence.direction *
                    (-0.025 + Math.sin(loop.age * 0.16) * 0.012);
            } else if (loop.kind === "windGather") {
                const build = clamp(loop.age / 15, 0, 1);
                const pulse = 0.97 + Math.sin(loop.age * 0.34) * 0.035;
                const scale = finite(config.scale, 1.08) *
                    (0.88 + 0.18 * build) * pulse;
                const opacity = clamp(finite(config.opacity, 0.92), 0.05, 1);
                loop.sprite.alpha = opacity * (0.76 + 0.18 * build) * pulse;
                loop.sprite.scale.set(scale * sequence.direction, scale * 0.90);
                loop.sprite.rotation = sequence.direction *
                    (0.012 + Math.sin(loop.age * 0.22) * 0.026);
            } else {
                const pulse = 0.92 + Math.sin(loop.age * 0.28) * 0.07;
                loop.sprite.alpha = 148 / 255;
                loop.sprite.scale.set(
                    pulse * finite(config.scale, 1),
                    pulse * 0.92 * finite(config.scale, 1)
                );
                loop.sprite.rotation = -sequence.direction * 0.05;
            }
        }
    }

    function updateVisuals(scene, sequence) {
        for (let i = sequence.visuals.length - 1; i >= 0; i--) {
            const entry = sequence.visuals[i];
            if (entry.kind === "chargeLoop" || entry.kind === "precisionGatherLoop") continue;
            entry.age++;
            const progress = clamp(entry.age / entry.duration, 0, 1);
            const sprite = entry.sprite;
            if (!sprite) {
                sequence.visuals.splice(i, 1);
                continue;
            }
            if (entry.kind === "buffWisp") {
                const source = unitPoint(sequence.unit);
                const activeAge = entry.age - entry.startDelay;
                if (activeAge <= 0) {
                    sprite.alpha = 0;
                    continue;
                }
                if (Number.isFinite(source.x) && Number.isFinite(source.y)) {
                    const localProgress = clamp(activeAge / entry.wispDuration, 0, 1);
                    const angle = localProgress * Math.PI * 2 *
                        entry.spiralTurns + entry.phase;
                    const depth = (Math.cos(angle) + 1) * 0.5;
                    const weave = Math.sin(angle) * entry.spiralWidth;
                    sprite.x = source.x + entry.offsetX * entry.direction +
                        weave * entry.direction;
                    sprite.y = source.y + entry.offsetY + entry.startOffsetY -
                        entry.riseDistance * localProgress;

                    const fadeIn = entry.fadeInTicks > 0
                        ? smoothStep01(activeAge / entry.fadeInTicks) : 1;
                    const fadeOut = entry.fadeOutTicks > 0
                        ? smoothStep01((entry.wispDuration - activeAge) /
                            entry.fadeOutTicks) : 1;
                    const shimmer = 0.94 +
                        Math.sin(activeAge * 0.17 + entry.phase) * 0.06;
                    const depthAlpha = 0.70 + depth * 0.30;
                    const depthScale = 0.86 + depth * 0.14;
                    sprite.alpha = entry.opacity * fadeIn * fadeOut *
                        shimmer * depthAlpha;
                    sprite.scale.set(
                        entry.baseScaleX * depthScale,
                        entry.baseScaleY * (0.96 + localProgress * 0.08)
                    );
                    sprite.rotation = entry.direction *
                        (0.04 + Math.cos(angle) * 0.18);
                }
            } else if (entry.kind === "protectionShell") {
                const targetUnit = validUnit(entry.targetUnit) ? entry.targetUnit : null;
                const target = targetUnit ? healTargetGroundPoint(targetUnit) : null;
                if (target && Number.isFinite(target.x) && Number.isFinite(target.y)) {
                    sprite.x = target.x + entry.offsetX;
                    sprite.y = target.y + entry.offsetY;
                }

                const barrier = targetUnit && targetUnit._ccPhysicalBarrier;
                const barrierActive = !!(targetUnit && barrier &&
                    barrier === entry.barrierRef &&
                    Number(barrier.amount) > 0 && Number(barrier.remaining) > 0);
                if (!barrierActive && !entry.dismissed) {
                    // Start a short, smooth fade only after this exact barrier
                    // is gone or has been replaced. Keep the last anchor if the
                    // recipient was removed from the battlefield.
                    entry.dismissed = true;
                    entry.duration = entry.age + Math.max(1, entry.fadeOutTicks);
                }

                const fadeIn = entry.fadeInTicks > 0
                    ? smoothStep01(entry.age / entry.fadeInTicks) : 1;
                const fadeOut = entry.fadeOutTicks > 0
                    ? smoothStep01((entry.duration - entry.age) / entry.fadeOutTicks) : 1;
                const grow = smoothStep01(entry.age / entry.growTicks);
                const breathe = 0.985 + Math.sin(entry.age * 0.13) * 0.015;
                const scaleX = entry.initialScaleX +
                    (entry.finalScaleX - entry.initialScaleX) * grow;
                const scaleY = entry.initialScaleY +
                    (entry.finalScaleY - entry.initialScaleY) * grow;
                sprite.alpha = entry.opacity * fadeIn * fadeOut * breathe;
                sprite.scale.set(entry.baseScaleX * scaleX, entry.baseScaleY * scaleY);
                sprite.rotation = 0;
            } else if (entry.kind === "healConverge") {
                const target = validUnit(sequence.target)
                    ? healTargetGroundPoint(sequence.target)
                    : { x: sequence.targetX, y: sequence.targetY };
                const activeAge = entry.age - entry.startDelayTicks;
                if (activeAge <= 0) {
                    sprite.alpha = 0;
                    if (Number.isFinite(target.x) && Number.isFinite(target.y)) {
                        sprite.x = target.x + entry.offsetX + entry.startX;
                        sprite.y = target.y + entry.chestOffsetY + entry.startY;
                    }
                    continue;
                }
                const travel = clamp(activeAge / Math.max(1, entry.dropDurationTicks), 0, 1);
                const eased = smoothStep01(travel);
                if (Number.isFinite(target.x) && Number.isFinite(target.y)) {
                    sprite.x = target.x + entry.offsetX +
                        entry.startX + (entry.endX - entry.startX) * eased;
                    sprite.y = target.y + entry.chestOffsetY +
                        entry.startY + (entry.endY - entry.startY) * eased;
                }
                const fadeIn = smoothStep01(activeAge / 3);
                const remainingTicks = Math.max(0, entry.dropDurationTicks - activeAge);
                const fadeOut = remainingTicks < entry.dropFadeOutTicks
                    ? smoothStep01(remainingTicks / Math.max(1, entry.dropFadeOutTicks)) : 1;
                const shimmer = 0.98 + Math.sin(activeAge * 0.34 + entry.startX) * 0.02;
                const size = entry.baseScale * (0.92 + 0.08 * Math.sin(Math.PI * travel));
                sprite.alpha = entry.opacity * fadeIn * fadeOut * shimmer;
                sprite.scale.set(size, size);
                sprite.rotation = 0;
            } else if (entry.kind === "healGlow") {
                const glowAge = entry.age - Math.max(0, finite(entry.startDelayTicks, 0));
                if (glowAge <= 0) {
                    sprite.alpha = 0;
                    continue;
                }
                const target = validUnit(sequence.target)
                    ? healTargetGroundPoint(sequence.target)
                    : { x: sequence.targetX, y: sequence.targetY };
                if (Number.isFinite(target.x) && Number.isFinite(target.y)) {
                    sprite.x = target.x + entry.offsetX;
                    sprite.y = target.y + entry.offsetY;
                }
                const fadeIn = entry.fadeInTicks > 0
                    ? smoothStep01(glowAge / entry.fadeInTicks) : 1;
                const fadeOut = entry.fadeOutTicks > 0
                    ? smoothStep01((entry.duration - entry.age) / entry.fadeOutTicks) : 1;
                const breathe = 0.94 + Math.sin(entry.age * 0.22) * 0.06;
                const expandTicks = Math.max(1, Math.floor(finite(entry.expandTicks, 1)));
                const expandProgress = smoothStep01(glowAge / expandTicks);
                const expansion = entry.expandFrom !== undefined && entry.expandTo !== undefined
                    ? finite(entry.expandFrom, 0.2) +
                        (finite(entry.expandTo, 1.0) - finite(entry.expandFrom, 0.2)) * expandProgress
                    : 0.90 + 0.16 * progress;
                sprite.alpha = entry.opacity * fadeIn * fadeOut * breathe;
                sprite.scale.set(entry.baseScaleX * expansion,
                    entry.baseScaleY * expansion);
            } else if (entry.kind === "healFootGlow") {
                const target = validUnit(sequence.target)
                    ? healTargetGroundPoint(sequence.target)
                    : { x: sequence.targetX, y: sequence.targetY };
                if (Number.isFinite(target.x) && Number.isFinite(target.y)) {
                    sprite.x = target.x + entry.offsetX;
                    sprite.y = target.y + entry.groundOffsetY;
                }
                const fadeIn = entry.fadeInTicks > 0
                    ? smoothStep01(entry.age / entry.fadeInTicks) : 1;
                const fadeOut = entry.fadeOutTicks > 0
                    ? smoothStep01((entry.duration - entry.age) / entry.fadeOutTicks) : 1;
                const build = smoothStep01(entry.age / Math.max(1, entry.growTicks));
                const pulse = 0.94 + Math.sin(entry.age * 0.24) * 0.06;
                sprite.alpha = entry.opacity * fadeIn * fadeOut * pulse;
                sprite.scale.set(entry.baseScaleX * (0.78 + 0.36 * build),
                    entry.baseScaleY * (0.92 + 0.14 * build));
                sprite.rotation = 0;
            } else if (entry.kind === "spriteSheet") {
                const sheet = entry.sheet;
                if (sheet && typeof sprite.setFrame === "function") {
                    // Map every atlas cell to the configured duration in scene ticks.
                    // The same renderer supports different frame counts / frame rates
                    // without hard-coded skill or Actor timing.
                    const elapsedTicks = Math.max(0, entry.age - 1);
                    const frameIndex = Math.min(
                        sheet.asset.frameCount - 1,
                        Math.floor(elapsedTicks * sheet.asset.frameCount /
                            Math.max(1, entry.duration))
                    );
                    if (frameIndex !== sheet.currentFrame) {
                        const column = frameIndex % sheet.asset.columns;
                        const row = Math.floor(frameIndex / sheet.asset.columns);
                        sprite.setFrame(
                            column * sheet.asset.cellWidth,
                            row * sheet.asset.cellHeight,
                            sheet.asset.cellWidth,
                            sheet.asset.cellHeight
                        );
                        sheet.currentFrame = frameIndex;
                    }
                    const point = anchorPoint(sequence, sheet.anchor);
                    if (Number.isFinite(point.x) && Number.isFinite(point.y)) {
                        sprite.x = point.x + sheet.offsetX * sheet.direction;
                        sprite.y = point.y + sheet.offsetY;
                    }
                    const fadeIn = clamp(entry.age / 2, 0, 1);
                    const fadeOut = clamp(
                        (entry.duration - entry.age + 1) / 4, 0, 1
                    );
                    sprite.alpha = Math.min(1,
                        (244 / 255) * sheet.opacity * sheet.alphaBoost * fadeIn * fadeOut);
                    sprite.scale.set(sheet.scaleX * sheet.direction *
                        (sheet.flipX ? -1 : 1), sheet.scaleY);
                    sprite.rotation = sheet.angle;
                }
            } else if (entry.kind === "slashArc") {
                const reveal = entry.reveal;
                const envelope = Math.sin(Math.PI * progress);
                const eased = 1 - Math.pow(1 - progress, 2);
                if (reveal) {
                    const source = unitPoint(sequence.unit);
                    sprite.x = source.x + reveal.offsetX * reveal.direction;
                    sprite.y = source.y + reveal.offsetY;

                    if (entry.revealMask) {
                        const textureWidth = finite(sprite.texture && sprite.texture.width, 360);
                        const textureHeight = finite(sprite.texture && sprite.texture.height, 280);
                        const scaledWidth = textureWidth * Math.abs(entry.baseScaleX);
                        const scaledHeight = textureHeight * entry.baseScaleY;
                        const cos = Math.abs(Math.cos(reveal.angleRadians));
                        const sin = Math.abs(Math.sin(reveal.angleRadians));
                        const boundsWidth = scaledWidth * cos + scaledHeight * sin;
                        const boundsHeight = scaledHeight * cos + scaledWidth * sin;
                        const left = sprite.x - boundsWidth * 0.5;
                        const top = sprite.y - boundsHeight * 0.5;
                        entry.revealMask.clear();
                        entry.revealMask.beginFill(0xffffff, 1);
                        const revealWidth = Math.max(1, boundsWidth * eased);
                        const revealLeft = reveal.direction > 0
                            ? left : left + boundsWidth - revealWidth;
                        entry.revealMask.drawRect(revealLeft, top,
                            revealWidth, boundsHeight);
                        entry.revealMask.endFill();
                    }

                    if (entry.age % reveal.emitEveryTicks === 0 && progress < 0.98) {
                        const textureWidth = finite(sprite.texture && sprite.texture.width, 360);
                        const textureHeight = finite(sprite.texture && sprite.texture.height, 280);
                        const scaledWidth = textureWidth * Math.abs(entry.baseScaleX);
                        const scaledHeight = textureHeight * entry.baseScaleY;
                        const cos = Math.abs(Math.cos(reveal.angleRadians));
                        const sin = Math.abs(Math.sin(reveal.angleRadians));
                        const boundsWidth = scaledWidth * cos + scaledHeight * sin;
                        const left = sprite.x - boundsWidth * 0.5;
                        const localX = (textureWidth * eased - textureWidth * 0.5) *
                            Math.abs(entry.baseScaleX) * reveal.direction;
                        const pathY = 24 + 170 * eased - 55 * Math.sin(Math.PI * eased);
                        const localY = (pathY - textureHeight * 0.5) * entry.baseScaleY;
                        const rotation = reveal.angleRadians * reveal.direction;
                        const particleX = sprite.x +
                            Math.cos(rotation) * localX - Math.sin(rotation) * localY;
                        const particleY = sprite.y +
                            Math.sin(rotation) * localX + Math.cos(rotation) * localY;
                        for (let p = 0; p < 2; p++) {
                            addParticle(scene, sequence,
                                particleX - reveal.direction * p * 10,
                                particleY - p * 5,
                                -reveal.direction * (0.30 + p * 0.12),
                                -0.38 - p * 0.12,
                                reveal.particleLifeTicks,
                                reveal.particleScale * (p === 0 ? 1 : 0.78),
                                -reveal.direction * 0.22,
                                reveal.particleOpacity
                            );
                        }
                    }
                }
                sprite.alpha = (244 / 255) * (reveal ? reveal.opacity : 1) *
                    Math.pow(Math.max(0, envelope), 0.62);
                sprite.scale.x = entry.baseScaleX;
                sprite.scale.y = entry.baseScaleY;
            } else if (entry.kind === "phoenixCharge" ||
                entry.kind === "phoenixChargeBurst") {
                const source = unitPoint(sequence.unit);
                const direction = entry.direction < 0 ? -1 : 1;
                if (Number.isFinite(source.x) && Number.isFinite(source.y)) {
                    sprite.x = source.x + entry.offsetX * direction;
                    sprite.y = source.y + entry.offsetY;
                }
                const config = entry.config || {};
                const fadeOutTicks = Math.max(1, Math.floor(finite(config.fadeOutTicks,
                    entry.kind === "phoenixCharge" ? 10 : 9)));
                const fadeOut = clamp((entry.duration - entry.age + 1) / fadeOutTicks, 0, 1);
                const growth = entry.kind === "phoenixCharge"
                    ? 0.42 + 0.76 * (1 - Math.pow(1 - progress, 2))
                    : 0.48 + 0.82 * progress;
                const pulse = entry.kind === "phoenixCharge"
                    ? 1 + Math.sin(entry.age * 0.52) * 0.045 : 1;
                sprite.alpha = (244 / 255) *
                    clamp(finite(config.opacity, 0.96), 0.05, 1) * fadeOut;
                sprite.scale.set(entry.baseScaleX * growth * pulse * direction,
                    entry.baseScaleY * growth * pulse);
                sprite.rotation = direction * (entry.kind === "phoenixCharge"
                    ? -0.12 + entry.age * 0.006 : -0.10);
            } else if (entry.kind === "phoenixFlameWave") {
                const source = unitPoint(sequence.unit);
                const direction = entry.direction < 0 ? -1 : 1;
                if (Number.isFinite(source.x) && Number.isFinite(source.y)) {
                    sprite.x = source.x + entry.offsetX * direction;
                    sprite.y = source.y + entry.offsetY;
                }
                const config = entry.config || {};
                const fadeInTicks = Math.max(1, Math.floor(finite(config.fadeInTicks, 2)));
                const fadeOutTicks = Math.max(1, Math.floor(finite(config.fadeOutTicks, 16)));
                const growTicks = Math.max(1, Math.floor(finite(config.growTicks, 18)));
                const fadeIn = clamp(entry.age / fadeInTicks, 0, 1);
                const fadeOut = entry.age <= entry.duration - fadeOutTicks
                    ? 1 : clamp((entry.duration - entry.age + 1) / fadeOutTicks, 0, 1);
                const expansion = 0.18 + 0.82 * clamp(entry.age / growTicks, 0, 1);
                sprite.alpha = (244 / 255) *
                    clamp(finite(config.opacity, 1), 0.05, 1) * fadeIn * fadeOut;
                sprite.scale.set(entry.baseScaleX * expansion * direction,
                    entry.baseScaleY * expansion);
                sprite.rotation = 0;
            } else if (entry.kind === "phoenixSpeedLines") {
                const fadeIn = entry.fadeInTicks > 0
                    ? clamp(entry.age / entry.fadeInTicks, 0, 1) : 1;
                const fadeOut = entry.fadeOutTicks > 0
                    ? clamp((entry.duration - entry.age + 1) / entry.fadeOutTicks, 0, 1)
                    : 1;
                sprite.alpha = entry.opacity * Math.min(fadeIn, fadeOut);
            } else if (entry.kind === "precisionBurst") {
                const source = unitPoint(sequence.unit);
                const direction = entry.direction < 0 ? -1 : 1;
                if (Number.isFinite(source.x) && Number.isFinite(source.y)) {
                    sprite.x = source.x + entry.offsetX * direction;
                    sprite.y = source.y + entry.offsetY;
                }
                const fadeIn = entry.fadeInTicks > 0
                    ? smoothStep01(entry.age / entry.fadeInTicks) : 1;
                const fadeOut = entry.fadeOutTicks > 0
                    ? smoothStep01((entry.duration - entry.age) / entry.fadeOutTicks) : 1;
                const expansion = 0.56 + 0.58 * progress;
                sprite.alpha = entry.opacity * fadeIn * fadeOut;
                sprite.scale.set(entry.baseScaleX * expansion * direction,
                    entry.baseScaleY * expansion);
            } else if (entry.kind === "ultimatePulse") {
                const source = unitPoint(sequence.unit);
                const direction = entry.direction < 0 ? -1 : 1;
                if (Number.isFinite(source.x) && Number.isFinite(source.y)) {
                    sprite.x = source.x + entry.offsetX * direction;
                    sprite.y = source.y + entry.offsetY;
                }
                const fadeIn = entry.fadeInTicks > 0
                    ? smoothStep01(entry.age / entry.fadeInTicks) : 1;
                const fadeOut = entry.fadeOutTicks > 0
                    ? smoothStep01((entry.duration - entry.age) / entry.fadeOutTicks)
                    : 1;
                const expansion = 0.90 + 0.18 * progress;
                sprite.alpha = entry.opacity * fadeIn * fadeOut;
                sprite.scale.set(entry.baseScaleX * expansion,
                    entry.baseScaleY * expansion);
            } else if (entry.kind === "sceneDim" || entry.kind === "screenFlash") {
                const fadeInTicks = entry.fadeInTicks;
                const fadeOutTicks = entry.fadeOutTicks;
                const fadeIn = fadeInTicks > 0
                    ? smoothStep01(entry.age / fadeInTicks) : 1;
                // Fade the battlefield down, hold, then restore it with the same
                // smooth easing curve. The shared cue deliberately avoids any full-screen
                // white flash; sceneDim is the only screen-wide transition.
                const fadeOut = fadeOutTicks > 0
                    ? smoothStep01((entry.duration - entry.age) / fadeOutTicks)
                    : 1;
                sprite.alpha = entry.opacity * fadeIn * fadeOut;
            } else if (entry.kind === "groundBurst") {
                const config = entry.config;
                sprite.alpha = (220 / 255) * Math.pow(1 - progress, 1.28);
                sprite.scale.x = finite(config.initialScaleX, 0.34) +
                    (finite(config.finalScaleX, 1.40) - finite(config.initialScaleX, 0.34)) * progress;
                sprite.scale.y = finite(config.initialScaleY, 0.44) +
                    (finite(config.finalScaleY, 0.78) - finite(config.initialScaleY, 0.44)) * progress;
            } else if (entry.kind === "dustPuff") {
                sprite.alpha = (118 / 255) * Math.pow(1 - progress, 1.45);
                sprite.scale.x = 0.62 + 0.85 * progress;
                sprite.scale.y = 0.58 + 0.52 * progress;
            }
            if (progress >= 1) {
                if (entry.revealMask) {
                    sprite.mask = null;
                    removeSprite(entry.revealMask);
                    if (typeof entry.revealMask.destroy === "function") entry.revealMask.destroy();
                    entry.revealMask = null;
                }
                removeSprite(sprite);
                sequence.visuals.splice(i, 1);
            }
        }
    }

    function updateParticles(sequence) {
        for (let i = sequence.particles.length - 1; i >= 0; i--) {
            const particle = sequence.particles[i];
            particle.age++;
            const sprite = particle.sprite;
            if (particle.age <= particle.delayTicks) {
                sprite.alpha = 0;
                continue;
            }
            const activeAge = particle.age - particle.delayTicks;
            const progress = clamp(activeAge / particle.life, 0, 1);
            if (particle.kind === "protectionMote" && particle.followUnit) {
                const target = validUnit(particle.followUnit)
                    ? protectionGroundPoint(particle.followUnit) : null;
                if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y)) {
                    sprite.alpha = 0;
                } else {
                    sprite.x = target.x + particle.followOffsetX + particle.vx * activeAge;
                    sprite.y = target.y + particle.followOffsetY + particle.vy * activeAge;
                    sprite.rotation += particle.rotationSpeed * 0.35;
                    sprite.alpha = finite(particle.baseAlpha, 0.40) *
                        Math.pow(1 - progress, 1.15);
                    const size = particle.baseScale * (1 - 0.20 * progress);
                    sprite.scale.set(size, size);
                }
            } else {
                sprite.x += particle.vx;
                sprite.y += particle.vy;
            }
            if (particle.kind === "protectionMote" && particle.followUnit) {
                // Position / fade were updated above from the recipient's live ground point.
            } else if (particle.kind === "healBurst" && particle.followAnchor) {
                const target = validUnit(sequence.target)
                    ? healTargetGroundPoint(sequence.target)
                    : { x: sequence.targetX, y: sequence.targetY };
                if (Number.isFinite(target.x) && Number.isFinite(target.y)) {
                    sprite.x = target.x + particle.followAnchor.offsetX +
                        particle.vx * activeAge;
                    sprite.y = target.y + particle.followAnchor.offsetY +
                        particle.vy * activeAge;
                }
                sprite.rotation += particle.rotationSpeed;
                sprite.alpha = finite(particle.baseAlpha, 0.92) *
                    Math.pow(1 - progress, 1.12);
                const size = particle.baseScale * (1 - 0.24 * progress);
                sprite.scale.set(size, size);
            } else if (particle.kind === "healRecipient") {
                particle.vy -= finite(particle.gravity, 0.003);
                sprite.rotation += particle.rotationSpeed * 0.45;
                sprite.alpha = finite(particle.baseAlpha, 0.96) *
                    Math.pow(1 - progress, 1.08);
                const size = particle.baseScale * (1 - 0.18 * progress);
                sprite.scale.set(size, size);
            } else if (particle.kind === "debris") {
                particle.vy += finite(particle.gravity, 0.045);
                sprite.rotation += particle.rotationSpeed;
                sprite.alpha = finite(particle.baseAlpha, 0.98) *
                    Math.pow(1 - progress, 1.05);
                const size = particle.baseScale * (1 - 0.22 * progress);
                sprite.scale.set(size, size);
            } else {
                particle.vy -= 0.012;
                sprite.rotation += particle.rotationSpeed;
                sprite.alpha = finite(particle.baseAlpha, 218 / 255) *
                    Math.pow(1 - progress, 1.25);
                const size = particle.baseScale * (1 - 0.30 * progress);
                sprite.scale.set(size, size);
            }
            if (progress >= 1) {
                removeSprite(sprite);
                sequence.particles.splice(i, 1);
            }
        }
    }

    function updateSequence(scene, sequence) {
        const target = validUnit(sequence.target) ? unitPoint(sequence.target) : null;
        if (target && Number.isFinite(target.x) && Number.isFinite(target.y)) {
            sequence.targetX = target.x;
            sequence.targetY = target.y;
            const source = unitPoint(sequence.unit);
            if (Number.isFinite(source.x)) sequence.direction = target.x < source.x ? -1 : 1;
        }
        updateLoops(scene, sequence);
        updateVisuals(scene, sequence);
        updateParticles(sequence);
        const deferredHealPopup = sequence.deferredHealPopup;
        if (deferredHealPopup) {
            deferredHealPopup.remainingTicks = Math.max(0,
                Math.floor(Number(deferredHealPopup.remainingTicks) || 0) - 1);
            if (deferredHealPopup.remainingTicks <= 0) {
                if (!scene._result && Array.isArray(scene._players) &&
                    scene._players.includes(deferredHealPopup.target) &&
                    typeof scene.createDamagePopup === "function") {
                    const point = typeof scene.healPopupPointFor === "function"
                        ? scene.healPopupPointFor(deferredHealPopup.target)
                        : (typeof scene.damagePopupPointFor === "function"
                            ? scene.damagePopupPointFor(deferredHealPopup.target) : null);
                    scene.createDamagePopup(
                        deferredHealPopup.target,
                        deferredHealPopup.amount,
                        "heal",
                        "HEAL",
                        null,
                        null,
                        point
                    );
                }
                sequence.deferredHealPopup = null;
            }
        }
        return sequence.loops.size > 0 || sequence.visuals.length > 0 ||
            sequence.particles.length > 0 || !sequence.animationFinished;
    }

    function clearSequence(sequence) {
        if (!sequence) return;
        for (const loop of sequence.loops.values()) {
            removeSprite(loop.sprite);
            removeSprite(loop.groundSprite);
        }
        for (const entry of sequence.visuals) {
            if (entry.revealMask) {
                if (entry.sprite) entry.sprite.mask = null;
                removeSprite(entry.revealMask);
                if (typeof entry.revealMask.destroy === "function") entry.revealMask.destroy();
                entry.revealMask = null;
            }
            removeSprite(entry.sprite);
        }
        for (const particle of sequence.particles) removeSprite(particle.sprite);
        sequence.loops.clear();
        sequence.loopVisualEntries.clear();
        sequence.visuals.length = 0;
        sequence.particles.length = 0;
    }

    function destroyProtectionShellDurabilityFilter(entry) {
        const filter = entry && entry.durabilityFilter;
        if (!filter) return;
        const sprite = entry.sprite;
        if (sprite && Array.isArray(sprite.filters)) {
            const remainingFilters = sprite.filters.filter(candidate => candidate !== filter);
            sprite.filters = remainingFilters.length > 0 ? remainingFilters : null;
        }
        if (typeof filter.destroy === "function") filter.destroy();
        entry.durabilityFilter = null;
    }

    function clearProtectionShells(scene) {
        const shells = scene && scene._ccBattleVfxProtectionShells;
        if (!Array.isArray(shells)) return;
        for (const entry of shells) {
            destroyProtectionShellDurabilityFilter(entry);
            if (entry && entry.revealMask) {
                if (entry.sprite) entry.sprite.mask = null;
                removeSprite(entry.revealMask);
                if (typeof entry.revealMask.destroy === "function") entry.revealMask.destroy();
                entry.revealMask = null;
            }
            removeSprite(entry && entry.sprite);
        }
        shells.length = 0;
    }

    function stopAllLoops(sequence) {
        for (const loop of sequence.loops.values()) {
            if (!loop.stopped) {
                loop.stopped = true;
                loop.fadeAge = 0;
            }
        }
    }

    function resolvePresetSequence(scene, unit, target, config, presetId, preset, requestedSlot) {
        if (config && config.targetType !== "self" && !target) return null;
        const slotIndex = Number.isInteger(requestedSlot) && requestedSlot >= 0 &&
            requestedSlot <= 2 ? requestedSlot : null;
        if (slotIndex === null) return null;
        // Do not require the Actor Animation state to be visible inside this
        // activation wrapper. The animation plugin's activateSkill wrapper
        // and other integrations may complete their state change on a different
        // layer of the same wrapper chain. The successful activation's slot is
        // authoritative; completed-frame callbacks will drive the preset.
        const animation = unit && unit._ccActorAnimation;
        const source = unitPoint(unit);
        const targetPosition = target ? unitPoint(target) : source;
        if (!Number.isFinite(source.x) || !Number.isFinite(source.y) ||
            !Number.isFinite(targetPosition.x) || !Number.isFinite(targetPosition.y)) return null;
        return {
            id: ++activationSequence,
            unit,
            target,
            targetX: targetPosition.x,
            targetY: targetPosition.y,
            direction: targetPosition.x < source.x ? -1 : 1,
            presetId,
            preset,
            skillId: Number(config && config.skillId) || 0,
            slotIndex,
            animationStateAtActivation: animation ? String(animation.state || "") : "missing",
            nextEventIndex: 0,
            eventsFired: 0,
            animationFinished: false,
            cancelled: false,
            loops: new Map(),
            loopVisualEntries: new Map(),
            visuals: [],
            particles: []
        };
    }

    function onAnimationFrame(scene, unit, state, frameNumber, skillSlot) {
        if (state !== "skill" || !Array.isArray(scene._ccBattleVfxSequences)) return;
        const frame = Number(frameNumber);
        for (const sequence of scene._ccBattleVfxSequences) {
            if (!sequence || sequence.unit !== unit || sequence.cancelled ||
                sequence.animationFinished || sequence.slotIndex !== Number(skillSlot)) continue;
            const events = sequence.preset.events;
            while (sequence.nextEventIndex < events.length &&
                events[sequence.nextEventIndex].frame <= frame) {
                const event = events[sequence.nextEventIndex++];
                // Dispatch overdue events as well. A dropped render/update frame
                // must not permanently skip a configured visual event.
                fireEvent(scene, sequence, event);
            }
        }
    }

    function dispatchProtectionShellOnAnimationEnd(scene, sequence, interrupted) {
        if (!scene || scene._result || !sequence ||
            sequence.protectionCapturePending !== true ||
            sequence.protectionShellEventFired) return;

        const event = sequence.preset && Array.isArray(sequence.preset.events)
            ? sequence.preset.events.find(item => {
                const component = sequence.preset.components &&
                    sequence.preset.components[item.component];
                return item && item.action === "play" &&
                    component && component.type === "protectionShell";
            }) : null;
        if (!event) return;

        // A barrier may be applied at activation or at a data-driven skill
        // impact frame. If the one-shot clip ends before its authored shell
        // event, still create the captured recipient visuals at animation end.
        sequence.protectionShellTrigger = interrupted
            ? "animation-interrupted-fallback" : "animation-complete-fallback";
        fireEvent(scene, sequence, event);
    }

    function finishAnimationForUnit(scene, unit, interrupted) {
        const list = scene && scene._ccBattleVfxSequences;
        if (!Array.isArray(list)) return;
        for (const sequence of list) {
            if (!sequence || sequence.unit !== unit) continue;
            dispatchProtectionShellOnAnimationEnd(scene, sequence, interrupted);
            sequence.animationFinished = true;
            if (interrupted) sequence.cancelled = true;
            stopAllLoops(sequence);
        }
    }

    const PROTECTION_SHELL_MIN_SATURATION = 0.34;
    const PROTECTION_SHELL_MIN_BRIGHTNESS = 0.76;

    function updateProtectionShellDurability(entry, barrier) {
        if (!entry || !entry.sprite || !barrier) return;

        if (!entry.durabilityFilter && !entry.durabilityFilterUnavailable) {
            const FilterClass = window.PIXI && PIXI.filters &&
                PIXI.filters.ColorMatrixFilter;
            if (typeof FilterClass === "function") {
                try {
                    const filter = new FilterClass();
                    filter.reset();
                    const existingFilters = Array.isArray(entry.sprite.filters)
                        ? entry.sprite.filters.slice()
                        : [];
                    existingFilters.push(filter);
                    entry.sprite.filters = existingFilters;
                    entry.durabilityFilter = filter;
                } catch (error) {
                    entry.durabilityFilterUnavailable = true;
                    reportIssue("protection-shell-color-filter-failed",
                        "Could not create the Protection shell durability color filter: " +
                        String(error && error.message || error));
                }
            } else {
                entry.durabilityFilterUnavailable = true;
                reportIssue("protection-shell-color-filter-unavailable",
                    "PIXI.filters.ColorMatrixFilter is unavailable; shield durability color cannot be rendered.");
            }
        }

        const filter = entry.durabilityFilter;
        if (!filter || typeof filter.reset !== "function" ||
            typeof filter.saturate !== "function" ||
            typeof filter.brightness !== "function") return;

        const maximum = Math.max(1,
            finite(barrier.maxAmount, finite(barrier.amount, 1)));
        const current = clamp(finite(barrier.amount, 0), 0, maximum);
        const remainingRatio = clamp(current / maximum, 0, 1);
        const ratioKey = Math.round(remainingRatio * 1000) / 1000;
        if (entry.lastDurabilityRatio === ratioKey) return;

        const saturation = PROTECTION_SHELL_MIN_SATURATION +
            (1 - PROTECTION_SHELL_MIN_SATURATION) * remainingRatio;
        const brightness = PROTECTION_SHELL_MIN_BRIGHTNESS +
            (1 - PROTECTION_SHELL_MIN_BRIGHTNESS) * remainingRatio;

        try {
            filter.reset();
            filter.saturate(saturation, false);
            filter.brightness(brightness, true);
            entry.lastDurabilityRatio = ratioKey;
        } catch (error) {
            destroyProtectionShellDurabilityFilter(entry);
            entry.durabilityFilterUnavailable = true;
            reportIssue("protection-shell-color-update-failed",
                "Could not update Protection shell durability color: " +
                String(error && error.message || error));
        }
    }

    function updateProtectionShells(scene) {
        const shells = scene && scene._ccBattleVfxProtectionShells;
        if (!Array.isArray(shells) || shells.length <= 0) return;

        for (let i = shells.length - 1; i >= 0; i--) {
            const entry = shells[i];
            const sprite = entry && entry.sprite;
            if (!sprite) {
                destroyProtectionShellDurabilityFilter(entry);
                shells.splice(i, 1);
                continue;
            }

            entry.age = Math.max(0, Math.floor(finite(entry.age, 0))) + 1;
            const targetUnit = validUnit(entry.targetUnit) ? entry.targetUnit : null;
            const target = targetUnit ? protectionGroundPoint(targetUnit) : null;
            if (target && Number.isFinite(target.x) && Number.isFinite(target.y)) {
                sprite.x = target.x + entry.offsetX;
                sprite.y = target.y + entry.offsetY;
            }

            const barrier = targetUnit && targetUnit._ccPhysicalBarrier;
            const barrierActive = !!(targetUnit && barrier &&
                barrier === entry.barrierRef &&
                Number(barrier.amount) > 0 && Number(barrier.remaining) > 0);
            if (barrierActive) updateProtectionShellDurability(entry, barrier);
            if (!barrierActive && !entry.dismissed) {
                // Only the exact barrier object that created this shell may
                // keep it alive. A refresh creates a different object.
                entry.dismissed = true;
                entry.dismissAge = 0;
            }

            const fadeIn = entry.fadeInTicks > 0
                ? smoothStep01(entry.age / entry.fadeInTicks) : 1;
            const grow = smoothStep01(entry.age / entry.growTicks);
            const breathe = 0.985 + Math.sin(entry.age * 0.13) * 0.015;
            const scaleX = entry.initialScaleX +
                (entry.finalScaleX - entry.initialScaleX) * grow;
            const scaleY = entry.initialScaleY +
                (entry.finalScaleY - entry.initialScaleY) * grow;

            let fadeOut = 1;
            if (entry.dismissed) {
                entry.dismissAge = Math.max(0,
                    Math.floor(finite(entry.dismissAge, 0))) + 1;
                fadeOut = 1 - smoothStep01(entry.dismissAge /
                    Math.max(1, entry.fadeOutTicks));
            }

            sprite.alpha = entry.opacity * fadeIn * fadeOut * breathe;
            sprite.scale.set(entry.baseScaleX * scaleX, entry.baseScaleY * scaleY);
            sprite.rotation = 0;

            if (entry.dismissed && entry.dismissAge >= Math.max(1, entry.fadeOutTicks)) {
                destroyProtectionShellDurabilityFilter(entry);
                removeSprite(sprite);
                shells.splice(i, 1);
            }
        }
    }

    function updateSceneVfx(scene) {
        const skillSequences = scene && scene._ccBattleVfxSequences;
        const basicAttackSequences = scene && scene._ccBattleVfxBasicAttackSequences;
        const lists = [skillSequences, basicAttackSequences]
            .filter(list => Array.isArray(list));
        const protectionShells = scene && scene._ccBattleVfxProtectionShells;
        const hasProtectionShells = Array.isArray(protectionShells) &&
            protectionShells.length > 0;
        if (!lists.some(list => list.length > 0) && !hasProtectionShells) return;
        ensureVfxLayer(scene);
        if (scene._result) {
            for (const list of lists) {
                for (const sequence of list) clearSequence(sequence);
                list.length = 0;
            }
            clearProtectionShells(scene);
            return;
        }
        // Skill and basic-attack VFX have independent pools. Persistent shield
        // shells use a separate scene-owned list and cannot be evicted by casts.
        for (const list of lists) {
            for (let i = list.length - 1; i >= 0; i--) {
                const sequence = list[i];
                if (!updateSequence(scene, sequence)) {
                    clearSequence(sequence);
                    list.splice(i, 1);
                }
            }
        }
        if (hasProtectionShells) updateProtectionShells(scene);
    }

    function playBasicAttackPreset(scene, unit, target, presetId) {
        if (!isBasicAttackVfxEnabled() || !installed || presetState !== "ready" ||
            !scene || scene._result || !validUnit(unit) || !validUnit(target)) {
            return false;
        }
        const id = String(presetId || "").trim();
        const preset = presets.get(id);
        if (!preset) return false;

        const sequence = resolvePresetSequence(
            scene, unit, target, { targetType: "enemy" }, id, preset, 0
        );
        if (!sequence) return false;
        sequence.animationFinished = true;
        sequence.nextEventIndex = preset.events.length;

        ensureVfxLayer(scene);
        if (!Array.isArray(scene._ccBattleVfxBasicAttackSequences)) {
            scene._ccBattleVfxBasicAttackSequences = [];
        }
        const list = scene._ccBattleVfxBasicAttackSequences;
        while (list.length >= MAX_ACTIVE_BASIC_ATTACK_SEQUENCES) {
            clearSequence(list.shift());
        }
        list.push(sequence);

        // This is a one-shot action cue, not an animation sequence. Dispatch
        // its preset once at arrow release and let the shared renderer expire it.
        for (const event of preset.events) fireEvent(scene, sequence, event);
        return true;
    }

    function composeUltimatePreset(presetId, preset, cuePreset) {
        if (!preset || !cuePreset || !isObject(preset.components) ||
            !isObject(cuePreset.components)) return preset;

        const components = Object.assign({}, preset.components);
        // Slot 3 uses one canonical battlefield fade across every Actor and
        // custom preset. Replace a skill-authored sceneDim instead of stacking
        // two overlays or allowing a future preset to silently use other timing.
        const replacedSceneDimIds = new Set(Object.entries(components)
            .filter(([, component]) => component && component.type === "sceneDim")
            .map(([id]) => id));
        for (const componentId of replacedSceneDimIds) delete components[componentId];
        const events = preset.events.filter(event =>
            !replacedSceneDimIds.has(event.component));
        const existingTypes = new Set(Object.values(components).map(component =>
            component && component.type
        ));
        const cueComponentIds = {
            dim: "ccUltimateDim",
            flash: "ccUltimateFlash",
            sourcePulse: "ccUltimatePulse"
        };

        for (const cueEvent of cuePreset.events) {
            const cueComponent = cuePreset.components[cueEvent.component];
            if (!cueComponent) continue;
            if (cueComponent.type === "screenFlash" && existingTypes.has("screenFlash")) continue;
            if (cueComponent.type === "ultimatePulse" && existingTypes.has("ultimatePulse")) continue;

            const componentId = cueComponentIds[cueEvent.component];
            if (!componentId || Object.prototype.hasOwnProperty.call(components, componentId)) continue;
            components[componentId] = cueComponent;
            events.push({
                frame: cueEvent.frame,
                action: cueEvent.action,
                component: componentId
            });
        }

        events.sort((a, b) => a.frame - b.frame);
        try {
            return validatePreset(presetId + "_ultimate", { components, events });
        } catch (error) {
            reportIssue("ultimate-cue-merge-failed",
                "Could not attach the shared Ultimate cue to preset " + presetId + ": " +
                String(error && error.message || error));
            return preset;
        }
    }

    function warnUnknownPreset(presetId) {
        if (warnedPresets.has(presetId)) return;
        warnedPresets.add(presetId);
        console.warn("[" + PLUGIN_NAME + "] Skill references unknown or unloaded VFX preset: " + presetId + ".");
    }

    function install() {
        if (!proto || proto._ccBattleVfxInstalled) return;
        if (typeof proto.activateSkill !== "function" || typeof proto.update !== "function") {
            reportIssue("scene-hooks-unavailable",
                "Scene_CCPrototype skill / update hooks are unavailable; shared VFX engine was not installed.");
            return;
        }

        const originalCreate = proto.create;
        if (typeof originalCreate === "function") {
            proto.create = function() {
                originalCreate.call(this);
                ensureVfxLayer(this);
                if (!Array.isArray(this._ccBattleVfxSequences)) this._ccBattleVfxSequences = [];
                if (!Array.isArray(this._ccBattleVfxBasicAttackSequences)) {
                    this._ccBattleVfxBasicAttackSequences = [];
                }
                if (!Array.isArray(this._ccBattleVfxProtectionShells)) {
                    this._ccBattleVfxProtectionShells = [];
                }
            };
        }

        const originalApplyPhysicalBarrier = proto.applyPhysicalBarrier;
        if (typeof originalApplyPhysicalBarrier === "function" &&
            !proto._ccBattleVfxProtectionCaptureInstalled) {
            proto.applyPhysicalBarrier = function(ally, amount, duration, source = null) {
                const result = originalApplyPhysicalBarrier.apply(this, arguments);
                if (!result || !ally || !source) return result;
                const barrier = ally._ccPhysicalBarrier || null;
                const capture = this._ccBattleVfxProtectionCapture;
                if (capture && capture.sourceUnit === source &&
                    capture.barriers instanceof Map) {
                    capture.barriers.set(ally, barrier);
                }

                // Frame-timed effects execute after activateSkill has returned.
                // Keep the already-created VFX sequence linked to the exact
                // barrier object that arrives on the impact callback.
                const sequences = this._ccBattleVfxSequences;
                if (Array.isArray(sequences)) {
                    for (const sequence of sequences) {
                        if (!sequence || sequence.unit !== source ||
                            sequence.protectionCapturePending !== true ||
                            !(sequence.protectionBarrierRefs instanceof Map)) continue;
                        sequence.protectionBarrierRefs.set(ally, barrier);
                        if (!Array.isArray(sequence.protectionRecipients)) {
                            sequence.protectionRecipients = [];
                        }
                        if (!sequence.protectionRecipients.includes(ally)) {
                            sequence.protectionRecipients.push(ally);
                        }
                        sequence.protectionCapturedRecipientCount =
                            sequence.protectionRecipients.length;
                        break;
                    }
                }
                return result;
            };
            Object.defineProperty(proto, "_ccBattleVfxProtectionCaptureInstalled", {
                value: true, configurable: false, enumerable: false, writable: false
            });
        }

        const originalActivateSkill = proto.activateSkill;
        proto.activateSkill = function(unit, chosenTarget = null, slotIndex = 0) {
            const config = unit && typeof this.getSkillSlotConfig === "function"
                ? this.getSkillSlotConfig(unit, slotIndex) : null;
            const presentationResolution = resolvePresentation(config);
            const presentation = presentationResolution.presentation;
            const requestedPresetId = String(presentation && presentation.vfxPreset || "").trim();
            const isUltimateSlot = Number(slotIndex) === 2;
            const targetConfig = targetConfigForPresentation(config, presentationResolution);
            let target = requestedPresetId
                ? resolveTarget(this, unit, chosenTarget, targetConfig) : null;
            const hasPhysicalBarrierEffect = !!(config &&
                config.actorOwnedDefinition === true &&
                Array.isArray(config.effects) &&
                config.effects.some(effect => effect &&
                    effect.type === "protection" &&
                    effect.protectionKey === "physicalBarrier"));
            const protectionCapture = hasPhysicalBarrierEffect ||
                requestedPresetId === "shizuru_protection"
                ? { sourceUnit: unit, barriers: new Map() } : null;
            const previousProtectionCapture = this._ccBattleVfxProtectionCapture || null;
            if (protectionCapture) this._ccBattleVfxProtectionCapture = protectionCapture;
            let result;
            try {
                result = originalActivateSkill.apply(this, arguments);
            } finally {
                if (protectionCapture) {
                    if (previousProtectionCapture) {
                        this._ccBattleVfxProtectionCapture = previousProtectionCapture;
                    } else {
                        delete this._ccBattleVfxProtectionCapture;
                    }
                }
            }
            let outcome = !result ? "activation-rejected" : "no-preset";
            let sequenceId = 0;
            let presetId = requestedPresetId;
            let presetAvailable = false;
            let cueApplied = false;

            if (result && (requestedPresetId || isUltimateSlot)) {
                const requestedPreset = requestedPresetId && presetState === "ready"
                    ? presets.get(requestedPresetId) : null;
                let activePreset = requestedPreset;
                let sequenceTarget = target;
                let sequenceConfig = targetConfig;

                if (requestedPresetId && !requestedPreset) {
                    warnUnknownPreset(requestedPresetId);
                }

                if (isUltimateSlot) {
                    const ultimateCue = presetState === "ready"
                        ? presets.get("ultimate_activation") : null;
                    if (ultimateCue && activePreset) {
                        activePreset = composeUltimatePreset(requestedPresetId,
                            activePreset, ultimateCue);
                        cueApplied = activePreset !== requestedPreset;
                    } else if (ultimateCue && !activePreset) {
                        activePreset = ultimateCue;
                        presetId = "ultimate_activation";
                        sequenceTarget = unit;
                        sequenceConfig = Object.assign({}, targetConfig, { targetType: "self" });
                        cueApplied = true;
                        if (requestedPresetId) {
                            outcome = "ultimate-cue-created-specific-preset-unavailable";
                        }
                    } else if (!ultimateCue) {
                        reportIssue("ultimate-cue-unavailable",
                            "Slot 3 activated without the required ultimate_activation preset.");
                    }
                }

                presetAvailable = !!activePreset;
                if (activePreset) {
                    if (activePreset !== presets.get("ultimate_activation") &&
                        !sequenceTarget) {
                        sequenceTarget = resolveTarget(this, unit, chosenTarget, targetConfig);
                    }
                    const sequence = resolvePresetSequence(
                        this, unit, sequenceTarget, sequenceConfig, presetId, activePreset, slotIndex
                    );
                    if (sequence) {
                        ensureVfxLayer(this);
                        if (!Array.isArray(this._ccBattleVfxSequences)) this._ccBattleVfxSequences = [];
                        while (this._ccBattleVfxSequences.length >= MAX_ACTIVE_SEQUENCES) {
                            const oldest = this._ccBattleVfxSequences.shift();
                            clearSequence(oldest);
                        }
                        if (protectionCapture) {
                            sequence.protectionRecipients = Array.from(
                                protectionCapture.barriers.keys()
                            ).filter(validUnit);
                            // Keep the same Map: a deferred skill effect can
                            // add its barrier after this activation wrapper exits.
                            sequence.protectionBarrierRefs = protectionCapture.barriers;
                            sequence.protectionCapturePending = true;
                            sequence.protectionShellEventFired = false;
                            sequence.protectionCapturedRecipientCount =
                                sequence.protectionRecipients.length;
                        }
                        this._ccBattleVfxSequences.push(sequence);
                        sequenceId = sequence.id;
                        if (outcome !== "ultimate-cue-created-specific-preset-unavailable") {
                            outcome = "sequence-created";
                        }
                    } else {
                        outcome = "sequence-rejected-target-or-position";
                        reportIssue("sequence-start-rejected",
                            "Skill " + (Number(config && config.skillId) || 0) +
                            " requested preset " + presetId +
                            " but its target or battlefield coordinates were unavailable.");
                    }
                } else if (requestedPresetId) {
                    outcome = "preset-unavailable";
                }
            }
            const animation = unit && unit._ccActorAnimation;
            const source = unitPoint(unit);
            const targetPosition = target ? unitPoint(target) : null;
            lastActivation = Object.freeze({
                outcome,
                result: !!result,
                skillId: Number(config && config.skillId) || 0,
                slotIndex: Number.isInteger(slotIndex) ? slotIndex : -1,
                presetId,
                requestedPresetId,
                automaticUltimateCue: isUltimateSlot,
                ultimateCuePresetId: isUltimateSlot ? "ultimate_activation" : null,
                cueApplied,
                presentationSource: presentationResolution.source,
                presetAvailable,
                targetResolved: !!target,
                sourcePositionValid: Number.isFinite(source.x) && Number.isFinite(source.y),
                targetPositionValid: !target || (!!targetPosition &&
                    Number.isFinite(targetPosition.x) && Number.isFinite(targetPosition.y)),
                protectionCapturedRecipientCount: protectionCapture
                    ? protectionCapture.barriers.size : 0,
                animationState: animation ? String(animation.state || "") : "missing",
                animationSlot: animation && Number.isInteger(animation.skillSlot)
                    ? animation.skillSlot : null,
                sequenceId
            });
            return result;
        };

        const originalFrame = proto.onActorAnimationFrame;
        proto.onActorAnimationFrame = function(unit, state, frameNumber, skillSlot = 0) {
            if (typeof originalFrame === "function") {
                originalFrame.apply(this, arguments);
            }
            onAnimationFrame(this, unit, state, frameNumber, skillSlot);
            const sequences = this && this._ccBattleVfxSequences;
            lastAnimationFrame = Object.freeze({
                state: String(state || ""),
                frame: Number(frameNumber) || 0,
                skillSlot: Number(skillSlot) || 0,
                matchingSequenceCount: Array.isArray(sequences)
                    ? sequences.filter(sequence => sequence && sequence.unit === unit &&
                        sequence.slotIndex === Number(skillSlot)).length : 0,
                unitName: String(unit && unit.name || "")
            });
        };

        const originalAnimationComplete = proto.onActorAnimationComplete;
        proto.onActorAnimationComplete = function(unit, state) {
            if (typeof originalAnimationComplete === "function") {
                originalAnimationComplete.apply(this, arguments);
            }
            if (state === "skill") finishAnimationForUnit(this, unit, false);
        };

        const originalAnimationInterrupted = proto.onActorAnimationInterrupted;
        proto.onActorAnimationInterrupted = function(unit, previousState, nextState) {
            if (typeof originalAnimationInterrupted === "function") {
                originalAnimationInterrupted.apply(this, arguments);
            }
            if (previousState === "skill" && nextState !== "skill") {
                finishAnimationForUnit(this, unit, nextState !== "idle");
            }
        };

        const originalUpdate = proto.update;
        proto.update = function() {
            const result = originalUpdate.apply(this, arguments);
            updateSceneVfx(this);
            return result;
        };

        const originalTerminate = proto.terminate;
        if (typeof originalTerminate === "function") {
            proto.terminate = function() {
                for (const sequence of this._ccBattleVfxSequences || []) clearSequence(sequence);
                for (const sequence of this._ccBattleVfxBasicAttackSequences || []) {
                    clearSequence(sequence);
                }
                clearProtectionShells(this);
                if (this._ccBattleVfxLayer) removeSprite(this._ccBattleVfxLayer);
                this._ccBattleVfxSequences = [];
                this._ccBattleVfxBasicAttackSequences = [];
                this._ccBattleVfxProtectionShells = [];
                this._ccBattleVfxLayer = null;
                this._ccBattleVfxHost = null;
                return originalTerminate.apply(this, arguments);
            };
        }

        Object.defineProperty(proto, "_ccBattleVfxInstalled", {
            value: true, configurable: false, enumerable: false, writable: false
        });
        installed = true;
    }

    loadPresets();
    install();

    window.CC_BattleVFX = Object.freeze({
        version: VERSION,
        isReady() {
            return presetState === "ready" && installed;
        },
        getPreset(presetId) {
            return presetState === "ready" ? presets.get(String(presetId || "")) || null : null;
        },
        isBasicAttackVfxEnabled() {
            return isBasicAttackVfxEnabled();
        },
        playBasicAttackPreset(scene, unit, target, presetId) {
            return playBasicAttackPreset(scene, unit, target, presetId);
        },
        diagnostics(scene) {
            return Object.freeze({
                version: VERSION,
                installed,
                presetState,
                presetFile: PRESET_FILE,
                presetCount: presets.size,
                presetIds: Object.freeze(Array.from(presets.keys())),
                activeSequenceCount: scene && Array.isArray(scene._ccBattleVfxSequences)
                    ? scene._ccBattleVfxSequences.length : 0,
                activeBasicAttackSequenceCount:
                    scene && Array.isArray(scene._ccBattleVfxBasicAttackSequences)
                        ? scene._ccBattleVfxBasicAttackSequences.length : 0,
                activeProtectionShellCount:
                    scene && Array.isArray(scene._ccBattleVfxProtectionShells)
                        ? scene._ccBattleVfxProtectionShells.length : 0,
                lastProtectionShell,
                basicAttackVfxEnabled: isBasicAttackVfxEnabled(),
                textureReady: textureCacheReady,
                spriteSheets: Object.freeze(Array.from(spriteSheetBitmaps.entries()).map(([assetId, bitmap]) =>
                    Object.freeze({
                        assetId,
                        ready: !!(bitmap && typeof bitmap.isReady === "function" && bitmap.isReady()),
                        error: !!(bitmap && typeof bitmap.isError === "function" && bitmap.isError()),
                        width: Number(bitmap && bitmap.width) || 0,
                        height: Number(bitmap && bitmap.height) || 0
                    })
                )),
                lastActivation,
                lastAnimationFrame,
                lastGroundAura: lastGroundAura ? Object.freeze(Object.assign({}, lastGroundAura)) : null,
                issueCount: loadIssues.length,
                issues: Object.freeze(loadIssues.slice())
            });
        }
    });

    console.info("[" + PLUGIN_NAME + "] Installed v" + VERSION +
        "; shared preset engine=" + (installed ? "ready" : "unavailable") + ".");
})();
