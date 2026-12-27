# Playtest — Shizuru Saint Heal receiver tone and placement 0.7.1

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source candidate; actual in-engine visual and movement testing is required.

## Install

- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.27 at optional plugin #20.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Keep `CC_BattleVFX.js` enabled immediately after `CC_LeaderSkill.js` (#19).
- [ ] Keep Skill 169, Actor 3 Slot 1, targeting and all other plugin positions unchanged.
- [ ] Restart RPG Maker MZ after copying both files.

## Receiver — softer and lower

- [ ] The five falling streaks remain clearly visible but are less intense (0.70 opacity).
- [ ] The complete receiver effect appears about 38px lower than v0.8.26, closer to the battlefield ground anchor.
- [ ] Streaks still converge in a tight cluster rather than spreading across the actor.
- [ ] The chest halo is softer (0.58 opacity), not a hard bright outline.
- [ ] The central pulse is restrained (0.66 opacity) and does not wash out the recipient sprite.
- [ ] Eight sparkles remain readable but subdued (0.62 opacity).
- [ ] No floor ring, orbiting ribbons, petals, vertical beam, persistent aura, screen dim or screen flash appears.
- [ ] Full sequence still lasts about 84 scene ticks and fades cleanly.

## Movement matrix

- [ ] Stationary recipient: lower convergence point remains visually attached to the Actor.
- [ ] Walking / pursuit: all active receiver elements follow the latest live art-ground point.
- [ ] Attack animation and facing change: no stale anchor or sideways jump.
- [ ] Auto Battle repositioning: no detached or trailing effect remains at the previous position.
- [ ] Recipient defeat / interruption / scene termination cleans up receiver sprites and particles.

## Caster-side preservation

- [ ] Shizuru's casting motes retain the previous brightness, size, density and upward motion.
- [ ] Caster emitter still starts after completed `skill0` frame 11 and stops after completed frame 25.
- [ ] No caster particle opacity or position changes are visible compared with v0.8.26.

## Gameplay / regression

- [ ] Saint Heal still selects the living deployed ally with the lowest HP percentage.
- [ ] Target queue re-evaluation remains unchanged.
- [ ] Saint Heal remains visual-only; recipient HP does not change.
- [ ] Mana, cooldown, damage, skill timing and all other preset effects remain unchanged.
- [ ] Check readability at 1280×720 and frame pacing on Windows / intended Android device.

## Result

- [ ] Lower receiver placement PASS.
- [ ] Reduced streak / halo / pulse brightness PASS.
- [ ] Softer sparkles PASS.
- [ ] Moving-recipient anchoring PASS.
- [ ] Shizuru caster particles unchanged PASS.
- [ ] Interruption / scene cleanup PASS.
- [ ] Existing VFX regression PASS.

**Acceptance boundary:** do not mark this revision visually accepted until tested in RPG Maker MZ 1.8.0, including a moving recipient.
