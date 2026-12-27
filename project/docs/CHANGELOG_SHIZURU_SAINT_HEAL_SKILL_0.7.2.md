# Changelog — Shizuru Saint Heal receiver opacity refinement 0.7.2

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Renderer:** `CC_BattleVFX.js` v0.8.27 (unchanged; preset-only update)

## Reason

The user requested another reduction in the transparency / brightness of the Saint Heal receiver effect after testing the v0.7.1 adjustment.

## Receiver opacity changes

| Layer | Previous | New |
|---|---:|---:|
| Falling streaks | 0.70 | 0.52 |
| Chest halo | 0.58 | 0.42 |
| Central pulse | 0.66 | 0.48 |
| Eight sparkles | 0.62 | 0.45 |

## Preserved behavior

- Receiver placement remains 38px lower than the original v0.8.26 position (`offsetY: -38`).
- Five falling streaks, eight sparkles, 84-tick duration, event timing and live target anchoring are unchanged.
- Shizuru's caster-side `healGather` emitter remains unchanged: source anchor, -72px offset, 2-tick emission interval, 0.62 particle scale, 38-tick particle life, 0.98 opacity and 8-tick fade.
- Saint Heal remains visual-only; no HP restoration, Mana, cooldown, target selection or skill timing changes.
- No JavaScript renderer change is required; the existing v0.8.27 `burstOpacity` support is reused.

## Files changed

- `project/data/CC_BattleVFXPresets.json` — receiver-only opacity adjustment.
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/BATTLE_VFX_ENGINE_V1.md`
- `project/docs/VERSION.txt`
- New MZ playtest checklist: `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.7.2.md`

## Validation boundary

Preset JSON parsing, expected opacity values, unchanged receiver placement and caster-preset preservation are source-checked. Actual RPG Maker MZ 1.8.0 visual acceptance remains pending.
