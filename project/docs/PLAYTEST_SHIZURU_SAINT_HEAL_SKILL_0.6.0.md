# Playtest — Shizuru Saint Heal Lightfall & Restoration Pulse 0.6.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source candidate; actual in-engine visual and movement testing is required.

## Install

- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.25 at optional plugin #20.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Keep `CC_BattleVFX.js` enabled immediately after `CC_LeaderSkill.js` (#19).
- [ ] Keep Skill 169, targeting, actor animation sheets and all other plugin positions unchanged.
- [ ] No new image assets are required.
- [ ] Restart RPG Maker MZ after copying the files.

## Receiving Actor — Lightfall & Restoration Pulse

- [ ] After completed Shizuru `skill0` frame 10, three small lights appear above the recipient in a short stagger.
- [ ] Each light descends toward the upper torso; it must not rise, orbit, spiral or remain suspended.
- [ ] The three lights converge close together instead of landing at widely separated body positions.
- [ ] One compact soft pulse appears at the torso as the lights converge, then fades cleanly.
- [ ] No vertical beam, foot ring, orbiting ribbon, petal cloud, screen flash, battlefield dim or persistent aura appears.
- [ ] The receiver effect remains visually restrained and does not obscure the character animation.
- [ ] The lights and pulse follow the recipient continuously while walking, pursuing, attacking, turning and being repositioned by Auto Battle.
- [ ] No light is left behind at the initial cast position, and no abrupt jump / lag occurs when the recipient moves.
- [ ] The complete sequence lasts about 72 scene ticks (1.2 seconds), with a clean finish.

## Movement matrix

- [ ] Stationary recipient: lights converge cleanly at the torso.
- [ ] Recipient walking across the formation: all active lights remain target-relative.
- [ ] Melee recipient entering the enemy field: effect tracks the latest art-ground point.
- [ ] Recipient attack animation: the destination stays at the torso, not the stale battlefield root.
- [ ] Recipient turning left / right: no unexpected lateral jump.
- [ ] Auto Battle repositions the recipient during the descent: no detached lights remain at the previous location.
- [ ] Recipient defeat / interruption / scene termination cleans up all three lights and the pulse.

## Shizuru caster VFX — must remain unchanged

- [ ] Shizuru still emits particles from her ground point after completed `skill0` frame 11.
- [ ] Emission still stops after completed frame 25.
- [ ] Particle size, upward movement, emission density, opacity and lifetime match the previously approved caster presentation.
- [ ] Caster particles fade naturally after the emitter stops and never transfer to the recipient.

## Gameplay / regression

- [ ] Saint Heal still automatically selects the living ally with the lowest HP percentage.
- [ ] Target queue re-evaluation remains unchanged.
- [ ] Saint Heal remains visual-only; recipient HP does not change.
- [ ] Rino Concentration, Fire Slash, Sword of Phoenix, Break Arrow, Arrow Rain and the shared Slot 3 cue remain unchanged.
- [ ] Check 1280×720 readability and frame pacing on Windows and the intended Android device.

## Result

- [ ] Descending light readability PASS.
- [ ] Torso convergence / pulse PASS.
- [ ] Moving-recipient anchoring PASS.
- [ ] No detached leftovers PASS.
- [ ] Shizuru caster VFX unchanged PASS.
- [ ] Interruption / scene cleanup PASS.
- [ ] Existing VFX regression PASS.

**Acceptance boundary:** do not mark this revision visually accepted until tested in RPG Maker MZ 1.8.0, including continuously moving recipient cases.
