/*:
 * @target MZ
 * @plugindesc v0.2.0 Impact-based basic arrows and straight Break Arrow skill projectile (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_ArrowProjectile.js v0.2.0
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
 * - Break Arrow (Actor 1, Skill ID 161, Slot 1) releases its larger arrow after skill frame 15.
 * - Break Arrow travels on a straight, fixed trajectory to the selected target's launch-time position.
 * - Break Arrow damage is applied once on impact, with the originating Actor's critical passives, captured Skill Chain multiplier and link step, and a SKILL damage popup.
 * - The 1.3x projectile size applies only to Break Arrow; normal Archer arrows remain unchanged.
 * - Concentration, Arrow Rain, other Actor skills and non-Archer attacks keep their existing behavior.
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
    const BREAK_ARROW_SCALE = 1.30;       // Skill-specific; normal arrows keep 1.0.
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
        const previousAttacker = scene._ccCriticalCurrentAttacker;
        const previousChainActive = scene._ccChainDamageActive;
        const previousChainMultiplier = scene._ccChainDamageMultiplier;
        const hadOwnChainStepMethod = Object.prototype.hasOwnProperty.call(scene, "nextSkillChainStep");
        const previousChainStepMethod = scene.nextSkillChainStep;
        scene._ccCriticalCurrentAttacker = projectile && projectile.player || null;

        // Skill Chain normally exists only during activateSkill(). Break Arrow
        // resolves later, at projectile impact, so replay its captured multiplier
        // around this one damage call and restore all shared state immediately.
        if (projectile && projectile.isSkill) {
            scene._ccChainDamageActive = projectile.chainDamageActive === true;
            scene._ccChainDamageMultiplier =
                Math.max(1, Number(projectile.chainDamageMultiplier) || 1);
            // Popup styling asks the live chain object for its step. Activation
            // has already advanced that counter, so expose the captured step
            // only for this impact call, then restore the original method.
            if (scene._ccChainDamageActive &&
                Number.isFinite(Number(projectile.chainStep)) &&
                typeof previousChainStepMethod === "function") {
                scene.nextSkillChainStep = function() {
                    return Math.max(1, Math.floor(Number(projectile.chainStep)));
                };
            }
        }
        try {
            if (projectile && projectile.isSkill &&
                typeof scene.damageEnemyWithPopupType === "function") {
                return scene.damageEnemyWithPopupType(
                    enemy, projectile.amount, "skill", "BREAK ARROW"
                );
            }
            return scene.damageEnemy(enemy, projectile.amount);
        } finally {
            scene._ccCriticalCurrentAttacker = previousAttacker || null;
            scene._ccChainDamageActive = previousChainActive === true;
            scene._ccChainDamageMultiplier =
                Number.isFinite(Number(previousChainMultiplier))
                    ? Number(previousChainMultiplier) : 1.0;
            if (hadOwnChainStepMethod) {
                scene.nextSkillChainStep = previousChainStepMethod;
            } else {
                delete scene.nextSkillChainStep;
            }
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

    function setProjectileDisplaySize(sprite, bitmap, scaleMultiplier = 1) {
        const multiplier = Math.max(1, Math.min(2, Number(scaleMultiplier) || 1));
        const applySize = () => {
            if (!sprite || !sprite.parent || !bitmap ||
                !(bitmap.width > 0) || !(bitmap.height > 0)) return;
            const sourceLength = Math.max(bitmap.width, bitmap.height);
            const scale = PROJECTILE_DISPLAY_LENGTH / Math.max(1, sourceLength) * multiplier;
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

    proto.launchArrowProjectile = function(player, enemy, amount, options = null) {
        if (!isArcher(player) || !player.alive || !isValidTarget(enemy)) return false;
        const launchOptions = options && typeof options === "object" ? options : {};
        const straightPath = launchOptions.straightPath === true;
        const targetXAtLaunch = Number(enemy.x);
        const targetYAtLaunch = Number(enemy.y);
        if (!Number.isFinite(targetXAtLaunch) || !Number.isFinite(targetYAtLaunch)) return false;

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
        const initialDx = targetXAtLaunch - start.x;
        const initialDy = targetYAtLaunch - start.y;
        const initialDistance = Math.sqrt(initialDx * initialDx + initialDy * initialDy);
        const projectile = {
            sprite,
            player,
            target: enemy,
            amount: Math.max(0, Math.round(Number(amount) || 0)),
            x: start.x,
            y: start.y,
            // Skill projectiles retain this endpoint and direction. Normal arrows
            // leave straightPath=false and continue to home toward moving targets.
            straightPath,
            endX: straightPath ? targetXAtLaunch : null,
            endY: straightPath ? targetYAtLaunch : null,
            fixedRotation: initialDistance > 0
                ? Math.atan2(initialDy, initialDx) + Math.PI / 2 : 0,
            isSkill: launchOptions.isSkill === true,
            scaleMultiplier: Math.max(1, Math.min(2, Number(launchOptions.scaleMultiplier) || 1)),
            chainDamageActive: launchOptions.chainDamageActive === true,
            chainDamageMultiplier: Math.max(1, Number(launchOptions.chainDamageMultiplier) || 1),
            chainStep: Number.isFinite(Number(launchOptions.chainStep))
                ? Math.max(1, Math.floor(Number(launchOptions.chainStep))) : null,
            delay: 0,
            age: 0,
            removed: false
        };

        sprite.x = projectile.x;
        sprite.y = projectile.y;
        this._ccArrowProjectileLayer.addChild(sprite);
        setProjectileDisplaySize(sprite, bitmap, projectile.scaleMultiplier);
        if (straightPath) sprite.rotation = projectile.fixedRotation;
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

            // Break Arrow is non-homing: its endpoint is fixed at release.
            // Basic arrows retain their existing live target-following behavior.
            const targetX = projectile.straightPath === true
                ? Number(projectile.endX) : Number(enemy.x);
            const targetY = projectile.straightPath === true
                ? Number(projectile.endY) : Number(enemy.y);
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
            projectile.sprite.rotation = projectile.straightPath === true
                ? projectile.fixedRotation
                : Math.atan2(dy, dx) + Math.PI / 2;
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

    proto.queueBreakArrowSkillProjectile = function(player, enemy, amount) {
        if (!isArcher(player) || Number(player.databaseActorId) !== 1 ||
            !player.alive || !isValidTarget(enemy)) return false;

        // The skill clip owns the release event. If Actor Animation is disabled
        // or the expected profile is missing, let the generic executor retain its
        // immediate-damage compatibility path instead of consuming a dead queue.
        const animation = player._ccActorAnimation;
        if (!animation || !animation.profile ||
            !animation.profile.animations || !animation.profile.animations.skill) return false;

        if (!Array.isArray(player._ccPendingBreakArrowSkills)) {
            player._ccPendingBreakArrowSkills = [];
        }
        player._ccPendingBreakArrowSkills.push({
            target: enemy,
            amount: Math.max(0, Math.round(Number(amount) || 0)),
            chainDamageActive: this._ccChainDamageActive === true,
            chainDamageMultiplier: Math.max(1, Number(this._ccChainDamageMultiplier) || 1),
            chainStep: this._ccChainDamageActive === true &&
                typeof this.nextSkillChainStep === "function"
                ? this.nextSkillChainStep() : null
        });
        return true;
    };

    // Actor Animation calls this after the relevant frame has remained visible
    // for its complete duration. Normal attacks retain frame-20 release;
    // Reid's Slot 1 skill releases Break Arrow after skill frame 15.
    const originalFrameComplete = proto.onActorAnimationFrameComplete;
    proto.onActorAnimationFrameComplete = function(player, state, frameNumber, skillSlot = 0) {
        if (typeof originalFrameComplete === "function") {
            originalFrameComplete.call(this, player, state, frameNumber, skillSlot);
        }

        if (isArcher(player) && state === "attack" && frameNumber === 20) {
            const queue = player._ccPendingArrowAttacks;
            if (!Array.isArray(queue) || queue.length === 0) return;
            const pending = queue.shift();
            if (queue.length === 0) player._ccPendingArrowAttacks = [];
            if (player.alive && isValidTarget(pending.target)) {
                this.launchArrowProjectile(player, pending.target, pending.amount);
            }
            return;
        }

        if (isArcher(player) && Number(player.databaseActorId) === 1 &&
            state === "skill" && frameNumber === 15 && Number(skillSlot) === 0) {
            const queue = player._ccPendingBreakArrowSkills;
            if (!Array.isArray(queue) || queue.length === 0) return;
            const pending = queue.shift();
            if (queue.length === 0) player._ccPendingBreakArrowSkills = [];
            if (!player.alive || !isValidTarget(pending.target)) return;
            this.launchArrowProjectile(player, pending.target, pending.amount, {
                straightPath: true,
                scaleMultiplier: BREAK_ARROW_SCALE,
                isSkill: true,
                chainDamageActive: pending.chainDamageActive,
                chainDamageMultiplier: pending.chainDamageMultiplier,
                chainStep: pending.chainStep
            });
        }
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

    // An interrupted attack / skill must not release a stale queued projectile later.
    const originalAnimationInterrupted = proto.onActorAnimationInterrupted;
    proto.onActorAnimationInterrupted = function(player, previousState, nextState) {
        if (typeof originalAnimationInterrupted === "function") {
            originalAnimationInterrupted.call(this, player, previousState, nextState);
        }
        if (!isArcher(player)) return;
        if (previousState === "attack" && nextState !== "attack" &&
            Array.isArray(player._ccPendingArrowAttacks)) {
            player._ccPendingArrowAttacks.length = 0;
        }
        if (previousState === "skill" && nextState !== "skill" &&
            Array.isArray(player._ccPendingBreakArrowSkills)) {
            player._ccPendingBreakArrowSkills.length = 0;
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
        version: "0.2.0",
        image: IMAGE_FOLDER + IMAGE_NAME + ".png",
        damageOnImpact: true,
        breakArrowSkill: Object.freeze({
            actorId: 1,
            skillId: 161,
            slotIndex: 0,
            releaseFrame: 15,
            straightPath: true,
            scaleMultiplier: BREAK_ARROW_SCALE
        })
    });

    console.info(
        `[${PLUGIN_NAME}] Installed v0.2.0. Basic arrows remain homing; Break Arrow releases on skill frame 15 and deals damage on straight-path impact.`
    );
})();
