# Changelog — Rino Arrow Rain Impact-Zone Presentation

**Date:** 2026-12-27  
**Project checkpoint:** v0.9.3.11  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Skill:** Actor 1 / Rino / Skill ID 163 / Slot 3 — Arrow Rain  
**Status:** JSON / preset / fallback source checks PASS; revised Arrow Rain visuals user-confirmed working in RPG Maker MZ 1.8.0 on 2026-12-27. Detailed post-cast diagnostics, interruption / cleanup and broader regressions remain open.

## Design direction

The user selected the Path of Exile Rain of Arrows visual reference. Its useful visual language is the marked enemy impact areas and incoming, staggered arrow volley. This is a better fit for Rino's Ultimate than another energy charge around her body and bow.

## Change

- Removed `presentation.vfxPreset: "rino_arrow_rain_charge"` from Skill 163; retained `presentation.actionCue: "skill"`.
- Removed the unused `rino_arrow_rain_charge` record from `CC_BattleVFXPresets.json`.
- The existing orange enemy-side scatter circles remain as the AoE / impact-zone markers.
- The existing real arrow projectiles supply the descending volley and remain visually distinct through their pale-cyan airborne trails.
- The shared Slot 3 `ultimate_activation` fade and caster pulse continue to run automatically even though Arrow Rain has no custom VFX preset.

## Preserved behavior

- Ten actual Arrow Rain projectiles.
- 3 / 3 / 4 release after completed skill animation frames 11 / 12 / 13.
- Existing target assignments, 1.0-cell scatter, 26px impact radius, natural curved trajectory and tangent orientation.
- Existing pale-cyan 0.16-second trail on Arrow Rain projectiles only.
- Existing hit / miss behavior, ground hold / fade, damage formula, Critical, Skill Chain, Mana (2) and cooldown (14s).
- Shared battlefield fade: 0.40 peak opacity, 12-tick fade-in, 12-tick hold and 60-tick fade-out; no full-screen white flash.
- Break Arrow's crimson precision charge, Concentration's red spirit wisps, and all Saren skill presets.

## Files changed

- `project/data/CC_BattleSkillDefinitions.json`
- `project/data/CC_BattleVFXPresets.json`
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/BATTLE_VFX_ENGINE_V1.md`
- `project/docs/VERSION.txt`
- New playtest checklist: `PLAYTEST_RINO_ARROW_RAIN_IMPACT_ZONE_STYLE_0.9.3.11.md`

No JavaScript plugin file, Actor Animation clip, projectile implementation, image asset or Plugin Manager position was changed.

## Source verification

- Skill 163 presentation JSON parses and retains `actionCue: "skill"`: PASS.
- Skill 163 no longer contains `vfxPreset`: PASS.
- `rino_arrow_rain_charge` is absent from the preset library: PASS.
- All five remaining presets validate using the current VFX schema: PASS.
- Slot 3 activation still falls back to `ultimate_activation` when no custom preset is requested: source checked.
- `CC_BattleVFX.js` remains v0.8.17 and `CC_ArrowProjectile.js` remains v0.3.23: unchanged.
- Actual RPG Maker MZ 1.8.0 visual acceptance of the revised look: PENDING.

Source validation is not a substitute for the MZ playtest.


## RPG Maker MZ visual confirmation — 2026-12-27

After installing the updated `CC_BattleSkillDefinitions.json` and `CC_BattleVFXPresets.json`, the user confirmed: **“yes it works.”** This confirms the revised Path of Exile-inspired Arrow Rain presentation is working in the user's RPG Maker MZ 1.8.0 project and the bow-side charge / flare removal plus area-volley direction are accepted.

The confirmation applies to the requested revised visual presentation. It does not by itself verify every detailed diagnostic field, interruption timing, battle-end cleanup, performance or unrelated regression item; those remain open in the dedicated playtest checklist.
