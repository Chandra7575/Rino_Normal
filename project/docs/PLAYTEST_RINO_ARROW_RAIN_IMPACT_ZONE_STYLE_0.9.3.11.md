# Playtest — Rino Arrow Rain Impact-Zone Presentation v0.9.3.11

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Skill:** Rino / Actor 1 / Skill 163 / Slot 3 — Arrow Rain  
**Status:** PENDING — source checks pass; new visual direction needs MZ confirmation.

## Installation

- [ ] Replace `data/CC_BattleSkillDefinitions.json` with the active-branch version.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the active-branch version.
- [ ] Keep `CC_BattleVFX.js` v0.8.17 unchanged and enabled as plugin #20.
- [ ] Keep `CC_ArrowProjectile.js` v0.3.23 unchanged and enabled as plugin #10.
- [ ] Keep all plugin positions and image assets unchanged.
- [ ] Restart the MZ playtest.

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

- [ ] Confirm Rino has no pale-cyan bow-side wind charge at the start of Skill 163.
- [ ] Confirm there is no compact bow-side release flare on frame 11.
- [ ] Confirm the existing orange circular enemy-side impact zones are visible, follow their assigned enemies and remain clipped to the enemy battlefield.
- [ ] Confirm the ten arrows travel along their existing natural arcs and retain the cyan airborne trails.
- [ ] Confirm the release remains 3 / 3 / 4 after completed frames 11 / 12 / 13.
- [ ] Confirm all arrows land and disappear / fade using the existing hit / miss behavior.

## Skill identity and regression

- [ ] Test Break Arrow / Skill 161: its crimson body precision charge and release effects remain unchanged.
- [ ] Test Concentration / Skill 162: its red spirit-wisp effect remains unchanged.
- [ ] Test Saren's Sword of Phoenix / Skill 166: custom charge, cleave and shockwave remain visible with the shared Ultimate fade.
- [ ] Confirm Arrow Rain damage (0.162 × Effective ATK per arrow), 2 Mana, 14-second cooldown, targeting and Skill Chain behavior are unchanged.
- [ ] Confirm no full-screen white flash or unexpected bright flicker appears.
- [ ] Interrupt an Arrow Rain cast and end a battle during active projectiles; confirm the existing cleanup remains correct.

Record any missing marker, bow charge that still appears, lost projectile trail, duplicated fade or gameplay regression before accepting the new presentation.
