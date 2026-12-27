# Changelog — Shizuru Saint Heal casting particles 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugin:** `CC_BattleVFX.js` v0.8.20  
**Preset:** `shizuru_saint_heal`

## Visual change

- Added the reusable source-anchored `healGather` component to the shared Battle VFX renderer.
- Added a small green-white particle emitter around Shizuru for the Saint Heal casting portion.
- The emitter starts after completed Slot 1 / `skill0` frame 11 and stops after completed frame 25.
- Motes emit every five 60-Hz scene ticks, use a restrained 0.14 scale and fade over a 24-tick lifetime. Existing particles finish fading after the stop event; no further motes are emitted.
- The emitter uses the existing cached `healSpark` procedural texture. No image asset, broad aura, floor ring, screen dim or flash was added.
- The existing target-grounded `healRise` effect remains on completed frame 10 and continues to follow the selected ally. Rino's crimson `buffRise` and all other presets remain unchanged.

## Source changes

- Registered `healGather` as a source-only persistent component type permitted to use `start` / `stop` preset events.
- Added the cached texture requirement, source emitter creation, particle emission, and invisible emitter-handle cleanup path.
- Updated `shizuru_saint_heal` with frame-11 start and frame-25 stop events.
- Plugin order and positions are unchanged; `CC_BattleVFX.js` remains optional plugin #20.

## Scope boundary

- No Saint Heal native Skill ID or Actor 3 Slot 1 assignment was made.
- No HP restoration, Mana cost, cooldown, targeting policy or other gameplay value changed.
- The preset remains visual-only until the gameplay definition references `shizuru_saint_heal`.

## Validation

- JavaScript source syntax passes.
- Preset JSON parses and retains seven presets.
- Saint Heal event order is frame 10 target heal, frame 11 caster-emitter start, frame 25 caster-emitter stop.
- Source anchor and green `healSpark` texture registrations are present.
- Actual RPG Maker MZ 1.8.0 visual, interruption and performance testing remains pending.
