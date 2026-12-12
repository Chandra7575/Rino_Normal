/*:
 * @target MZ
 * @plugindesc v0.2.0 Stable-anchor animated Archer battler overlay for CC_Prototype (MZ 1.8.0).
 * @author OpenAI
 *
 * @param Enabled
 * @text Enable Animated Actor
 * @type boolean
 * @default true
 *
 * @param FlipHorizontally
 * @text Flip Horizontally
 * @type boolean
 * @default true
 * @desc Flip the extracted character frames to face the enemy side.
 *
 * @help
 * CC_ActorAnimation.js v0.2.0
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
 * Copy the PNG files from project/img/actor-animations/ into the existing
 * game's img/actor-animations/ folder. Keep the filenames unchanged.
 *
 * DEFAULT ACTION MAPPING (12 frames each)
 *   Idle:   101161_101161_0_97_000..011
 *   Walk:   101161_101161_0_66_000..011
 *   Attack: 101161_101161_0_125_000..011
 *   Skill:  101161_101161_1_291_000..011
 *   Damage: 101161_101161_0_41_000..011
 *   Death:  101161_101161_0_116_000..011
 *
 * The add-on draws the animated figure centered on the actor's battlefield
 * anchor. Ally name, HP, status and skill controls are presented in the bottom
 * party panel; the transparent battlefield anchor preserves movement, collision,
 * targeting, damage popups, buff/debuff indicators and plugin load order.
 * Normal attacks and skills use short one-shot animations; idle and walk loop.
 * A defeated actor holds the final death frame until the battle scene closes.
 *
 * The supplied PNG frames are 540x640. Alpha-trimmed crops preserve the
 * original shared canvas center-bottom anchor, preventing horizontal drift
 * from asymmetric weapons/poses and vertical baseline shifts between frames.
 * Frames are loaded through MZ's standard ImageManager and Sprite APIs. No
 * third-party libraries or newer MZ APIs are required.
 *
 * This optional add-on targets the battle unit whose className is ARCHER
 * (Gale's slot). The configured ActorId is used only if className is missing.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_ActorAnimation";
    const params = PluginManager.parameters(PLUGIN_NAME);
    const ENABLED = String(params.Enabled ?? "true").toLowerCase() !== "false";
    // The core battle unit always carries its className. The ARCHER role is
    // Gale's slot, so no saved Plugin Manager ActorId can redirect this add-on.
    function targetActorId() {
        const bridge = window.CC_DatabaseBridge;
        const archerId = bridge && bridge.actorIds ? Number(bridge.actorIds.ARCHER) : 0;
        return Number.isInteger(archerId) && archerId > 0 ? archerId : 3;
    }
    const FLIP_HORIZONTALLY = String(params.FlipHorizontally ?? "true").toLowerCase() !== "false";

    const ASSET_FOLDER = "img/actor-animations/";
    const FRAME_COUNT = 12;
    // Source PNGs contain large transparent margins. Frames are alpha-trimmed
    // before drawing, then the visible character is fitted into this larger box.
    const ART_WIDTH = 172;
    const ART_HEIGHT = 150;
    const ART_OFFSET_X = 0;
    const ART_BOTTOM_OFFSET = 36;
    const BACKDROP_WIDTH = 92;
    const BACKDROP_HEIGHT = 112;
    const BACKDROP_COLOR = "#142635";
    const FRAME_BOUNDS_CACHE = new Map();

    const ANIMATIONS = Object.freeze({
        idle:   Object.freeze({ base: "101161_101161_0_97",  fps: 8,  loop: true }),
        walk:   Object.freeze({ base: "101161_101161_0_66",  fps: 12, loop: true }),
        attack: Object.freeze({ base: "101161_101161_0_125", fps: 16, loop: false }),
        skill:  Object.freeze({ base: "101161_101161_1_291", fps: 14, loop: false }),
        damage: Object.freeze({ base: "101161_101161_0_41",  fps: 16, loop: false }),
        death:  Object.freeze({ base: "101161_101161_0_116", fps: 12, loop: false })
    });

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

    function isTargetActor(unit) {
        return !!unit && String(unit.className || "").trim().toUpperCase() === "ARCHER";
    }

    function frameBitmapName(state, frame) {
        const definition = ANIMATIONS[state] || ANIMATIONS.idle;
        return `${definition.base}_${String(frame).padStart(3, "0")}`;
    }

    function getFrameBounds(source) {
        if (!source || !(source.width > 0) || !(source.height > 0)) {
            return { x: 0, y: 0, width: 540, height: 640 };
        }
        try {
            const context = source.context || source._context ||
                (source._canvas && source._canvas.getContext ? source._canvas.getContext("2d") : null);
            if (!context || typeof context.getImageData !== "function") {
                return { x: 0, y: 0, width: source.width, height: source.height };
            }
            const width = Math.floor(source.width);
            const height = Math.floor(source.height);
            const pixels = context.getImageData(0, 0, width, height).data;
            let minX = width, minY = height, maxX = -1, maxY = -1;
            // Scan every second pixel; the 5px safety margin below restores
            // the small edge detail while keeping the first-use cost low.
            for (let y = 0; y < height; y += 2) {
                for (let x = 0; x < width; x += 2) {
                    if (pixels[(y * width + x) * 4 + 3] > 8) {
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }
            if (maxX < minX || maxY < minY) {
                return { x: 0, y: 0, width, height };
            }
            const padding = 5;
            minX = Math.max(0, minX - padding);
            minY = Math.max(0, minY - padding);
            maxX = Math.min(width - 1, maxX + padding);
            maxY = Math.min(height - 1, maxY + padding);
            return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
        } catch (error) {
            console.warn(`[${PLUGIN_NAME}] Could not inspect transparent frame margins; using full frame.`, error);
            return { x: 0, y: 0, width: source.width, height: source.height };
        }
    }

    function loadFrameBounds(bitmapName, callback) {
        // Do not assign an unloaded Bitmap to the live Sprite. In MZ, changing
        // Sprite.bitmap resets its frame to the full image when the load event
        // fires; assigning it before setFrame() can briefly flash the uncropped
        // canvas. Keep the previous frame visible until the next one is ready.
        const source = ImageManager.loadBitmap(ASSET_FOLDER, bitmapName);
        const finish = () => {
            let bounds = FRAME_BOUNDS_CACHE.get(bitmapName);
            if (!bounds) {
                bounds = getFrameBounds(source);
                FRAME_BOUNDS_CACHE.set(bitmapName, bounds);
            }
            callback(source, bounds);
        };
        if (source && typeof source.isReady === "function" && source.isReady()) finish();
        else if (source && typeof source.addLoadListener === "function") source.addLoadListener(finish);
        else callback(source, { x: 0, y: 0, width: 540, height: 640 });
    }

    function removeChildIfAttached(scene, child) {
        if (child && child.parent && scene && typeof scene.removeChild === "function") {
            scene.removeChild(child);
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
        let cardIndex = scene.children.indexOf(card);
        if (cardIndex < 0) return;
        scene.addChildAt(animation.backdrop, Math.min(cardIndex + 1, scene.children.length));
        cardIndex = scene.children.indexOf(card);
        scene.addChildAt(animation.art, Math.min(cardIndex + 2, scene.children.length));
    }

    function createAnimation(scene, unit) {
        if (!isTargetActor(unit) || !unit.sprite || !scene) return null;
        if (unit._ccActorAnimation) return unit._ccActorAnimation;

        const backdropBitmap = new Bitmap(BACKDROP_WIDTH, BACKDROP_HEIGHT);
        backdropBitmap.fillRect(0, 0, BACKDROP_WIDTH, BACKDROP_HEIGHT, BACKDROP_COLOR);
        const backdrop = new Sprite(backdropBitmap);
        if (backdrop.anchor && typeof backdrop.anchor.set === "function") {
            backdrop.anchor.set(0.5, 0.5);
        }
        backdrop._ccActorAnimationBackdrop = true;

        const art = new Sprite(ImageManager.loadBitmap(ASSET_FOLDER, frameBitmapName("idle", 0)));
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
            backdrop,
            art,
            state: "idle",
            frame: 0,
            ticks: 0,
            loop: true,
            finished: false,
            lastX: Number(unit.sprite.x) || 0,
            lastY: Number(unit.sprite.y) || 0,
            scaleX,
            scaleY
        };
        unit._ccActorAnimation = animation;
        // Trim the initial idle frame too; otherwise frame 000 briefly appears
        // at the old full-canvas size until the first animation tick.
        applyAnimationFrame(unit, animation);
        return animation;
    }

    function syncAnimationPosition(unit, animation) {
        if (!animation) return;
        const card = unit && unit.sprite;
        if (card) {
            animation.lastX = Number(card.x) || 0;
            animation.lastY = Number(card.y) || 0;
            // Keep the battler at its configured visual size even when the
            // underlying 112px card is horizontally compressed for the grid.
            animation.scaleX = 1;
            animation.scaleY = 1;
        }

        const sx = Math.max(0.01, animation.scaleX || 1);
        const sy = Math.max(0.01, animation.scaleY || 1);
        const x = animation.lastX + ART_OFFSET_X;
        const y = animation.lastY;

        animation.backdrop.x = x;
        animation.backdrop.y = y;
        animation.backdrop.scale.x = sx;
        animation.backdrop.scale.y = sy;

        const bitmap = animation.art.bitmap;
        const bounds = animation.frameBounds || {
            x: 0,
            y: 0,
            width: bitmap && Number(bitmap.width) > 0 ? Number(bitmap.width) : 540,
            height: bitmap && Number(bitmap.height) > 0 ? Number(bitmap.height) : 640
        };
        const sourceWidth = bitmap && Number(bitmap.width) > 0 ? Number(bitmap.width) : 540;
        const sourceHeight = bitmap && Number(bitmap.height) > 0 ? Number(bitmap.height) : 640;
        const frameScale = Math.min(
            ART_WIDTH / Math.max(1, bounds.width),
            ART_HEIGHT / Math.max(1, bounds.height)
        );

        // Alpha trimming changes the crop's center and bottom from frame to
        // frame. Restore the original 540x640 canvas center-bottom anchor:
        // - horizontal compensation is mirrored with the sprite's facing;
        // - vertical compensation keeps the original canvas bottom on one line.
        // This is what keeps Rino centered even when a bow/pose makes the
        // transparent crop asymmetric.
        const cropCenterOffsetX =
            (bounds.x + bounds.width * 0.5 - sourceWidth * 0.5) * frameScale;
        const cropBottomOffsetY =
            (bounds.y + bounds.height - sourceHeight) * frameScale;
        animation.art.x = x + (FLIP_HORIZONTALLY ? -cropCenterOffsetX : cropCenterOffsetX);
        animation.art.y = y + ART_BOTTOM_OFFSET + cropBottomOffsetY;
        animation.art.scale.x = FLIP_HORIZONTALLY ? -frameScale : frameScale;
        animation.art.scale.y = frameScale;

        const opacity = card && Number.isFinite(Number(card.opacity)) ? Number(card.opacity) : 255;
        animation.backdrop.opacity = unit && unit.alive ? opacity : 0;
        animation.art.opacity = 255;
    }

    function applyAnimationFrame(unit, animation) {
        if (!animation) return;
        const bitmapName = frameBitmapName(animation.state, animation.frame);
        loadFrameBounds(bitmapName, (source, bounds) => {
            const current = unit && unit._ccActorAnimation;
            if (!current || current !== animation ||
                frameBitmapName(current.state, current.frame) !== bitmapName) return;

            // Sprite.bitmap may synchronously reset its frame when the loaded
            // Bitmap is assigned. Set the cropped frame immediately afterwards,
            // before the renderer gets another frame to draw.
            animation.art.bitmap = source;
            animation.frameBounds = bounds;
            if (typeof animation.art.setFrame === "function") {
                animation.art.setFrame(bounds.x, bounds.y, bounds.width, bounds.height);
            }
            syncAnimationPosition(unit, animation);

            // Warm one frame ahead. ImageManager caches it, so the next animation
            // tick is less likely to wait on disk/network decoding.
            const definition = ANIMATIONS[animation.state] || ANIMATIONS.idle;
            let nextFrame = animation.frame + 1;
            if (nextFrame >= FRAME_COUNT) nextFrame = definition.loop ? 0 : -1;
            if (nextFrame >= 0) {
                ImageManager.loadBitmap(ASSET_FOLDER, frameBitmapName(animation.state, nextFrame));
            }
        });
    }

    function setAnimation(unit, state, forceRestart = false) {
        const animation = unit && unit._ccActorAnimation;
        const definition = ANIMATIONS[state];
        if (!animation || !definition) return;
        if (animation.state === "death" && state !== "death") return;
        if (!forceRestart && animation.state === state && animation.loop === definition.loop) return;

        animation.state = state;
        animation.frame = 0;
        animation.ticks = 0;
        animation.loop = definition.loop;
        animation.finished = false;
        applyAnimationFrame(unit, animation);
    }

    function playAction(unit, state) {
        if (!isTargetActor(unit) || !ANIMATIONS[state]) return;
        if (!unit._ccActorAnimation) return;
        const animation = unit._ccActorAnimation;
        if (animation.state === "death") return;
        if (animation.state === "skill" && state === "attack") return;
        setAnimation(unit, state, true);
    }

    function stepAnimation(unit, animation) {
        if (!animation || animation.finished) return;
        const definition = ANIMATIONS[animation.state] || ANIMATIONS.idle;
        const ticksPerFrame = Math.max(1, Math.round(60 / definition.fps));
        animation.ticks += 1;
        if (animation.ticks < ticksPerFrame) return;

        animation.ticks = 0;
        animation.frame += 1;
        if (animation.frame >= FRAME_COUNT) {
            if (animation.loop) {
                animation.frame = 0;
            } else if (animation.state === "death") {
                animation.frame = FRAME_COUNT - 1;
                animation.finished = true;
            } else {
                setAnimation(unit, "idle");
                return;
            }
        }
        applyAnimationFrame(unit, animation);
    }

    proto.updateActorAnimations = function() {
        if (!ENABLED || !Array.isArray(this._players)) return;
        for (const unit of this._players) {
            if (!isTargetActor(unit)) continue;
            const animation = createAnimation(this, unit);
            if (!animation) continue;

            const previousX = animation.lastX;
            const previousY = animation.lastY;
            const card = unit.sprite;
            if (card) {
                syncAnimationPosition(unit, animation);
            }

            if (!unit.alive) {
                animation.backdrop.visible = false;
                animation.art.visible = animation.state === "death" || !animation.finished;
                if (animation.state !== "death") setAnimation(unit, "death", true);
            } else {
                animation.backdrop.visible = true;
                animation.art.visible = true;
                if (animation.loop) {
                    const moved = Math.abs(animation.lastX - previousX) > 0.15 ||
                        Math.abs(animation.lastY - previousY) > 0.15;
                    setAnimation(unit, moved ? "walk" : "idle");
                }
            }

            stepAnimation(unit, animation);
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

    const originalUpdatePlayerAttacks = proto.updatePlayerAttacks;
    if (typeof originalUpdatePlayerAttacks === "function") {
        proto.updatePlayerAttacks = function(dt) {
            const before = new Map();
            for (const unit of this._players || []) {
                before.set(unit, Number(unit.attackTimer) || 0);
            }
            const result = originalUpdatePlayerAttacks.apply(this, arguments);
            const delta = Math.max(0, Number(dt) || 0);
            for (const unit of this._players || []) {
                if (!unit.alive || !isTargetActor(unit)) continue;
                const oldTimer = before.get(unit);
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
        proto.activateSkill = function(unit) {
            const result = originalActivateSkill.apply(this, arguments);
            if (result) playAction(unit, "skill");
            return result;
        };
    }

    const originalDamagePlayer = proto.damagePlayer;
    if (typeof originalDamagePlayer === "function") {
        proto.damagePlayer = function(unit) {
            const wasAlive = !!(unit && unit.alive);
            const oldHp = unit ? Number(unit.hp) || 0 : 0;
            const result = originalDamagePlayer.apply(this, arguments);
            if (wasAlive && unit && (Number(unit.hp) || 0) < oldHp && isTargetActor(unit)) {
                if (!unit._ccActorAnimation && unit.sprite) createAnimation(this, unit);
                playAction(unit, unit.alive ? "damage" : "death");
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
                removeChildIfAttached(this, animation.backdrop);
                removeChildIfAttached(this, animation.art);
                delete unit._ccActorAnimation;
            }
            return originalTerminate.apply(this, arguments);
        };
    }

    window.CC_ActorAnimation = Object.freeze({
        version: "0.1.9",
        actorId: targetActorId(),
        actorClass: "ARCHER",
        enabled: ENABLED,
        play(unit, state) {
            if (!unit || !ANIMATIONS[state]) return false;
            playAction(unit, state);
            return !!unit._ccActorAnimation;
        }
    });

    console.info(`[${PLUGIN_NAME}] Installed v0.1.8 for ARCHER (Database Actor ID ${targetActorId()}). Flip=${FLIP_HORIZONTALLY}.`);
})();
