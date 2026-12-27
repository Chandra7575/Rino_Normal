# Playtest — Saint Heal receiver brightness refinement 0.7.4

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Preset-only source candidate; verify in the deployed MZ project.

## Install

- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Keep `js/plugins/CC_BattleVFX.js` v0.8.28 enabled at optional plugin #20.
- [ ] Keep plugin order, Skill 169, Shizuru Actor 3 Slot 1 and targeting unchanged.
- [ ] Restart RPG Maker MZ after copying the preset.

## Receiver brightness

- [ ] Five falling streaks remain readable at 0.38 opacity, without dominating the recipient.
- [ ] Chest halo is subdued at 0.30 opacity.
- [ ] Central pulse is subdued at 0.34 opacity.
- [ ] Eight sparkles are subdued at 0.32 opacity.
- [ ] Receiver remains 38px lower than the original v0.8.26 placement.
- [ ] Full sequence still lasts about 84 ticks and fades cleanly.

## Anchor / movement regression

- [ ] Skill-to-idle facing transition does not shift the remaining receiver particles toward the enemy side.
- [ ] Horizontal recipient movement continues moving the complete receiver effect.
- [ ] Vertical movement retains live art-ground Y alignment.
- [ ] Auto Battle repositioning does not leave effects at the old coordinates.
- [ ] Facing left / right does not produce an X jump.

## Caster-side preservation

- [ ] Shizuru's casting motes retain the previous appearance and brightness.
- [ ] Emitter still runs after completed `skill0` frame 11 through frame 25.
- [ ] Caster particles are not affected by receiver opacity values.

## Gameplay / cleanup

- [ ] Saint Heal still selects the living deployed ally with the lowest HP percentage.
- [ ] Queue re-evaluation remains unchanged.
- [ ] Saint Heal remains visual-only; recipient HP does not change.
- [ ] Mana, cooldown, skill timing and other presets remain unchanged.
- [ ] Defeat, interruption and scene termination clean up all receiver visuals.

## Result

- [ ] Further brightness reduction PASS.
- [ ] Lower placement preserved PASS.
- [ ] No facing-transition jump PASS.
- [ ] Real movement tracking PASS.
- [ ] Caster-side VFX unchanged PASS.
- [ ] Cleanup / regression PASS.

**Acceptance boundary:** do not mark this revision visually accepted until tested in RPG Maker MZ 1.8.0, including the skill-to-idle transition.
