# Playtest — Shizuru Saint Heal Lightfall visibility refinement 0.7.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source candidate; actual in-engine visual and movement testing is required.

## Install

- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.26 at optional plugin #20.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Keep `CC_BattleVFX.js` enabled immediately after `CC_LeaderSkill.js` (#19).
- [ ] Keep Skill 169, targeting, actor animation sheets and all other plugin positions unchanged.
- [ ] No new image assets are required.
- [ ] Restart RPG Maker MZ after copying the files.

## Receiving Actor — stronger Lightfall

- [ ] After completed Shizuru `skill0` frame 10, five elongated green-white streaks descend toward the recipient.
- [ ] Streaks are visibly larger than the previous three dots and have a readable luminous tail.
- [ ] The five streaks descend with a short stagger and converge close together at the upper torso.
- [ ] The convergence creates a clearly visible expanding chest halo and central restoration flash.
- [ ] Eight small sparkles radiate outward from the convergence point and fade; they follow the moving target during their short life.
- [ ] The effect is visibly a healing animation, not merely three small points of light.
- [ ] The halo and flash are chest-centred; no floor ring, vertical column, orbiting ribbons, petals, screen flash or battlefield dim appears.
- [ ] The recipient sprite remains readable and is not covered by an opaque effect.
- [ ] Full sequence lasts about 84 scene ticks (1.4 seconds) and fades cleanly.

## Movement matrix

- [ ] Stationary recipient: falling streaks and chest convergence read clearly.
- [ ] Recipient walking: all active streaks / halo / flash remain target-relative.
- [ ] Melee recipient entering the enemy field: effect tracks the latest live art-ground point.
- [ ] Recipient attack animation: convergence remains near upper torso rather than stale root coordinates.
- [ ] Recipient turning left / right: no sudden sideways jump.
- [ ] Auto Battle repositions the recipient during the effect: no detached leftovers.
- [ ] Recipient defeat / interruption / scene termination removes all receiver sprites and particles.

## Shizuru caster VFX — must remain unchanged

- [ ] Shizuru still emits particles from her ground point after completed `skill0` frame 11.
- [ ] Emission still stops after completed frame 25.
- [ ] Particle size, upward movement, density, opacity and lifetime match the previously approved caster presentation.
- [ ] Caster particles fade naturally and never transfer to the recipient.

## Gameplay / regression

- [ ] Saint Heal still selects the living deployed ally with the lowest HP percentage.
- [ ] Target queue re-evaluation remains unchanged.
- [ ] Saint Heal remains visual-only; recipient HP does not change.
- [ ] Rino Concentration, Fire Slash, Sword of Phoenix, Break Arrow, Arrow Rain and shared Slot 3 cue remain unchanged.
- [ ] Check 1280×720 readability and frame pacing on Windows and the intended Android device.

## Result

- [ ] Larger falling streak visibility PASS.
- [ ] Staggered convergence PASS.
- [ ] Chest halo / restoration flash PASS.
- [ ] Outward sparkles PASS.
- [ ] Moving-recipient anchoring PASS.
- [ ] Shizuru caster VFX unchanged PASS.
- [ ] Interruption / scene cleanup PASS.
- [ ] Existing VFX regression PASS.

**Acceptance boundary:** do not mark this revision visually accepted until tested in RPG Maker MZ 1.8.0, including a continuously moving recipient.
