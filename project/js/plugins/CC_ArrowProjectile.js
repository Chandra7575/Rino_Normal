/*:
 * @target MZ
 * @plugindesc v0.1.4 Rino's impact-based arrow preserves Actor context for critical passives (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_ArrowProjectile.js v0.1.4
 * ---------------------------------------------------------------------------
 * OPTIONAL ADD-ON for CC_Prototype.js and Rino's Actor 1 animation.
 *
 * LOAD ORDER
 * Keep the stable eight-plugin order unchanged, then load:
 *   9.  CC_ActorAnimation (optional)
 *   10. CC_ArrowProjectile
 *
 * ASSET INSTALLATION
 * Copy arrow_steel_blue.png from project/img/projectiles/ into the game's
 * img/projectiles/ folder. Keep the filename unchanged.
 *
 * BEHAVIOR
 * - Rino's normal ARCHER attack queues an arrow until attack frame 20 has
 *   remained visible for its full duration, then launches it at the target.
 * - Damage is applied only when that arrow reaches its target.
 * - The projectile preserves its originating Actor context through impact so
 *   the Archer's CRIT RATE / CRIT DAMAGE passive ranks apply at hit time.
 * - The arrow follows its chosen target while it moves.
 * - If the target dies, breaches, or otherwise becomes invalid before impact,
 *   the arrow is removed without dealing damage.
 * - The existing attack interval, target selection, range checks, damage
 *   calculation, damage popup, enemy defeat, and mana reward remain owned by
 *   CC_Prototype.js.
 * - Archer skills and all non-Archer basic attacks keep their existing behavior.
 *
 * Target engine: RPG Maker MZ 1.8.0.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_ArrowProjectile";
    const IMAGE_FOLDER = "img/projectiles/";
    const IMAGE_NAME = "arrow_steel_blue";
    const PROJECTILE_SPEED = 960;       // Screen pixels per second.
    const PROJECTILE_DISPLAY_LENGTH = 78; // About 39% larger than v0.1.0.
    const MAX_PROJECTILE_AGE = 5.0;

    const SceneClass = window.Scene_CCPrototype;
    if (!SceneClass || !SceneClass.prototype) {
        console.error(
            `[${PLUGIN_NAME}] CC_Prototype.js must be loaded before this add-on.`
        );
        return;
    }

    const proto = SceneClass.prototype;
    if (proto._ccArrowProjectileInstalled) {
        console.warn(`[${PLUGIN_NAME}] Duplicate load ignored.`);
        return;
    }

    const originalBasicAttack = proto.performPlayerBasicAttack;
    if (typeof originalBasicAttack !== "function") {
        console.error(
            `[${PLUGIN_NAME}] Core basic-attack hook is missing. Update CC_Prototype.js first.`
        );
        return;
    }

    proto._ccArrowProjectileInstalled = true;

    function isArcher(unit) {
        return !!unit &&
            String(unit.className || "").trim().toUpperCase() === "ARCHER";
    }

    function isValidTarget(enemy) {
        return !!enemy && enemy.active && enemy.alive && !enemy.isEntering;
    }

    function damageFromProjectile(scene, projectile, enemy) {
        const previous = scene._ccCriticalCurrentAttacker;
        scene._ccCriticalCurrentAttacker = projectile && projectile.player || null;
        try {
            return scene.damageEnemy(enemy, projectile.amount);
        } finally {
            scene._ccCriticalCurrentAttacker = previous || null;
        }
    }

    function removeProjectile(scene, projectile) {
        if (!projectile || projectile.removed) return;
        projectile.removed = true;
        const sprite = projectile.sprite;
        if (sprite && sprite.parent) sprite.parent.removeChild(sprite);
        if (scene && Array.isArray(scene._ccArrowProjectiles)) {
            const index = scene._ccArrowProjectiles.indexOf(projectile);
            if (index >= 0) scene._ccArrowProjectiles.splice(index, 1);
        }
        if (sprite) sprite.bitmap = null;
    }

    function projectileStartPoint(scene, player) {
        const animation = player && player._ccActorAnimation;
        const art = animation && animation.art;
        if (art && art.parent === scene &&
            Number(art.width) > 0 && Number(art.height) > 0) {
            // Actor 1 is horizontally flipped to face right. The arrow leaves
            // from the forward side of Rino's visible body, above the ground.
            return {
                x: art.x + Math.min(44, Math.max(18, art.width * 0.24)),
                y: art.y - Math.min(94, Math.max(48, art.height * 0.58))
            };
        }

        // Fallback while the first actor atlas is still loading.
        return {
            x: Number(player && player.x) + 40,
            y: Number(player && player.y) - 42
        };
    }

    function enemyHitRadius(scene, enemy) {
        let width = 112;
        let height = 74;
        if (scene && typeof scene.enemyWidthPx === "function") {
            width = Number(scene.enemyWidthPx(enemy)) || width;
        }
        if (scene && typeof scene.enemyHeightPx === "function") {
            height = Number(scene.enemyHeightPx(enemy)) || height;
        }
        return Math.max(14, Math.min(32, Math.min(width, height) * 0.20));
    }

    function setProjectileDisplaySize(sprite, bitmap) {
        const applySize = () => {
            if (!sprite || !sprite.parent || !bitmap ||
                !(bitmap.width > 0) || !(bitmap.height > 0)) return;
            const sourceLength = Math.max(bitmap.width, bitmap.height);
            const scale = PROJECTILE_DISPLAY_LENGTH / Math.max(1, sourceLength);
            sprite.scale.x = scale;
            sprite.scale.y = scale;
        };

        if (bitmap && typeof bitmap.isReady === "function" && bitmap.isReady()) {
            applySize();
        } else if (bitmap && typeof bitmap.addLoadListener === "function") {
            bitmap.addLoadListener(applySize);
        }
    }

    const originalCreate = proto.create;
    if (typeof originalCreate === "function") {
        proto.create = function() {
            const result = originalCreate.apply(this, arguments);
            this._ccArrowProjectiles = [];
            this._ccArrowProjectileLayer = new Sprite();
            this.addChild(this._ccArrowProjectileLayer);
            return result;
        };
    }

    proto.launchArrowProjectile = function(player, enemy, amount) {
        if (!isArcher(player) || !player.alive || !isValidTarget(enemy)) return false;

        if (!Array.isArray(this._ccArrowProjectiles)) {
            this._ccArrowProjectiles = [];
        }
        if (!this._ccArrowProjectileLayer ||
            this._ccArrowProjectileLayer.parent !== this) {
            this._ccArrowProjectileLayer = new Sprite();
            this.addChild(this._ccArrowProjectileLayer);
        }

        const bitmap = ImageManager.loadBitmap(IMAGE_FOLDER, IMAGE_NAME, 0, true);
        const sprite = new Sprite(bitmap);
        if (sprite.anchor && typeof sprite.anchor.set === "function") {
            sprite.anchor.set(0.5, 0.5);
        }
        sprite.visible = false;

        const start = projectileStartPoint(this, player);
        const projectile = {
            sprite,
            player,
            target: enemy,
            amount: Math.max(0, Math.round(Number(amount) || 0)),
            x: start.x,
            y: start.y,
            delay: 0,
            age: 0,
            removed: false
        };

        sprite.x = projectile.x;
        sprite.y = projectile.y;
        this._ccArrowProjectileLayer.addChild(sprite);
        setProjectileDisplaySize(sprite, bitmap);
        this._ccArrowProjectiles.push(projectile);

        // Keep the arrow visible over the battlefield units. The battlefield
        // lanes sit below the top HUD and above the bottom party panel.
        this.addChild(this._ccArrowProjectileLayer);
        return true;
    };

    proto.updateArrowProjectiles = function(dt) {
        const projectiles = this._ccArrowProjectiles;
        if (!Array.isArray(projectiles) || projectiles.length === 0) return;

        const delta = Math.max(0, Math.min(0.1, Number(dt) || 0));
        for (const projectile of projectiles.slice()) {
            if (!projectile || projectile.removed) continue;

            const enemy = projectile.target;
            if (!isValidTarget(enemy)) {
                removeProjectile(this, projectile);
                continue;
            }

            projectile.age += delta;
            if (projectile.age > MAX_PROJECTILE_AGE) {
                removeProjectile(this, projectile);
                continue;
            }

            if (projectile.delay > 0) {
                projectile.delay = Math.max(0, projectile.delay - delta);
                if (projectile.delay > 0) continue;
            }

            const targetX = Number(enemy.x);
            const targetY = Number(enemy.y);
            if (!Number.isFinite(targetX) || !Number.isFinite(targetY)) {
                removeProjectile(this, projectile);
                continue;
            }

            const dx = targetX - projectile.x;
            const dy = targetY - projectile.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const hitRadius = enemyHitRadius(this, enemy);

            if (distance <= hitRadius) {
                projectile.x = targetX;
                projectile.y = targetY;
                projectile.sprite.x = targetX;
                projectile.sprite.y = targetY;
                const applied = damageFromProjectile(this, projectile, enemy);
                removeProjectile(this, projectile);
                if (applied && typeof this.checkBattleResult === "function") {
                    this.checkBattleResult();
                }
                continue;
            }

            const travel = Math.min(distance, PROJECTILE_SPEED * delta);
            if (distance > 0) {
                projectile.x += dx / distance * travel;
                projectile.y += dy / distance * travel;
            }

            projectile.sprite.x = projectile.x;
            projectile.sprite.y = projectile.y;
            // The source PNG points upward. Add a quarter-turn so its tip follows
            // the screen-space travel vector (rightward is +90 degrees).
            projectile.sprite.rotation = Math.atan2(dy, dx) + Math.PI / 2;
            projectile.sprite.visible = true;

            const remainingX = targetX - projectile.x;
            const remainingY = targetY - projectile.y;
            if (Math.sqrt(
                remainingX * remainingX + remainingY * remainingY
            ) <= hitRadius) {
                projectile.x = targetX;
                projectile.y = targetY;
                projectile.sprite.x = targetX;
                projectile.sprite.y = targetY;
                const applied = damageFromProjectile(this, projectile, enemy);
                removeProjectile(this, projectile);
                if (applied && typeof this.checkBattleResult === "function") {
                    this.checkBattleResult();
                }
            }
        }
    };

    proto.clearArrowProjectiles = function() {
        const projectiles = Array.isArray(this._ccArrowProjectiles)
            ? this._ccArrowProjectiles.slice() : [];
        for (const projectile of projectiles) {
            removeProjectile(this, projectile);
        }
        if (this._ccArrowProjectileLayer) {
            if (this._ccArrowProjectileLayer.parent) {
                this._ccArrowProjectileLayer.parent.removeChild(
                    this._ccArrowProjectileLayer
                );
            }
            this._ccArrowProjectileLayer.removeChildren();
            this._ccArrowProjectileLayer = null;
        }
        this._ccArrowProjectiles = [];
    };

    proto.queueArrowProjectile = function(player, enemy, amount) {
        if (!isArcher(player) || !player.alive || !isValidTarget(enemy)) return false;

        // If the optional animation add-on is disabled, retain a usable
        // fallback rather than leaving the Archer attack without a result.
        const animation = player._ccActorAnimation;
        if (!animation) {
            return this.launchArrowProjectile(player, enemy, amount);
        }

        if (!Array.isArray(player._ccPendingArrowAttacks)) {
            player._ccPendingArrowAttacks = [];
        }
        player._ccPendingArrowAttacks.push({
            target: enemy,
            amount: Math.max(0, Math.round(Number(amount) || 0))
        });
        return true;
    };

    // Called after Rino's 20th attack frame has been displayed for its full duration.
    proto.onActorAnimationFrameComplete = function(player, state, frameNumber) {
        if (!isArcher(player) || state !== "attack" || frameNumber !== 20) return;
        const queue = player._ccPendingArrowAttacks;
        if (!Array.isArray(queue) || queue.length === 0) return;
        const pending = queue.shift();
        if (queue.length === 0) player._ccPendingArrowAttacks = [];
        if (!player.alive || !isValidTarget(pending.target)) return;
        this.launchArrowProjectile(player, pending.target, pending.amount);
    };

    // Compatibility fallback if an older animation add-on only reports the
    // one-shot completion event. With v0.5.6, the queue is already consumed
    // at frame 20, so this callback will not create a second arrow.
    proto.onActorAnimationComplete = function(player, state) {
        if (!isArcher(player) || state !== "attack") return;
        const queue = player._ccPendingArrowAttacks;
        if (!Array.isArray(queue) || queue.length === 0) return;
        const pending = queue.shift();
        if (queue.length === 0) player._ccPendingArrowAttacks = [];
        if (!player.alive || !isValidTarget(pending.target)) return;
        this.launchArrowProjectile(player, pending.target, pending.amount);
    };

    // An interrupted attack must not release its queued arrow later.
    proto.onActorAnimationInterrupted = function(player, previousState, nextState) {
        if (!isArcher(player) || previousState !== "attack" || nextState === "attack") return;
        if (Array.isArray(player._ccPendingArrowAttacks)) {
            player._ccPendingArrowAttacks.length = 0;
        }
    };

    proto.performPlayerBasicAttack = function(player, enemy, amount) {
        if (!isArcher(player)) {
            return originalBasicAttack.call(this, player, enemy, amount);
        }
        return this.queueArrowProjectile(player, enemy, amount);
    };

    const originalUpdate = proto.update;
    if (typeof originalUpdate === "function") {
        proto.update = function() {
            const result = originalUpdate.apply(this, arguments);
            if (this._result) {
                this.clearArrowProjectiles();
            } else {
                this.updateArrowProjectiles(1 / 60);
            }
            return result;
        };
    }

    const originalTerminate = proto.terminate;
    if (typeof originalTerminate === "function") {
        proto.terminate = function() {
            this.clearArrowProjectiles();
            return originalTerminate.apply(this, arguments);
        };
    }

    window.CC_ArrowProjectile = Object.freeze({
        version: "0.1.4",
        image: IMAGE_FOLDER + IMAGE_NAME + ".png",
        damageOnImpact: true
    });

    console.info(
        `[${PLUGIN_NAME}] Installed v0.1.4. Archer arrows retain Actor context for critical passives and deal damage on impact.`
    );
})();
