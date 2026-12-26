# Changelog — Shared VFX Preset Loader Fix

**Date:** 2026-12-27  
**Project checkpoint:** v0.9.3.10  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Plugin:** `CC_BattleVFX.js` v0.8.17  
**Affected presentation:** Rino / Arrow Rain (Skill 163), Saren / Sword of Phoenix (Skill 166), and all presets in the shared VFX library  
**Status:** Source checks PASS; core Rino / Saren VFX restoration user-confirmed in RPG Maker MZ 1.8.0 on 2026-12-27. Detailed interruption / cleanup and performance checks remain open.

## Reported symptoms

- Rino's Arrow Rain custom charge and the shared battlefield fade were not visible.
- Saren's previously working skill VFX (including Sword of Phoenix) had also disappeared.
- Rino's diagnostic showed `presetAvailable: false`, `outcome: "preset-unavailable"`, `automaticUltimateCue: true`, but `cueApplied: false`.

## Root cause

`CC_BattleVFXPresets.json` defines Arrow Rain's `rino_arrow_rain_charge` with a persistent `windGather` component: `start` after completed skill frame 1 and `stop` after completed frame 10.

The v0.8.16 schema validator recognized `windGather` as a valid component type and the runtime already had a `startWindGather` handler, but its persistent-event rules only permitted `flameGather` and `precisionGather`. The Arrow Rain preset therefore failed validation.

Preset installation is all-or-nothing. That one invalid event caused `installPresets` to fail and left the preset engine out of the `ready` state. Because the custom Saren presets and `ultimate_activation` are loaded from the same JSON library, they were unavailable too. This accounts for the missing Saren effects without requiring a separate Saren animation or preset regression.

## Fix

- Added a shared `PERSISTENT_GATHER_TYPES` allow-list with `flameGather`, `windGather` and `precisionGather`.
- Both validator rules now use that list: persistent gather components accept `start` / `stop`, and reject `play`.
- Kept the existing `startWindGather` renderer and generic component-ID stop lifecycle; no renderer or animation timing changes were needed.
- Bumped `CC_BattleVFX.js` from v0.8.16 to v0.8.17.

## Preserved behavior

- `CC_BattleVFXPresets.json` is unchanged; all existing preset IDs and visual tuning remain intact.
- Saren's charge, cleave, shockwave and shared battlefield fade definitions are unchanged.
- Rino's charge (frame 1 to frame 10), release flare (frame 11), and shared Slot 3 fade definition remain unchanged.
- `CC_ArrowProjectile.js` v0.3.23 and its 0.16-second Arrow Rain airborne trail are unchanged.
- Actor Animation sheets, frame timing, projectile waves, targeting, damage, Mana, cooldowns and Plugin Manager order are unchanged.
- No new images or other plugin files are required.

## Source verification

- `CC_BattleVFX.js` v0.8.17 JavaScript syntax compilation: PASS.
- Extracted live `validateComponent` / `validatePreset` source functions compiled and executed against every preset in the deployed JSON: 6/6 PASS.
- The Arrow Rain `windGather` start / stop events are accepted: PASS.
- An invalid `play` event for `windGather` remains rejected: PASS.
- Existing wind start dispatch and generic loop stop dispatch are present: PASS.
- Actual RPG Maker MZ 1.8.0 preset-ready state, Rino / Saren effect visibility and regression behavior: PENDING.

Source validation is not a substitute for the MZ playtest.


## RPG Maker MZ confirmation — 2026-12-27

The user replaced the deployed plugin with v0.8.17 and confirmed: **“all working back”** after testing the restored skill effects.

The runtime diagnostics immediately after restart reported:

- `version: "0.8.17"`, `installed: true`, `presetState: "ready"`.
- `presetCount: 6`, including `rino_arrow_rain_charge`, `saren_sword_of_phoenix` and `ultimate_activation`.
- `issueCount: 0` and an empty `issues` array.
- `textureReady: true`; both `fire_slash` and `fire_cleave` spritesheets were ready with no errors.
- The user then confirmed that the previously missing Rino / Saren skill effects were all working again.

This confirms the reported all-presets-unavailable regression is resolved in the user's MZ 1.8.0 project. The diagnostic snapshot was taken before a skill activation in the fresh session (`lastActivation: null`, `activeSequenceCount: 0`), so it verifies loader readiness rather than an individual post-cast sequence ID. Detailed interruption / cleanup and performance checks remain open and are not marked passed by this confirmation.
