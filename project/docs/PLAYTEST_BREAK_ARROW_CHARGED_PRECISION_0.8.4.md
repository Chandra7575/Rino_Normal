# Playtest — Break Arrow Charged Precision Presentation

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Plugin:** #20 — `CC_BattleVFX.js` v0.8.11  
**Skill:** Actor 1 / Skill ID 161 / Slot 1 — Break Arrow  
**Status:** PARTIALLY CONFIRMED — user verified the v0.8.11 red body-aura correction in RPG Maker MZ 1.8.0; remaining VFX and combat-regression checks are still open.

## Installation

- [ ] Install `CC_BattleVFX.js` v0.8.11 in `js/plugins/` and set it to **ON** in Plugin Manager.
- [ ] Keep it at optional plugin position #20, immediately after `CC_LeaderSkill.js` (#19).
- [ ] Update `CC_BattleVFXPresets.json`.
- [ ] Update `CC_BattleSkillDefinitions.json`.
- [ ] Keep plugin positions and all other plugin files unchanged.
- [ ] Confirm `CC_BattleVFX.diagnostics(SceneManager._scene)` reports version `0.8.11`, preset state `ready`, and includes `break_arrow_charged_precision` in `presetIds` with no load issues.

## Break Arrow visual sequence

- [ ] Activate Break Arrow and confirm the existing Rino Slot 1 actor animation still plays.
- [ ] Confirm the crimson-red body charge aura appears after frame 5.
- [ ] Confirm the charge glow gradually intensifies through frames 5–14.
- [ ] Confirm the smaller crimson-red particles with warm-white centers spiral inward rather than drifting away like fire.
- [ ] Confirm the charge effect fades after frame 14.
- [ ] Confirm the crimson-red ground ring and its subtle upward red motes remain aligned with Rino's feet.
- [ ] Confirm the separate cyan-white release ring appears on completion of frame 15.
- [ ] Confirm the release effect stays around Rino's bow / arrow area and does not cover the target.
- [ ] Confirm the effect is visible but does not obscure Rino's sprite or battlefield UI.
- [ ] Confirm there is no full-screen white flash or scene dim.

## Projectile and combat regression

- [ ] Confirm the arrow still launches after completed skill frame 15.
- [ ] Confirm the projectile remains 1.30x scale and travels in a straight line.
- [ ] Confirm a living original target is hit once; no new piercing behavior is introduced.
- [ ] Confirm target-death continuation still follows the original ray and hits only the first valid enemy on that path.
- [ ] Confirm ally pass-through, damage popup, critical handling and Skill Chain context are unchanged.
- [ ] Confirm Mana is spent once and the existing cooldown remains unchanged.
- [ ] Confirm interrupting the skill does not leave a persistent charge effect.

## Isolation / regression

- [ ] Confirm Concentration (Skill 162 / Slot 2) has no new charge or release effect.
- [ ] Confirm Arrow Rain (Skill 163 / Slot 3) and its 10-arrow / three-wave timing remain unchanged.
- [ ] Confirm normal Archer arrows are unchanged.
- [ ] Confirm Saren's existing skill presets are unchanged.
- [ ] Confirm no visible frame-time or particle-load regression in a multi-enemy encounter.

Record any mismatch with the skill animation frame, effect position relative to Rino's bow, and whether the issue occurs during charge, release or cleanup.


## Visibility refinement retest

- [ ] Confirm the charge effect is clearly visible at 1280×720 without obscuring Rino's body or the bow.
- [ ] Confirm inward particles are distinct and visible (charge scale 1.25×; particle scale 0.22×).
- [ ] Confirm the release ring is clearly visible but remains near the bow (scale 1.35× / 1.05×; opacity 0.90).
- [ ] Confirm the larger effects do not cover the target, battlefield UI or damage popups.
- [ ] Confirm frame timing, effect offsets, projectile launch and all combat behavior remain unchanged.


## Red projectile trail (CC_ArrowProjectile.js v0.3.21)

- [ ] Confirm a red energy trail appears immediately behind Break Arrow after its frame-15 release.
- [ ] Confirm the trail follows the arrow's straight path without bending toward other targets.
- [ ] Confirm the trail remains visible while the arrow continues after its original target dies.
- [ ] Confirm the trail stays behind the arrow sprite, fades quickly, and is removed cleanly on impact / battlefield exit / battle cleanup.
- [ ] Confirm normal Archer attacks and Arrow Rain do not show the red trail.
- [ ] Confirm arrow size, release frame, damage, popup, critical, Skill Chain, Mana, cooldown and targeting are unchanged.


## Latest charge size / position retest

- [ ] Confirm the charge glow is larger (1.15×) and particles are slightly more prominent (0.20×).
- [ ] Confirm the charge effect sits 24 px lower than the previous position (`offsetY: -54`).
- [ ] Confirm the charge remains near the bow and does not obscure Rino's body or UI.
- [ ] Confirm the separate release ring is unchanged (`offsetY: -78`, scale 0.98× / 0.78×, opacity 0.84).
- [ ] Confirm frame 5 start, frame 14 stop, frame 15 release and the red projectile trail remain unchanged.


## 2.0× charge glow / zero vertical offset retest

