/*:
 * @target MZ
 * @plugindesc v0.3.0 Rino atlas animation with three slot-specific skill sheets (MZ 1.8.0).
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
 * CC_ActorAnimation.js v0.3.0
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
 * Copy the complete actor_01 folder from project/img/actor-animations/ into
 * the game's img/actor-animations/ folder. Keep all eight atlas PNG filenames.
 *
 * RINO FRAME MAPPING (6 columns x 5 rows, 540x640 cells)
 *   Idle:      row 1, columns 1-4
 *   Normal:    row 3, columns 1-6
 *   Attack:    row 1, columns 5-6
 *   Skill 1-3: row 2, columns 1-3 in skill0 / skill1 / skill2 respectively
 *   Damaged:   row 2, columns 4-6
 *   Death:     logical frame 2-8 -> zero-based atlas cell 13
 *              (physical row 3, column 2 in this 6-column atlas)
 *
 * The add-on draws the animated figure centered on the actor's battlefield
 * anchor. Ally name, HP, status and skill controls are presented in the bottom
 * party panel; the transparent battlefield anchor preserves movement, collision,
 * targeting, damage popups, buff/debuff indicators and plugin load order.
 * Normal attacks and skills use short one-shot animations; idle and walk loop.
 * A defeated actor holds the final death frame until the battle scene closes.
 *
 * The source images are 3240x3200 atlases. Only the active animation sheet is
 * loaded on demand; the next frame is already in that same atlas. Per-cell
 * alpha bounds are scanned once and cached, avoiding full-sheet pixel scans
 * and per-frame image allocations. The prior v0.2.0 shared center-bottom
 * anchor compensation is preserved to prevent pose drift.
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
        return Number.isInteger(archerId) && archerId > 0 ? archerId : 1;
    }
    const FLIP_HORIZONTALLY = String(params.FlipHorizontally ?? "true").toLowerCase() !== "false";

    const ASSET_FOLDER = "img/actor-animations/actor_01/";
    const FRAME_COLUMNS = 6;
    const FRAME_ROWS = 5;
    const FRAME_WIDTH = 540;
    const FRAME_HEIGHT = 640;
    const FRAME_COUNT = FRAME_COLUMNS * FRAME_ROWS;
    const SKILL_SHEETS = Object.freeze([
        "actor_01_skill0",
        "actor_01_skill1",
        "actor_01_skill2"
    ]);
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

    // Atlas cells are row-major and zero-based:
    // idle 1-1..1-4 = 0..3; attack 1-5..1-6 = 4..5;
    // skill 2-1..2-3 = 6..8; damage 2-4..2-6 = 9..11;
    // run 3-1..3-6 = 12..17; logical death 2-8 = cell 13 (physical row 3, col 2).
    const ANIMATIONS = Object.freeze({
        idle:   Object.freeze({ base: "actor_01_idle",   frames: Object.freeze([0, 1, 2, 3]), fps: 8,  loop: true }),
        walk:   Object.freeze({ base: "actor_01_run",    frames: Object.freeze([12, 13, 14, 15, 16, 17]), fps: 12, loop: true }),
        attack: Object.freeze({ base: "actor_01_attack", frames: Object.freeze([4, 5]), fps: 16, loop: false }),
        skill:  Object.freeze({ base: "actor_01_skill0", frames: Object.freeze([6, 7, 8]), fps: 14, loop: false }),
        damage: Object.freeze({ base: "actor_01_damage", frames: Object.freeze([9, 10, 11]), fps: 16, loop: false }),
        death:  Object.freeze({ base: "actor_01_die",    frames: Object.freeze([13]), fps: 12, loop: false })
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

    function frameBitmapName(state, animation = null) {
        const definition = ANIMATIONS[state] || ANIMATIONS.idle;
        return animation && animation.sheetName ? animation.sheetName : definition.base;
    }

    function atlasCellOrigin(frameIndex) {
        const index = Math.max(0, Math.min(FRAME_COUNT - 1, Math.floor(Number(frameIndex) || 0)));
        return {
            x: (index % FRAME_COLUMNS) * FRAME_WIDTH,
            y: Math.floor(index / FRAME_COLUMNS) * FRAME_HEIGHT
        };
    }

    function getFrameBounds(source, frameIndex) {
        const origin = atlasCellOrigin(frameIndex);
        const fallback = { x: 0, y: 0, width: FRAME_WIDTH, height: FRAME_HEIGHT,
            cellX: origin.x, cellY: origin.y };
        if (!source || !(source.width > 0) || !(source.height > 0)) return fallback;
        try {
            const context = source.context || source._context ||
                (source._canvas && source._canvas.getContext ? source._canvas.getContext("2d") : null);
            if (!context || typeof context.getImageData !== "function") return fallback;

            // Read one 540x640 cell only. Scanning the full 3240x3200 atlas for
            // every animation frame was unnecessary and caused avoidable stalls.
            const pixels = context.getImageData(origin.x, origin.y, FRAME_WIDTH, FRAME_HEIGHT).data;
            let minX = FRAME_WIDTH, minY = FRAME_HEIGHT, maxX = -1, maxY = -1;
            for (let y = 0; y < FRAME_HEIGHT; y += 2) {
                for (let x = 0; x < FRAME_WIDTH; x += 2) {
                    if (pixels[(y * FRAME_WIDTH + x) * 4 + 3] > 8) {
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }
            if (maxX < minX || maxY < minY) return fallback;
            const padding = 5;
            minX = Math.max(0, minX - padding);
            minY = Math.max(0, minY - padding);
            maxX = Math.min(FRAME_WIDTH - 1, maxX + padding);
            maxY = Math.min(FRAME_HEIGHT - 1, maxY + padding);
            return {
                x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1,
                cellX: origin.x, cellY: origin.y
            };
        } catch (error) {
            console.warn(`[${PLUGIN_NAME}] Could not inspect cell transparency; using the full frame.`, error);
            return fallback;
        }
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

        const art = new Sprite(ImageManager.loadBitmap(ASSET_FOLDER, frameBitmapName("idle")));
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
            sheetName: ANIMATIONS.idle.base,
            frames: ANIMATIONS.idle.frames,
            skillSlot: 0,
            pendingSheetName: "",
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
            width: FRAME_WIDTH,
            height: FRAME_HEIGHT,
            cellX: 0,
            cellY: 0
        };
        const sourceWidth = FRAME_WIDTH;
        const sourceHeight = FRAME_HEIGHT;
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
        const bitmapName = frameBitmapName(animation.state, animation);
        const frameIndex = animation.frames[animation.frame];
        const cacheKey = `${bitmapName}:${frameIndex}`;
        const source = ImageManager.loadBitmap(ASSET_FOLDER, bitmapName);
        const ready = source && (typeof source.isReady === "function"
            ? source.isReady()
            : Number(source.width) > 0 && Number(source.height) > 0);

        if (!ready) {
            // Register only one load listener per pending sheet. If the pose
            // changes while decoding, the listener applies the latest frame,
            // not a stale frame captured when loading began.
            if (source && typeof source.addLoadListener === "function" &&
                animation.pendingSheetName !== bitmapName) {
                animation.pendingSheetName = bitmapName;
                source.addLoadListener(() => {
                    const current = unit && unit._ccActorAnimation;
                    if (!current || current !== animation ||
                        animation.pendingSheetName !== bitmapName) return;
                    animation.pendingSheetName = "";
                    applyAnimationFrame(unit, animation);
                });
            }
            return;
        }

        animation.pendingSheetName = "";
        const current = unit && unit._ccActorAnimation;
        if (!current || current !== animation ||
            frameBitmapName(current.state, current) !== bitmapName ||
            current.frames[current.frame] !== frameIndex) return;

        let bounds = FRAME_BOUNDS_CACHE.get(cacheKey);
        if (!bounds) {
            bounds = getFrameBounds(source, frameIndex);
            FRAME_BOUNDS_CACHE.set(cacheKey, bounds);
        }

        // Keep the previous cropped frame visible until the atlas is ready.
        // Only set bitmap when switching sheets to avoid unnecessary Sprite
        // frame resets on every animation tick.
        if (animation.art.bitmap !== source) animation.art.bitmap = source;
        animation.frameBounds = bounds;
        if (typeof animation.art.setFrame === "function") {
            animation.art.setFrame(
                bounds.cellX + bounds.x,
                bounds.cellY + bounds.y,
                bounds.width,
                bounds.height
            );
        }
        syncAnimationPosition(unit, animation);
    }

    function setAnimation(unit, state, forceRestart = false, skillSlot = 0) {
        const animation = unit && unit._ccActorAnimation;
        const definition = ANIMATIONS[state];
        if (!animation || !definition) return;
        if (animation.state === "death" && state !== "death") return;
        const safeSkillSlot = Math.max(0, Math.min(SKILL_SHEETS.length - 1,
            Math.floor(Number(skillSlot) || 0)));
        const nextSheet = state === "skill" ? SKILL_SHEETS[safeSkillSlot] : definition.base;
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
        applyAnimationFrame(unit, animation);
    }

    function playAction(unit, state, skillSlot = 0) {
        if (!isTargetActor(unit) || !ANIMATIONS[state]) return;
        if (!unit._ccActorAnimation) return;
        const animation = unit._ccActorAnimation;
        if (animation.state === "death") return;
        if (animation.state === "skill" && state === "attack") return;
        setAnimation(unit, state, true, skillSlot);
    }

    function stepAnimation(unit, animation) {
        if (!animation || animation.finished) return;
        const definition = ANIMATIONS[animation.state] || ANIMATIONS.idle;
        const ticksPerFrame = Math.max(1, Math.round(60 / definition.fps));
        animation.ticks += 1;
        if (animation.ticks < ticksPerFrame) return;

        animation.ticks = 0;
        animation.frame += 1;
        const frameCount = Array.isArray(animation.frames) ? animation.frames.length : 0;
        if (animation.frame >= frameCount) {
            if (animation.loop) {
                animation.frame = 0;
            } else if (animation.state === "death") {
                animation.frame = Math.max(0, frameCount - 1);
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
        version: "0.3.0",
        actorId: targetActorId(),
        actorClass: "ARCHER",
        enabled: ENABLED,
        play(unit, state) {
            if (!unit || !ANIMATIONS[state]) return false;
            playAction(unit, state);
            return !!unit._ccActorAnimation;
        }
    });

    console.info(`[${PLUGIN_NAME}] Installed v0.3.0 for ARCHER (Database Actor ID ${targetActorId()}). Flip=${FLIP_HORIZONTALLY}.`);
})();
