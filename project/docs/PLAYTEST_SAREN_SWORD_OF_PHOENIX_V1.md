# Saren — Sword of Phoenix v1 Playtest

**Status:** Source candidate; actual RPG Maker MZ 1.8.0 playtest pending  
**Branch:** `feature/rpgmaker-class-role-integration`
**Source checks:** Actor Skill Execution v0.5.6 syntax PASS; definition validator v0.2.9 syntax PASS; Fire Slash ellipse geometry checks PASS; impact helper harness PASS; both Saren AoE marker lifecycle / style checks PASS; data JSON parsing PASS; adapter / Skill Kit / tactical-definition loader harness PASS with eight definitions, eight legacy mappings, six assigned slots, zero errors / warnings; deterministic HP-scaling formula curve PASS; CC_BattleVFX v0.8.0 JavaScript / preset / 30-frame atlas / target-anchor / flip / scale / alpha / shockwave configuration checks PASS. Actual MZ 1.8.0 playtest pending. A focused Actor Skill Execution mock-scene also resolved Skill 166 as Slot 3, hit three valid enemies, spent 2 Mana once, applied a 22-second Slot 3 cooldown and returned 270 damage per target at 50% HP / 100 ATK before mitigation and rolls.

## Install

Replace the files listed under “Installing Saren's Sword of Phoenix Ultimate” in [INSTALL.md](INSTALL.md), including CC_BattleSkillDefinitions #17 v0.2.9, Actor Skill Execution #18 v0.5.6, and CC_BattleVFX #20 v0.8.0. Also copy the updated `CC_BattleVFXPresets.json` and `img/skill-effects/fire_cleave.png` into the project. Keep plugin positions #1–#20 unchanged. Copy the updated `Actors.json`, `Skills.json` and `CC_BattleSkillDefinitions.json` into the project's `data/` folder.

## Loader and assignment

- [ ] Battle boots with no Actor registry, Skill Kit, adapter, tactical definition or formula errors.
- [ ] Actor 2 / Saren reports three occupied slots: 164 / 165 / 166.
- [ ] Slot 1 displays Fire Slash, Slot 2 displays Elegant Air, Slot 3 displays Sword of Phoenix.
- [ ] Skill 166 resolves the legacy key `warriorSwordOfPhoenix`.
- [ ] Slot 3 uses `actor_02_skill2.png`; Skill 166 does not play `skill0` or `skill1`.
- [ ] Saren remains WARRIOR / BOOSTER.
- [ ] WARRIOR progression UI lists Sword of Phoenix and the stored Skill Level is 1–5.

## Fire Slash / Slot 1 cleave gameplay

- [ ] Fire Slash still requires its normal front-side primary target within Saren's 42 px melee strike reach.
- [ ] All valid, living, non-entering enemies whose remaining footprint gaps satisfy `(horizontalGap / 80)^2 + (verticalGap / 36)^2 <= 1` receive one damage packet.
- [ ] Confirm the primary target is included and enemies outside the ellipse are excluded.
- [ ] Confirm nearby enemies in adjacent lanes are hit only when their vertical footprint gap fits the 36 px semi-axis; no hard row filter is applied.
- [ ] Manual focus sets the ellipse center but does not reduce damage to the focused enemy alone.
- [ ] Damage membership is re-evaluated at visible frame 18, so enemies moving into / out of the ellipse before impact are handled correctly.
- [ ] Fire Slash retains 1 Mana, 7-second Slot 1 cooldown and 2.7368421053× Effective ATK coefficient.
- [ ] Fire Slash does not apply ATK Up or any other secondary buff to Saren.
- [ ] The damage popup appears on visible frame 18 for each enemy hit; Critical / Skill Chain / damage pipeline behavior remains intact.
- [ ] Approved Fire Slash spritesheet VFX, scale, offsets, rotation, opacity and duration are unchanged.

## Ultimate gameplay

