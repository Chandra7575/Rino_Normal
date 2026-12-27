# Playtest — Saint Heal receiver facing-transition anchor fix 0.7.3

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source candidate; verify in the deployed MZ project.

## Install

- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.28 at optional plugin #20.
- [ ] Keep the current `data/CC_BattleVFXPresets.json` (opacity tuning from 0.7.2 remains current).
- [ ] Keep plugin order, Skill 169, Shizuru Actor 3 Slot 1 and targeting unchanged.
- [ ] Restart RPG Maker MZ after replacing the plugin.

## Facing-transition regression

- [ ] Cast Saint Heal with Shizuru as caster and a different ally as recipient.
- [ ] Watch the last part of the receiver effect as Shizuru changes from skill-facing art back to idle-facing art.
- [ ] Confirm the late sparkles / halo do not jump horizontally toward the enemy side.
- [ ] Repeat with Shizuru herself as the lowest-HP recipient.
- [ ] Repeat with recipient facing left and right.

## Movement tracking

- [ ] A recipient moving horizontally is still followed by all receiver layers.
- [ ] A recipient moving vertically retains the live art-ground Y alignment.
- [ ] Auto Battle repositioning does not leave effects at old coordinates.
- [ ] Attack / skill / idle transitions do not cause horizontal anchor snapping.

## Preservation / cleanup

- [ ] The reduced opacity and -38px lower placement from preset 0.7.2 are unchanged.
- [ ] Shizuru's caster motes retain their prior appearance and frame 11–25 emission window.
- [ ] Defeat, interruption and scene termination clean up all receiver visuals.
- [ ] Saint Heal remains visual-only and all gameplay / targeting / Mana / cooldown values remain unchanged.

## Result

- [ ] No skill-to-idle horizontal jump PASS.
- [ ] Real movement tracking PASS.
- [ ] Caster-side VFX unchanged PASS.
- [ ] Placement / opacity preserved PASS.
- [ ] Cleanup / regression PASS.

**Acceptance boundary:** do not mark this version visually accepted until tested in RPG Maker MZ 1.8.0.
