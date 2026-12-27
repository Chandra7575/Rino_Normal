# Changelog — Shizuru Saint Heal target visual 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugin:** `CC_BattleVFX.js` v0.8.19  
**Preset:** `shizuru_saint_heal`

## Visual implementation

- Added the reusable `healRise` VFX component to the shared Battle VFX renderer.
- The component is target-only and anchors to the selected target Actor's live animation art-ground point.
- Added a soft pale-green / white body glow, three short rising light wisps and 14 small green-white motes.
- The wisps follow the target Actor while rising, so the effect is not attached to Shizuru / the caster.
- Preset event starts after completed Shizuru Slot 1 / `skill0` frame 10.
- Effect duration is approximately 0.7 seconds for the wisps; the last wisp is staggered by 10 ticks.
- Uses procedural cached textures only. No new image asset, floor ring, screen-wide dim, screen flash, blur filter or persistent aura is added.
- Rino's crimson `buffRise`, Fire Slash, Sword of Phoenix, Break Arrow, Arrow Rain and shared Slot 3 cue remain unchanged.

## Scope boundary

- This change implements the Saint Heal visual preset only.
- It does not assign a native RPG Maker Skill ID to Saint Heal, add Actor 3's Slot 1 Note tag, implement HP restoration, or set Mana / cooldown / targeting values.
- The preset is not yet attached to a live Saint Heal skill definition. Once that definition and Actor 3 Slot 1 are assigned, its `presentation.vfxPreset` should reference `shizuru_saint_heal`.
- No existing skill gameplay values, Actor kits, targeting, Mana, cooldowns, healing values or plugin positions changed.

## Source validation

- `CC_BattleVFX.js` parses successfully with V8.
- `CC_BattleVFXPresets.json` parses and contains seven presets.
- Focused source harness confirms one target-following glow, three target-grounded wisps and 14 light motes are created from the target Actor's art-ground point.
- Target-only schema validation, `healRise` event dispatch and target-coordinate refresh are present in source.
- Actual RPG Maker MZ 1.8.0 visual verification remains pending.
