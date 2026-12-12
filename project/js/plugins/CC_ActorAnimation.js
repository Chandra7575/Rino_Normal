/*:
 * @target MZ
 * @plugindesc v0.1.3 Optional animated Actor 1 battler overlay for CC_Prototype (MZ 1.8.0).
 * @author OpenAI
 *
 * @param Enabled
 * @text Enable Animated Actor
 * @type boolean
 * @default true
 *
 * @param ActorId
 * @text RPG Maker Actor ID
 * @type number
 * @min 1
 * @default 3
 *
 * @param FlipHorizontally
 * @text Flip Horizontally
 * @type boolean
 * @default true
 * @desc Flip the extracted character frames to face the enemy side.
 *
 * @help
 * CC_ActorAnimation.js v0.1.1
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
 * The add-on draws a larger animated figure over the left side of the actor card.
 * The original card, movement anchor, collision, targeting, HP/status plates,
 * damage popups, buff/debuff indicators, and plugin load order are preserved.
 * Normal attacks and skills use short one-shot animations; idle and walk loop.
 * A defeated actor holds the final death frame until the battle scene closes.
 *
 * The supplied PNG frames are 540x640. They are loaded through MZ's standard
 * ImageManager and Sprite APIs. No third-party libraries or newer MZ APIs are
 * required.
 *
 * This optional add-on follows the Archer Actor ID configured in
 * CC_DatabaseBridge (default: Actor 3 / Gale), falling back to ActorId above
 * when the Database Bridge is unavailable.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_ActorAnimation";
    const params = PluginManager.parameters(PLUGIN_NAME);
    const ENABLED = String(params.Enabled ?? "true").toLowerCase() !== "false";
    // CC_DatabaseBridge is loaded before this optional add-on. Prefer its
    // Archer mapping so the animation follows Gale's actual database Actor ID
    // even when an older saved Plugin Manager setting still says Actor 1.
    const configuredActorId = Math.max(1, Math.floor(Number(params.ActorId) || 3));
    const bridgeArcherId = window.CC_DatabaseBridge && window.CC_DatabaseBridge.actorIds
        ? Number(window.CC_DatabaseBridge.actorIds.ARCHER) : 0;
    const ACTOR_ID = Number.isInteger(bridgeArcherId) && bridgeArcherId > 0
        ? bridgeArcherId : configuredActorId;
    const FLIP_HORIZONTALLY = String(params.FlipHorizontally ?? "true").toLowerCase() !== "false";

    const ASSET_FOLDER = "img/actor-animations/";
    const FRAME_COUNT = 12;
    // Render the extracted figure independently of the compressed card width.
    // The 540x640 source ratio produces an approximately 101x120px character.
    const ART_WIDTH = 102;
    const ART_HEIGHT = 120;
    const ART_OFFSET_X = -62;
    const BACKDROP_WIDTH = 92;
    const BACKDROP_HEIGHT = 112;
    const BACKDROP_COLOR = "#142635";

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
        return !!unit && Number(unit.databaseActorId) === ACTOR_ID;
    }

    function frameBitmapName(state, frame) {
        const definition = ANIMATIONS[state] || ANIMATIONS.idle;
        return `${definition.base}_${String(frame).padStart(3, "0")}`;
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

        const art = new Sprite(ImageManager.loadBitmap(ASSET_FOLDER, frameBitmapName("idle", 0), 0, true));
        if (art.anchor && typeof art.anchor.set === "function") {
            art.anchor.set(0.5, 0.5);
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
        syncAnimationPosition(unit, animation);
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
        const x = animation.lastX + ART_OFFSET_X * sx;
        const y = animation.lastY;

        animation.backdrop.x = x;
        animation.backdrop.y = y;
        animation.backdrop.scale.x = sx;
        animation.backdrop.scale.y = sy;

        animation.art.x = x;
        animation.art.y = y;
        const bitmap = animation.art.bitmap;
        const bitmapWidth = bitmap && Number(bitmap.width) > 0 ? Number(bitmap.width) : 540;
        const bitmapHeight = bitmap && Number(bitmap.height) > 0 ? Number(bitmap.height) : 640;
        const frameScale = Math.min((ART_WIDTH * sx) / bitmapWidth, (ART_HEIGHT * sy) / bitmapHeight);
        animation.art.scale.x = FLIP_HORIZONTALLY ? -frameScale : frameScale;
        animation.art.scale.y = frameScale;

        const opacity = card && Number.isFinite(Number(card.opacity)) ? Number(card.opacity) : 255;
        animation.backdrop.opacity = unit && unit.alive ? opacity : 0;
        animation.art.opacity = 255;
    }

    function applyAnimationFrame(unit, animation) {
        if (!animation) return;
        const bitmapName = frameBitmapName(animation.state, animation.frame);
        animation.art.bitmap = ImageManager.loadBitmap(ASSET_FOLDER, bitmapName, 0, true);
        syncAnimationPosition(unit, animation);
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
        version: "0.1.3",
        actorId: ACTOR_ID,
        enabled: ENABLED,
        play(unit, state) {
            if (!unit || !ANIMATIONS[state]) return false;
            playAction(unit, state);
            return !!unit._ccActorAnimation;
        }
    });

    console.info(`[${PLUGIN_NAME}] Installed v0.1.1 for Actor ID ${ACTOR_ID}. Flip=${FLIP_HORIZONTALLY}.`);
})();
