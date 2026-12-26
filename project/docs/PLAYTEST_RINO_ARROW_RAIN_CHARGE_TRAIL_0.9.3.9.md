# Playtest — Rino Arrow Rain Visible Charge and Shared Slot 3 Fade v0.9.3.9

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Skill:** Actor 1 / Rino / Skill ID 163 / Slot 3 — Arrow Rain  
**Status:** PENDING — source checks pass; actual MZ visual / regression confirmation is required.

## Installation

- [ ] Replace optional plugin #20 `js/plugins/CC_BattleVFX.js` with v0.8.16.
- [ ] Copy the matching `data/CC_BattleVFXPresets.json` from the active branch.
- [ ] Keep optional plugin #20 enabled immediately after #19 `CC_LeaderSkill.js`.
- [ ] Keep `CC_ArrowProjectile.js` v0.3.23 from the previous Arrow Rain trail update; no change to plugin #10 is required for this patch.
- [ ] Keep Plugin Manager positions #1–#20 unchanged.
- [ ] Restart the MZ playtest and confirm `CC_BattleVFX.version === "0.8.16"`.
- [ ] Confirm `CC_BattleVFX.diagnostics(SceneManager._scene)` reports `presetState: "ready"` and contains `rino_arrow_rain_charge` in `presetIds`.

## Arrow Rain charge visibility

- [ ] Activate Rino's Slot 3 / Arrow Rain.
- [ ] Confirm a clearly visible white-cyan charge appears close to Rino's bow after completed skill frame 1.
- [ ] Confirm the white-cyan core and curved airflow ribbons are visible, not hidden behind Rino's sprite.
- [ ] Confirm the charge grows / pulses subtly and inward motes are visible without obscuring the Actor.
- [ ] Confirm it stops after completed frame 10 and fades over about 6 scene ticks.
- [ ] Confirm the release flare appears after completed frame 11, in sync with the first 3-arrow wave.
- [ ] Confirm no floor ring, persistent aura or white full-screen flash appears.

## Shared Slot 3 fade — Rino and Saren

- [ ] Cast Rino's Arrow Rain and confirm the battlefield smoothly darkens, holds briefly, then returns to normal brightness.
- [ ] Confirm the shared fade reaches approximately 0.40 overlay opacity, fades in over 12 scene ticks, holds 12 ticks, and fades out over 60 ticks.
- [ ] In the developer console, inspect `CC_BattleVFX.diagnostics(SceneManager._scene).lastActivation` after Arrow Rain. Confirm `automaticUltimateCue: true`, `ultimateCuePresetId: "ultimate_activation"` and `cueApplied: true`.
- [ ] Cast Saren's Sword of Phoenix and confirm its existing charge, cleave and shockwave still render with the same shared fade.
- [ ] Confirm the shared dim is not visibly doubled / darker on custom Slot 3 presets.
- [ ] Confirm a custom Slot 3 preset's own `sceneDim` does not stack or override the shared 0.40 / 12 / 12 / 60 fade timing.
- [ ] Confirm future Slot 3 skills without a custom preset still receive the shared cue.
- [ ] Confirm Slot 1 and Slot 2 skills do not trigger the Ultimate fade.

## Arrow Rain projectile regression

- [ ] Confirm the pale-cyan airborne trail remains visible behind all 10 arrows and follows each curved path.
- [ ] Confirm its short 0.16-second wake is removed at touchdown and never remains under grounded misses.
- [ ] Confirm the established 3 / 3 / 4 release after frames 11 / 12 / 13 is unchanged.
- [ ] Confirm the continuous natural arc, tangent rotation, target tracking, scatter, impact radius, battlefield-edge clearance and saved landing coordinates are unchanged.
- [ ] Confirm successful hits disappear immediately; misses retain their existing 1.0-second hold, 0.7-second fade and arrow-silhouette ground shadow.
- [ ] Confirm damage remains 0.162 × Effective ATK per arrow, Mana 2 and cooldown 14 seconds.
- [ ] Confirm damage popups, Critical, Skill Chain, boss HUD and victory handling remain correct.

## Interruption, cleanup and performance

- [ ] Interrupt during the charge; confirm no later arrow waves release and the charge fades / cleans up.
- [ ] Interrupt after one or more waves; confirm already-launched arrows finish normally.
- [ ] End the battle while the screen dim, charge or trails are active; confirm all VFX objects are removed.
- [ ] Check the console for preset, renderer, PIXI or projectile errors.
- [ ] Compare frame pacing with a 10-arrow cast before and after the update.

Record any hidden charge, excessive brightness, duplicated dim, residual screen tint, orphaned sprite or unexpected projectile behavior before accepting the update.
