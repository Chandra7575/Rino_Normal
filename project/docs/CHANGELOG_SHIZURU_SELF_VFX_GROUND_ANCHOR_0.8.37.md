# Changelog — Shizuru self-skill VFX ground-pivot anchor (v0.8.37)

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Plugin:** optional #20 `CC_BattleVFX.js`

## Problem

Shizuru's Slot 1 Saint Heal and Slot 2 Protection presets both use the shared `healGather` caster-particle component. Those particles were spawned from `actorGroundPoint()`, which reads the bottom of the rendered animation bitmap. Shizuru's fixed-cell renderer uses an internal authored pivot, so that bitmap-bottom coordinate is not the same as her stable battlefield floor pivot. The resulting vertical difference could place the green / gold caster motes below her body. Saint Heal also used that bitmap-bottom point when Shizuru herself was the selected recipient.

## Change

- Route Shizuru's `healGather` particle origin through `healTargetGroundPoint()`.
- For the Shizuru animation profile only, `healTargetGroundPoint()` now delegates to the existing `protectionGroundPoint()` stable profile-based anchor. This is the same logical floor-pivot calculation already used by the Protection recipient shell and foot-ring.
- Apply that same Shizuru-only anchor when she is the Saint Heal recipient, including self-healing.
- Preserve the existing `actorGroundPoint()` path for every other Actor.
- Keep `CC_BattleVFXPresets.json` unchanged. Existing offsets, particle count / size / speed / tint, event frames, VFX lifetime, heal timing, shell behavior and gameplay values are not retuned.
- Bump the plugin header and runtime diagnostic version to 0.8.37. This also corrects the previous mismatch where the header reported 0.8.36 while the internal diagnostic constant still reported 0.8.34.

## Verification

- Full plugin source compiled with V8 `new Function(source)`: PASS.
- Source assertions confirmed the Shizuru profile branch, caster-particle anchor change, version update and retained non-Shizuru art-ground fallback: PASS.
- RPG Maker MZ 1.8.0 visual playtest: PASS — user-confirmed on 2026-12-28. The user reported all tested behavior works as intended after installing v0.8.37 and confirmed the positioning correction. The runtime diagnostics showed version 0.8.37, ready preset state, all eight expected presets, installed=true, issueCount=0 and textureReady=true.
- The full dedicated playtest checklist is marked complete based on the user's confirmation.

## Deployment

Replace only `js/plugins/CC_BattleVFX.js` with v0.8.37. Keep it enabled at optional plugin position #20, immediately after `CC_LeaderSkill.js` (#19). No preset JSON, animation profile, asset, database, skill definition, plugin-order or Plugin Manager parameter changes are required.

See [the v0.8.37 playtest checklist](PLAYTEST_SHIZURU_SELF_VFX_GROUND_ANCHOR_0.8.37.md).
