# Changelog — Shizuru Saint Heal Lightfall & Restoration Pulse 0.6.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Plugin:** `CC_BattleVFX.js` v0.8.25

## Scope

This revision replaces the rejected 0.5.0 receiving-Actor orbit / petal animation. Only the receiver-side VFX changes. Shizuru's approved caster-side effect, event frames, preset link, targeting, skill behavior and all non-healing VFX remain unchanged.

## Recipient animation changes

- Removed the counter-rotating orbit ribbons, petal motes, foot bloom and receiver-specific orbit update code.
- Added three compact green-white light droplets. They appear above the recipient with a short stagger and descend toward three closely grouped torso-relative positions.
- The droplets converge into one compact, soft restoration pulse at the upper torso. The pulse is one-shot and fades; it does not become an aura.
- Every droplet and the final pulse recalculates its position from the recipient's live `actorGroundPoint()` each update. Walking, pursuit, attack movement, turning and Auto Battle repositioning therefore move the active effect with the recipient.
- The full receiver sequence lasts 72 scene ticks. No new image asset is required.

## Preserved behavior

- Shizuru's `healGather` caster emitter remains unchanged: source ground anchor, completed `skill0` frame 11–25 window, 0.62 particle scale, 2-tick emission interval, 38-tick particle life and 0.98 opacity.
- Lowest-HP-percentage recipient selection and queued-target re-evaluation are unchanged.
- Saint Heal remains a visual-only preview and does not restore HP.
- Mana, cooldown, skill frames, plugin positions, actor animation sheets and all other presets are unchanged.

## Files changed

- `project/js/plugins/CC_BattleVFX.js` — v0.8.25.
- `project/data/CC_BattleVFXPresets.json` — recipient-only tuning for `shizuru_saint_heal`.
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/BATTLE_VFX_ENGINE_V1.md`
- `project/docs/VERSION.txt`
- New MZ playtest checklist: `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.6.0.md`

## Validation boundary

JavaScript syntax, preset JSON parsing, preset numeric-range checks, new texture registration and live-target movement update paths are source-checked. Actual RPG Maker MZ 1.8.0 visual acceptance remains pending. Confirm both stationary and continuously moving recipients before accepting the effect.
