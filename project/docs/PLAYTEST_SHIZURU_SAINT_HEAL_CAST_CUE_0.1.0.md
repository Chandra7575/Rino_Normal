# Playtest — Shizuru Saint Heal casting particles 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source syntax and preset event checks PASS. In-engine visual testing is pending; Saint Heal is not yet attached to a playable Skill ID / Actor 3 Slot 1.

## Install

- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.20.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Keep optional plugin #20 enabled after `CC_LeaderSkill.js` (#19).
- [ ] Confirm diagnostics report version `0.8.20`, `presetState: "ready"`, seven preset IDs, and zero issues.

## Visual acceptance

- [ ] After Saint Heal is assigned, confirm target healing glow / wisps begin after completed `skill0` frame 10 on the selected ally.
- [ ] Confirm small green-white motes begin around Shizuru after completed frame 11.
- [ ] Confirm the motes are small, legible and low-density; they must not obscure Shizuru's animation.
- [ ] Confirm the emitter remains attached to Shizuru rather than the selected ally.
- [ ] Confirm no new motes are emitted after completed frame 25.
- [ ] Confirm particles already emitted continue briefly and fade out naturally.
- [ ] Confirm there is no persistent glow, aura, floor ring, screen dim or screen flash.

## Lifecycle / regression

- [ ] Interrupt the skill before frame 25; confirm the emitter stops and all active particles clean up.
- [ ] Complete the skill normally and confirm no emitter or particles remain after their fade.
- [ ] Trigger battle result / scene termination and confirm all VFX sprites are removed.
- [ ] Regress Rino's crimson Concentration, Fire Slash, Sword of Phoenix, Break Arrow and existing target-healing VFX.
- [ ] Check allocations / frame pacing at 1280×720 on Windows and the intended Android device.

## Result

- [ ] Preset loader / diagnostics PASS.
- [ ] Frame-11 start and frame-25 stop timing PASS.
- [ ] Caster anchoring / particle readability PASS.
- [ ] Fade and interruption cleanup PASS.
- [ ] Existing VFX regression PASS.

**Acceptance boundary:** the preset is not connected to a live Saint Heal skill yet. Do not mark visual checks complete until that integration exists and the effect is inspected in RPG Maker MZ 1.8.0.
