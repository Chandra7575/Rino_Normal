# Changelog — Saint Heal receiver brightness refinement 0.7.4

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Renderer:** `CC_BattleVFX.js` v0.8.28 (unchanged; preset-only update)

## Reason

The user requested another reduction in Saint Heal receiver brightness.

## Receiver brightness changes

| Layer | Previous | New |
|---|---:|---:|
| Falling streaks | 0.52 | 0.38 |
| Chest halo | 0.42 | 0.30 |
| Central pulse | 0.48 | 0.34 |
| Eight sparkles | 0.45 | 0.32 |

## Preserved behavior

- The receiver remains at the corrected lower placement (`offsetY: -38`).
- The stable tactical X / live art-ground Y anchor from renderer v0.8.28 is retained.
- Five falling streaks, eight sparkles, 84-tick duration and event timing remain unchanged.
- Shizuru's caster-side `healGather` emitter is unchanged: source anchor, -72px offset, 2-tick emission interval, 0.62 particle scale, 38-tick particle life, 0.98 opacity and 8-tick fade.
- Saint Heal remains visual-only; no HP restoration, Mana, cooldown, target selection or skill timing changes.
- No JavaScript renderer change is required.

## Files changed

- `project/data/CC_BattleVFXPresets.json` — receiver-only brightness adjustment.
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/BATTLE_VFX_ENGINE_V1.md`
- `project/docs/VERSION.txt`
- New MZ playtest checklist: `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.7.4.md`

## Validation boundary

Preset JSON parsing, expected opacity values, unchanged placement, stable anchor retention and caster-preset preservation are source-checked. Actual RPG Maker MZ 1.8.0 visual acceptance remains pending.
