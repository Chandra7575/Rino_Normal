# Changelog — Shizuru Saint Heal receiver tone and placement 0.7.1

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugin:** `CC_BattleVFX.js` v0.8.27

## Reason

The v0.7.0 receiver effect became visible, but the user reported that it was too bright and sat too high on the recipient. This revision tones down the receiver layers and moves the effect closer to the battlefield ground anchor.

## Receiver-side changes

- Moved the receiver-relative `offsetY` from -76px to -38px, shifting the complete effect 38px lower.
- Reduced the falling streak opacity from 1.00 to 0.70.
- Reduced the chest halo opacity from 0.82 to 0.58.
- Reduced the central pulse opacity from 0.96 to 0.66.
- Added validated `burstOpacity` preset support and set the eight sparkles to 0.62 opacity.
- Kept five descending streaks, eight sparkles, the 84-tick duration, event timing and live recipient tracking.

## Preserved behavior

- Shizuru's caster-side `healGather` config is byte-for-byte unchanged: source anchor, -72px offset, 2-tick emission interval, 0.62 particle scale, 38-tick particle life, 0.98 opacity and 8-tick fade.
- Recipient movement, turning, pursuit and Auto Battle repositioning continue to use the live Actor Animation art-ground point.
- Saint Heal remains visual-only and does not restore HP.
- Mana, cooldown, target selection, skill frames, plugin order and all unrelated presets remain unchanged.

## Files changed

- `project/js/plugins/CC_BattleVFX.js` — v0.8.27.
- `project/data/CC_BattleVFXPresets.json` — receiver-only opacity and placement tuning.
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/BATTLE_VFX_ENGINE_V1.md`
- `project/docs/VERSION.txt`
- New MZ playtest checklist: `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.7.1.md`

## Validation boundary

JavaScript syntax, preset JSON parsing, opacity range validation, burst-opacity wiring and caster-preset preservation are source-checked. Actual RPG Maker MZ 1.8.0 visual acceptance remains pending. Confirm the lower placement and reduced brightness in the deployed project before accepting this revision.