- [ ] Sword of Phoenix is manual-usable with a legal target and at least 2 Mana.
- [ ] A successful activation spends exactly 2 Mana and starts only Slot 3's 22-second cooldown.
- [ ] Slot 1 and Slot 2 cooldowns remain unchanged.
- [ ] Saren can acquire the primary target using her existing 42 px default front-side melee strike reach.
- [ ] Every valid enemy within 125 px of the selected primary target receives one damage packet, including the primary target.
- [ ] Confirm the radius uses the existing 2D enemy-footprint distance: clustered enemies in adjacent lanes can be hit when within 125 px.
- [ ] Enemies outside the 125 px AoE, defeated enemies and entering enemies receive no damage.
- [ ] Manual focus chooses the AoE center but does not restrict the damage to that one enemy.
- [ ] A primary target outside Saren's legal melee strike reach cannot be used to start the Ultimate.
- [ ] Damage popups, Critical, Skill Chain and Mana-on-kill behavior remain on the existing shared pipeline.
- [ ] Failed activation for no valid targets / insufficient Mana spends no Mana and starts no cooldown.

## AoE range markers

- [ ] Fire Slash activation displays one translucent orange ellipse centered on the primary enemy, using 80 px horizontal and 36 px vertical radii from Skill 164's definition.
- [ ] Fire Slash marker follows the target, uses the existing enemy-side clipping and fades over 1.2 seconds.
- [ ] Sword of Phoenix still displays one translucent orange circle with 125 px radius and a 2.4-second fade.
- [ ] Both markers reuse the existing Arrow Rain marker lifecycle and never tint the allied formation / HUD.
- [ ] Neither marker changes damage targeting; the configured ellipse / circle remains authoritative.
- [ ] Elegant Air, Arrow Rain and other skills do not show either Saren-only marker.

## Saren skill impact timing

- [ ] Fire Slash / Slot 1 applies damage and creates its popup on visible skill frame 18, not on activation or an earlier frame.
- [ ] Sword of Phoenix / Slot 3 applies damage and creates its popup on visible skill frame 29.
- [ ] Confirm the callback threshold is after completed frame 17 for Slot 1 and after completed frame 28 for Slot 3; the next visible frame is the impact frame.
- [ ] Mana and the relevant cooldown are committed once on activation, not again at impact.
- [ ] Sword of Phoenix uses Saren's current HP at visible frame 29 when resolving its formula.
- [ ] Sword of Phoenix rechecks living, non-entering enemies within 125 px of the selected primary target at impact.
- [ ] Interrupt Saren's skill before the impact frame and confirm no delayed damage is applied afterward.
- [ ] Elegant Air / Slot 2 and Reid's projectile skills retain their existing timing.

## Current-HP coefficient

For a deterministic check, temporarily set Saren to each HP ratio while holding his Effective ATK, enemy DEF, Skill Level and damage modifiers constant. The coefficients below are before DEF, variance, Critical and Skill Chain:

- [ ] 100% HP => 2.10× Effective ATK.
- [ ] 75% HP => 2.40× Effective ATK.
- [ ] 50% HP => 2.70× Effective ATK.
- [ ] 25% HP => 3.00× Effective ATK.
- [ ] As HP approaches 0%, coefficient approaches 3.30× Effective ATK.
- [ ] Skill Level 5 applies the existing 1.40× Skill Level factor after the HP-scaled coefficient.
- [ ] The HP coefficient reads live HP when damage resolves, not only the HP value when the skill command was queued.

## Auto Skill

- [ ] Auto Skill does not activate without 2 Mana or a valid primary target.
- [ ] A boss in range can satisfy the target condition.
- [ ] Three or more valid enemies satisfy the existing forward strike-range Auto Skill group condition.
- [ ] Aggressive strategy with two valid enemies satisfies that same group condition.
- [ ] The 125 px secondary AoE may hit more enemies than are counted by the Auto Skill trigger; this is expected.
- [ ] Balanced strategy with exactly two non-boss enemies does not activate solely because there are two targets.
- [ ] Slot 3 remains an Ultimate and manual commands retain normal queue / target lock behavior.

## Regression

- [ ] Casting Fire Slash does not add or refresh an `atk_up` state on Saren; other independently sourced ATK buffs continue to work normally.

- [ ] Fire Slash (164) still plays its approved 18-frame spritesheet / Slot 1 `skill0` timing and retains its approved size / offset / rotation settings; only the damage target set changes to the 80 × 36 px cleave.
- [ ] Elegant Air (165) still reduces only the nearest eligible ally's Slot 3 cooldown and retains 0 Mana / 18-second cooldown.
- [ ] Rino's Break Arrow, Concentration and Arrow Rain remain unchanged.
- [ ] Mana cap, queue FIFO, Leader Skill HUD, buff indicators, damage popups, target priority and Actor movement remain unchanged.
- [ ] Saren's existing `actor_02_skill2.png` frames play to completion without visual clipping or interruption.

