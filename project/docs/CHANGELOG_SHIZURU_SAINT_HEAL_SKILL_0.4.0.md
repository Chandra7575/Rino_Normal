# Changelog — Shizuru Saint Heal recipient VFX slowdown 0.4.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugin:** `CC_BattleVFX.js` v0.8.23

## Scope

This revision changes only the receiving Actor's Saint Heal presentation. Shizuru's caster-side particle emitter, timing, size, movement, preset settings and renderer path are intentionally unchanged.

## Recipient animation changes

- Extended the overall receiving-Actor sequence from 46 ticks to 116 ticks.
- The diffuse foot bloom now lasts up to 58 ticks and builds over 18 ticks, giving the animation a readable opening instead of immediately presenting the full effect.
- The vertical column now grows over 48 ticks instead of 14 ticks. Its lower edge remains attached to the selected target's live ground anchor.
- Narrowed the column from 0.94 to 0.78 X scale and reduced overall opacity to 0.88 so it reads as soft restorative light rather than a bright screen-covering bar.
- Delayed the upper-body glow by 28 ticks and made it fade in over 30 ticks; it now appears after the vertical build is underway.
- Reduced recipient motes from 20 to 16, staggered their release across 32 ticks, and increased their life to 82 ticks.
- Reduced initial mote velocity and per-tick upward acceleration. Their movement now reads as floating upward rather than shooting through the character.
- Increased the overall fade-out to 30 ticks. Recipient particles use a dedicated, slower motion branch so unrelated particles retain their existing physics.

## Preserved behavior

- HP-ratio targeting from `CC_Prototype.js` v0.9.9.119 is unchanged.
- Saint Heal remains a visual-only preview; it does not restore HP.
- Shizuru caster particles still emit from her ground point after completed `skill0` frame 11 through frame 25. Their 0.62 scale, 2-tick interval, 38-tick lifetime and 0.98 opacity are unchanged.
- Other VFX presets, skill timing, plugin positions and gameplay values are unchanged.

## Files changed

- `project/js/plugins/CC_BattleVFX.js` — v0.8.23.
- `project/data/CC_BattleVFXPresets.json` — recipient-only tuning for `shizuru_saint_heal`.
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/BATTLE_VFX_ENGINE_V1.md`
- `project/docs/VERSION.txt`
- `project/docs/CHANGELOG_SHIZURU_SAINT_HEAL_SKILL_0.4.0.md`
- `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.4.0.md`

## Validation boundary

JavaScript syntax and preset JSON parsing are checked. Shizuru's caster preset values were compared before and after this revision and are identical. Actual RPG Maker MZ 1.8.0 visual acceptance remains pending; specifically check the foot bloom, beam build speed, upper-body glow delay, particle drift, readability and cleanup.