- [ ] Confirm the charge glow uses 2.0× scale.
- [ ] Confirm inward particles use 0.5× scale.
- [ ] Confirm the charge effect uses `offsetY: 0` and remains near the bow at 1280×720.
- [ ] Confirm the release ring and red projectile trail remain unchanged.
- [ ] Confirm frame 5 start, frame 14 stop and frame 15 release remain unchanged.


## Grounded charge aura retest — v0.8.5

- [ ] Confirm a thin cyan-white elliptical ring appears directly beneath Rino during the frame-5-to-14 charge.
- [ ] Confirm the ring follows Rino's feet / ground pivot while he changes position or lane; it must not float at the torso or remain at the old position.
- [ ] Confirm a few small motes rise from the ring toward the bow-side glow without becoming a dense particle cloud.
- [ ] Confirm the ring is subtle (1.0× scale / 0.58 opacity) and does not obscure the actor, battlefield UI or target.
- [ ] Confirm the main charge glow remains 2.0× with 0.5× inward particles and offsetY: 0.
- [ ] Confirm the ground ring and motes fade when the charge stops or is interrupted; no orphan sprites remain after battle cleanup.
- [ ] Confirm the existing frame 5 start / frame 14 stop / frame 15 release timing, release ring, red projectile trail and all combat behavior remain unchanged.
- [ ] Confirm Concentration, Arrow Rain, normal arrows and Saren's effects do not receive the grounded Break Arrow aura.


## Ground anchor correction retest — v0.8.6

- [ ] Confirm the ground ring is centered on Rino's actual visible foot-contact line, not the actor card center or the torso.
- [ ] Confirm the ring remains under Rino through each frame of the Break Arrow skill clip and while Rino changes lane / position.
- [ ] Confirm the ring fades after frame 14 and is removed on interruption / scene cleanup.
- [ ] Confirm the bow-side charge, 2.0× glow, 0.5× inner particles, release ring and red projectile trail remain unchanged.


## Ground aura runtime diagnosis — v0.8.7

1. Replace `CC_BattleVFX.js` with v0.8.7 and restart the playtest.
2. Activate Break Arrow once; wait for the cast to finish.
3. In F8 developer tools, run:

```js
console.log(JSON.stringify(CC_BattleVFX.diagnostics(SceneManager._scene).lastGroundAura, null, 2));
```

- [ ] Confirm `status` reaches `visible` before it becomes `removed`.
- [ ] Confirm `groundSprite.parented` and `groundSprite.parentIsVfxLayer` are true while visible.
- [ ] Confirm `groundSprite.alpha` rises above 0 and texture dimensions are non-zero.
- [ ] Compare `groundAnchor.y` with `actorArtBottom.y`; they should match, with default `groundOffsetY: 0`.
- [ ] Check `vfxLayer.visible`, `vfxLayer.alpha`, and `vfxLayer.parentIsDamagePopupLayer`.

The snapshot persists after the skill ends, so the console command does not need to be run during the short animation.


## Ground ring visibility retest — v0.8.8

- [ ] Confirm the ground ring is visibly broader and brighter than v0.8.7 (208×74 texture, 1.15× scale, 0.95 opacity).
- [ ] Confirm the ellipse is centered on the actual actor-art foot anchor and touches the floor at Rino's feet (`groundOffsetY: 0`).
- [ ] Confirm the ring is cyan-white with a soft pool, bright outline, inner guide and four small contact highlights; no flashing / scene dim is added.
- [ ] After the cast ends, run `CC_BattleVFX.diagnostics(SceneManager._scene).lastGroundAura` and confirm `maxObservedAlpha` is greater than 0, `groundSprite.parented` was true while active in the saved snapshot, and `hostLayer.visible` is true.
- [ ] Confirm the main bow glow, release, projectile trail, event timing and all combat behavior remain unchanged.


## Red ground aura retest — v0.8.9

- [ ] Confirm the ground ring is crimson red / warm red, not cyan, blue or green.
- [ ] Confirm the upward motes from the ground ring are also red.
- [ ] Confirm the bow-side charge glow and its inward particles remain cyan-white.
- [ ] Confirm the separate bow-side release ring and moving projectile's red trail are unchanged.
- [ ] Confirm ground-ring alignment, 1.15× scale, 0.95 opacity, event frames and all combat behavior remain unchanged.


## Red body particle retest — v0.8.10

- [ ] Confirm the small inward / orbiting particles around Rino are crimson red with warm-white centers, not cyan, blue or green.
- [ ] Confirm the body particles still spiral inward with the same emission timing, size and movement.
- [ ] Confirm the ground ring and ground-origin motes remain red.
- [ ] Confirm the bow-side charge glow and release ring remain cyan-white.
- [ ] Confirm the moving arrow's red trail, event frames, targeting and all combat behavior remain unchanged.


## Red body aura retest — v0.8.11

- [x] Confirm the larger body-attached `precisionCharge` aura / ribbon is now crimson red with warm-white highlights, not cyan, blue or green. **User-confirmed in RPG Maker MZ 1.8.0 on 2026-12-26.**
- [ ] Confirm the smaller body-orbiting particles remain red.
- [ ] Confirm the ground ring and ground-origin motes remain red.
- [ ] Confirm the separate release ring remains cyan-white and the moving projectile trail remains red.
- [ ] Confirm effect placement, scale, particle movement, frame timing, targeting and all combat behavior remain unchanged.
