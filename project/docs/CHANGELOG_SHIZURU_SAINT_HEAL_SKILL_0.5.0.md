# Changelog — Shizuru Saint Heal Bloom & Return receiver VFX 0.5.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugin:** `CC_BattleVFX.js` v0.8.24

## Scope

This revision replaces only the receiving Actor's Saint Heal presentation. Shizuru's approved caster-side effect, event frames, preset link, targeting, skill behavior and all non-healing VFX remain unchanged.

## Recipient animation changes

- Removed the vertical beam / column from the Saint Heal receiving-Actor effect.
- Added a short, soft foot bloom that opens and fades rather than remaining as a floor marker.
- Added two short green-white S-curve ribbons that orbit the recipient in opposite directions around the character silhouette.
- Added ten small petal motes with staggered release. Each mote follows a short helical orbit around the recipient rather than drifting away from the original cast position.
- Added one restrained upper-body pulse late in the sequence.
- Ribbon sprites and orbiting motes resolve the recipient's current `actorGroundPoint()` on every scene update. They follow movement, pursuit, attack movement, turning and Auto Battle repositioning.
- The receiver sequence lasts 96 scene ticks. No new image asset is required.

## Preserved behavior

- Shizuru's `healGather` caster-side emitter is unchanged: source ground anchor, completed `skill0` frame 11–25 window, 0.62 particle scale, 2-tick emission interval, 38-tick particle life and 0.98 opacity.
- Lowest-HP-percentage recipient selection and queued-target re-evaluation are unchanged.
- Saint Heal remains a visual-only preview and does not restore HP.
- Mana, cooldown, skill frames, plugin positions, actor animation sheets and all other presets are unchanged.

## Files changed

- `project/js/plugins/CC_BattleVFX.js` — v0.8.24.
- `project/data/CC_BattleVFXPresets.json` — recipient-only tuning for `shizuru_saint_heal`.
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/BATTLE_VFX_ENGINE_V1.md`
- `project/docs/VERSION.txt`
- New MZ playtest checklist: `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.5.0.md`

## Validation boundary

JavaScript syntax, preset JSON parsing, preset numeric-range checks, new texture registration and the live-anchor update paths are source-checked. Actual RPG Maker MZ 1.8.0 visual acceptance remains pending. Confirm both stationary and continuously moving recipients before accepting the effect.