Record the deployed versions and the observed damage / HP / cooldown values. Do not mark this checklist complete from source harness results alone.


## Corrected keyframe-matched cinematic sequence — v0.6.0

- [ ] Deploy `CC_BattleVFX.js` v0.6.0 and the matching preset JSON; keep `CC_ActorSkillExecution.js` v0.5.6.
- [ ] Keep Skill 166's 125 px AoE, current-HP formula, 2 Mana and 22-second cooldown unchanged.
- [ ] Confirm the compact gold orb appears beside Saren on visible frame 4; it must not be a large orbit ring.
- [ ] Confirm the jagged white-yellow starburst appears on visible frame 10.
- [ ] Confirm background darkening begins on visible frame 14, without obscuring HUD / damage popups above the VFX layer.
- [ ] Confirm the main effect begins beside Saren on visible frame 16 and grows into a large triangular flame wave that fills much of the right side of the screen and rises toward the upper-right.
- [ ] Confirm the flame wave has a bright lemon-yellow interior, thick orange edges and irregular flame tongues. It must read as a broad wall / wave of fire, not a compact slash, crescent or thin beam.
- [ ] Confirm many dark rock fragments are distributed along the diagonal wave, appear in a staggered stream, move outward / upward and then fall naturally.
- [ ] Confirm black directional speed lines appear on visible frame 26.
- [ ] Confirm a brief near-white impact flash appears on visible frame 27 without repeated flashing.
- [ ] Confirm Skill 166's damage packet and popup remain on visible frame 29 (callback after completed frame 28).
- [ ] Confirm the wave expands continuously from its initial small state, holds briefly, and fades; it must not pop at full size or snap smaller.
- [ ] Confirm the wave mirrors toward the target when Saren faces left and remains source-anchored beside Saren.
- [ ] Confirm charge, dim overlay, flame wave, speed lines, impact flash, debris and embers clean up after completion, interruption, battle result and scene termination.
- [ ] Confirm Fire Slash / Skill 164 retains its existing `fiery_slash` preset and frame-18 damage. Elegant Air / Skill 165 is unchanged.
- [ ] Confirm no Skill 166 damage, target, AoE, Mana or cooldown regression.

**Source acceptance:** plugin syntax, preset JSON, six visual components, 32 particles, staggered debris, wave growth, normalized opacity and normal completion cleanup have passed a mock-scene harness. Actual RPG Maker MZ 1.8.0 visual / regression playtest remains pending.

## Uploaded cleave and ground shockwave — v0.7.0

- [ ] Deploy CC_BattleVFX.js v0.7.0 and the matching CC_BattleVFXPresets.json.
- [ ] Copy img/skill-effects/fire_cleave.png into the project's img/skill-effects/ folder.
- [ ] Confirm spriteSheets.fire_cleave reports ready with 1152×960 dimensions and no error.
- [ ] Confirm the charge orb / starburst / dim still appear on visible frames 4 / 10 / 14.
- [ ] Confirm the downward cleave sheet starts on visible frame 16, is target-anchored and plays all 30 frames in order.
- [ ] Confirm the early slash frames reach the target and the later ground-flame frames align with the target's feet, rather than floating above or below the battlefield.
- [ ] Confirm the sheet flips correctly for left-facing Saren.
- [ ] Confirm the horizontal shockwave starts on visible frame 20; the ring should be wide and shallow, not circular / vertical. The shared activation flash must not repeat at frame 20.
- [ ] Confirm dust / sparks do not obscure enemies or damage numbers.
- [ ] Confirm Skill 166 damage and popup remain on visible frame 29, with the same 125 px area, formula, Mana cost and cooldown.
- [ ] Confirm the VFX sequence cleans up on skill completion / interruption / victory / defeat / scene exit.
- [ ] Regression-test Fire Slash / Skill 164 spritesheet and Elegant Air / Skill 165.
- [ ] Retest at 1280×720 in MZ 1.8.0; check Android frame pacing.

