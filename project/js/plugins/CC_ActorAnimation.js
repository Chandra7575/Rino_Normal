/*:
 * @target MZ
 * @plugindesc v0.3.0 Animated Archer battler overlay using Actor 1 sprite sheets for CC_Prototype (MZ 1.8.0).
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
 * Copy the PNG files from project/img/actor-animations/actor_01/ into the existing game's
 * img/actor-animations/actor_01/ folder. Keep the folder and filenames unchanged.
 *
 * SPRITE-SHEET ACTION MAPPING
 *   Idle:   actor_01_idle.png
 *   Walk:   actor_01_run.png
 *   Attack: actor_01_attack.png
 *   Skill:  actor_01_skill0.png / skill1.png / skill2.png (cycled)
 *   Damage: actor_01_damage.png
 *   Death:  actor_01_die.png
 *
 * Each sheet is 3240x3200: 6 columns x 5 rows, 540x640 per frame cell.
 *
 * The add-on draws a larger animated figure over the left side of the actor card.
 * The original card, movement anchor, collision, targeting, HP/status plates,
 * damage popups, buff/debuff indicators, and plugin load order are preserved.
 * Normal attacks and skills use short one-shot animations; idle and walk loop.
 * A defeated actor holds the final death frame until the battle scene closes.
 *
 * The sprite sheets are loaded through MZ's standard ImageManager and Sprite
 * APIs. Each 540x640 cell is alpha-cropped before display. No third-party
 * libraries or newer MZ APIs are required.
 *
 * This optional add-on targets the ARCHER role mapped to database Actor 1
 * through CC_DatabaseBridge's ArcherActorId parameter.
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
    const ART_OFFSET_X = -72;
    const ART_BOTTOM_OFFSET = 36;
    const BACKDROP_WIDTH = 92;
    const BACKDROP_HEIGHT = 112;
    const BACKDROP_COLOR = "#142635";
    const FRAME_BOUNDS_CACHE = new Map();

    // Frame indices are zero-based, row-major positions in the 6x5 atlas.
    // Rino mapping: idle 1-1..1-4, attack 1-5..1-6, run 3-1..3-6,
    // skill 2-1..2-3, damage 2-4..2-6, death 2-8.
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

    function frameBitmapName(state, frame, animation) {
        const definition = ANIMATIONS[state] || ANIMATIONS.idle;
        return animation && animation.sheetName ? animation.sheetName : definition.base;
    }

    function getFrameBounds(source, frame) {
        if (!source || !(source.width > 0) || !(source.height > 0)) {
            return { x: 0, y: 0, width: FRAME_WIDTH, height: FRAME_HEIGHT };
        }
        const cellWidth = Math.floor(source.width / FRAME_COLUMNS) || FRAME_WIDTH;
        const cellHeight = Math.floor(source.height / FRAME_ROWS) || FRAME_HEIGHT;
        const cellX = (frame % FRAME_COLUMNS) * cellWidth;
        const cellY = Math.floor(frame / FRAME_COLUMNS) * cellHeight;
        try {
            const context = source.context || source._context ||
                (source._canvas && source._canvas.getContext ? source._canvas.getContext("2d") : null);
            if (!context || typeof context.getImageData !== "function") {
                return { x: cellX, y: cellY, width: cellWidth, height: cellHeight };
            }
            const pixels = context.getImageData(cellX, cellY, cellWidth, cellHeight).data;
            let minX = cellWidth, minY = cellHeight, maxX = -1, maxY = -1;
            for (let y = 0; y < cellHeight; y += 2) {
                for (let x = 0; x < cellWidth; x += 2) {
                    if (pixels[(y * cellWidth + x) * 4 + 3] > 8) {
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }
            if (maxX < minX || maxY < minY) {
                return { x: cellX, y: cellY, width: cellWidth, height: cellHeight };
            }
            const padding = 5;
            minX = Math.max(0, minX - padding);
            minY = Math.max(0, minY - padding);
            maxX = Math.min(cellWidth - 1, maxX + padding);
            maxY = Math.min(cellHeight - 1, maxY + padding);
            return {
                x: cellX + minX,
                y: cellY + minY,
                width: maxX - minX + 1,
                height: maxY - minY + 1
            };
        } catch (error) {
            console.warn(`[${PLUGIN_NAME}] Could not inspect sprite-sheet frame margins; using full cell.`, error);
            return { x: cellX, y: cellY, width: cellWidth, height: cellHeight };
        }
    }

    function loadFrameBounds(bitmapName, frame, callback) {
        const cacheKey = `${bitmapName}:${frame}`;
        const source = ImageManager.loadBitmap(ASSET_FOLDER, bitmapName);
        const finish = () => {
            let bounds = FRAME_BOUNDS_CACHE.get(cacheKey);
            if (!bounds) {
                bounds = getFrameBounds(source, frame);
                FRAME_BOUNDS_CACHE.set(cacheKey, bounds);
            }
            callback(source, bounds);
        };
        if (source && typeof source.isReady === "function" && source.isReady()) finish();
        else if (source && typeof source.addLoadListener === "function") source.addLoadListener(finish);
        else callback(source, getFrameBounds(source, frame));
    }

    function 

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

        const art = new Sprite(ImageManager.loadBitmap(ASSET_FOLDER, ANIMATIONS.idle.base));
        if (art.anchor && typeof art.anchor.set === "function") {
            // Bottom-center anchoring keeps feet on a consistent baseline when
            // transparent margins differ slightly between animation frames.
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
            frame: 0,
            frames: ANIMATIONS.idle.frames,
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

        animation.art.x = x;
        animation.art.y = y + ART_BOTTOM_OFFSET;
        const bitmap = animation.art.bitmap;
        const bitmapWidth = animation.frameBounds ? animation.frameBounds.width :
            (bitmap && Number(bitmap.width) > 0 ? Number(bitmap.width) : 540);
        const bitmapHeight = animation.frameBounds ? animation.frameBounds.height :
            (bitmap && Number(bitmap.height) > 0 ? Number(bitmap.height) : 640);
        const frameScale = Math.min(ART_WIDTH / bitmapWidth, ART_HEIGHT / bitmapHeight);
        animation.art.scale.x = FLIP_HORIZONTALLY ? -frameScale : frameScale;
        animation.art.scale.y = frameScale;

        const opacity = card && Number.isFinite(Number(card.opacity)) ? Number(card.opacity) : 255;
        animation.backdrop.opacity = unit && unit.alive ? opacity : 0;
        animation.art.opacity = 255;
    }

    function applyAnimationFrame(unit, animation) {
        if (!animation) return;
        const bitmapName = frameBitmapName(animation.state, animation.frame, animation);
        const sheetFrame = Array.isArray(animation.frames) ? animation.frames[animation.frame] : animation.frame;
        loadFrameBounds(bitmapName, sheetFrame, (source, bounds) => {
            const current = unit && unit._ccActorAnimation;
            if (!current || current !== animation ||
                frameBitmapName(current.state, current.frame, current) !== bitmapName) return;

            // Sprite.bitmap may synchronously reset its frame when the loaded
            // Bitmap is assigned. Set the cropped frame immediately afterwards,
            // before the renderer gets another frame to draw.
            animation.art.bitmap = source;
            animation.frameBounds = bounds;
            if (typeof animation.art.setFrame === "function") {
                animation.art.setFrame(bounds.x, bounds.y, bounds.width, bounds.height);
            }
            syncAnimationPosition(unit, animation);

            // All frames for this state share one already-loaded sprite sheet;
            // changing frame only adjusts the Sprite source rectangle.
        });
    }

    function setAnimation(unit, state, forceRestart = false) {
        const animation = unit && unit._ccActorAnimation;
        const definition = ANIMATIONS[state];
        if (!animation || !definition) return;
        if (animation.state === "death" && state !== "death") return;
        if (!forceRestart && animation.state === state && animation.loop === definition.loop) return;

        animation.state = state;
        if (state === "skill") {
            const requestedIndex = Number(unit.skillAnimationIndex);
            let skillIndex;
            if (Number.isInteger(requestedIndex) && requestedIndex >= 0 && requestedIndex < SKILL_SHEETS.length) {
                skillIndex = requestedIndex;
            } else {
                skillIndex = Number(unit._ccActorAnimationSkillCycle) || 0;
                skillIndex = ((skillIndex % SKILL_SHEETS.length) + SKILL_SHEETS.length) % SKILL_SHEETS.length;
                unit._ccActorAnimationSkillCycle = (skillIndex + 1) % SKILL_SHEETS.length;
            }
            animation.sheetName = SKILL_SHEETS[skillIndex];
        } else {
            animation.sheetName = definition.base;
        }
        animation.frame = 0;
        animation.frames = definition.frames;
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
        const frameCount = Array.isArray(animation.frames) ? animation.frames.length : FRAME_COUNT;
        if (animation.frame >= frameCount) {
            if (animation.loop) {
                animation.frame = 0;
            } else if (animation.state === "death") {
                animation.frame = frameCount - 1;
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
        version: "0.2.0",
        actorId: targetActorId(),
        actorClass: "ARCHER",
        enabled: ENABLED,
        play(unit, state) {
            if (!unit || !ANIMATIONS[state]) return false;
            playAction(unit, state);
            return !!unit._ccActorAnimation;
        }
    });

    console.info(`[${PLUGIN_NAME}] Installed v0.2.0 for ARCHER (Database Actor ID ${targetActorId()}) using actor_01 sprite sheets. Flip=${FLIP_HORIZONTALLY}.`);
})();
