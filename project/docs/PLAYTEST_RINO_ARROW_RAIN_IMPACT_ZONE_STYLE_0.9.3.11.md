# Playtest — Rino Arrow Rain Impact-Zone Presentation v0.9.3.11

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Skill:** Rino / Actor 1 / Skill 163 / Slot 3 — Arrow Rain  
**Status:** REVISED ARROW RAIN PRESENTATION USER-CONFIRMED PASS in RPG Maker MZ 1.8.0 on 2026-12-27. Detailed post-cast diagnostics, interruption / cleanup and broader regression checks remain open.

## Installation

- [x] Replace `data/CC_BattleSkillDefinitions.json` with the active-branch version — the revised presentation was tested in MZ.
- [x] Replace `data/CC_BattleVFXPresets.json` with the active-branch version — the revised presentation was tested in MZ.
- [ ] Keep `CC_BattleVFX.js` v0.8.17 unchanged and enabled as plugin #20.
- [ ] Keep `CC_ArrowProjectile.js` v0.3.23 unchanged and enabled as plugin #10.
- [ ] Keep all plugin positions and image assets unchanged.
- [x] Restart the MZ playtest — user confirmed the revised presentation works.

## Runtime data and shared cue

Run:

```js
CC_BattleVFX.diagnostics(SceneManager._scene)
```

- [ ] Confirm `presetState: "ready"`.
- [ ] Confirm `presetCount: 5`.
- [ ] Confirm `presetIds` does not include `rino_arrow_rain_charge`.
- [ ] Confirm `presetIds` still includes `saren_sword_of_phoenix`, `break_arrow_charged_precision`, `rino_concentration_blessing` and `ultimate_activation`.
- [ ] Cast Arrow Rain and inspect `lastActivation`: expect `requestedPresetId: ""`, `presetId: "ultimate_activation"`, `automaticUltimateCue: true`, `presetAvailable: true`, `cueApplied: true`, `outcome: "sequence-created"` and a positive `sequenceId`.
- [ ] Confirm the standard shared Ultimate battlefield fade / caster pulse still appears once.

## Path of Exile-inspired Arrow Rain look

- [x] Confirm Rino has no pale-cyan bow-side wind charge at the start of Skill 163 — revised presentation user-confirmed working.
- [x] Confirm there is no compact bow-side release flare on frame 11 — revised presentation user-confirmed working.
- [x] Confirm the existing orange circular enemy-side impact zones are visible — revised presentation user-confirmed working.
- [x] Confirm the ten arrows retain their natural arcs and cyan airborne trails — revised presentation user-confirmed working.
- [x] Confirm the staggered 3 / 3 / 4 release — revised presentation user-confirmed working.
- [x] Confirm the Arrow Rain volley completes — revised presentation user-confirmed working.

## Skill identity and regression

- [ ] Test Break Arrow / Skill 161: its crimson body precision charge and release effects remain unchanged.
- [ ] Test Concentration / Skill 162: its red spirit-wisp effect remains unchanged.
- [ ] Test Saren's Sword of Phoenix / Skill 166: custom charge, cleave and shockwave remain visible with the shared Ultimate fade.
- [ ] Confirm Arrow Rain damage (0.162 × Effective ATK per arrow), 2 Mana, 14-second cooldown, targeting and Skill Chain behavior are unchanged.
- [ ] Confirm no full-screen white flash or unexpected bright flicker appears.
- [ ] Interrupt an Arrow Rain cast and end a battle during active projectiles; confirm the existing cleanup remains correct.

Core revised visual acceptance is confirmed by the user's 2026-12-27 MZ 1.8.0 report. Detailed post-cast diagnostic verification, the exact shared-fade profile, Break Arrow / Concentration / Saren regression, damage and cooldown measurements, interruption, battle-end cleanup and performance checks remain open because they were not individually reported.
