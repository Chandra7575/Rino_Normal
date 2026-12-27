# Playtest — Shizuru Saint Heal target visual 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source syntax / preset parsing / focused target-anchor harness PASS. In-engine visual test is pending. The preset is not yet attached to a live Saint Heal skill definition.

## Install

- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.19.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Keep `CC_BattleVFX.js` enabled as optional plugin #20, after `CC_LeaderSkill.js` #19.
- [ ] Keep the existing VFX plugin order and all other plugin files unchanged.
- [ ] Confirm the loader reports seven presets, `presetState: "ready"`, and zero issues.

## Saint Heal integration gate

- [ ] After Saint Heal receives its native Skill ID and Actor 3 Slot 1 assignment, set its definition's `presentation.vfxPreset` to `shizuru_saint_heal`.
- [ ] Confirm the activation uses Shizuru's Slot 1 animation sheet, `actor_03_skill0.png`.
- [ ] Confirm the effect event is dispatched after completed `skill0` frame 10.
- [ ] Confirm the actual selected ally receives the effect, not Shizuru / the caster or an enemy.
- [ ] Test different ally targets in different battlefield positions.

## Visual acceptance

- [ ] A soft pale-green / white glow appears around the target Actor's body.
- [ ] Three translucent green-white wisps rise through the target silhouette.
- [ ] Small light motes rise around the target without obscuring the Actor animation.
- [ ] The wisps and glow follow the target's live animation ground anchor when the target moves.
- [ ] The effect fades and cleans up automatically; no persistent aura remains.
- [ ] The effect is readable but restrained and does not resemble Rino's crimson Concentration spiral.
- [ ] No floor ring, full-screen dim, white screen flash, or broad screen overlay appears.
- [ ] Damage popups and UI remain above the VFX layer.

## Regression

- [ ] Rino Concentration retains its crimson / scarlet source-attached wisps.
- [ ] Fire Slash, Sword of Phoenix and the shared Slot 3 activation cue remain unchanged.
- [ ] Break Arrow, Arrow Rain and Rino's normal-arrow visuals remain unchanged.
- [ ] Interrupt Saint Heal and confirm all active VFX sprites / motes clean up.
- [ ] Test target defeat / battle result and scene termination cleanup.
- [ ] Check frame pacing at 1280×720 on Windows and on the intended Android device.

## Result

- [ ] Preset loader / diagnostics PASS.
- [ ] Target anchor and follow behavior PASS.
- [ ] Visual readability / placement PASS.
- [ ] Interruption and scene cleanup PASS.
- [ ] Existing Rino / Saren VFX regression PASS.


## Casting-cue follow-up — v0.8.20

- [ ] Replace `CC_BattleVFX.js` with v0.8.20 and copy the matching preset JSON.
- [ ] Confirm the existing target-only healing effect still begins after completed `skill0` frame 10 and stays on the selected ally.
- [ ] Confirm Shizuru emits small green-white motes after completed frame 11.
- [ ] Confirm the emitter stops after completed frame 25 while already emitted particles fade naturally.
- [ ] Confirm the particles remain around Shizuru rather than following the selected ally.
- [ ] Confirm animation interruption, battle result and scene termination remove all motes and the invisible emitter handle.
- [ ] Regression-test the existing Rino / Saren VFX presets.

Actual MZ 1.8.0 visual verification remains pending. The follow-up is also tracked in [CHANGELOG_SHIZURU_SAINT_HEAL_CAST_CUE_0.1.0.md](CHANGELOG_SHIZURU_SAINT_HEAL_CAST_CUE_0.1.0.md) and [PLAYTEST_SHIZURU_SAINT_HEAL_CAST_CUE_0.1.0.md](PLAYTEST_SHIZURU_SAINT_HEAL_CAST_CUE_0.1.0.md).
