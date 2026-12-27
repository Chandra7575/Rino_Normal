# Changelog — Shizuru Saint Heal HP-ratio targeting and ground-up VFX 0.3.0

**Recipient-VFX follow-up:** superseded for receiving-Actor presentation by [Saint Heal 0.4.0](CHANGELOG_SHIZURU_SAINT_HEAL_SKILL_0.4.0.md). The caster-side Shizuru particle settings from 0.3.0 are retained unchanged.

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugins:** `CC_Prototype.js` v0.9.9.119; `CC_BattleVFX.js` v0.8.22

## Target selection restored

- Restored `lowestHpAlly` comparison to current HP percentage: `hp / maxHp`.
- Includes Shizuru; ignores defeated / entering actors and invalid maximum HP.
- Equal HP ratios preserve deployed-party order.
- The command queue continues to re-evaluate the chosen recipient while waiting for activation; no manual ally click is required.
- Updated native Skill 169's description to say lowest HP percentage, not lowest raw HP points.
- No Mana, cooldown, HP restoration or healing amount was added. Saint Heal remains a visual-only preview.

## Recipient animation — ground-up healing

- Replaced the all-at-once vertical reveal with a staged build.
- A short, soft foot-level bloom marks the recipient's ground contact; it is a diffuse light pool, not a hard-edged persistent floor ring.
- A pale green-white vertical column grows upward from the feet over 14 ticks. Its lower edge remains pinned to the recipient's live animation ground point, so it follows movement.
- Twenty staggered green-white motes start at the recipient's feet and rise through the body.
- A subtle upper-body glow appears as the column reaches torso height.
- The effect lasts 46 ticks and fades automatically. It adds no screen-wide flash, dim, permanent aura or new image asset.

## Shizuru casting particles

- The existing frame window is preserved: emission starts after completed `skill0` frame 11 and stops after completed frame 25.
- Particles now spawn at Shizuru's live actor-ground point instead of around her upper-body anchor.
- Increased particle scale from 0.42 to 0.62, opacity remains 0.98, emission interval is reduced from 3 to 2 ticks, and lifetime increases from 28 to 38 ticks.
- Each particle drifts upward with a small lateral sway, visibly traveling from Shizuru's feet toward / past her upper body. Already emitted particles fade naturally after the emitter stops.

## Visual research and design rationale

The revised timing follows recurring real-time VFX patterns found in the references below: establish the effect at the ground contact, build the main light shape upward, then layer rising particles / wisps to give the motion readable direction. The effect is intentionally calmer and less explosive than damage VFX, and omits large UI-like plus symbols to protect character readability.

- Gabriel Aguiar, [Unity VFX Graph — Healing Spell Effect Tutorial](https://www.youtube.com/watch?v=ZCtEQrEOx_M): staged construction covering god rays, upward flare, particles and wisps.
- Realtime VFX Store, [Healing Spell FX](https://realtimevfxstore.com/products/healing-spell-fx): describes a ground magic stage followed by rising drops that expand into healing particles.
- RealtimeVFX forum, [Anton Lindgren — Sketch #25 Heal](https://realtimevfx.com/t/anton-lindgren-sketch-25-heal/9704): describes a foot-level aura built upward with particles and curved trails.
- 2VFX, [Verdant Sanctuary](https://2vfx.online/effects/healing-aura): recommends a clear ground boundary and slower, softer motion for restorative rather than damaging effects.
- Fab, [Healing Beam FX](https://www.fab.com/listings/8aa103cf-6aa6-43a1-8eb2-2077fadcadd1): reference for combining a vertical beam with ground-origin and ambient rising particles.

These are visual-design references only. No purchased or third-party image assets were copied into the project; the renderer continues to use its own procedural textures.

## Files changed

- `project/js/plugins/CC_Prototype.js`
- `project/js/plugins/CC_BattleVFX.js`
- `project/data/CC_BattleVFXPresets.json`
- `project/data/Skills.json`
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/BATTLE_VFX_ENGINE_V1.md`
- `project/docs/VERSION.txt`

## Validation boundary

Source parsing, data parsing, targeting fixtures and preset-schema checks are required before considering the implementation source-ready. Actual RPG Maker MZ 1.8.0 positioning, readability, motion, interruption, cleanup and performance tests are still required; the change is not marked user-confirmed.
