/*:
 * @target MZ
 * @plugindesc v0.4.0 Spritesheet-based actor skill VFX (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_BattleVFX.js v0.4.0
 * ---------------------------------------------------------------------------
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
 * Supported reusable components in v0.2:
 *   flameGather, slashArc, spriteSheet, groundBurst
 *
 * Preset events:
 *   start  - starts a persistent component (flameGather)
 *   stop   - stops a persistent component and fades it out
 *   play   - plays a one-shot component (slashArc / groundBurst)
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
    const VERSION = "0.4.0";
    const PRESET_FILE = "data/CC_BattleVFXPresets.json";
    const MAX_ACTIVE_SEQUENCES = 8;
    const MAX_PARTICLES_PER_SEQUENCE = 80;

    // Explicit asset allow-list: preset data selects a known sheet ID, never an
    // arbitrary filesystem path. This sheet is 6 x 3 cells at 512px per cell.
    const SPRITE_SHEET_ASSETS = Object.freeze({
        fire_slash: Object.freeze({
            url: "img/skill-effects/fire_slash.png",
            columns: 6,
            rows: 3,
            frameCount: 18,
            cellWidth: 512,
            cellHeight: 512
        })
    });
    const spriteSheetBitmaps = new Map();

    const proto = window.Scene_CCPrototype && window.Scene_CCPrototype.prototype;
    let presetState = "loading";
    let presetPayload = null;
    let presets = new Map();
    let loadIssues = [];
    let textureCache = null;
    let activationSequence = 0;
    let installed = false;
    const warnedPresets = new Set();
    let lastActivation = null;
    let lastAnimationFrame = null;

    const COMPONENT_TYPES = ["flameGather", "slashArc", "groundBurst", "spriteSheet"];
    const ANCHORS = ["source", "target", "between"];
    const EVENT_ACTIONS = ["start", "stop", "play"];

    function clamp(value, minimum, maximum) {
        return Math.max(minimum, Math.min(maximum, value));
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
        if (component.type === "flameGather" && component.anchor !== "source") {
            throw new Error("flameGather component " + id + " must use source anchor.");
        }
        if (component.type === "slashArc" && !["source", "between", "target"].includes(component.anchor)) {
            throw new Error("slashArc component " + id + " must use source, between, or target anchor.");
        }
        if (component.type === "groundBurst" && component.anchor !== "target") {
            throw new Error("groundBurst component " + id + " must use target anchor.");
        }
        if (component.type === "spriteSheet" && component.anchor !== "source") {
            throw new Error("spriteSheet component " + id + " must use source anchor.");
        }
        if (component.type === "spriteSheet" &&
            (typeof component.asset !== "string" ||
                !Object.prototype.hasOwnProperty.call(SPRITE_SHEET_ASSETS, component.asset))) {
            throw new Error("spriteSheet component " + id + " references an unsupported asset.");
        }

        const numericRanges = {
            offsetX: [-500, 500], offsetY: [-500, 500],
            scale: [0.05, 4], scaleY: [0.05, 4],
            durationTicks: [1, 600], dustDurationTicks: [1, 600],
            emitEveryTicks: [1, 60], particleCount: [0, 32],
            particleScale: [0.05, 1], particleLifeTicks: [1, 180],
            minDistanceScale: [0.1, 2], maxDistanceScale: [0.1, 2],
            referenceDistancePx: [10, 2000],
            scaleX: [0.1, 3], opacity: [0.05, 1], glowIntensity: [0, 2],
            trailOpacity: [0, 1],
            upperTipBend: [0, 1], lowerTipBend: [0, 1], tipClosure: [0, 0.8],
            sweepAngleDeg: [-35, 35], sweepDistanceScale: [0.1, 1.5],
            trailEmitEveryTicks: [1, 60], trailParticleScale: [0.05, 1],
            trailParticleLifeTicks: [1, 180],
            initialScaleX: [0.05, 4], initialScaleY: [0.05, 4],
            finalScaleX: [0.05, 5], finalScaleY: [0.05, 5],
            fadeTicks: [1, 120]
        };
        for (const key of Object.keys(numericRanges)) {
            if (component[key] === undefined) continue;
            const value = Number(component[key]);
            const range = numericRanges[key];
            if (!Number.isFinite(value) || value < range[0] || value > range[1] ||
                (key.endsWith("Ticks") || key === "particleCount" || key === "emitEveryTicks"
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
            if ((event.action === "start" || event.action === "stop") && type !== "flameGather") {
                throw new Error("Preset " + presetId +
                    " start / stop events may only target flameGather components.");
            }
            if (event.action === "play" && type === "flameGather") {
                throw new Error("Preset " + presetId +
                    " must use start / stop for flameGather components.");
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

    function textures() {
        if (textureCache) return textureCache;
        textureCache = {
            flame: createFlameTexture(),
            charge: createChargeTexture(),
            groundBurst: createGroundBurstTexture(),
            dust: createDustTexture()
        };
        return textureCache;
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

    function addParticle(scene, sequence, x, y, vx, vy, life, scale, rotation, alpha) {
        if (sequence.particles.length >= MAX_PARTICLES_PER_SEQUENCE) return;
        const layer = ensureVfxLayer(scene);
        if (!layer) return;
        const sprite = new PIXI.Sprite(textures().flame);
        if (sprite.anchor && typeof sprite.anchor.set === "function") sprite.anchor.set(0.5, 0.5);
        sprite.x = x;
        sprite.y = y;
        sprite.rotation = rotation || 0;
        sprite.scale.set(scale, scale);
        const baseAlpha = clamp(finite(alpha, 218 / 255), 0, 1);
        sprite.alpha = baseAlpha;
        if (window.PIXI && PIXI.BLEND_MODES) sprite.blendMode = PIXI.BLEND_MODES.ADD;
        layer.addChild(sprite);
        sequence.particles.push({
            sprite, vx, vy, life, age: 0, baseScale: scale, baseAlpha,
            rotationSpeed: (sequence.particles.length % 2 === 0 ? 1 : -1) * 0.025
        });
    }

    function unitPoint(unit) {
        return {
            x: finite(unit && unit.x, NaN),
            y: finite(unit && unit.y, NaN)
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
                "Fire Slash sprite sheet is unavailable; this VFX instance was skipped.");
            return;
        }
        if (typeof bitmap.isError === "function" && bitmap.isError()) {
            reportIssue("spritesheet-failed",
                "Sprite sheet failed to load: " + asset.url);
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
        const source = anchorPoint(sequence, "source");
        const direction = sequence.direction < 0 ? -1 : 1;
        const offsetX = finite(config.offsetX, 92);
        const offsetY = finite(config.offsetY, -15);
        const duration = Math.max(1, Math.floor(finite(config.durationTicks, 30)));
        const entry = addBitmapSprite(
            scene, sequence, bitmap,
            source.x + offsetX * direction,
            source.y + offsetY,
            "spriteSheet", duration, config, asset.cellWidth, asset.cellHeight
        );
        if (!entry) return;

        const scaleX = clamp(finite(config.scaleX, 0.62), 0.1, 3);
        const scaleY = clamp(finite(config.scaleY, 0.62), 0.1, 3);
        const angle = clamp(finite(config.sweepAngleDeg, 0), -35, 35) *
            Math.PI / 180 * direction;
        entry.sheet = {
            asset,
            direction,
            offsetX,
            offsetY,
            scaleX,
            scaleY,
            angle,
            opacity: clamp(finite(config.opacity, 1), 0.05, 1),
            currentFrame: -1
        };
        entry.sprite.scale.set(scaleX * direction, scaleY);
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
        const burst = addSprite(scene, sequence, textures().groundBurst,
            point.x, groundY, "groundBurst", finite(config.durationTicks, 40), config);
        if (burst) {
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
            addParticle(scene, sequence, point.x, groundY - 5, vx, vy,
                finite(config.particleLifeTicks, 30),
                finite(config.particleScale, 0.24), angle);
        }
    }

    function fireEvent(scene, sequence, event) {
        const config = sequence.preset.components[event.component];
        if (!config) return;
        if (event.action === "start" && config.type === "flameGather") {
            startFlameGather(scene, sequence, event.component, config);
        } else if (event.action === "stop") {
            stopFlameGather(sequence, event.component);
        } else if (event.action === "play") {
            if (config.type === "slashArc") playSlashArc(scene, sequence, config);
            else if (config.type === "spriteSheet") playSpriteSheet(scene, sequence, config);
            else if (config.type === "groundBurst") playGroundBurst(scene, sequence, config);
        }
        sequence.eventsFired++;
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
            const emitInterval = Math.max(1, Math.floor(finite(config.emitEveryTicks, 4)));
            if (!loop.stopped && loop.age % emitInterval === 0) {
                const index = loop.particleIndex++;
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
            if (loop.stopped) {
                loop.fadeAge++;
                const fadeTicks = Math.max(1, Math.floor(finite(config.fadeTicks, 12)));
                loop.sprite.alpha = (150 / 255) * (1 - clamp(loop.fadeAge / fadeTicks, 0, 1));
                if (loop.fadeAge >= fadeTicks) {
                    removeSprite(loop.sprite);
                    sequence.loops.delete(componentId);
                    const loopEntry = sequence.loopVisualEntries.get(componentId);
                    if (loopEntry) {
                        const visualIndex = sequence.visuals.indexOf(loopEntry);
                        if (visualIndex >= 0) sequence.visuals.splice(visualIndex, 1);
                    }
                    sequence.loopVisualEntries.delete(componentId);
                }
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
            if (entry.kind === "chargeLoop") continue;
            entry.age++;
            const progress = clamp(entry.age / entry.duration, 0, 1);
            const sprite = entry.sprite;
            if (!sprite) {
                sequence.visuals.splice(i, 1);
                continue;
            }
            if (entry.kind === "spriteSheet") {
                const sheet = entry.sheet;
                if (sheet && typeof sprite.setFrame === "function") {
                    // The animation event fires after completed skill frame 16.
                    // 30 scene ticks span visible skill frames 17–26 at 20 FPS.
                    // Play all 18 atlas cells in order over that 0.5-second window.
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
                    const source = unitPoint(sequence.unit);
                    if (Number.isFinite(source.x) && Number.isFinite(source.y)) {
                        sprite.x = source.x + sheet.offsetX * sheet.direction;
                        sprite.y = source.y + sheet.offsetY;
                    }
                    const fadeIn = clamp(entry.age / 2, 0, 1);
                    const fadeOut = clamp(
                        (entry.duration - entry.age + 1) / 4, 0, 1
                    );
                    sprite.alpha = (244 / 255) * sheet.opacity * fadeIn * fadeOut;
                    sprite.scale.set(sheet.scaleX * sheet.direction, sheet.scaleY);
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
            const progress = clamp(particle.age / particle.life, 0, 1);
            const sprite = particle.sprite;
            sprite.x += particle.vx;
            sprite.y += particle.vy;
            particle.vy -= 0.012;
            sprite.rotation += particle.rotationSpeed;
            sprite.alpha = finite(particle.baseAlpha, 218 / 255) * Math.pow(1 - progress, 1.25);
            const size = particle.baseScale * (1 - 0.30 * progress);
            sprite.scale.set(size, size);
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
        return sequence.loops.size > 0 || sequence.visuals.length > 0 ||
            sequence.particles.length > 0 || !sequence.animationFinished;
    }

    function clearSequence(sequence) {
        if (!sequence) return;
        for (const loop of sequence.loops.values()) removeSprite(loop.sprite);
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
                if (event.frame === frame) fireEvent(scene, sequence, event);
            }
        }
    }

    function finishAnimationForUnit(scene, unit, interrupted) {
        const list = scene && scene._ccBattleVfxSequences;
        if (!Array.isArray(list)) return;
        for (const sequence of list) {
            if (!sequence || sequence.unit !== unit) continue;
            sequence.animationFinished = true;
            if (interrupted) sequence.cancelled = true;
            stopAllLoops(sequence);
        }
    }

    function updateSceneVfx(scene) {
        const list = scene && scene._ccBattleVfxSequences;
        if (!Array.isArray(list) || list.length === 0) return;
        ensureVfxLayer(scene);
        if (scene._result) {
            for (const sequence of list) clearSequence(sequence);
            list.length = 0;
            return;
        }
        for (let i = list.length - 1; i >= 0; i--) {
            const sequence = list[i];
            if (!updateSequence(scene, sequence)) {
                clearSequence(sequence);
                list.splice(i, 1);
            }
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
            };
        }

        const originalActivateSkill = proto.activateSkill;
        proto.activateSkill = function(unit, chosenTarget = null, slotIndex = 0) {
            const config = unit && typeof this.getSkillSlotConfig === "function"
                ? this.getSkillSlotConfig(unit, slotIndex) : null;
            const presentationResolution = resolvePresentation(config);
            const presentation = presentationResolution.presentation;
            const presetId = String(presentation && presentation.vfxPreset || "").trim();
            const targetConfig = targetConfigForPresentation(config, presentationResolution);
            let target = presetId ? resolveTarget(this, unit, chosenTarget, targetConfig) : null;
            const result = originalActivateSkill.apply(this, arguments);
            let outcome = !result ? "activation-rejected" : "no-preset";
            let sequenceId = 0;
            let presetAvailable = false;
            if (result && presetId) {
                // The target may be selected or locked by the activation path.
                // Re-resolve after success if the outer wrapper could not see it
                // before activation.
                if (!target) target = resolveTarget(this, unit, chosenTarget, targetConfig);
                const preset = presetState === "ready" ? presets.get(presetId) : null;
                presetAvailable = !!preset;
                if (!preset) {
                    outcome = "preset-unavailable";
                    warnUnknownPreset(presetId);
                } else {
                    const sequence = resolvePresetSequence(
                        this, unit, target, targetConfig, presetId, preset, slotIndex
                    );
                    if (sequence) {
                        ensureVfxLayer(this);
                        if (!Array.isArray(this._ccBattleVfxSequences)) this._ccBattleVfxSequences = [];
                        while (this._ccBattleVfxSequences.length >= MAX_ACTIVE_SEQUENCES) {
                            const oldest = this._ccBattleVfxSequences.shift();
                            clearSequence(oldest);
                        }
                        this._ccBattleVfxSequences.push(sequence);
                        sequenceId = sequence.id;
                        outcome = "sequence-created";
                    } else {
                        outcome = "sequence-rejected-target-or-position";
                        reportIssue("sequence-start-rejected",
                            "Skill " + (Number(config && config.skillId) || 0) +
                            " requested preset " + presetId +
                            " but its target or battlefield coordinates were unavailable.");
                    }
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
                presentationSource: presentationResolution.source,
                presetAvailable,
                targetResolved: !!target,
                sourcePositionValid: Number.isFinite(source.x) && Number.isFinite(source.y),
                targetPositionValid: !target || (!!targetPosition &&
                    Number.isFinite(targetPosition.x) && Number.isFinite(targetPosition.y)),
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
                if (this._ccBattleVfxLayer) removeSprite(this._ccBattleVfxLayer);
                this._ccBattleVfxSequences = [];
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
                textureReady: !!textureCache,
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
                issueCount: loadIssues.length,
                issues: Object.freeze(loadIssues.slice())
            });
        }
    });

    console.info("[" + PLUGIN_NAME + "] Installed v" + VERSION +
        "; shared preset engine=" + (installed ? "ready" : "unavailable") + ".");
})();
