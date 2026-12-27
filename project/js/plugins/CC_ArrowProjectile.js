/*:
 * @target MZ
 * @plugindesc v0.3.26 Makes Rino's basic-arrow red trail independent of optional Battle VFX settings (RPG Maker MZ 1.8.0).
 * @author OpenAI
 *
 * @help
 * CC_ArrowProjectile.js v0.3.26
 * ---------------------------------------------------------------------------
 * OPTIONAL ADD-ON for CC_Prototype.js and Rino's Actor 1 animation.
 *
 * LOAD ORDER
 * Keep the established plugin order unchanged:
 *   9.  CC_ActorAnimation
 *   10. CC_ArrowProjectile
 *
 * ASSET INSTALLATION
 * Keep img/projectiles/arrow_steel_blue.png installed.
 *
 * BEHAVIOR
 * - Normal ARCHER attacks retain their frame-20 release and homing projectile.
 *   Rino additionally gets a small red trail on the launched arrow. The trail
 *   is part of the projectile renderer and does not depend on optional Battle
 *   VFX or the Basic Attack VFX setting. The bow-side release flash remains
 *   optional and is controlled by Options > Basic Attack VFX.
 * - Break Arrow (Actor 1 / Skill 161 / Slot 1) retains its frame-15 release
 *   and larger straight projectile. It leaves a short red energy trail while
 *   moving; the trail is limited to Break Arrow and fades behind the arrow.
 *   If its original target dies in flight, the arrow continues on the same ray,
 *   hitting the first valid enemy whose body footprint intersects its swept path. It is removed
 *   after that hit or after its full sprite clears the battlefield.
 * - Arrow Rain (Actor 1 / Skill 163 / Slot 3) releases 10 arrows in three waves:
 *   3 after frame 11, 3 after frame 12, and 4 after frame 13. Each arrow
 *   carries a short pale-cyan airflow trail while airborne; the trail ends
 *   on touchdown and does not remain under grounded misses.
 * - Projectile skills can define impactArea.mode as spreadOnly or damageArea.
 *   damageArea resolves each arrow independently against every valid enemy
 *   whose visible footprint intersects that arrow's impact circle / ellipse.
 * - Arrow Rain scatters 10 impacts across a circle with radius 1.0 times the
 *   live battlefield cell width around each assigned target. Its impact hit
 *   radius is separately configured in pixels. Every arrow can hit multiple
 *   enemies; an enemy hit by several arrows receives damage once per impact.
 * - A translucent orange circular marker shows each assigned target's scatter
 *   zone while Arrow Rain is active. The marker follows moving enemies.
 * - Each Arrow Rain arrow follows one continuous natural arc to its scatter
 *   point on the target's visible ground line. Its rotation follows the curve
 *   smoothly and naturally points downward as it reaches the ground. Landing
 *   points are clamped inside the enemy battlefield with enough margin to keep
 *   the complete arrow sprite visible near the lower / side boundaries. There
 *   is no separate vertical-drop phase or mid-air direction snap.
 * - Launched Arrow Rain arrows finish their flight even if the assigned target
 *   dies, leaves the battlefield or no enemies remain. Impact damage still
 *   checks every valid enemy at the final ground contact point.
 * - Damage and the SKILL popup resolve exactly once on touchdown. An Arrow
 *   Rain arrow that damages one or more valid enemies disappears immediately.
 *   A miss stays visible on the ground for 1.0 second, then fades over 0.7s.
 *   Missed arrows receive a subtle, rotation-aligned contact shadow beneath them.
 * - Formula-mode damage context, Critical passives and the Skill Chain
 *   multiplier / step captured at skill activation are restored per impact.
 * - Mana and cooldown are committed once when the skill activates. Interrupted
 *   Arrow Rain clips stop releasing later waves, but every arrow already
 *   released continues to its landing point. Hits disappear on impact; misses
 *   remain visible for the ground hold / fade so they can be counted.
 * - If Break Arrow's original target dies during its skill animation, the
 *   frame-15 release reacquires the nearest remaining valid in-range enemy.
 * - If the original target dies after release, the arrow keeps its original
 *   straight trajectory and can hit only the first valid enemy physically
 *   whose core body footprint intersects that path. It never redirects toward an off-path enemy; if
 *   nothing intersects, it flies straight until its full sprite clears the
 *   battlefield edge.
 * - Delayed projectile impacts refresh the boss HP HUD before checking battle
 *   results, so victory-delay presentation cannot leave a stale boss HP value.
 * - Concentration, other Actors, other skills and non-Archer attacks are unchanged.
 *
 * Target engine: RPG Maker MZ 1.8.0.
 */

