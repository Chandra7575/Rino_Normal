# Playtest — Shared VFX Preset Loader Fix v0.9.3.10

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Plugin:** `CC_BattleVFX.js` v0.8.17  
**Status:** CORE RESTORATION USER-CONFIRMED PASS in RPG Maker MZ 1.8.0 on 2026-12-27. Detailed interruption / cleanup and performance checks remain open.

## Installation

- [x] Replace only `js/plugins/CC_BattleVFX.js` with v0.8.17 from the active branch — subsequent diagnostics report v0.8.17.
- [x] Keep plugin #20 enabled — runtime reports `installed: true`.
- [ ] Keep the existing `data/CC_BattleVFXPresets.json`; no preset JSON update is required.
- [ ] Keep `CC_BattleSkillDefinitions.json`, `CC_ArrowProjectile.js` v0.3.23 and all other plugins unchanged.
- [x] Restart the RPG Maker MZ playtest — post-restart runtime diagnostics received.
- [x] Confirm `CC_BattleVFX.version === "0.8.17"` — runtime reports v0.8.17.

## Preset library readiness

Run this in the developer console:

```js
CC_BattleVFX.diagnostics(SceneManager._scene)
```

- [x] Confirm `presetState: "ready"` — user-provided runtime diagnostics.
- [x] Confirm `presetIds` contains `rino_arrow_rain_charge` — present in runtime diagnostics.
- [x] Confirm `presetIds` contains `saren_sword_of_phoenix` — present in runtime diagnostics.
- [x] Confirm `presetIds` contains `ultimate_activation` — present in runtime diagnostics.
- [x] Confirm no preset-load issue — `issueCount: 0`, `issues: []`.

## Rino — Arrow Rain

- [x] User confirmed that the previously missing Rino Arrow Rain effects are working again.
- [ ] Confirm `lastActivation.outcome: "sequence-created"`, `presetAvailable: true`, `cueApplied: true`, `automaticUltimateCue: true` and `sequenceId > 0`.
- [ ] Confirm the visible white-cyan bow charge appears from completed frame 1 to frame 10.
- [ ] Confirm the compact release flare appears after completed frame 11.
- [ ] Confirm the shared battlefield fade appears once, reaches the established 0.40 peak, holds and fades back out.
- [ ] Confirm the existing 3 / 3 / 4 projectile waves, cyan airborne trail, arc, hit / miss behavior, damage, Mana and cooldown are unchanged.

## Saren — Sword of Phoenix and regression

- [ ] Activate Skill 166 / Slot 3.
- [ ] Confirm `lastActivation.outcome: "sequence-created"`, `presetAvailable: true`, `cueApplied: true` and `ultimateCuePresetId: "ultimate_activation"`.
- [x] User confirmed that the previously missing Saren skill effects are working again.
- [ ] Confirm the shared battlefield fade appears once, without duplicated dim layers or a white flash.
- [ ] Recheck Saren's other skills and Rino's Break Arrow / Concentration to confirm their presets load and render.
- [ ] Confirm normal Actor Animation clips, frame callbacks, damage popups, targeting, skill effects, projectiles and battle cleanup remain correct.

## Console / cleanup

- [ ] No preset schema, texture, PIXI or runtime errors appear.
- [ ] Interrupt Arrow Rain and Sword of Phoenix during their effects; confirm active sprites and overlays clean up.
- [ ] End a battle while a VFX sequence is active; confirm no orphaned overlay or sprite remains.
- [ ] Record the full `CC_BattleVFX.diagnostics(SceneManager._scene)` snapshot if any preset is still missing or any effect remains invisible.

Core restoration is MZ-confirmed by the user's 2026-12-27 report. The confirmation covers loader readiness and restoration of the missing skill effects. The remaining unchecked timing, sequence-diagnostic, interruption, cleanup and performance items are intentionally left open because they were not individually reported.