Source boundary: the uploaded file's PNG metadata, sheet dimensions, 6×5 atlas definition, all 30 frame indices, event order and target-anchor configuration were checked. Final pixel placement and animation feel require the actual MZ playtest.

## Cleave visibility adjustment — v0.7.1

- [ ] Confirm the fire_cleave atlas is horizontally flipped relative to v0.7.0.
- [ ] Confirm scale is 2.0×2.0 (about 11% larger) and does not clip the intended impact area.
- [ ] Confirm alphaBoost=1.05 makes the peak sprite fully opaque without removing its fade-in / fade-out.
- [ ] Test Saren facing right and left; confirm explicit horizontal flip and automatic facing-direction mirror combine correctly.
- [ ] Confirm target-following, frame-16 cleave start, frame-20 ground shockwave and frame-29 damage popup are still aligned.
- [ ] Confirm Fire Slash / Skill 164 is visually unchanged.


## Cleave position and screen-overlay follow-up — 2026-12-24

- [ ] Confirm the fire_cleave sheet is now 25 px closer to Saren than the prior preset, with both left-facing and right-facing Saren.
- [ ] Confirm the sheet still follows the selected target and its downward strike / ground-contact frames align naturally.
- [ ] Confirm the separate ground shockwave remains centered on the selected target's ground position; only the sheet has moved.
- [ ] Confirm the frame-14 black scene dim and the frame-20 warm-white flash are visible but do not obscure the HUD, enemies or frame-29 damage popup.
- [ ] Confirm the fire_cleave atlas retains its original authored colors; only the full-screen overlays are tinted.
- [ ] Recheck Fire Slash / Skill 164, Elegant Air / Skill 165, Skill 166 damage timing and cleanup.

Source status: the preset values, facing-relative offset math, editor fallback default and source overlay tint / fade configuration are checked. These visual checks are still pending in RPG Maker MZ 1.8.0.


## Cleave placement refinement — 2026-12-24

- [ ] Confirm the sheet is another 25 px toward Saren and 20 px higher than the previous −35 / −35 px position (current offsetX / offsetY: −60 / −55 px).
- [ ] Test both left-facing and right-facing Saren; confirm the horizontal shift always moves toward Saren.
- [ ] Confirm the raised sheet no longer appears below Saren's stance, while the descending cleave still reaches the enemy / ground naturally.
- [ ] Confirm the separate target-ground shockwave remains at its existing position and still meets the atlas on impact.
- [ ] Recheck visible frame 16 cleave start, frame 20 shockwave / flash, frame 29 damage popup, cleanup and Fire Slash regression.

Source boundary: preset values, facing-relative offset math and preview defaults can be source-checked. Final pixel alignment remains pending actual RPG Maker MZ 1.8.0 Playtest.


## Shared Ultimate activation cue — v0.8.0

- [ ] Deploy `CC_BattleVFX.js` v0.8.0 and the matching preset JSON.
- [ ] Confirm Saren's Slot 3 receives the shared cue on visible `skill2` frame 2, before the custom orb / starburst / cleave.
- [ ] Confirm the source-attached pale ring visibly identifies Saren as the caster and remains aligned with her while the cue is active.
- [ ] Confirm the battlefield dim is subtle (0.14 opacity), the warm-white flash is brief and restrained (0.12 opacity / 4 ticks), and there is no strobe or repeated impact flash.
- [ ] Confirm the custom orb (frame 4), starburst (frame 10), fire_cleave (frame 16), target-ground shockwave (frame 20) and damage / popup (frame 29) remain correctly timed.
- [ ] Confirm no duplicate full-screen dim or flash is created when the shared cue is merged with Sword of Phoenix's custom preset.
- [ ] Confirm Fire Slash / Slot 1 and Elegant Air / Slot 2 do not receive the Ultimate cue.
- [ ] Recheck left / right facing, accepted fire_cleave position (−60 / −55 px), cleanup, HUD and damage-popup layering.
- [ ] Recheck Skill 166's 125 px AoE, current-HP formula, Mana and Slot 3 cooldown are unchanged.

Source boundary: the shared cue merge, frame-2 event timing, component settings, Slot 3 identity and preset schema are source-checked. These visual checks remain pending in RPG Maker MZ 1.8.0.
