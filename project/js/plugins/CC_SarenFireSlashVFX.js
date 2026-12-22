/*:
 * @target MZ
 * @plugindesc v0.1.0 Procedural fire slash, sparks and ground impact VFX for Saren (MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_SarenFireSlashVFX.js v0.1.0
 * ---------------------------------------------------------------------------
 * Visual-only VFX for Saren / Actor 2 / Skill ID 164 / Slot 1.
 *
 * - Adds a short orange flame gather behind Saren during the wind-up.
 * - Adds a tapered gold-white / orange slash arc at the target.
 * - Adds a flattened golden ground burst, embers and a soft dust cloud.
 * - Generates reusable Canvas textures at runtime; no extra image assets.
 *
 * TIMING (relative to successful skill activation, 60 update ticks / second)
 * - 0.40s: charge flame and ember trail begin.
 * - 1.20s: horizontal fiery slash.
 * - 1.60s: ground impact flare and outward particles.
 * - Effects fade naturally; nothing flashes the full screen.
 *
 * The add-on does not modify Actor atlases, damage, cooldown, Mana,
 * targeting, skill definitions or animation frame timing.
 *
 * LOAD ORDER
 * Append as optional plugin #20, after CC_LeaderSkill.js (#19).
 * Requires the existing CC_ActorAnimation and CC_DamagePopup layers.
 * Target engine: RPG Maker MZ 1.8.0.
 * ---------------------------------------------------------------------------
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_SarenFireSlashVFX";
    const VERSION = "0.1.0";
    const ACTOR_ID = 2;
    const SKILL_ID = 164;
    const SLOT_INDEX = 0;

    const CHARGE_AT_TICK = 24;
    const SLASH_AT_TICK = 72;
    const IMPACT_AT_TICK = 96;
    const MAX_SEQUENCE_TICKS = 156;

    const proto = window.Scene_CCPrototype && window.Scene_CCPrototype.prototype;
    let textureCache = null;
    let activationSequence = 0;
    let installed = false;

    function clamp(value, minimum, maximum) {
        return Math.max(minimum, Math.min(maximum, value));
    }

    function finite(value, fallback = 0) {
        const number = Number(value);
        return Number.isFinite(number) ? number : fallback;
    }

    function validEnemy(enemy) {
        return !!(enemy &&
            enemy.active !== false &&
            enemy.alive !== false &&
            enemy.isEntering !== true);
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

    function createSlashTexture() {
        return makeTexture(360, 150, (ctx, w, h) => {
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            const outer = ctx.createLinearGradient(0, h * 0.82, w, h * 0.18);
            outer.addColorStop(0, "rgba(255,92,10,0)");
            outer.addColorStop(0.18, "rgba(255,112,14,0.78)");
            outer.addColorStop(0.66, "rgba(255,158,23,0.95)");
            outer.addColorStop(1, "rgba(255,90,8,0)");

            ctx.shadowColor = "rgba(255,116,20,0.90)";
            ctx.shadowBlur = 24;
            ctx.strokeStyle = outer;
            ctx.lineWidth = 46;
            ctx.beginPath();
            ctx.moveTo(16, 112);
            ctx.bezierCurveTo(100, 18, 236, 6, 345, 39);
            ctx.stroke();

            const gold = ctx.createLinearGradient(0, h * 0.76, w, h * 0.15);
            gold.addColorStop(0, "rgba(255,176,33,0)");
            gold.addColorStop(0.28, "rgba(255,208,76,0.95)");
            gold.addColorStop(0.72, "rgba(255,240,156,0.98)");
            gold.addColorStop(1, "rgba(255,186,50,0)");
            ctx.shadowBlur = 13;
            ctx.strokeStyle = gold;
            ctx.lineWidth = 22;
            ctx.beginPath();
            ctx.moveTo(19, 108);
            ctx.bezierCurveTo(114, 35, 242, 18, 340, 40);
            ctx.stroke();

            ctx.shadowBlur = 4;
            ctx.strokeStyle = "rgba(255,255,220,0.96)";
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.moveTo(33, 102);
            ctx.bezierCurveTo(119, 49, 246, 27, 328, 42);
            ctx.stroke();
            ctx.shadowBlur = 0;

            const haze = ctx.createRadialGradient(w * 0.58, h * 0.42, 5, w * 0.58, h * 0.42, 132);
            haze.addColorStop(0, "rgba(255,210,94,0.30)");
            haze.addColorStop(1, "rgba(255,100,10,0)");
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
            const puffs = [
                [0.27, 0.63, 34], [0.48, 0.42, 40],
                [0.69, 0.59, 36], [0.85, 0.70, 23]
            ];
            for (const puff of puffs) {
                const x = w * puff[0];
                const y = h * puff[1];
                const radius = puff[2];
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
            slash: createSlashTexture(),
            groundBurst: createGroundBurstTexture(),
            dust: createDustTexture()
        };
        return textureCache;
    }

    function ensureVfxLayer(scene) {
        if (!scene || scene._ccSarenFireSlashVfxLayer) return;
        const layer = new Sprite();
        layer._ccSarenFireSlashVfxLayer = true;
        layer.interactive = false;
        layer.interactiveChildren = false;
        layer.buttonMode = false;

        const host = scene._ccDamagePopupLayer &&
            typeof scene._ccDamagePopupLayer.addChild === "function"
            ? scene._ccDamagePopupLayer : scene;
        host.addChild(layer);
        if (host === scene._ccDamagePopupLayer &&
            typeof host.setChildIndex === "function") {
            host.setChildIndex(layer, 0);
        }
        scene._ccSarenFireSlashVfxHost = host;
        scene._ccSarenFireSlashVfxLayer = layer;
        if (!Array.isArray(scene._ccSarenFireSlashVfxSequences)) {
            scene._ccSarenFireSlashVfxSequences = [];
        }
    }

    function removeSprite(sprite) {
        if (sprite && sprite.parent && typeof sprite.parent.removeChild === "function") {
            sprite.parent.removeChild(sprite);
        }
    }

    function clearSequence(sequence) {
        if (!sequence) return;
        removeSprite(sequence.plumeSprite);
        for (const entry of sequence.visuals || []) removeSprite(entry.sprite);
        for (const particle of sequence.particles || []) removeSprite(particle.sprite);
        sequence.plumeSprite = null;
        sequence.visuals = [];
        sequence.particles = [];
    }

    function unitPoint(unit) {
        return {
            x: finite(unit && unit.x, NaN),
            y: finite(unit && unit.y, NaN)
        };
    }

    function resolveTarget(scene, unit, chosenTarget) {
        if (validEnemy(chosenTarget)) return chosenTarget;
        if (scene && typeof scene.enemiesInPlayerRange === "function") {
            const candidates = scene.enemiesInPlayerRange(unit);
            if (Array.isArray(candidates)) {
                const target = candidates.find(validEnemy);
                if (target) return target;
            }
        }
        const enemies = scene && Array.isArray(scene._enemies) ? scene._enemies : [];
        let nearest = null;
        let distance = Infinity;
        for (const enemy of enemies) {
            if (!validEnemy(enemy)) continue;
            const dx = finite(enemy.x, NaN) - finite(unit && unit.x, NaN);
            const dy = finite(enemy.y, NaN) - finite(unit && unit.y, NaN);
            if (!Number.isFinite(dx) || !Number.isFinite(dy)) continue;
            const next = Math.hypot(dx, dy);
            if (next < distance) {
                distance = next;
                nearest = enemy;
            }
        }
        return nearest;
    }

    function makeSequence(scene, unit, target) {
        const source = unitPoint(unit);
        const targetPosition = unitPoint(target);
        if (!Number.isFinite(source.x) || !Number.isFinite(source.y) ||
            !Number.isFinite(targetPosition.x) || !Number.isFinite(targetPosition.y)) {
            return null;
        }
        const direction = targetPosition.x < source.x ? -1 : 1;
        return {
            id: ++activationSequence,
            unit,
            target,
            sourceX: source.x,
            sourceY: source.y,
            targetX: targetPosition.x,
            targetY: targetPosition.y,
            direction,
            age: 0,
            chargeStarted: false,
            chargeParticleIndex: 0,
            slashStarted: false,
            impactStarted: false,
            plumeSprite: null,
            visuals: [],
            particles: []
        };
    }

    function addSprite(scene, sequence, texture, x, y, kind, duration) {
        if (!scene._ccSarenFireSlashVfxLayer) return null;
        const sprite = new Sprite(texture);
        if (sprite.anchor && typeof sprite.anchor.set === "function") {
            sprite.anchor.set(0.5, 0.5);
        }
        sprite.x = x;
        sprite.y = y;
        sprite.opacity = 0;
        if (window.PIXI && PIXI.BLEND_MODES) {
            sprite.blendMode = PIXI.BLEND_MODES.ADD;
        }
        scene._ccSarenFireSlashVfxLayer.addChild(sprite);
        const entry = { sprite, kind, age: 0, duration };
        sequence.visuals.push(entry);
        return entry;
    }

    function addParticle(scene, sequence, x, y, vx, vy, life, scale, rotation) {
        const texture = textures().flame;
        const sprite = new Sprite(texture);
        if (sprite.anchor && typeof sprite.anchor.set === "function") {
            sprite.anchor.set(0.5, 0.5);
        }
        sprite.x = x;
        sprite.y = y;
        sprite.rotation = rotation || 0;
        sprite.scale.set(scale, scale);
        sprite.opacity = 220;
        if (window.PIXI && PIXI.BLEND_MODES) {
            sprite.blendMode = PIXI.BLEND_MODES.ADD;
        }
        scene._ccSarenFireSlashVfxLayer.addChild(sprite);
        sequence.particles.push({
            sprite,
            vx,
            vy,
            life,
            age: 0,
            baseScale: scale,
            rotationSpeed: (sequence.particles.length % 2 === 0 ? 1 : -1) * 0.025
        });
    }

    function startCharge(scene, sequence) {
        if (sequence.chargeStarted) return;
        sequence.chargeStarted = true;
        const source = unitPoint(sequence.unit);
        const x = source.x - sequence.direction * 34;
        const y = source.y - 43;
        const entry = addSprite(scene, sequence, textures().charge, x, y, "charge", 58);
        sequence.plumeSprite = entry ? entry.sprite : null;
    }

    function spawnChargeParticle(scene, sequence) {
        const source = unitPoint(sequence.unit);
        const index = sequence.chargeParticleIndex++;
        const back = 18 + (index % 5) * 8;
        const rise = 28 + (index % 4) * 10;
        const x = source.x - sequence.direction * back;
        const y = source.y - rise;
        const vx = sequence.direction * (0.48 + (index % 3) * 0.18);
        const vy = -0.64 - (index % 4) * 0.12;
        const scale = 0.22 + (index % 3) * 0.055;
        addParticle(scene, sequence, x, y, vx, vy, 24 + (index % 3) * 5,
            scale, sequence.direction * -0.18);
    }

    function startSlash(scene, sequence) {
        if (sequence.slashStarted) return;
        sequence.slashStarted = true;
        const source = unitPoint(sequence.unit);
        const target = validEnemy(sequence.target) ? unitPoint(sequence.target) : null;
        if (target && Number.isFinite(target.x) && Number.isFinite(target.y)) {
            sequence.targetX = target.x;
            sequence.targetY = target.y;
        }
        const dx = sequence.targetX - source.x;
        const dy = sequence.targetY - source.y;
        const x = source.x + dx * 0.58;
        const y = sequence.targetY - 36;
        const entry = addSprite(scene, sequence, textures().slash, x, y, "slash", 17);
        if (entry) {
            const distanceScale = clamp(Math.abs(dx) / 330, 0.56, 0.88);
            entry.sprite.scale.set(distanceScale * sequence.direction, 0.76);
            entry.sprite.rotation = Math.atan2(dy, Math.max(1, Math.abs(dx))) * 0.18;
        }
    }

    function startImpact(scene, sequence) {
        if (sequence.impactStarted) return;
        sequence.impactStarted = true;
        const target = validEnemy(sequence.target) ? unitPoint(sequence.target) : null;
        if (target && Number.isFinite(target.x) && Number.isFinite(target.y)) {
            sequence.targetX = target.x;
            sequence.targetY = target.y;
        }
        const x = sequence.targetX;
        const groundY = sequence.targetY + 5;

        const burst = addSprite(scene, sequence, textures().groundBurst,
            x, groundY, "groundBurst", 40);
        if (burst) burst.sprite.scale.set(0.34, 0.44);

        const dust = addSprite(scene, sequence, textures().dust,
            x, groundY - 6, "dust", 48);
        if (dust) dust.sprite.blendMode = PIXI.BLEND_MODES.NORMAL;

        const angles = [-2.82, -2.46, -2.10, -1.78, -1.40, -1.04, -0.70, -0.34];
        for (let i = 0; i < angles.length; i++) {
            const angle = angles[i];
            const speed = 1.0 + (i % 3) * 0.38;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * (1.35 + (i % 2) * 0.42);
            addParticle(scene, sequence, x, groundY - 5, vx, vy,
                26 + (i % 3) * 5, 0.20 + (i % 2) * 0.06, angle);
        }
    }

    function updateVisuals(sequence) {
        for (let i = sequence.visuals.length - 1; i >= 0; i--) {
            const entry = sequence.visuals[i];
            entry.age += 1;
            const progress = clamp(entry.age / entry.duration, 0, 1);
            const sprite = entry.sprite;
            if (!sprite) {
                sequence.visuals.splice(i, 1);
                continue;
            }

            if (entry.kind === "slash") {
                const envelope = Math.sin(Math.PI * progress);
                sprite.opacity = Math.round(238 * Math.pow(Math.max(0, envelope), 0.72));
                sprite.scale.x *= 1 + (entry.age === 1 ? 0 : 0);
                sprite.scale.y = 0.76 + 0.06 * progress;
            } else if (entry.kind === "groundBurst") {
                sprite.opacity = Math.round(220 * Math.pow(1 - progress, 1.28));
                sprite.scale.x = 0.34 + 1.06 * progress;
                sprite.scale.y = 0.44 + 0.34 * progress;
            } else if (entry.kind === "dust") {
                sprite.opacity = Math.round(118 * Math.pow(1 - progress, 1.45));
                sprite.scale.x = 0.62 + 0.85 * progress;
                sprite.scale.y = 0.58 + 0.52 * progress;
            }
            if (progress >= 1) {
                removeSprite(sprite);
                sequence.visuals.splice(i, 1);
            }
        }
    }

    function updateParticles(sequence) {
        for (let i = sequence.particles.length - 1; i >= 0; i--) {
            const particle = sequence.particles[i];
            particle.age += 1;
            const progress = clamp(particle.age / particle.life, 0, 1);
            const sprite = particle.sprite;
            sprite.x += particle.vx;
            sprite.y += particle.vy;
            particle.vy -= 0.012;
            sprite.rotation += particle.rotationSpeed;
            sprite.opacity = Math.round(218 * Math.pow(1 - progress, 1.25));
            const size = particle.baseScale * (1 - 0.30 * progress);
            sprite.scale.set(size, size);
            if (progress >= 1) {
                removeSprite(sprite);
                sequence.particles.splice(i, 1);
            }
        }
    }

    function updateSequence(scene, sequence) {
        sequence.age += 1;

        if (!sequence.chargeStarted && sequence.age >= CHARGE_AT_TICK) {
            startCharge(scene, sequence);
        }
        if (sequence.chargeStarted && !sequence.slashStarted &&
            sequence.age < SLASH_AT_TICK && sequence.age % 4 === 0) {
            spawnChargeParticle(scene, sequence);
        }
        if (!sequence.slashStarted && sequence.age >= SLASH_AT_TICK) {
            startSlash(scene, sequence);
        }
        if (!sequence.impactStarted && sequence.age >= IMPACT_AT_TICK) {
            startImpact(scene, sequence);
            removeSprite(sequence.plumeSprite);
            sequence.plumeSprite = null;
        }

        if (sequence.plumeSprite) {
            const source = unitPoint(sequence.unit);
            sequence.plumeSprite.x = source.x - sequence.direction * 34;
            sequence.plumeSprite.y = source.y - 43;
            const chargeProgress = clamp(
                (sequence.age - CHARGE_AT_TICK) / (SLASH_AT_TICK - CHARGE_AT_TICK), 0, 1);
            const fade = chargeProgress < 0.68 ? 1 : (1 - chargeProgress) / 0.32;
            sequence.plumeSprite.opacity = Math.round(148 * clamp(fade, 0, 1));
            const pulse = 0.92 + Math.sin(sequence.age * 0.28) * 0.07;
            sequence.plumeSprite.scale.set(pulse, pulse * 0.92);
            sequence.plumeSprite.rotation = -sequence.direction * 0.05;
        }

        updateVisuals(sequence);
        updateParticles(sequence);
        return sequence.age < MAX_SEQUENCE_TICKS ||
            !!sequence.plumeSprite || sequence.visuals.length > 0 ||
            sequence.particles.length > 0;
    }

    function isSarenFireSlash(scene, unit, slotIndex) {
        if (!unit || Number(unit.databaseActorId) !== ACTOR_ID ||
            Math.floor(Number(slotIndex)) !== SLOT_INDEX) return false;
        if (!scene || typeof scene.getSkillSlotConfig !== "function") return false;
        const config = scene.getSkillSlotConfig(unit, SLOT_INDEX);
        return !!(config && Number(config.skillId) === SKILL_ID);
    }

    function install() {
        if (!proto || proto._ccSarenFireSlashVfxInstalled) {
            return;
        }
        if (typeof proto.activateSkill !== "function" || typeof proto.update !== "function") {
            console.warn("[" + PLUGIN_NAME + "] Scene hooks are unavailable; VFX not installed.");
            return;
        }

        const originalCreate = proto.create;
        if (typeof originalCreate === "function") {
            proto.create = function() {
                originalCreate.call(this);
                ensureVfxLayer(this);
                if (!Array.isArray(this._ccSarenFireSlashVfxSequences)) {
                    this._ccSarenFireSlashVfxSequences = [];
                }
            };
        }

        const originalActivateSkill = proto.activateSkill;
        proto.activateSkill = function(unit, chosenTarget = null, slotIndex = 0) {
            const visualTarget = isSarenFireSlash(this, unit, slotIndex)
                ? resolveTarget(this, unit, chosenTarget) : null;
            const result = originalActivateSkill.call(this, unit, chosenTarget, slotIndex);

            if (result && visualTarget) {
                const animation = unit && unit._ccActorAnimation;
                if (animation && animation.state === "skill" &&
                    Number(animation.skillSlot) === SLOT_INDEX) {
                    ensureVfxLayer(this);
                    const sequence = makeSequence(this, unit, visualTarget);
                    if (sequence) {
                        if (!Array.isArray(this._ccSarenFireSlashVfxSequences)) {
                            this._ccSarenFireSlashVfxSequences = [];
                        }
                        this._ccSarenFireSlashVfxSequences.push(sequence);
                    }
                }
            }
            return result;
        };

        const originalUpdate = proto.update;
        proto.update = function() {
            originalUpdate.call(this);
            if (!Array.isArray(this._ccSarenFireSlashVfxSequences) ||
                this._ccSarenFireSlashVfxSequences.length === 0) return;

            ensureVfxLayer(this);
            if (this._result) {
                for (const sequence of this._ccSarenFireSlashVfxSequences) {
                    clearSequence(sequence);
                }
                this._ccSarenFireSlashVfxSequences.length = 0;
                return;
            }

            for (let i = this._ccSarenFireSlashVfxSequences.length - 1; i >= 0; i--) {
                const sequence = this._ccSarenFireSlashVfxSequences[i];
                if (!updateSequence(this, sequence)) {
                    clearSequence(sequence);
                    this._ccSarenFireSlashVfxSequences.splice(i, 1);
                }
            }
        };

        const originalTerminate = proto.terminate;
        if (typeof originalTerminate === "function") {
            proto.terminate = function() {
                for (const sequence of this._ccSarenFireSlashVfxSequences || []) {
                    clearSequence(sequence);
                }
                if (this._ccSarenFireSlashVfxLayer) {
                    removeSprite(this._ccSarenFireSlashVfxLayer);
                }
                this._ccSarenFireSlashVfxSequences = [];
                this._ccSarenFireSlashVfxLayer = null;
                this._ccSarenFireSlashVfxHost = null;
                originalTerminate.call(this);
            };
        }

        proto._ccSarenFireSlashVfxInstalled = true;
        installed = true;
    }

    install();

    window.CC_SarenFireSlashVFX = Object.freeze({
        version: VERSION,
        diagnostics() {
            return Object.freeze({
                version: VERSION,
                installed,
                actorId: ACTOR_ID,
                skillId: SKILL_ID,
                slotIndex: SLOT_INDEX,
                chargeStartSeconds: CHARGE_AT_TICK / 60,
                slashStartSeconds: SLASH_AT_TICK / 60,
                impactStartSeconds: IMPACT_AT_TICK / 60,
                textureReady: !!textureCache
            });
        }
    });

    console.info("[" + PLUGIN_NAME + "] Installed v" + VERSION +
        ". Visual-only Fiery Slash effects are bound to Saren / Skill 164 / Slot 1.");
})();
