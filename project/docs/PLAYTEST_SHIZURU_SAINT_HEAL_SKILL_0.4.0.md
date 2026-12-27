# Playtest — Shizuru Saint Heal recipient VFX slowdown 0.4.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source candidate; actual in-engine visual testing is required.

## Install

- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.23 at optional plugin #20.
- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Keep `CC_BattleVFX.js` enabled after `CC_LeaderSkill.js` (#19).
- [ ] Keep the existing skill definition, target-selection plugin and other plugin positions unchanged.
- [ ] Restart RPG Maker MZ after copying the files.

## Receiving Actor — slower staged animation

- [ ] After completed Shizuru `skill0` frame 10, the receiver's diffuse foot bloom appears first.
- [ ] The foot bloom remains visible during the early column build rather than disappearing immediately.
- [ ] The vertical column takes noticeably longer to reach full height (48 ticks); it must not shoot upward or pop to full size.
- [ ] The column's lower edge remains attached to the receiver's live ground anchor while the receiver moves.
- [ ] The column is narrower and soft enough to keep the recipient's sprite readable.
- [ ] The upper-body glow does not appear immediately; it starts after the column has begun building and fades in gradually.
- [ ] The 16 recipient motes appear in staggered waves, float upward more slowly and do not shoot past the character in a burst.
- [ ] The whole sequence feels deliberate and restorative, with a smooth tail fade.
- [ ] No floor ring, screen flash, battlefield dim or permanent aura remains.

## Shizuru caster VFX — must remain unchanged

- [ ] Shizuru still emits particles from her ground point after completed frame 11.
- [ ] Emission still stops after completed frame 25.
- [ ] Particle size, upward movement, emission density, opacity and lifetime match the previously accepted caster presentation.
- [ ] Existing particles continue fading naturally after the emitter stops.
- [ ] No caster particles are attached to the recipient or left behind if Shizuru moves.

## Regression / cleanup

- [ ] Saint Heal still automatically selects the living ally with the lowest HP percentage.
- [ ] Saint Heal remains visual-only; recipient HP does not change.
- [ ] Interruption, recipient defeat, battle result and scene termination remove all recipient glow / beam / motes.
- [ ] Rino Concentration, Fire Slash, Sword of Phoenix, Break Arrow, Arrow Rain and shared Slot 3 cue remain unchanged.
- [ ] Check 1280×720 readability and frame pacing on Windows and the intended Android device.

## Result

- [ ] Recipient foot bloom / hold PASS.
- [ ] Slower 48-tick column build PASS.
- [ ] Delayed upper-body glow PASS.
- [ ] Slower staggered recipient motes PASS.
- [ ] Shizuru caster VFX unchanged PASS.
- [ ] Interruption / scene cleanup PASS.
- [ ] Existing VFX regression PASS.

**Acceptance boundary:** do not mark this revision visually accepted until tested in RPG Maker MZ 1.8.0.
