# Shared Battle VFX Engine v1 — RPG Maker MZ 1.8.0 Playtest

**Status:** Pending user visual playtest  
**Branch:** feature/rpgmaker-class-role-integration  
**Plugin:** CC_BattleVFX.js v0.2.1 (#20)  
**Preset data:** data/CC_BattleVFXPresets.json

## Install / loader checks

- [ ] Enable CC_BattleVFX.js at #20 immediately after CC_LeaderSkill.js (#19).
- [ ] Copy data/CC_BattleVFXPresets.json into the deployed project's data folder.
- [ ] Disable / remove the old CC_SarenFireSlashVFX.js prototype; do not load both.
- [ ] Use CC_ActorAnimation.js v0.9.1.12 and CC_BattleSkillDefinitions.js v0.2.7.
- [ ] Battle starts without preset-load, skill-definition, VFX or PIXI errors.
- [ ] CC_BattleVFX.diagnostics() reports installed: true, presetState: ready, and includes fiery_slash.

## Fire Slash visual checks

- [ ] Saren / Skill 164 / Slot 1 starts the flame gather after completed skill frame 8.
- [ ] The charge flame stays behind Saren and its ember particles do not obscure the actor atlas.
- [ ] After completed skill frame 24, the charge fades and the large half-circle of yellow-white / orange fire sweeps around the selected target.
- [ ] After completed skill frame 26, the flattened golden ground flare appears at the target's feet.
- [ ] Sparks / embers spread outward, and the dust puff fades without a full-screen flash.
- [ ] The ground effect looks like a flattened expanding flare, not a hard outlined circle.
- [ ] VFX stay above units but below damage popups and top UI.
- [ ] Moving targets do not leave the impact effect at a stale position.
- [ ] Scene result / termination cleans up all remaining VFX.

## Generic / negative checks

- [ ] A successful skill with no presentation.vfxPreset creates no VFX.
- [ ] A skill with an unknown preset ID reports a diagnostic warning and does not interrupt gameplay.
- [ ] A non-self skill with no valid target creates no VFX.
- [ ] The engine does not require Actor ID or Skill ID hardcoding; only the skill data reference selects the preset.
- [ ] Other Actors / skills do not receive Fire Slash visuals unless their definitions reference fiery_slash.
- [ ] Presets can be duplicated / tuned in JSON without adding another plugin.

## Regression checks

- [ ] Saren's existing 30-frame Slot 1 actor animation, facing and ground pivot remain unchanged.
- [ ] Fire Slash damage, target, buff, Mana and cooldown remain unchanged.
- [ ] Rino basic arrows, Break Arrow frame-15 release and Arrow Rain frame 11 / 12 / 13 releases remain unchanged.
- [ ] Normal-attack frame-20 arrow release remains unchanged.
- [ ] Skill queue, Leader Skill HUD, buff indicators, damage popups and battle-result behavior remain unchanged.

Record deployed plugin versions and any visual timing / positioning issue. Source harness PASS is not a substitute for this MZ 1.8.0 playtest.

## Updated visual checks

- [ ] Frame 24 produces a clearly visible half-circle / semicircular flame arc, not a straight slash.
- [ ] Orange outer edge and white-gold inner edge remain distinct.
- [ ] Flame tongues extend outward without looking like separate spikes.
- [ ] Arc is tall enough to read as a half-circle without covering actor / UI.
- [ ] Effect fades cleanly before the next action.


## Standalone browser previewer checks

- [ ] Open `tools/vfx-preview/index.html` through GitHub Pages or a local HTTP server (do not use file://; preset fetch requires HTTP).
- [ ] Confirm the preset JSON loads and the status reports success.
- [ ] Play, pause, replay, step and scrub frames 8 / 24 / 26.
- [ ] Adjust slash width, height, fire intensity and vertical position; confirm the preview updates.
- [ ] Confirm the preview remains clearly labelled as an approximation and compare final appearance in RPG Maker MZ 1.8.0.