(() => {
    "use strict";

    const PLUGIN_NAME = "CC_ArrowProjectile";
    const VERSION = "0.3.26";
    const IMAGE_FOLDER = "img/projectiles/";
    const IMAGE_NAME = "arrow_steel_blue";
    const PROJECTILE_SPEED = 960;       // Screen pixels per second.
    const PROJECTILE_DISPLAY_LENGTH = 78; // About 39% larger than v0.1.0.
    const BREAK_ARROW_SCALE = 1.30;       // Skill-specific; normal arrows keep 1.0.
    const BREAK_ARROW_TRAIL_LIFETIME = 0.18; // Seconds; short red trail behind the skill arrow.
    const BREAK_ARROW_TRAIL_SAMPLE_DISTANCE = 3; // Screen pixels between trail samples.
    const RINO_BASIC_TRAIL_LIFETIME = 0.12; // Seconds; subtle trail for normal arrows only.
    const RINO_BASIC_TRAIL_SAMPLE_DISTANCE = 5;
    const ARROW_RAIN_TRAIL_LIFETIME = 0.16; // Short wind wake, only while airborne.
    const ARROW_RAIN_TRAIL_SAMPLE_DISTANCE = 4;
    const ARROW_RAIN_WAVES = Object.freeze({ 11: 3, 12: 3, 13: 4 });
    const ARROW_RAIN_TOTAL = 10;
    const ARROW_RAIN_SPEED = 900;
    const ARROW_RAIN_MIN_FLIGHT = 0.30;
    const ARROW_RAIN_MAX_FLIGHT = 1.10;
    const ARROW_RAIN_ARC_HEIGHT_RATIO = 0.22;
    const ARROW_RAIN_GROUND_HOLD = 1.0;
    const ARROW_RAIN_GROUND_FADE = 0.7;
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

    function isRino(unit) {
        // Actor 1 is the project's stable Rino identity. Check it first so a
        // still-loading / unavailable animation manifest cannot suppress VFX.
        if (Number(unit && unit.databaseActorId) === 1) return true;
        const animationApi = window.CC_ActorAnimation;
        if (animationApi && typeof animationApi.profileForUnit === "function") {
            const profile = animationApi.profileForUnit(unit);
            return !!(profile && profile.profileId === "rino");
        }
        return false;
    }

    function isBasicAttackVfxEnabled() {
        const vfx = window.CC_BattleVFX;
        return !!(vfx && typeof vfx.isBasicAttackVfxEnabled === "function" &&
            vfx.isBasicAttackVfxEnabled());
    }

    function playRinoBasicArrowReleaseVfx(scene, player, target) {
        if (!isRino(player)) return false;
        const vfx = window.CC_BattleVFX;
        if (!vfx || typeof vfx.playBasicAttackPreset !== "function") return false;
        return vfx.playBasicAttackPreset(
            scene, player, target, "rino_basic_arrow_release"
        );
    }

    function isValidTarget(enemy) {
        return !!enemy && enemy.active && enemy.alive && !enemy.isEntering;
    }

    function supportsSkillReleaseFrames(slotIndex, expectedFrames) {
        const api = window.CC_ActorAnimation;
        const contract = api && api.skillReleaseFrames;
        if (!contract || !Array.isArray(expectedFrames)) return false;
        if (slotIndex === 0) {
            return expectedFrames.length === 1 &&
                Number(contract.slot1) === Number(expectedFrames[0]);
        }
        if (slotIndex === 2) {
            const actual = contract.slot3;
            return Array.isArray(actual) && actual.length === expectedFrames.length &&
                expectedFrames.every((frame, index) => Number(actual[index]) === Number(frame));
        }
        return false;
    }

    function normalizeImpactArea(value) {
        if (!value || typeof value !== "object") {
            // Backward-compatible default matches the current Arrow Rain spread.
            return {
                mode: "spreadOnly", shape: "ellipse",
                radiusX: 58, radiusY: 44,
                scaleWithTargetFootprint: true,
                footprintScaleX: 0.34, footprintScaleY: 0.32,
                minRadiusX: 20, minRadiusY: 16
            };
        }
        const mode = value.mode === "damageArea" ? "damageArea" : "spreadOnly";
        if (mode === "damageArea") {
            const shape = value.shape === "circle" ? "circle" : "ellipse";
            if (shape === "circle") {
                const radiusPx = Number(value.radiusPx);
                const scatterRadiusCells = Number(value.scatterRadiusCells);
                return {
                    mode, shape,
                    radiusPx: Number.isFinite(radiusPx) && radiusPx > 0 ? radiusPx : 1,
                    scatterRadiusCells: Number.isFinite(scatterRadiusCells) &&
                        scatterRadiusCells > 0 ? scatterRadiusCells : 0,
                    targetPolicy: "allValidEnemies"
                };
            }
            return {
                mode, shape,
                radiusX: Math.max(1, Number(value.radiusX) || 1),
                radiusY: Math.max(1, Number(value.radiusY) || 1),
                targetPolicy: "allValidEnemies"
            };
        }
        return {
            mode, shape: "ellipse",
            radiusX: Math.max(1, Number(value.radiusX) || 58),
            radiusY: Math.max(1, Number(value.radiusY) || 44),
            scaleWithTargetFootprint: value.scaleWithTargetFootprint === true,
            footprintScaleX: Math.max(0.01, Number(value.footprintScaleX) || 0.34),
            footprintScaleY: Math.max(0.01, Number(value.footprintScaleY) || 0.32),
            minRadiusX: Math.max(1, Number(value.minRadiusX) || 20),
            minRadiusY: Math.max(1, Number(value.minRadiusY) || 16)
        };
    }

    function projectileImpactTargets(scene, projectile, impactX, impactY) {
        const area = projectile && projectile.impactArea;
        if (!area || area.mode !== "damageArea") {
            return isValidTarget(projectile && projectile.target)
                ? [projectile.target] : [];
        }
        const candidates = Array.isArray(scene && scene._enemies) ? scene._enemies : [];
        return candidates.filter(enemy => {
            if (!isValidTarget(enemy)) return false;
            const width = scene && typeof scene.enemyWidthPx === "function"
                ? Math.max(0, Number(scene.enemyWidthPx(enemy)) || 0) : 0;
            const height = scene && typeof scene.enemyHeightPx === "function"
                ? Math.max(0, Number(scene.enemyHeightPx(enemy)) || 0) : 0;
            const dx = Math.max(0, Math.abs(Number(enemy.x) - impactX) - width / 2);
            const dy = Math.max(0, Math.abs(Number(enemy.y) - impactY) - height / 2);
            if (area.shape === "circle") {
                const radius = Math.max(1, Number(area.radiusPx) || 1);
                return dx * dx + dy * dy <= radius * radius;
            }
            const radiusX = Math.max(1, Number(area.radiusX) || 1);
            const radiusY = Math.max(1, Number(area.radiusY) || 1);
            return (dx * dx) / (radiusX * radiusX) +
                (dy * dy) / (radiusY * radiusY) <= 1;
        });
    }

    function applyProjectileImpact(scene, projectile, impactX, impactY) {
        const targets = projectileImpactTargets(scene, projectile, impactX, impactY);
        let appliedCount = 0;
        for (const target of targets) {
            if (!isValidTarget(target)) continue;
            if (damageFromProjectile(scene, projectile, target)) appliedCount++;
        }
        return appliedCount;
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
            const applyImpactDamage = () => {
                if (projectile && projectile.isSkill &&
                    typeof scene.damageEnemyWithPopupType === "function") {
                    return scene.damageEnemyWithPopupType(
                        enemy,
                        projectile.amount,
                        "skill",
                        String(projectile.popupLabel || "BREAK ARROW")
                    );
                }
                return scene.damageEnemy(enemy, projectile.amount);
            };
            let formulaContext = projectile && projectile.formulaContext || null;
            if (!formulaContext && projectile && !projectile.isSkill &&
                typeof scene.createBasicDamageFormulaContext === "function") {
                formulaContext = scene.createBasicDamageFormulaContext(
                    projectile.player, projectile.amount
                );
            }
            if (formulaContext && typeof scene.withDamageFormulaContext === "function") {
                return scene.withDamageFormulaContext(
                    projectile.player, formulaContext, applyImpactDamage
                );
            }
            return applyImpactDamage();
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
        const trailGraphics = projectile.trailGraphics;
        if (trailGraphics && trailGraphics.parent) trailGraphics.parent.removeChild(trailGraphics);
        if (trailGraphics && typeof trailGraphics.destroy === "function") trailGraphics.destroy();
        projectile.trailGraphics = null;
        if (Array.isArray(projectile.trailPoints)) projectile.trailPoints.length = 0;
        const groundShadow = projectile.groundShadow;
        const groundTipDot = projectile.groundTipDot;
        if (groundTipDot && groundTipDot.parent) {
            groundTipDot.parent.removeChild(groundTipDot);
        }
        if (groundTipDot && typeof groundTipDot.destroy === "function") {
            groundTipDot.destroy();
        } else if (groundTipDot && typeof groundTipDot.clear === "function") {
            groundTipDot.clear();
        }
        projectile.groundTipDot = null;
        if (groundShadow && groundShadow.parent) {
            groundShadow.parent.removeChild(groundShadow);
        }
        if (groundShadow && "bitmap" in groundShadow) {
            groundShadow.bitmap = null;
        }
        if (groundShadow && typeof groundShadow.destroy === "function") {
            groundShadow.destroy();
        } else if (groundShadow && typeof groundShadow.clear === "function") {
            groundShadow.clear();
        }
        projectile.groundShadow = null;
        if (sprite && sprite.parent) sprite.parent.removeChild(sprite);
        if (scene && Array.isArray(scene._ccArrowProjectiles)) {
            const index = scene._ccArrowProjectiles.indexOf(projectile);
            if (index >= 0) scene._ccArrowProjectiles.splice(index, 1);
        }
        if (sprite) sprite.bitmap = null;
    }


    function createProjectileTrail(scene, projectile) {
        const pixi = window.PIXI;
        const layer = scene && scene._ccArrowProjectileLayer;
        if (!projectile || !layer || !pixi || typeof pixi.Graphics !== "function") return null;
        const graphics = new pixi.Graphics();
        const children = Array.isArray(layer.children) ? layer.children : [];
        const arrowIndex = children.indexOf(projectile.sprite);
        if (arrowIndex >= 0 && typeof layer.addChildAt === "function") {
            layer.addChildAt(graphics, arrowIndex);
        } else if (typeof layer.addChild === "function") {
            layer.addChild(graphics);
        } else {
            if (typeof graphics.destroy === "function") graphics.destroy();
            return null;
        }
        projectile.trailGraphics = graphics;
        projectile.trailPoints = [{ x: Number(projectile.x) || 0, y: Number(projectile.y) || 0, age: 0 }];
        return graphics;
    }

    function updateProjectileTrail(projectile, delta) {
        const graphics = projectile && projectile.trailGraphics;
        const points = projectile && projectile.trailPoints;
        if (!graphics || !Array.isArray(points) || projectile.removed) return;
        const windTrail = projectile.trailStyle === "wind";
        const basicRedTrail = projectile.trailStyle === "basicRed";
        const lifetime = windTrail ? ARROW_RAIN_TRAIL_LIFETIME :
            (basicRedTrail ? RINO_BASIC_TRAIL_LIFETIME : BREAK_ARROW_TRAIL_LIFETIME);
        const sampleDistance = windTrail ? ARROW_RAIN_TRAIL_SAMPLE_DISTANCE :
            (basicRedTrail ? RINO_BASIC_TRAIL_SAMPLE_DISTANCE : BREAK_ARROW_TRAIL_SAMPLE_DISTANCE);
        const dt = Math.max(0, Math.min(0.1, Number(delta) || 0));
        for (const point of points) point.age += dt;
        const x = Number(projectile.x), y = Number(projectile.y);
        if (Number.isFinite(x) && Number.isFinite(y)) {
            const last = points[points.length - 1];
            const dx = x - last.x, dy = y - last.y;
            if (dx * dx + dy * dy >= sampleDistance * sampleDistance) {
                points.push({ x, y, age: 0 });
            }
        }
        while (points.length > 0 && points[0].age >= lifetime) points.shift();
        while (points.length > (windTrail ? 22 : (basicRedTrail ? 9 : 14))) points.shift();
        graphics.clear();
        if (points.length < 2) return;
        for (let i = 1; i < points.length; i++) {
            const previous = points[i - 1], current = points[i];
            const age = (previous.age + current.age) * 0.5;
            const fade = Math.max(0, Math.min(1, 1 - age / lifetime));
            if (fade <= 0) continue;
            const dx = current.x - previous.x;
            const dy = current.y - previous.y;
            const length = Math.max(0.001, Math.hypot(dx, dy));
            const normalX = -dy / length;
            const normalY = dx / length;
            if (windTrail) {
                // Pale cyan slipstream: a soft outer wake and a narrow white core.
                // The short lifetime keeps ten concurrent arrows visually distinct.
                graphics.lineStyle(6.0 * fade + 0.2, 0x43aeca, 0.18 * fade);
                graphics.moveTo(previous.x, previous.y);
                graphics.lineTo(current.x, current.y);
                graphics.lineStyle(2.4 * fade + 0.18, 0xd9f8ff, 0.58 * fade);
                graphics.moveTo(previous.x, previous.y);
                graphics.lineTo(current.x, current.y);
                graphics.lineStyle(1.0 * fade + 0.1, 0x79d8f0, 0.28 * fade);
                graphics.moveTo(previous.x + normalX * 3, previous.y + normalY * 3);
                graphics.lineTo(current.x + normalX * 3, current.y + normalY * 3);
            } else if (basicRedTrail) {
                // Rino's normal arrow uses a thinner, shorter red wake than
                // Break Arrow. No blur filter or extra particle sprites.
                graphics.lineStyle(3.4 * fade + 0.18, 0x8f1425, 0.24 * fade);
                graphics.moveTo(previous.x, previous.y);
                graphics.lineTo(current.x, current.y);
                graphics.lineStyle(1.45 * fade + 0.12, 0xff465d, 0.72 * fade);
                graphics.moveTo(previous.x, previous.y);
                graphics.lineTo(current.x, current.y);
            } else {
                // Preserve Break Arrow's existing red trail appearance.
                graphics.lineStyle(8 * fade + 0.5, 0x9e1427, 0.30 * fade);
                graphics.moveTo(previous.x, previous.y);
                graphics.lineTo(current.x, current.y);
                graphics.lineStyle(3.8 * fade + 0.35, 0xff3b4f, 0.86 * fade);
                graphics.moveTo(previous.x, previous.y);
                graphics.lineTo(current.x, current.y);
            }
        }
    }

    function removeProjectileTrail(projectile) {
        const graphics = projectile && projectile.trailGraphics;
        if (graphics && graphics.parent) graphics.parent.removeChild(graphics);
        if (graphics && typeof graphics.destroy === "function") graphics.destroy();
        if (projectile) {
            projectile.trailGraphics = null;
            if (Array.isArray(projectile.trailPoints)) projectile.trailPoints.length = 0;
        }
    }

    function createLandedArrowShadow(scene, projectile, impactX, impactY) {
        const layer = scene && scene._ccArrowProjectileLayer;
        const arrow = projectile && projectile.sprite;
        if (!projectile || projectile.groundShadow || !layer ||
            typeof Sprite !== "function" || !arrow || !arrow.bitmap) return null;

        // Use the actual arrow silhouette as its ground shadow. This keeps the
        // head, shaft and fletching in the correct proportions and orientation,
        // instead of adding detached geometric marks around a very thin sprite.
        const shadow = new Sprite(arrow.bitmap);
        if (shadow.anchor && typeof shadow.anchor.set === "function") {
            const anchorX = arrow.anchor ? Number(arrow.anchor.x) : 0.5;
            const anchorY = arrow.anchor ? Number(arrow.anchor.y) : 0.5;
            shadow.anchor.set(
                Number.isFinite(anchorX) ? anchorX : 0.5,
                Number.isFinite(anchorY) ? anchorY : 0.5
            );
        }
        if (shadow.scale && typeof shadow.scale.set === "function") {
            const scaleX = arrow.scale ? Number(arrow.scale.x) : 1;
            const scaleY = arrow.scale ? Number(arrow.scale.y) : 1;
            shadow.scale.set(
                (Number.isFinite(scaleX) ? scaleX : 1) * 1.04,
                (Number.isFinite(scaleY) ? scaleY : 1) * 1.04
            );
        }
        shadow.x = (Number(arrow.x) || impactX) + 2;
        shadow.y = (Number(arrow.y) || impactY) + 3;
        shadow.rotation = Number(arrow.rotation) || 0;
        shadow.tint = 0x101820;
        shadow.alpha = 0.18;
        shadow.visible = true;

        const children = Array.isArray(layer.children) ? layer.children : [];
        const arrowIndex = children.indexOf(arrow);
        if (arrowIndex >= 0 && typeof layer.addChildAt === "function") {
            layer.addChildAt(shadow, arrowIndex);
        } else if (typeof layer.addChild === "function") {
            layer.addChild(shadow);
        } else {
            shadow.bitmap = null;
            if (typeof shadow.destroy === "function") shadow.destroy();
            return null;
        }

        projectile.groundShadow = shadow;
        return shadow;
    }

    function createLandedArrowTipDot(scene, projectile) {
        const pixi = window.PIXI;
        const layer = scene && scene._ccArrowProjectileLayer;
        const arrow = projectile && projectile.sprite;
        if (!projectile || projectile.groundTipDot || !layer || !arrow ||
            !pixi || typeof pixi.Graphics !== "function") return null;

        // The source image points upward and the sprite uses a centred anchor.
        // In screen coordinates, its tip is therefore offset by (+sin, -cos)
        // along the arrow's current rotation.
        const anchorY = arrow.anchor &&
            Number.isFinite(Number(arrow.anchor.y))
            ? Math.max(0, Math.min(1, Number(arrow.anchor.y))) : 0.5;
        const bitmapHeight = arrow.bitmap && Number(arrow.bitmap.height) > 0
            ? Number(arrow.bitmap.height) : 0;
        const scaleY = arrow.scale && Number.isFinite(Number(arrow.scale.y))
            ? Math.abs(Number(arrow.scale.y)) : 1;
        const renderedHeight = bitmapHeight > 0
            ? bitmapHeight * scaleY
            : PROJECTILE_DISPLAY_LENGTH *
                Math.max(1, Number(projectile.scaleMultiplier) || 1);
        // The point sits slightly inside the visible arrowhead, not beyond
        // the very top edge of the bitmap. Four rendered pixels keep it seated
        // on the metal head instead of looking detached.
        const tipDistance = Math.max(0, renderedHeight * anchorY - 4);
        const rotation = Number(arrow.rotation) || 0;
        const dot = new pixi.Graphics();

        dot.beginFill(0x17232d, 0.68);
        dot.drawCircle(0, 0, 1.65);
        dot.endFill();
        dot.x = arrow.x + Math.sin(rotation) * tipDistance;
        dot.y = arrow.y - Math.cos(rotation) * tipDistance;
        dot.alpha = 1;
        dot.visible = true;

        const children = Array.isArray(layer.children) ? layer.children : [];
        const arrowIndex = children.indexOf(arrow);
        if (arrowIndex >= 0 && typeof layer.addChildAt === "function") {
            layer.addChildAt(dot, arrowIndex + 1);
        } else if (typeof layer.addChild === "function") {
            layer.addChild(dot);
        } else {
            if (typeof dot.destroy === "function") dot.destroy();
            return null;
        }

        projectile.groundTipDot = dot;
        projectile.groundTipDotDistance = tipDistance;
        return dot;
    }

    function resolveProjectileImpact(scene, projectile, impactX, impactY) {
        if (!projectile || projectile.impactResolved) return 0;
        projectile.impactResolved = true;
        // Arrow Rain airflow exists only during flight; never leave a trail on a
        // grounded miss or persist it through the touchdown damage event.
        removeProjectileTrail(projectile);
        const appliedCount = applyProjectileImpact(scene, projectile, impactX, impactY);
        if (projectile.lingerOnGround === true && appliedCount === 0) {
            // Keep only genuine misses on the battlefield. Any successful
            // impact has already damaged at least one valid enemy and should
            // disappear immediately so the remaining arrows show misses.
            projectile.landed = true;
            projectile.landedElapsed = 0;
            projectile.landedBaseX = impactX;
            projectile.landedBaseY = impactY;
            projectile.x = impactX;
            projectile.y = impactY;
            if (projectile.sprite) {
                projectile.sprite.x = impactX;
                projectile.sprite.y = impactY;
                projectile.sprite.visible = true;
                projectile.sprite.alpha = 1;
            }
            createLandedArrowShadow(scene, projectile, impactX, impactY);
            createLandedArrowTipDot(scene, projectile);
        } else {
            removeProjectile(scene, projectile);
        }
        if (appliedCount > 0) {
            // Projectile impacts are delayed and may deliver the final hit that
            // starts the victory presentation delay. The core update loop
            // freezes before its regular HUD refresh during that delay, so sync
            // the boss bar now to avoid leaving its previous HP visible.
            if (typeof scene.refreshBossHud === "function") {
                scene.refreshBossHud();
            }
            if (typeof scene.checkBattleResult === "function") {
                scene.checkBattleResult();
            }
        }
        return appliedCount;
    }

    function updateLandedProjectile(scene, projectile, delta) {
        projectile.landedElapsed = Math.max(0,
            Number(projectile.landedElapsed) || 0) + delta;
        const elapsed = projectile.landedElapsed;
        const sprite = projectile.sprite;
        if (sprite) {
            // The arrow stops at its impact coordinate. The shadow is simply a
            // tinted copy of the same silhouette, kept a few pixels down-screen.
            sprite.x = Number(projectile.landedBaseX);
            sprite.y = Number(projectile.landedBaseY);
            sprite.visible = true;
            if (projectile.groundShadow) {
                projectile.groundShadow.x = sprite.x + 2;
                projectile.groundShadow.y = sprite.y + 3;
                projectile.groundShadow.rotation = sprite.rotation;
            }
            if (projectile.groundTipDot) {
                const rotation = Number(sprite.rotation) || 0;
                const tipDistance = Number(projectile.groundTipDotDistance) || 0;
                projectile.groundTipDot.x = sprite.x + Math.sin(rotation) * tipDistance;
                projectile.groundTipDot.y = sprite.y - Math.cos(rotation) * tipDistance;
            }

            if (elapsed <= ARROW_RAIN_GROUND_HOLD) {
                sprite.alpha = 1;
                if (projectile.groundShadow) projectile.groundShadow.alpha = 0.18;
                if (projectile.groundTipDot) projectile.groundTipDot.alpha = 1;
            } else {
                const fadeProgress = Math.max(0, Math.min(1,
                    (elapsed - ARROW_RAIN_GROUND_HOLD) / ARROW_RAIN_GROUND_FADE));
                sprite.alpha = 1 - fadeProgress;
                if (projectile.groundShadow) {
                    projectile.groundShadow.alpha = 0.18 * (1 - fadeProgress);
                }
                if (projectile.groundTipDot) {
                    projectile.groundTipDot.alpha = 1 - fadeProgress;
                }
            }
        }
        if (elapsed >= ARROW_RAIN_GROUND_HOLD + ARROW_RAIN_GROUND_FADE) {
            removeProjectile(scene, projectile);
        }
    }

    function arrowRainScatterRadius(scene, impactArea) {
        const cellWidth = Number(scene && scene._layout && scene._layout.cellWidth);
        const cells = Number(impactArea && impactArea.scatterRadiusCells);
        if (!Number.isFinite(cellWidth) || cellWidth <= 0 ||
            !Number.isFinite(cells) || cells <= 0) return 0;
        return cellWidth * cells;
    }

    function arrowRainClampLandingPoint(scene, x, y) {
        const layout = scene && scene._layout;
        if (!layout) return { x, y };

        const left = Number(layout.left);
        const right = Number(layout.splitX);
        const top = Number(layout.top);
        const bottom = Number(layout.bottom);
        if (![left, right, top, bottom].every(Number.isFinite) ||
            right <= left || bottom <= top) {
            return { x, y };
        }

        // The arrow sprite is centre-anchored and rendered at 78px long.
        // Keep its centre half a sprite-length inside the battlefield so the
        // complete graphic stays visible even when it points vertically.
        const margin = Math.min(PROJECTILE_DISPLAY_LENGTH * 0.5,
            (right - left) * 0.5, (bottom - top) * 0.5);
        const minX = left + margin;
        const maxX = right - margin;
        const minY = top + margin;
        const maxY = bottom - margin;
        return {
            x: Math.max(minX, Math.min(maxX, x)),
            y: Math.max(minY, Math.min(maxY, y))
        };
    }

    function arrowRainGroundY(scene, enemy, fallbackRootY = null) {
        const fallbackValue = fallbackRootY === null || fallbackRootY === undefined
            ? NaN : Number(fallbackRootY);
        const rootY = Number.isFinite(fallbackValue)
            ? fallbackValue : Number(enemy && enemy.y);
        if (!Number.isFinite(rootY)) return NaN;

        // The core already resolves the rendered ground contact point using the
        // Database Bridge battler sprite's bitmap, scale and anchor. Reuse that
        // exact alignment so projectiles land on the visible ground, not the
        // enemy's centre / transparent hit-anchor centre.
        if (scene && typeof scene.warriorEnemyVisualBottomOffset === "function") {
            const visibleBottomOffset = Number(scene.warriorEnemyVisualBottomOffset(enemy));
            if (Number.isFinite(visibleBottomOffset)) return rootY + visibleBottomOffset;
        }

        const height = scene && typeof scene.enemyHeightPx === "function"
            ? Number(scene.enemyHeightPx(enemy)) : 74;
        return rootY + (Number.isFinite(height) && height > 0 ? height * 0.39 : 29);
    }

    function ensureArrowRainAreaMarkerLayer(scene) {
        if (!scene._ccArrowRainAreaMarkerLayer ||
            scene._ccArrowRainAreaMarkerLayer.parent !== scene) {
            scene._ccArrowRainAreaMarkerLayer = new Sprite();
            scene.addChild(scene._ccArrowRainAreaMarkerLayer);
        }
        const pixi = window.PIXI;
        const layout = scene._layout;
        if (!scene._ccArrowRainAreaMask && pixi && typeof pixi.Graphics === "function" &&
            layout && Number.isFinite(Number(layout.splitX))) {
            const mask = new pixi.Graphics();
            mask.beginFill(0xffffff, 1);
            mask.drawRect(
                Number(layout.left) || 0,
                Number(layout.top) || 0,
                Math.max(0, Number(layout.splitX) - (Number(layout.left) || 0)),
                Math.max(0, Number(layout.bottom) - (Number(layout.top) || 0))
            );
            mask.endFill();
            mask.renderable = false;
            scene.addChild(mask);
            scene._ccArrowRainAreaMask = mask;
            scene._ccArrowRainAreaMarkerLayer.mask = mask;
        }
        return !!scene._ccArrowRainAreaMarkerLayer;
    }

    function createArrowRainAreaMarker(scene, target, radius) {
        const pixi = window.PIXI;
        if (!scene || !target || !Number.isFinite(radius) || radius <= 0 ||
            !pixi || typeof pixi.Graphics !== "function" ||
            !ensureArrowRainAreaMarkerLayer(scene)) return null;
        if (!Array.isArray(scene._ccArrowRainAreaMarkers)) {
            scene._ccArrowRainAreaMarkers = [];
        }

        // Markers are clipped to the enemy battlefield half, so large scatter
        // circles never tint the allied formation or the top / bottom HUD.
        const sprite = new pixi.Graphics();
        sprite.beginFill(0xff842c, 0.13);
        sprite.drawCircle(0, 0, radius);
        sprite.endFill();
        sprite.lineStyle(3, 0xffa34e, 0.72);
        sprite.drawCircle(0, 0, radius);
        sprite.x = Number(target.x) || 0;
        sprite.y = Number(target.y) || 0;
        sprite.alpha = 0.9;
        scene._ccArrowRainAreaMarkerLayer.addChild(sprite);
        const marker = { target, sprite, remaining: 2.4, maxLife: 2.4 };
        scene._ccArrowRainAreaMarkers.push(marker);
        return marker;
    }

    function refreshArrowRainAreaMarker(scene, target) {
        const markers = scene && scene._ccArrowRainAreaMarkers;
        if (!Array.isArray(markers)) return;
        const marker = markers.find(entry => entry && entry.target === target);
        if (marker) {
            marker.remaining = 2.4;
            marker.maxLife = 2.4;
        }
    }

    function removeArrowRainAreaMarker(scene, marker) {
        if (!marker) return;
        const sprite = marker.sprite;
        if (sprite && sprite.parent) sprite.parent.removeChild(sprite);
        if (sprite && typeof sprite.destroy === "function") {
            sprite.destroy({ children: true });
        }
        const markers = scene && scene._ccArrowRainAreaMarkers;
        if (Array.isArray(markers)) {
            const index = markers.indexOf(marker);
            if (index >= 0) markers.splice(index, 1);
        }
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

    // Break Arrow continuation uses the same canonical enemy body dimensions
    // as the core battle collision system. The smaller hit radius used by normal
    // homing arrows is intentionally not reused here: it can miss a body that
    // the straight continuation visibly crosses.
    function enemyProjectileBodyHalfExtents(scene, enemy) {
        let halfWidth = scene && typeof scene.enemyBodyHalfWidth === "function"
            ? Number(scene.enemyBodyHalfWidth(enemy)) : NaN;
        let halfHeight = scene && typeof scene.enemyBodyHalfHeight === "function"
            ? Number(scene.enemyBodyHalfHeight(enemy)) : NaN;

        // Compatibility fallback for an older core without the body helpers.
        if (!Number.isFinite(halfWidth) || halfWidth <= 0) {
            const width = scene && typeof scene.enemyWidthPx === "function"
                ? Number(scene.enemyWidthPx(enemy)) : 112;
            halfWidth = Math.max(1, Number.isFinite(width) && width > 0 ? width : 112) * 0.44;
        }
        if (!Number.isFinite(halfHeight) || halfHeight <= 0) {
            const height = scene && typeof scene.enemyHeightPx === "function"
                ? Number(scene.enemyHeightPx(enemy)) : 74;
            halfHeight = Math.max(1, Number.isFinite(height) && height > 0 ? height : 74) * 0.40;
        }
        return { halfWidth, halfHeight };
    }

    // Segment-vs-AABB slab test. Returns the first entry fraction in [0, 1],
    // including zero when the segment begins inside the enemy body.
    function segmentBodyEntryT(startX, startY, endX, endY,
        centerX, centerY, halfWidth, halfHeight) {
        const dx = endX - startX;
        const dy = endY - startY;
        let entryT = 0;
        let exitT = 1;
        const axes = [
            { origin: startX, delta: dx, min: centerX - halfWidth, max: centerX + halfWidth },
            { origin: startY, delta: dy, min: centerY - halfHeight, max: centerY + halfHeight }
        ];

        for (const axis of axes) {
            if (Math.abs(axis.delta) < 0.000001) {
                if (axis.origin < axis.min || axis.origin > axis.max) return null;
                continue;
            }
            const first = (axis.min - axis.origin) / axis.delta;
            const second = (axis.max - axis.origin) / axis.delta;
            const near = Math.min(first, second);
            const far = Math.max(first, second);
            entryT = Math.max(entryT, near);
            exitT = Math.min(exitT, far);
            if (entryT > exitT) return null;
        }
        return entryT <= 1 && exitT >= 0 ? Math.max(0, entryT) : null;
    }

    // Swept collision is used only after Break Arrow's original target dies.
    // Check each live enemy's canonical body rectangle and select the earliest
    // body entry along this frame's movement segment, preventing fast tunnelling.
    function firstEnemyHitOnSegment(scene, startX, startY, endX, endY) {
        const enemies = Array.isArray(scene && scene._enemies)
            ? scene._enemies : [];
        let best = null;
        let bestT = Infinity;

        for (const enemy of enemies) {
            if (!isValidTarget(enemy)) continue;
            const enemyX = Number(enemy.x);
            const enemyY = Number(enemy.y);
            if (!Number.isFinite(enemyX) || !Number.isFinite(enemyY)) continue;

            const bounds = enemyProjectileBodyHalfExtents(scene, enemy);
            const entryT = segmentBodyEntryT(
                startX, startY, endX, endY,
                enemyX, enemyY, bounds.halfWidth, bounds.halfHeight
            );
            if (entryT === null || entryT >= bestT) continue;

            bestT = entryT;
            best = {
                enemy,
                x: startX + (endX - startX) * entryT,
                y: startY + (endY - startY) * entryT,
                t: entryT
            };
        }
        return best;
    }
    // When Break Arrow's original target is already dead at frame-15 release,
    // keep the committed shot useful by reacquiring the nearest currently
    // valid enemy in the Actor's normal strike range. This does not change the
    // skill's initial target-selection or range rules.
    function findBreakArrowReleaseFallback(scene, player, originalTarget) {
        if (!scene || !player || typeof scene.enemiesInPlayerRange !== "function") {
            return null;
        }
        const candidates = scene.enemiesInPlayerRange(player, true);
        if (!Array.isArray(candidates)) return null;
        for (const candidate of candidates) {
            if (candidate !== originalTarget && isValidTarget(candidate)) return candidate;
        }
        return null;
    }

    function projectileOutsideBattlefield(scene, projectile) {
        const layout = scene && scene._layout;
        const graphics = window.Graphics;
        const left = Number.isFinite(Number(layout && layout.left))
            ? Number(layout.left) : 0;
        const right = Number.isFinite(Number(layout && layout.right))
            ? Number(layout.right) : (Number(graphics && graphics.width) || 1280);
        const top = Number.isFinite(Number(layout && layout.top))
            ? Number(layout.top) : 0;
        const bottom = Number.isFinite(Number(layout && layout.bottom))
            ? Number(layout.bottom) : (Number(graphics && graphics.height) || 720);
        const scale = Math.max(1, Number(projectile && projectile.scaleMultiplier) || 1);
        // Wait until the complete enlarged arrow has cleared the board edge.
        const margin = PROJECTILE_DISPLAY_LENGTH * scale * 0.5;
        const x = Number(projectile && projectile.x);
        const y = Number(projectile && projectile.y);
        return !Number.isFinite(x) || !Number.isFinite(y) ||
            x < left - margin || x > right + margin ||
            y < top - margin || y > bottom + margin;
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
            this._ccArrowRainAreaMarkers = [];
            this._ccArrowRainAreaMarkerLayer = new Sprite();
            this.addChild(this._ccArrowRainAreaMarkerLayer);
            this._ccArrowProjectileLayer = new Sprite();
            this.addChild(this._ccArrowProjectileLayer);
            return result;
        };
    }

    proto.launchArrowProjectile = function(player, enemy, amount, options = null) {
        const launchOptions = options && typeof options === "object" ? options : {};
        const allowInvalidTarget = launchOptions.allowInvalidTarget === true;
        if (!isArcher(player) || !player.alive || !enemy ||
            (!isValidTarget(enemy) && !allowInvalidTarget)) return false;
        const straightPath = launchOptions.straightPath === true;
        const arcPath = launchOptions.arcPath === true;
        const suppliedTargetPosition = launchOptions.targetPosition &&
            typeof launchOptions.targetPosition === "object"
            ? launchOptions.targetPosition : null;
        const suppliedX = suppliedTargetPosition ? Number(suppliedTargetPosition.x) : NaN;
        const suppliedY = suppliedTargetPosition ? Number(suppliedTargetPosition.y) : NaN;
        const targetXAtLaunch = Number.isFinite(suppliedX) ? suppliedX : Number(enemy.x);
        const targetYAtLaunch = Number.isFinite(suppliedY) ? suppliedY : Number(enemy.y);
        if (!Number.isFinite(targetXAtLaunch) || !Number.isFinite(targetYAtLaunch)) return false;

        if (!Array.isArray(this._ccArrowProjectiles)) {
            this._ccArrowProjectiles = [];
        }
        if (!this._ccArrowProjectileLayer ||
            this._ccArrowProjectileLayer.parent !== this) {
            this._ccArrowProjectileLayer = new Sprite();
            this.addChild(this._ccArrowProjectileLayer);
        }

        // The red arrow wake is intrinsic to Rino's normal projectile. It must
        // not depend on optional CC_BattleVFX or the separate bow-flash toggle.
        const basicAttackTrail = launchOptions.isSkill !== true && isRino(player);
        const bitmap = ImageManager.loadBitmap(IMAGE_FOLDER, IMAGE_NAME, 0, true);
        const sprite = new Sprite(bitmap);
        if (sprite.anchor && typeof sprite.anchor.set === "function") {
            sprite.anchor.set(0.5, 0.5);
        }
        sprite.visible = false;

        const start = projectileStartPoint(this, player);
        start.x += Number(launchOptions.startOffsetX) || 0;
        start.y += Number(launchOptions.startOffsetY) || 0;
        const initialDx = targetXAtLaunch - start.x;
        const initialDy = targetYAtLaunch - start.y;
        const initialDistance = Math.sqrt(initialDx * initialDx + initialDy * initialDy);
        const arcDuration = Number.isFinite(Number(launchOptions.arcDuration))
            ? Math.max(ARROW_RAIN_MIN_FLIGHT, Math.min(
                ARROW_RAIN_MAX_FLIGHT, Number(launchOptions.arcDuration)))
            : Math.max(ARROW_RAIN_MIN_FLIGHT, Math.min(
                ARROW_RAIN_MAX_FLIGHT, initialDistance / ARROW_RAIN_SPEED));
        const suppliedGroundY = Number(launchOptions.targetGroundY);
        const targetGroundYAtLaunch = Number.isFinite(suppliedGroundY)
            ? suppliedGroundY : arrowRainGroundY(this, enemy, targetYAtLaunch);
        const projectile = {
            sprite,
            player,
            target: enemy,
            targetLastX: targetXAtLaunch,
            targetLastY: targetYAtLaunch,
            targetLastGroundY: targetGroundYAtLaunch,
            targetGroundYOffset: targetGroundYAtLaunch - targetYAtLaunch,
            persistAfterTargetInvalid: launchOptions.persistAfterTargetInvalid === true,
            lingerOnGround: launchOptions.lingerOnGround === true,
            landed: false,
            landedElapsed: 0,
            impactResolved: false,
            amount: Math.max(0, Math.round(Number(amount) || 0)),
            formulaContext: launchOptions.formulaContext &&
                typeof launchOptions.formulaContext === "object"
                ? Object.assign({}, launchOptions.formulaContext) : null,
            x: start.x,
            y: start.y,
            startX: start.x,
            startY: start.y,
            // Normal arrows home directly; Break Arrow holds a straight endpoint;
            // Arrow Rain follows a continuous arc to the target's visible ground line.
            straightPath,
            arcPath,
            endX: straightPath ? targetXAtLaunch : null,
            endY: straightPath ? targetYAtLaunch : null,
            arcElapsed: 0,
            arcDuration,
            arcHeight: Math.max(32, Math.min(220,
                Number(launchOptions.arcHeight) || initialDistance * ARROW_RAIN_ARC_HEIGHT_RATIO)),
            endOffsetX: Number(launchOptions.endOffsetX) || 0,
            endOffsetY: Number(launchOptions.endOffsetY) || 0,
            impactArea: launchOptions.impactArea
                ? normalizeImpactArea(launchOptions.impactArea) : null,
            fixedRotation: initialDistance > 0
                ? Math.atan2(initialDy, initialDx) + Math.PI / 2 : 0,
            pathDirectionX: initialDistance > 0 ? initialDx / initialDistance : 0,
            pathDirectionY: initialDistance > 0 ? initialDy / initialDistance : 0,
            continueAfterTargetDeath: launchOptions.continueAfterTargetDeath === true,
            continuingAfterTargetDeath: false,
            isSkill: launchOptions.isSkill === true,
            redTrail: launchOptions.redTrail === true,
            basicAttackTrail,
            trailStyle: launchOptions.arrowRainTrail === true ? "wind" :
                (launchOptions.redTrail === true ? "red" :
                    (basicAttackTrail ? "basicRed" : "")),
            trailGraphics: null,
            trailPoints: [],
            popupLabel: String(launchOptions.popupLabel || ""),
            scaleMultiplier: Math.max(1, Math.min(2, Number(launchOptions.scaleMultiplier) || 1)),
            chainDamageActive: launchOptions.chainDamageActive === true,
            chainDamageMultiplier: Math.max(1, Number(launchOptions.chainDamageMultiplier) || 1),
            chainStep: Number.isFinite(Number(launchOptions.chainStep))
                ? Math.max(1, Math.floor(Number(launchOptions.chainStep))) : null,
            delay: Math.max(0, Number(launchOptions.delay) || 0),
            age: 0,
            removed: false
        };

        sprite.x = projectile.x;
        sprite.y = projectile.y;
        this._ccArrowProjectileLayer.addChild(sprite);
        setProjectileDisplaySize(sprite, bitmap, projectile.scaleMultiplier);
        if (straightPath) sprite.rotation = projectile.fixedRotation;
        this._ccArrowProjectiles.push(projectile);
        if (projectile.redTrail || projectile.trailStyle === "wind" ||
            projectile.trailStyle === "basicRed") {
            createProjectileTrail(this, projectile);
        }

        // Keep the arrow visible over the battlefield units. The battlefield
        // lanes sit below the top HUD and above the bottom party panel.
        this.addChild(this._ccArrowProjectileLayer);
        return true;
    };

    proto.updateArrowRainAreaMarkers = function(dt) {
        const markers = this._ccArrowRainAreaMarkers;
        if (!Array.isArray(markers) || markers.length === 0) return;
        const delta = Math.max(0, Math.min(0.1, Number(dt) || 0));
        for (const marker of markers.slice()) {
            if (!marker || !marker.sprite || !marker.sprite.parent ||
                !isValidTarget(marker.target)) {
                removeArrowRainAreaMarker(this, marker);
                continue;
            }
            marker.remaining -= delta;
            marker.sprite.x = Number(marker.target.x) || 0;
            marker.sprite.y = Number(marker.target.y) || 0;
            const fade = Math.max(0, Math.min(1,
                marker.remaining / Math.max(0.01, marker.maxLife)));
            marker.sprite.alpha = 0.9 * fade;
            if (marker.remaining <= 0) removeArrowRainAreaMarker(this, marker);
        }
    };

    proto.updateArrowProjectiles = function(dt) {
        const delta = Math.max(0, Math.min(0.1, Number(dt) || 0));
        this.updateArrowRainAreaMarkers(delta);
        const projectiles = this._ccArrowProjectiles;
        if (!Array.isArray(projectiles) || projectiles.length === 0) return;
        for (const projectile of projectiles.slice()) {
            if (!projectile || projectile.removed) continue;
            if (projectile.landed === true) {
                updateLandedProjectile(this, projectile, delta);
                continue;
            }

            const enemy = projectile.target;
            const targetIsValid = isValidTarget(enemy);
            // A dead Break Arrow target changes the projectile into a straight
            // continuation ray. Escape / entering / otherwise invalid targets
            // retain their previous removal behavior.
            if (!targetIsValid && projectile.continueAfterTargetDeath === true &&
                enemy && enemy.alive === false) {
                projectile.continuingAfterTargetDeath = true;
            }
            if (!targetIsValid &&
                projectile.continuingAfterTargetDeath !== true &&
                projectile.persistAfterTargetInvalid !== true) {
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

            if (projectile.continuingAfterTargetDeath === true) {
                const directionX = Number(projectile.pathDirectionX);
                const directionY = Number(projectile.pathDirectionY);
                if (projectile.straightPath !== true ||
                    !Number.isFinite(directionX) || !Number.isFinite(directionY) ||
                    Math.abs(directionX) + Math.abs(directionY) < 0.001) {
                    removeProjectile(this, projectile);
                    continue;
                }

                const startX = projectile.x;
                const startY = projectile.y;
                const travel = PROJECTILE_SPEED * delta;
                const nextX = startX + directionX * travel;
                const nextY = startY + directionY * travel;
                const collision = firstEnemyHitOnSegment(
                    this, startX, startY, nextX, nextY
                );

                // A released shot never changes course after target death.
                // It can hit only the first valid enemy physically intersecting
                // this original straight segment; off-path enemies are ignored.
                if (collision) {
                    projectile.target = collision.enemy;
                    projectile.x = collision.x;
                    projectile.y = collision.y;
                    projectile.sprite.x = collision.x;
                    projectile.sprite.y = collision.y;
                    projectile.sprite.rotation = projectile.fixedRotation;
                    projectile.sprite.visible = true;
                    updateProjectileTrail(projectile, delta);
                    resolveProjectileImpact(
                        this, projectile, collision.x, collision.y
                    );
                    continue;
                }

                // No collision: preserve the original direction and keep flying.
                // Normal edge cleanup removes it only after the full sprite leaves
                // the battlefield; the age limit remains a second safeguard.
                projectile.x = nextX;
                projectile.y = nextY;
                projectile.sprite.x = nextX;
                projectile.sprite.y = nextY;
                projectile.sprite.rotation = projectile.fixedRotation;
                projectile.sprite.visible = true;
                updateProjectileTrail(projectile, delta);

                if (projectileOutsideBattlefield(this, projectile)) {
                    removeProjectile(this, projectile);
                }
                continue;
            }

            if (projectile.arcPath === true) {
                // Re-evaluate the target's live position while preserving one
                // ballistic arc from the original bow position to the target.
                const liveTargetX = Number(enemy && enemy.x);
                const liveTargetY = Number(enemy && enemy.y);
                // Enemy objects keep their final world coordinates even after
                // becoming inactive. Prefer those finite coordinates for already-
                // launched arrows too, so a move immediately before death / removal
                // is not lost just because no projectile update happened in between.
                const hasFiniteTargetPosition = Number.isFinite(liveTargetX) &&
                    Number.isFinite(liveTargetY);
                if (targetIsValid && hasFiniteTargetPosition) {
                    projectile.targetLastX = liveTargetX;
                    projectile.targetLastY = liveTargetY;
                    const liveGroundY = arrowRainGroundY(this, enemy, liveTargetY);
                    if (Number.isFinite(liveGroundY)) {
                        projectile.targetLastGroundY = liveGroundY;
                        projectile.targetGroundYOffset = liveGroundY - liveTargetY;
                    }
                }
                const targetBaseX = hasFiniteTargetPosition
                    ? liveTargetX : Number(projectile.targetLastX);
                const targetBaseY = hasFiniteTargetPosition
                    ? liveTargetY : Number(projectile.targetLastY);
                if (!targetIsValid && hasFiniteTargetPosition &&
                    Number.isFinite(Number(projectile.targetGroundYOffset))) {
                    projectile.targetLastGroundY = targetBaseY +
                        Number(projectile.targetGroundYOffset);
                }
                const rawTargetX = targetBaseX + projectile.endOffsetX;
                const targetGroundY = Number(projectile.targetLastGroundY);
                const rawTargetY = targetGroundY + projectile.endOffsetY;
                if (!Number.isFinite(rawTargetX) || !Number.isFinite(rawTargetY)) {
                    removeProjectile(this, projectile);
                    continue;
                }
                const landingPoint = arrowRainClampLandingPoint(
                    this, rawTargetX, rawTargetY
                );
                const targetX = landingPoint.x;
                const targetY = landingPoint.y;
                projectile.arcElapsed = Math.min(
                    projectile.arcDuration,
                    projectile.arcElapsed + delta
                );
                const progress = Math.min(1, projectile.arcElapsed / projectile.arcDuration);

                // One continuous ballistic-style arc reaches the visible ground
                // coordinate. The tangent is evaluated analytically so the arrow
                // rotates smoothly along the curve and finishes nose-down without
                // a second descent phase or a late direction snap.
                const deltaX = targetX - projectile.startX;
                const deltaY = targetY - projectile.startY;
                const arcLift = Math.sin(Math.PI * progress) * projectile.arcHeight;
                projectile.x = projectile.startX + deltaX * progress;
                projectile.y = projectile.startY + deltaY * progress - arcLift;

                const tangentX = deltaX;
                const tangentY = deltaY -
                    Math.PI * projectile.arcHeight * Math.cos(Math.PI * progress);
                if (Math.abs(tangentX) + Math.abs(tangentY) > 0.001) {
                    projectile.sprite.rotation =
                        Math.atan2(tangentY, tangentX) + Math.PI / 2;
                } else {
                    projectile.sprite.rotation = projectile.fixedRotation;
                }

                projectile.sprite.x = projectile.x;
                projectile.sprite.y = projectile.y;
                projectile.sprite.visible = true;
                updateProjectileTrail(projectile, delta);

                if (progress >= 1) {
                    projectile.x = targetX;
                    projectile.y = targetY;
                    projectile.sprite.x = targetX;
                    projectile.sprite.y = targetY;
                    resolveProjectileImpact(this, projectile, targetX, targetY);
                }
                continue;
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
                updateProjectileTrail(projectile, delta);
                resolveProjectileImpact(this, projectile, targetX, targetY);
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
            updateProjectileTrail(projectile, delta);

            const remainingX = targetX - projectile.x;
            const remainingY = targetY - projectile.y;
            if (Math.sqrt(
                remainingX * remainingX + remainingY * remainingY
            ) <= hitRadius) {
                projectile.x = targetX;
                projectile.y = targetY;
                projectile.sprite.x = targetX;
                projectile.sprite.y = targetY;
                resolveProjectileImpact(this, projectile, targetX, targetY);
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
        const markers = Array.isArray(this._ccArrowRainAreaMarkers)
            ? this._ccArrowRainAreaMarkers.slice() : [];
        for (const marker of markers) removeArrowRainAreaMarker(this, marker);
        this._ccArrowRainAreaMarkers = [];
        if (this._ccArrowRainAreaMarkerLayer) {
            if (this._ccArrowRainAreaMarkerLayer.parent) {
                this._ccArrowRainAreaMarkerLayer.parent.removeChild(
                    this._ccArrowRainAreaMarkerLayer
                );
            }
            this._ccArrowRainAreaMarkerLayer.removeChildren();
            this._ccArrowRainAreaMarkerLayer.mask = null;
            this._ccArrowRainAreaMarkerLayer = null;
        }
        if (this._ccArrowRainAreaMask) {
            if (this._ccArrowRainAreaMask.parent) {
                this._ccArrowRainAreaMask.parent.removeChild(this._ccArrowRainAreaMask);
            }
            if (typeof this._ccArrowRainAreaMask.destroy === "function") {
                this._ccArrowRainAreaMask.destroy();
            }
            this._ccArrowRainAreaMask = null;
        }
    };

    proto.queueArrowProjectile = function(player, enemy, amount) {
        if (!isArcher(player) || !player.alive || !isValidTarget(enemy)) return false;
        const formulaContext = typeof this.createBasicDamageFormulaContext === "function"
            ? this.createBasicDamageFormulaContext(player, amount) : null;

        // If the optional animation add-on is disabled, retain a usable
        // fallback rather than leaving the Archer attack without a result.
        const animation = player._ccActorAnimation;
        if (!animation) {
            return this.launchArrowProjectile(player, enemy, amount, { formulaContext });
        }

        if (!Array.isArray(player._ccPendingArrowAttacks)) {
            player._ccPendingArrowAttacks = [];
        }
        player._ccPendingArrowAttacks.push({
            target: enemy,
            amount: Math.max(0, Math.round(Number(amount) || 0)),
            formulaContext
        });
        return true;
    };

    proto.queueBreakArrowSkillProjectile = function(player, enemy, amount, formulaContext = null) {
        if (!isArcher(player) || Number(player.databaseActorId) !== 1 ||
            !player.alive || !isValidTarget(enemy)) return false;

        // The skill clip owns the release event. If Actor Animation is disabled
        // or the expected profile is missing, let the generic executor retain its
        // immediate-damage compatibility path instead of consuming a dead queue.
        const animation = player._ccActorAnimation;
        if (!animation || !animation.profile ||
            !animation.profile.animations || !animation.profile.animations.skill ||
            !supportsSkillReleaseFrames(0, [15])) return false;

        if (!Array.isArray(player._ccPendingBreakArrowSkills)) {
            player._ccPendingBreakArrowSkills = [];
        }
        player._ccPendingBreakArrowSkills.push({
            target: enemy,
            amount: Math.max(0, Math.round(Number(amount) || 0)),
            formulaContext: formulaContext && typeof formulaContext === "object"
                ? Object.assign({}, formulaContext) : null,
            chainDamageActive: this._ccChainDamageActive === true,
            chainDamageMultiplier: Math.max(1, Number(this._ccChainDamageMultiplier) || 1),
            chainStep: this._ccChainDamageActive === true &&
                typeof this.nextSkillChainStep === "function"
                ? this.nextSkillChainStep() : null
        });
        return true;
    };

    proto.queueArrowRainSkillBarrage = function(player, targets, amount, impactArea = null, formulaContext = null) {
        if (!isArcher(player) || Number(player.databaseActorId) !== 1 ||
            !player.alive || !Array.isArray(targets)) return false;

        const animation = player._ccActorAnimation;
        if (!animation || !animation.profile ||
            !animation.profile.animations || !animation.profile.animations.skill ||
            !supportsSkillReleaseFrames(2, [11, 12, 13])) return false;
        if (typeof this.enemiesInPlayerRange !== "function") return false;

        const inRange = this.enemiesInPlayerRange(player, true);
        const uniqueTargets = Array.from(new Set(targets)).filter(target =>
            isValidTarget(target) && inRange.includes(target));
        if (uniqueTargets.length === 0) return false;

        if (!Array.isArray(player._ccPendingArrowRainSkills)) {
            player._ccPendingArrowRainSkills = [];
        }
        const normalizedImpactArea = normalizeImpactArea(impactArea);
        player._ccPendingArrowRainSkills.push({
            targets: uniqueTargets,
            targetAnchors: new Map(uniqueTargets.map(target => {
                const targetY = Number(target.y);
                const groundY = arrowRainGroundY(this, target, targetY);
                return [target, {
                    x: Number(target.x),
                    y: targetY,
                    groundY,
                    groundOffset: groundY - targetY
                }];
            })),
            amount: Math.max(0, Math.round(Number(amount) || 0)),
            formulaContext: formulaContext && typeof formulaContext === "object"
                ? Object.assign({}, formulaContext) : null,
            impactArea: normalizedImpactArea,
            initialTargetCount: uniqueTargets.length,
            targetArrowCounts: new Map(),
            nextArrowIndex: 0,
            releasedFrames: [],
            chainDamageActive: this._ccChainDamageActive === true,
            chainDamageMultiplier: Math.max(1, Number(this._ccChainDamageMultiplier) || 1),
            chainStep: this._ccChainDamageActive === true &&
                typeof this.nextSkillChainStep === "function"
                ? this.nextSkillChainStep() : null
        });
        const scatterRadius = arrowRainScatterRadius(this, normalizedImpactArea);
        if (scatterRadius > 0) {
            for (const target of uniqueTargets) {
                createArrowRainAreaMarker(this, target, scatterRadius);
            }
        }
        return true;
    };

    proto.releaseArrowRainWave = function(player, frameNumber) {
        const waveCount = ARROW_RAIN_WAVES[Number(frameNumber)];
        if (!waveCount || !isArcher(player) ||
            Number(player.databaseActorId) !== 1 || !player.alive) return 0;

        const queue = player._ccPendingArrowRainSkills;
        const pending = Array.isArray(queue) ? queue[0] : null;
        if (!pending || !Array.isArray(pending.targets) ||
            pending.releasedFrames.includes(Number(frameNumber))) return 0;
        pending.releasedFrames.push(Number(frameNumber));

        // Preserve original target assignments through all three release waves.
        // A defeated target still supplies a saved landing anchor for the arrows.
        const targets = pending.targets.filter(target => !!target);
        if (targets.length === 0) {
            if (Number(frameNumber) === 13) {
                queue.shift();
                if (queue.length === 0) player._ccPendingArrowRainSkills = [];
            }
            return 0;
        }

        let launched = 0;
        for (let i = 0; i < waveCount; i++) {
            const arrowIndex = pending.nextArrowIndex;
            const target = targets[arrowIndex % targets.length];
            const savedAnchor = pending.targetAnchors && pending.targetAnchors.get(target);
            const targetStillValid = isValidTarget(target);
            const currentTargetX = Number(target.x);
            const currentTargetY = Number(target.y);
            // Enemy objects retain their last world coordinates after leaving the
            // active roster. Prefer those final coordinates even when the target
            // is dead / removed, instead of falling back to a stale earlier wave.
            const anchorX = Number.isFinite(currentTargetX)
                ? currentTargetX : Number(savedAnchor && savedAnchor.x);
            const anchorY = Number.isFinite(currentTargetY)
                ? currentTargetY : Number(savedAnchor && savedAnchor.y);
            const savedGroundOffset = Number(savedAnchor && savedAnchor.groundOffset);
            let anchorGroundY = targetStillValid
                ? arrowRainGroundY(this, target, anchorY)
                : (Number.isFinite(savedGroundOffset)
                    ? anchorY + savedGroundOffset
                    : Number(savedAnchor && savedAnchor.groundY));
            if (!Number.isFinite(anchorGroundY)) {
                anchorGroundY = arrowRainGroundY(this, target, anchorY);
            }
            if (!Number.isFinite(anchorX) || !Number.isFinite(anchorY) ||
                !Number.isFinite(anchorGroundY)) {
                pending.nextArrowIndex++;
                continue;
            }
            if (pending.targetAnchors) {
                pending.targetAnchors.set(target, {
                    x: anchorX, y: anchorY, groundY: anchorGroundY,
                    groundOffset: anchorGroundY - anchorY
                });
            }

            // Separate arrows at the bow, then distribute impact points over
            // an ellipse sized to the assigned enemy's battlefield footprint.
            // Track each target independently so a single-target barrage fills
            // the full area rather than using only a fraction of the pattern.
            const startOffsetX = ((arrowIndex % 3) - 1) * 5;
            const startOffsetY = ((arrowIndex % 4) - 1.5) * 4;
            const targetShotIndex = Number(pending.targetArrowCounts.get(target)) || 0;
            const expectedShotsPerTarget = Math.max(1, Math.ceil(
                ARROW_RAIN_TOTAL / Math.max(1, Number(pending.initialTargetCount) || 1)
            ));
            const spreadRadiusFactor = Math.min(1, Math.sqrt(
                (targetShotIndex + 0.5) / expectedShotsPerTarget
            ));
            const targetWidth = typeof this.enemyWidthPx === "function"
                ? Number(this.enemyWidthPx(target)) || 112 : 112;
            const targetHeight = typeof this.enemyHeightPx === "function"
                ? Number(this.enemyHeightPx(target)) || 74 : 74;
            const areaConfig = pending.impactArea || normalizeImpactArea(null);
            const spreadRadiusX = areaConfig.scaleWithTargetFootprint
                ? Math.max(areaConfig.minRadiusX,
                    Math.min(areaConfig.radiusX, targetWidth * areaConfig.footprintScaleX))
                : areaConfig.radiusX;
            const spreadRadiusY = areaConfig.scaleWithTargetFootprint
                ? Math.max(areaConfig.minRadiusY,
                    Math.min(areaConfig.radiusY, targetHeight * areaConfig.footprintScaleY))
                : areaConfig.radiusY;
            const spreadAngle = targetShotIndex * 2.399963229728653;
            const cellScatterRadius = arrowRainScatterRadius(this, areaConfig);
            const isCellScattered = cellScatterRadius > 0;
            const isSpreadOnly = areaConfig.mode === "spreadOnly";
            const endOffsetX = isCellScattered
                ? Math.cos(spreadAngle) * cellScatterRadius * spreadRadiusFactor
                : (isSpreadOnly
                    ? Math.cos(spreadAngle) * spreadRadiusX * spreadRadiusFactor : 0);
            const endOffsetY = isCellScattered
                ? Math.sin(spreadAngle) * cellScatterRadius * spreadRadiusFactor
                : (isSpreadOnly
                    ? Math.sin(spreadAngle) * spreadRadiusY * spreadRadiusFactor : 0);
            const distance = Math.hypot(
                anchorX - Number(player.x),
                anchorY - Number(player.y)
            );
            const arcHeight = Math.max(60, Math.min(175,
                distance * ARROW_RAIN_ARC_HEIGHT_RATIO + ((arrowIndex % 5) - 2) * 8));

            const didLaunch = this.launchArrowProjectile(
                player, target, pending.amount, {
                    arcPath: true,
                    allowInvalidTarget: true,
                    targetPosition: { x: anchorX, y: anchorY },
                    targetGroundY: anchorGroundY,
                    persistAfterTargetInvalid: true,
                    lingerOnGround: true,
                    isSkill: true,
                    popupLabel: "ARROW RAIN",
                    arcHeight,
                    startOffsetX,
                    startOffsetY,
                    endOffsetX,
                    endOffsetY,
                    impactArea: areaConfig,
                    arrowRainTrail: true,
                    scaleMultiplier: 1,
                    formulaContext: pending.formulaContext,
                    chainDamageActive: pending.chainDamageActive,
                    chainDamageMultiplier: pending.chainDamageMultiplier,
                    chainStep: pending.chainStep
                }
            );
            if (didLaunch) {
                refreshArrowRainAreaMarker(this, target);
                pending.targetArrowCounts.set(target, targetShotIndex + 1);
                pending.nextArrowIndex++;
                launched++;
            }
        }

        if (Number(frameNumber) === 13) {
            queue.shift();
            if (queue.length === 0) player._ccPendingArrowRainSkills = [];
        }
        return launched;
    };

    // Actor Animation calls this after the relevant frame has remained visible
    // for its complete duration. Normal attacks retain frame-20 release;
    // Reid's Slot 1 / Slot 3 skills use their dedicated frame events.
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
                const launched = this.launchArrowProjectile(
                    player, pending.target, pending.amount,
                    { formulaContext: pending.formulaContext }
                );
                if (launched) {
                    playRinoBasicArrowReleaseVfx(this, player, pending.target);
                }
            }
            return;
        }

        if (isArcher(player) && Number(player.databaseActorId) === 1 &&
            state === "skill" && frameNumber === 15 && Number(skillSlot) === 0) {
            const queue = player._ccPendingBreakArrowSkills;
            if (!Array.isArray(queue) || queue.length === 0) return;
            const pending = queue.shift();
            if (queue.length === 0) player._ccPendingBreakArrowSkills = [];
            if (!player.alive) return;

            // Another ally can defeat the selected low-HP target while Reid's
            // skill clip is playing. Reacquire the nearest currently valid
            // in-range enemy at the release frame instead of discarding the
            // already-committed Break Arrow.
            const releaseTarget = isValidTarget(pending.target)
                ? pending.target
                : findBreakArrowReleaseFallback(this, player, pending.target);
            const launchOptions = {
                straightPath: true,
                continueAfterTargetDeath: true,
                scaleMultiplier: BREAK_ARROW_SCALE,
                isSkill: true,
                redTrail: true,
                formulaContext: pending.formulaContext,
                chainDamageActive: pending.chainDamageActive,
                chainDamageMultiplier: pending.chainDamageMultiplier,
                chainStep: pending.chainStep
            };

            if (releaseTarget) {
                this.launchArrowProjectile(player, releaseTarget, pending.amount, launchOptions);
            } else if (pending.target && pending.target.alive === false &&
                Number.isFinite(Number(pending.target.x)) &&
                Number.isFinite(Number(pending.target.y))) {
                // If there is no other enemy in Reid's current strike range,
                // still release toward the defeated target's retained position.
                // Once fired, the arrow keeps that original ray; it can hit only
                // an enemy that physically intersects the same straight path.
                this.launchArrowProjectile(player, pending.target, pending.amount, {
                    ...launchOptions,
                    allowInvalidTarget: true
                });
            }
        }

        if (isArcher(player) && Number(player.databaseActorId) === 1 &&
            state === "skill" && Number(skillSlot) === 2 &&
            Object.prototype.hasOwnProperty.call(ARROW_RAIN_WAVES, Number(frameNumber))) {
            this.releaseArrowRainWave(player, frameNumber);
        }
    };

    // Compatibility fallback if an older animation add-on only reports the
    // one-shot completion event. With the current animation add-on, queues are
    // already consumed by their release-frame events.
    proto.onActorAnimationComplete = function(player, state) {
        if (!isArcher(player) || state !== "attack") return;
        const queue = player._ccPendingArrowAttacks;
        if (!Array.isArray(queue) || queue.length === 0) return;
        const pending = queue.shift();
        if (queue.length === 0) player._ccPendingArrowAttacks = [];
        if (!player.alive || !isValidTarget(pending.target)) return;
        const launched = this.launchArrowProjectile(
            player, pending.target, pending.amount,
            { formulaContext: pending.formulaContext }
        );
        if (launched) {
            playRinoBasicArrowReleaseVfx(this, player, pending.target);
        }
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
        if (previousState === "skill" && nextState !== "skill") {
            if (Array.isArray(player._ccPendingBreakArrowSkills)) {
                player._ccPendingBreakArrowSkills.length = 0;
            }
            if (Array.isArray(player._ccPendingArrowRainSkills)) {
                player._ccPendingArrowRainSkills.length = 0;
            }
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
            // Keep released arrows updating during victory / defeat result state.
            this.updateArrowProjectiles(1 / 60);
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
        version: VERSION,
        image: IMAGE_FOLDER + IMAGE_NAME + ".png",
        impactAreaModes: Object.freeze(["spreadOnly", "damageArea"]),
        normalizeImpactArea,
        damageOnImpact: true,
        breakArrowSkill: Object.freeze({
            actorId: 1,
            skillId: 161,
            slotIndex: 0,
            releaseFrame: 15,
            straightPath: true,
            scaleMultiplier: BREAK_ARROW_SCALE,
            continueAfterTargetDeath: true,
            continuationCollision: "swept-body-footprint-first-valid-enemy",
            preReleaseFallback: "nearest-valid-in-range",
            inFlightTargetDeath: "continue-original-ray-only",
            inFlightFallback: "none",
            stopAfterNextHit: true
        }),
        arrowRainSkill: Object.freeze({
            actorId: 1,
            skillId: 163,
            slotIndex: 2,
            totalArrows: ARROW_RAIN_TOTAL,
            releaseWaves: Object.freeze({ 11: 3, 12: 3, 13: 4 }),
            arcPath: true,
            perArrowImpactDamage: true,
            landingMode: "continuous-arc-to-ground-line",
            arcHeightRatio: ARROW_RAIN_ARC_HEIGHT_RATIO,
            impactScatter: Object.freeze({
                shape: "circle",
                radiusCells: 1.0,
                basis: "liveBattlefieldCellWidth",
                distribution: "uniform-disk-golden-angle"
            }),
            impactAreaMode: "damageArea",
            perImpactRadiusPx: 26,
            damageRule: "one-damage-event-per-arrow-for-each-hit-enemy"
        })
    });

    console.info(
`[${PLUGIN_NAME}] Installed v${VERSION}. Delayed impacts retain formula, variance, Critical and Skill Chain context; projectile timing / trajectories are unchanged.`
    );
})();
