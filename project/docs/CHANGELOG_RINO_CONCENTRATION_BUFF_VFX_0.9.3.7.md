# Changelog — Rino Concentration Red Spirit Spiral VFX

**Date:** 2026-12-26  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Plugin:** #20 `CC_BattleVFX.js` v0.8.14  
**Skill:** Actor 1 / Rino / Skill ID 162 / Slot 2 — Concentration  
**Status:** JavaScript syntax and preset JSON checks PASS; user confirmed the local MZ plugin was replaced with v0.8.14. Full visual / cleanup acceptance remains pending.

## Request

Change the Concentration spirit spiral colour to red. Keep the approved motion, lifetime and gameplay behavior unchanged.

## Visual update

- Spirit wisps now use a deep crimson outer ribbon with vivid scarlet and rose-red highlights.
- The inner thread uses a hot red / pale-red glow to keep the ribbons readable against the battlefield.
- The split tail and its glow are also red.
- The 24 sparkle motes now use bright red centres, scarlet halos and dark-crimson falloff.
- The previous gold / cyan tones are removed from the Concentration spirit wisp and mote textures.
- Three wisps still weave upward around Rino from feet to head in the same staggered loose helix.
- No circles, floor sigils, beams, arrows or persistent aura are introduced.

## Unchanged behavior

- Three wisp starts remain staggered at 0, 7 and 14 ticks.
- Each wisp still runs for 96 ticks; the full staggered sequence remains 110 ticks (about 1.83 seconds).
- 24 motes, rise distance, spiral width, turns, opacity, animation-frame trigger and cleanup behavior remain unchanged.
- Concentration still grants +12% ATK for 12 seconds and +3 percentage points Crit Rate for 99 seconds.
- Mana cost (1), Slot 2 cooldown (8 seconds), skill scaling and all gameplay execution are unchanged.
- `CC_BuffDebuff.js` v0.9.3.5 and all other VFX presets remain unchanged.

## Source validation

- `CC_BattleVFX.js` v0.8.14 JavaScript syntax compilation: PASS.
- Existing Concentration preset JSON and Skill ID 162 preset linkage: unchanged.
- Actual RPG Maker MZ 1.8.0 red-tone readability, overlap, movement and cleanup test: PENDING.

## Deployment confirmation

The user confirmed that replacing the stale local `CC_BattleVFX.js` v0.8.13 copy with v0.8.14 resolved the reported version mismatch. This confirms the updated plugin is deployed in the local RPG Maker MZ project. It does not, by itself, close the separate red-effect readability, animation-follow, interruption, overlap or cleanup checks.

## Deployment

- Replace `js/plugins/CC_BattleVFX.js` with v0.8.14.
- No preset JSON, skill definition, buff plugin or plugin load-order changes are required.
- Keep optional plugin #20 enabled after `CC_LeaderSkill.js` (#19).
