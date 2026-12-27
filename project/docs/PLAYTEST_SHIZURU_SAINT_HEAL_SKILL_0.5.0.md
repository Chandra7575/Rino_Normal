# Playtest — Shizuru Saint Heal Bloom & Return receiver VFX 0.5.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source candidate; actual in-engine visual and movement testing is required.

## Install

- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.24 at optional plugin #20.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Keep `CC_BattleVFX.js` enabled immediately after `CC_LeaderSkill.js` (#19).
- [ ] Keep Skill 169, targeting, actor animation sheets and all other plugin positions unchanged.
- [ ] No new image assets are required.
- [ ] Restart RPG Maker MZ after copying the files.

## Receiving Actor — Bloom & Return

- [ ] After completed Shizuru `skill0` frame 10, a brief diffuse bloom opens at the recipient's feet.
- [ ] The foot bloom fades quickly; it does not become a permanent floor ring or stay at the initial position.
- [ ] Two thin green-white curved ribbons orbit in opposite directions around the recipient's silhouette.
- [ ] The ribbons remain centered around the moving recipient and do not lag behind, detach, jitter, jump or remain at the original cast coordinates.
- [ ] Ten small petal motes appear in staggered timing and orbit around the moving recipient; they must not hang in the air or form a vertical particle column.
- [ ] The curved ribbons and petals remain legible while the recipient walks, pursues an enemy, attacks, changes facing and is repositioned by Auto Battle.
- [ ] One restrained upper-body pulse appears late and fades smoothly.
- [ ] No vertical beam, long light column, persistent floor ring, screen flash or battlefield dim is visible.
- [ ] The recipient sprite remains readable; the VFX must not obscure the actor's body or critical animation frames.
- [ ] Overall duration feels deliberate (about 96 scene ticks / 1.6 seconds), with a clean fade and no abrupt disappearance.

## Movement matrix

- [ ] Stationary recipient: ribbon orbit is smooth and centered.
- [ ] Recipient walking across the formation: the entire effect follows the latest art-ground point.
- [ ] Melee recipient moving into the enemy field: no ribbon or petal remains behind at the formation position.
- [ ] Recipient performing an attack animation: orbit center follows the rendered art-bottom anchor, not a stale root coordinate.
- [ ] Recipient turning / moving left and right: no directional flip, offset jump or orbit reset.
- [ ] Auto Battle repositions the recipient during the effect: no drift or stationary leftovers.
- [ ] Recipient defeat / interruption / scene termination cleans up ribbons, petals, bloom and pulse.

## Shizuru caster VFX — must remain unchanged

- [ ] Shizuru still emits particles from her ground point after completed `skill0` frame 11.
- [ ] Emission still stops after completed frame 25.
- [ ] Particle size, upward movement, emission density, opacity and lifetime match the previously approved caster presentation.
- [ ] Existing particles continue fading naturally after the emitter stops.
- [ ] Caster particles remain attached to Shizuru only and do not transfer to the recipient.

## Gameplay / regression

- [ ] Saint Heal still automatically selects the living ally with the lowest HP percentage.
- [ ] Target queue re-evaluation remains unchanged.
- [ ] Saint Heal remains visual-only; recipient HP does not change.
- [ ] Rino Concentration, Fire Slash, Sword of Phoenix, Break Arrow, Arrow Rain and the shared Slot 3 cue remain unchanged.
- [ ] Check 1280×720 readability and frame pacing on Windows and the intended Android device.

## Result

- [ ] Recipient foot bloom PASS.
- [ ] Moving-actor ribbon anchoring PASS.
- [ ] Moving-actor petal anchoring PASS.
- [ ] Delayed upper-body pulse PASS.
- [ ] No detached / stationary leftovers PASS.
- [ ] Shizuru caster VFX unchanged PASS.
- [ ] Interruption / scene cleanup PASS.
- [ ] Existing VFX regression PASS.

**Acceptance boundary:** do not mark this revision visually accepted until tested in RPG Maker MZ 1.8.0, including continuously moving recipient cases.
