# Changelog — Rino Concentration Spirit Spiral VFX

**Date:** 2026-12-26  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Plugins:** #8 `CC_BuffDebuff.js` v0.9.3.5; #20 `CC_BattleVFX.js` v0.8.13  
**Skill:** Actor 1 / Rino / Skill ID 162 / Slot 2 — Concentration  
**Status:** JavaScript syntax and preset JSON checks PASS; actual MZ visual playtest pending.

## Request

Replace the previous vertical light curtain / arrow with a spirit-like sparkle effect that travels around Rino from feet to head. Let the animation breathe slightly longer than the 30-frame skill clip, but keep it a one-shot presentation rather than a persistent buff aura.

## Visual design

- Three narrow, translucent spirit wisps use warm gold, white and pale-cyan light.
- The wisps weave upward across Rino's silhouette, suggesting a loose helix instead of circling a fixed centre.
- Wisps begin at staggered offsets of 0, 7 and 14 scene ticks, creating a continuous rising flow.
- Each wisp travels approximately 248 px over 96 scene ticks, with about 1.05 turns of side-to-side weave.
- Twenty-four small gold / pale-cyan star motes drift upward between the wisps.
- The sprite follows Rino's live battlefield position while active.
- No floor sigil, ground ring, ellipse, fixed orbit, vertical beam, arrow, screen flash, scene dim or camera shake.
- The effect is procedural Canvas / PIXI artwork; no external image asset is added.

## Timing

- Rino's Slot 2 animation is 30 frames at 20 FPS (about 1.5 seconds).
- The preset starts after completed animation frame 2.
- Each wisp has a 96-tick active lifetime. The final wisp starts 14 ticks after the first, so the complete staggered sequence lasts up to 110 scene ticks (about 1.83 seconds from the first wisp).
- The last wisp therefore finishes with a short trailing fade after the actor clip, rather than being cut off exactly with the final animation frame.
- Particle lifetimes are capped to the one-shot sequence; no sparkle persists for the 12-second ATK buff or 99-second Crit Rate buff.
- Skill animation interruption, battle result and scene termination retain the shared VFX engine's cleanup behavior.

## Gameplay / compatibility preserved

- Concentration still grants +12% ATK for 12 seconds and +3 percentage points Crit Rate for 99 seconds.
- Mana cost (1), Slot 2 cooldown (8 seconds), Skill Level scaling, buff stacking / refresh rules, damage formula, Critical and Skill Chain are unchanged.
- `CC_BuffDebuff.js` remains v0.9.3.5. Its circular aura and floating circular ATK / CRIT badges remain removed; ordinary rectangular status-duration chips remain.
- Other skill presets, Break Arrow, Arrow Rain, Saren's VFX and plugin positions are unchanged.
- `CC_BattleVFX.js` remains optional plugin #20 after `CC_LeaderSkill.js` (#19).

## Source validation

- `CC_BattleVFX.js` v0.8.13 JavaScript syntax compilation: PASS.
- `CC_BattleVFXPresets.json` parse and updated Concentration component data: PASS.
- Skill ID 162 continues to reference `rino_concentration_blessing`.
- Actual RPG Maker MZ 1.8.0 rendering, actor-follow behavior, overlap, interruption and cleanup test: PENDING.

## Files to deploy

- `js/plugins/CC_BattleVFX.js` v0.8.13 (#20, must be enabled).
- `data/CC_BattleVFXPresets.json`.
- No change to `CC_BuffDebuff.js`, skill definitions, actor animation data or other plugin positions is required for this visual revision.
