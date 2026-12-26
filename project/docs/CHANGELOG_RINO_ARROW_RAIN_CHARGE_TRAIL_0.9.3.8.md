# Changelog — Rino Arrow Rain Charge and Airflow Trail

**Date:** 2026-12-26  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Skill:** Actor 1 / Rino / Skill ID 163 / Slot 3 — Arrow Rain  
**Plugins:** `CC_BattleVFX.js` v0.8.15; `CC_ArrowProjectile.js` v0.3.23  
**Status:** JavaScript syntax and JSON checks PASS; actual MZ visual / regression playtest pending.

## Request

Give Arrow Rain a short charged presentation before its volley and a visible, restrained trail while its arrows are airborne.

## Charged presentation

- Add the reusable `windGather` component to the shared VFX engine.
- Use a cool white / pale-cyan palette to distinguish Arrow Rain from Break Arrow's red precision charge and Concentration's red spirit spiral.
- Start the bow-side airflow gather after completed Slot 3 animation frame 2.
- Stop the gather after completed frame 10, then fade it over 6 scene ticks.
- Play a compact cyan-white release flare after completed frame 11, aligned with the first projectile wave.
- Attach the `rino_arrow_rain_charge` preset only to Rino / Actor 1 / Skill ID 163 / Slot 3.
- The charge does not use a floor ring, full-screen flash, or additional scene effect beyond the existing shared Slot 3 cue.

## Airborne arrow trail

- Mark only Arrow Rain's ten launched projectiles for the new wind trail.
- Draw a short pale-cyan / white airflow wake behind each arrow, following the projectile's existing curved flight path.
- Trail lifetime is 0.16 seconds, with a soft outer wake, narrow bright core and a small offset airflow filament.
- Remove the trail at touchdown before damage / miss handling. It does not remain beneath grounded misses or follow the arrow through the existing ground hold / fade.
- Normal Archer arrows and Break Arrow retain their previous trail behavior; Break Arrow's red trail remains unchanged.

## Preserved gameplay and timing

- Arrow Rain still releases 10 arrows in 3 / 3 / 4 waves after completed Slot 3 frames 11 / 12 / 13.
- The 30-frame `actor_01_skill2` clip, 20 FPS rate and projectile launch times are unchanged.
- The existing continuous natural arc, tangent rotation, target-position tracking, 1.0-cell scatter, 26px impact circle, battlefield-edge clearance, hit / miss behavior and ground shadow are unchanged.
- Formula damage remains 0.162 × Effective ATK per arrow; Mana remains 2 and cooldown remains 14 seconds.
- Damage, popup, Critical, Skill Chain, Auto Skill, target selection and queued projectile behavior are unchanged.
- Concentration / Skill 162, Break Arrow / Skill 161 and all Saren skills are unchanged.

## Files changed

| File | Change |
|---|---|
| `project/js/plugins/CC_BattleVFX.js` | v0.8.15; adds `windGather` renderer and preloads its procedural textures |
| `project/js/plugins/CC_ArrowProjectile.js` | v0.3.23; adds the Arrow Rain-only airborne wind trail |
| `project/data/CC_BattleVFXPresets.json` | Adds `rino_arrow_rain_charge` |
| `project/data/CC_BattleSkillDefinitions.json` | Attaches the preset to Skill ID 163 |
| `project/README.md` | Records current candidate and unchanged projectile behavior |
| `project/docs/BATTLE_VFX_ENGINE_V1.md` | Documents the reusable wind gather component |
| `project/docs/INSTALL.md` | Updates deployment instructions |
| `project/docs/VERSION.txt` | Adds the v0.9.3.8 checkpoint |
| `project/docs/PLAYTEST_RINO_ARROW_RAIN_CHARGE_TRAIL_0.9.3.8.md` | Adds the in-engine acceptance checklist |

No new image assets or plugin positions are required.

## Source validation

- `CC_BattleVFX.js` JavaScript syntax compilation: PASS.
- `CC_ArrowProjectile.js` JavaScript syntax compilation: PASS.
- `CC_BattleVFXPresets.json` JSON parsing: PASS.
- `CC_BattleSkillDefinitions.json` JSON parsing: PASS.
- Skill ID 163 → `rino_arrow_rain_charge` preset linkage: PASS.
- Targeted source inspection confirms trail creation is limited to Arrow Rain projectiles, updates on the curved-flight path, and is removed before touchdown resolution.
- Actual RPG Maker MZ 1.8.0 appearance, layering, ten-arrow overlap, interruption, cleanup and performance testing: PENDING.

Source validation is not a substitute for the MZ playtest.
