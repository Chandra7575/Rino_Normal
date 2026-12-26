# Changelog — Rino Arrow Rain Visible Charge and Shared Slot 3 Fade

**Date:** 2026-12-26  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Skill:** Actor 1 / Rino / Skill ID 163 / Slot 3 — Arrow Rain  
**Plugin:** `CC_BattleVFX.js` v0.8.16  
**Projectile plugin:** `CC_ArrowProjectile.js` remains v0.3.23  
**Status:** JavaScript syntax and JSON checks PASS; actual MZ visual / regression playtest pending.

## Reported issue

The Arrow Rain projectile trail was visible and acceptable, but the short charge before the volley was not visible in the user's MZ playtest. The user also asked for every Slot 3 skill to use the same fade-down / fade-back transition already seen on Saren's Sword of Phoenix.

## Charge visibility correction

- Corrected the wind gather to use the shared VFX engine's managed `chargeLoop` lifecycle instead of registering its loop sprite as an ordinary one-shot visual.
- Increased the source-attached charge's texture size and brightness, added a clear white-cyan core near the arrowhead, and strengthened its curved airflow ribbons.
- The live renderer now reads the preset's `opacity` rather than imposing the previous 0.30–0.50 alpha ceiling.
- Increased the motes' scale and alpha so their inward movement is easier to see.
- Moved the effect slightly toward Rino's bow while keeping the effect attached to her live source position and facing direction.
- Start the charge after completed Slot 3 frame 1; stop it after completed frame 10 and fade it over 6 scene ticks.
- Retain the compact cyan-white release flare after completed frame 11.
- Keep the Arrow Rain projectile's existing 0.16-second pale-cyan airborne trail from `CC_ArrowProjectile.js` v0.3.23 unchanged.

## Shared Slot 3 fade behavior

The inspected Saren / Sword of Phoenix preset does not own a separate battlefield fade. Both Saren and Rino receive the same shared `ultimate_activation` cue through the VFX engine whenever zero-based `slotIndex === 2`.

The current shared cue remains:

- Black battlefield overlay with 0.40 peak opacity.
- Smooth fade-in over 12 scene ticks.
- 12-tick hold at peak opacity.
- Smooth fade-out over 60 scene ticks.
- Total duration 84 scene ticks (about 1.4 seconds at 60 scene updates per second).
- Caster-attached pale pulse remains at 0.22 opacity for 22 ticks.
- No full-screen white flash.

The cue is merged into custom Slot 3 presets (including Rino's Arrow Rain and Saren's Sword of Phoenix). A skill-authored `sceneDim` is replaced by the canonical shared dim, so every Ultimate uses identical fade timing without stacking overlays. A custom full-screen flash remains skill-authored; the shared preset itself has no flash. A skill without its own VFX preset receives the shared cue directly. `lastActivation` now also reports `ultimateCuePresetId` so an MZ runtime check can confirm the shared cue route.

This is a shared rule for current and future successful Slot 3 skills, independent of Actor ID, Skill ID, Class or tactical role. Slots 1 and 2 are unaffected.

## Preserved behavior

- Arrow Rain charge / release frame markers do not move projectile release: 3 arrows after completed frame 11, 3 after frame 12 and 4 after frame 13.
- The 30-frame `actor_01_skill2` clip at 20 FPS remains unchanged.
- The projectile trail, curved arc, tangent rotation, target tracking, 1.0-cell scatter, 26px impact circle, touchdown behavior and miss ground hold / fade remain unchanged.
- Damage remains 0.162 × Effective ATK per arrow; Mana remains 2 and cooldown remains 14 seconds.
- Break Arrow, Concentration, Saren's custom charge / cleave / shockwave and all non-Ultimate skills remain unchanged.

## Files changed

| File | Change |
|---|---|
| `project/js/plugins/CC_BattleVFX.js` | v0.8.16; stronger wind charge, corrected managed-loop lifecycle, Slot 3 cue diagnostic |
| `project/data/CC_BattleVFXPresets.json` | Arrow Rain charge starts at frame 1 with brighter / larger bow-side values |
| `project/README.md` | Updated current VFX version and Arrow Rain presentation |
| `project/docs/BATTLE_VFX_ENGINE_V1.md` | Documents current shared Slot 3 fade and v0.8.16 charge |
| `project/docs/INSTALL.md` | Updated plugin #20 deployment steps |
| `project/docs/VERSION.txt` | Adds the v0.9.3.9 checkpoint |
| `project/docs/PLAYTEST_RINO_ARROW_RAIN_CHARGE_TRAIL_0.9.3.9.md` | Adds charge visibility and shared Ultimate fade checks |

`CC_ArrowProjectile.js` v0.3.23 and its playtested trail source are unchanged.

## Source validation

- `CC_BattleVFX.js` JavaScript syntax compilation: PASS.
- `CC_BattleVFXPresets.json` JSON parsing: PASS.
- Skill ID 163 → `rino_arrow_rain_charge` preset linkage: PASS.
- Preset event frames (start 1 / stop 10 / release 11): PASS.
- Slot 3 routing, shared preset merge, no-duplicate overlay guard and diagnostic fields: source-checked.
- Actual RPG Maker MZ 1.8.0 charge visibility, screen fade, Saren regression, interruption, overlap and cleanup: PENDING.

Source validation is not a substitute for the MZ playtest.
