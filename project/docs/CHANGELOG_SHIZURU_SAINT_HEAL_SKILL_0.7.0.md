# Changelog — Shizuru Saint Heal Lightfall visibility refinement 0.7.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugin:** `CC_BattleVFX.js` v0.8.26

## Reason

The v0.6.0 playtest feedback was that the receiver animation looked like only three small lights. The droplets and original pulse were too restrained to communicate a complete healing event.

## Recipient animation changes

- Replaced three compact droplets with five larger, elongated green-white light streaks.
- Streaks descend from above the recipient with staggered timing and converge close together at the upper torso.
- Added an expanding pale-green chest halo and a brighter central restoration flash at convergence.
- Added eight small outward sparkles to make the impact / restoration moment readable.
- Streaks, halo, flash and sparkles recalculate from the recipient's live `actorGroundPoint()` each update, including during walking, pursuit, attack movement, turning and Auto Battle repositioning.
- The sequence lasts 84 scene ticks. No new image asset is required.

## Preserved behavior

- Shizuru's `healGather` caster emitter is unchanged: source ground anchor, completed `skill0` frame 11–25 window, 0.62 particle scale, 2-tick emission interval, 38-tick particle life and 0.98 opacity.
- Lowest-HP-percentage target selection and queue re-evaluation are unchanged.
- Saint Heal remains a visual-only preview and does not restore HP.
- Mana, cooldown, skill frames, plugin positions, actor animation sheets and all other presets are unchanged.

## Files changed

- `project/js/plugins/CC_BattleVFX.js` — v0.8.26.
- `project/data/CC_BattleVFXPresets.json` — receiver-only tuning for `shizuru_saint_heal`.
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/BATTLE_VFX_ENGINE_V1.md`
- `project/docs/VERSION.txt`
- New MZ playtest checklist: `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.7.0.md`

## Validation boundary

JavaScript syntax, preset JSON parsing, component texture registration, numeric-range checks, live target-anchor paths and caster preset preservation are source-checked. Actual RPG Maker MZ 1.8.0 visual acceptance remains pending. Confirm the streak scale and convergence visibility while the recipient is moving before accepting this version.
