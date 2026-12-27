# Superseded — Shizuru Saint Heal casting particles 0.1.0

**Superseded by:** [Saint Heal auto-target and VFX 0.2.0](PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.2.0.md). The previous tiny-mote tuning has been replaced by larger caster motes in `CC_BattleVFX.js` v0.8.21. Use the 0.2.0 checklist for current visual testing.

---

# Historical checklist — Shizuru Saint Heal casting particles 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Skill 169 is now assigned to Shizuru Slot 1 and references this preset. Source syntax and preset event checks PASS. In-engine visual testing is pending; HP restoration is not part of this visual preview.

## Install

- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.20.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Keep optional plugin #20 enabled after `CC_LeaderSkill.js` (#19).
- [ ] Confirm diagnostics report version `0.8.20`, `presetState: "ready"`, seven preset IDs, and zero issues.
- [ ] Click Shizuru Slot 1 and select a living ally to activate the visual preview.
- [ ] Confirm the preview spends 0 Mana, applies no cooldown and does not change target HP.

## Visual acceptance

- [ ] Confirm the target healing glow / wisps begin after completed `skill0` frame 10 on the selected ally.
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

**Acceptance boundary:** Skill 169 is connected as a visual-preview-only action, not a completed healing skill. Do not mark visual checks complete until the interaction is inspected in RPG Maker MZ 1.8.0.
