# Playtest — Shizuru Sacred Punish Ultimate 0.1.5 (+300px orientation correction)

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/shizuru-sacred-punish-ultimate`  
**Status:** SOURCE CHECKS PASS — IN-ENGINE TEST PENDING

## Installation and loader

- [ ] Back up the project before replacing files.
- [ ] For an existing 0.1.4 project, replace only `data/CC_AnimationProfiles.json`; for a fresh install, follow the complete file list in `INSTALL.md`.
- [ ] Keep plugin positions #1–#19 unchanged; keep optional `CC_BattleVFX.js` enabled at #20.
- [ ] Restart MZ and confirm no plugin-load errors.
- [ ] Confirm `CC_ActorSkillExecution.version === "0.5.10"`.
- [ ] Confirm `CC_BattleSkillDefinitions.version === "0.3.4"`, ready state, nine definitions and zero issues.
- [ ] Confirm `CC_SkillDatabaseAdapter.version === "0.1.8"`, with `knightSacredPunish` mapped to Skill 169 and compact label `PUNISH`.
- [ ] Confirm `CC_SkillProgression.version === "0.3.8"` and Sacred Punish appears in Knight skill progression.
- [ ] Confirm `CC_BattleVFX.diagnostics(SceneManager._scene)` reports version `0.8.40`, preset state `ready`, and `shizuru_sacred_punish` in the preset list.
- [ ] Confirm `CC_ActorAnimation` reports version `0.9.1.20` and `CC_AnimationProfiles.json` loads successfully with `shizuru.skillArtOffsetXBySlot["3"] === 300` and `shizuru.skillSourceFacingBySlot["3"] === "left"`.
- [ ] Confirm Shizuru's Slot 3 profile offset is 300px forward and its source-facing override is `left`; no other Shizuru action uses the override.
- [ ] Confirm Actor 3 assignments are Slot 1 = 167, Slot 2 = 168, Slot 3 = 169. Skills 167 / 168 keep their existing names and definitions.

## Activation and targeting

- [ ] Sacred Punish appears in Shizuru's Slot 3 and uses the existing `actor_03_skill2.png` animation.
- [ ] The compact skill label fits its button and displays `PUNISH`.
- [ ] Activation costs exactly 2 Mana and starts a 20-second Slot 3 cooldown once.
- [ ] Auto Skill does not activate Sacred Punish.
- [ ] With no legal enemy in Shizuru's strike range, activation is rejected without Mana / cooldown loss.
- [ ] A valid manual-focus enemy is selected; otherwise the frontmost valid enemy in Shizuru's current strike range is selected.
- [ ] Once queued, the target remains locked through the animation even if manual focus changes.
- [ ] If the target becomes invalid before impact, no damage is applied, but the second ordered effect still grants Shizuru her personal barrier.

## Animation impact timing

- [ ] Observe the full 30-frame Shizuru Slot 3 clip at its existing 20 FPS.
- [ ] Confirm damage and the damage popup appear on visible frame 8, with the localized gold target-grounded impact burst on the same frame.
- [ ] Confirm the gameplay barrier is applied immediately after the damage action in the same frame-8 ordered callback.
- [ ] Confirm Shizuru's personal golden shell first appears on visible frame 18, not immediately on frame 8.
- [ ] Confirm VFX preset callbacks are frame 7 for the visible-frame-8 impact and frame 17 for the visible-frame-18 shell; do not set those callback counters to 8 / 18.
- [ ] Confirm Shizuru's Slot 3 sprite returns to the same orientation seen before the 0.1.4 update; the incorrect flipped appearance must be gone.
- [ ] Confirm the 300px offset moves the rendered artwork forward toward the enemy side, not backward.
- [ ] Confirm the offset is derived from `defaultFacing`, while `skillSourceFacingBySlot` only controls atlas mirroring.
- [ ] Confirm the 300px forward shift is visible only during Sacred Punish and restores to the normal profile position on return to idle.
- [ ] Interrupt Slot 3 before its final frame and confirm the offset clears as soon as the skill animation is replaced.
- [ ] Confirm Shizuru's Slot 1 / Slot 2 skills, normal attacks, idle, walk, damage and death artwork remain at their normal profile positions.
- [ ] Confirm the +300px offset still moves toward Shizuru's enemy side even though Slot 3 source-facing is `left`.
- [ ] Confirm the offset follows Shizuru's configured combat-facing direction and remains a visual-only change.
- [ ] If frame 8 or frame 18 is early / late, record the corrected visible frame and update the corresponding JSON event / `executionTiming.frame` before acceptance.
- [ ] Interrupt the animation before the impact callback. Confirm no damage and no barrier are applied; the already committed Mana / cooldown are not refunded.
- [ ] Interrupt after the impact callback. Confirm the completed damage and barrier remain, and the persistent shell is still created or uses the animation-end fallback.

## Progression display

- [ ] Menu > Skills > Progression lists Sacred Punish under KNIGHT skills.
- [ ] The rank details show 2.20× ATK and 12.00% Shizuru MHP barrier at Level 1.
- [ ] Levels 2–5 show 2.42× / 2.64× / 2.86× / 3.08× ATK and 13.20% / 14.40% / 15.60% / 16.80% barrier capacity.
- [ ] Rank gain at Level 1 states the base damage and barrier; later ranks indicate +10% relative growth to both.
- [ ] Existing Protection progression remains 8.00% / 8.80% / 9.60% / 10.40% / 11.20%.

## Damage

- [ ] At Level 1, the damage packet uses 2.20 × Shizuru's current Effective ATK, not a hardcoded flat 50.6.
- [ ] Effective ATK includes equipped items, ATK passive ranks and active ATK buffs through the shared resolver.
- [ ] Skill Levels 2–5 apply +10% relative damage scaling per level above Level 1.
- [ ] Target DEF uses the existing DEF denominator and any applicable DEF state modifier.
- [ ] Damage retains 85%–115% variance, Critical, Skill Chain, damage popup and defeat handling.
- [ ] Confirm the target must be inside Shizuru's existing strike range; the skill does not add a new 125px or ranged AoE.
- [ ] Confirm no damage is applied more than once if the animation callback is observed across consecutive updates.

## Personal barrier

- [ ] At Level 1, barrier capacity equals floor(Shizuru Max HP × 12%).
- [ ] At 130 Max HP, confirm Level 1–5 capacities are 15 / 17 / 18 / 20 / 21 HP.
- [ ] Capacity uses Shizuru's live Max HP, including HP progression.
- [ ] Barrier is applied to Shizuru only; no other ally receives Sacred Punish's barrier.
- [ ] Barrier lasts 10 seconds unless depleted sooner.
- [ ] Physical direct hits consume barrier capacity through the existing incoming-damage path.
- [ ] Magic damage bypasses the barrier without consuming capacity.
- [ ] Poison / Burn ticks bypass the barrier without consuming capacity.
- [ ] If Shizuru already has a Protection barrier, Sacred Punish replaces it rather than stacking. Confirm the new capacity / duration and that other allies' Protection barriers remain unchanged.
- [ ] Barrier depletion and natural expiry clear the status marker and shell.
- [ ] Reapplying Protection after Sacred Punish replaces Shizuru's current barrier and dismisses the old shell.

## VFX

- [ ] Golden caster motes appear around Shizuru, follow the stable profile-based ground pivot and fade after the charge.
- [ ] The personal golden shell appears around Shizuru only after the self-barrier exists.
- [ ] Shell position remains stable after facing changes, movement and row / lane changes.
- [ ] The Sacred Punish actor-art offset does not move the logical root, collision footprint, party card, damage popup anchor, or other VFX anchors.
- [ ] Shell durability saturation / brightness follows the exact barrier capacity; alpha / fade timing remains unchanged.
- [ ] Shell fades on depletion, expiry, replacement and battle cleanup.
- [ ] No persistent filter, sprite or mote remains after shell cleanup.
- [ ] No screen-wide white flash, screen dim or camera shake is added by the Sacred Punish custom preset. The existing shared Slot 3 activation cue remains as currently configured.

## Regression

- [ ] Saint Heal targeting, recovery, Mana / cooldown and delayed popup remain unchanged.
- [ ] Protection still grants barriers to each living ally within 150 tactical pixels, with its existing 8% base capacity, 12-second duration, Mana and cooldown.
- [ ] Existing Protection shells remain linked to the exact barrier objects; multi-recipient capture still works.
- [ ] Shizuru normal attacks, strike range, pursuit, ally collision, skill0 / skill1 clips and idle / run / damage / death remain unchanged.
- [ ] Saren / Rino damage, Skill Chain, projectiles and their custom VFX remain unchanged.
- [ ] Slot 1 / Slot 2 cooldowns and Mana regeneration remain unchanged.
- [ ] Battle victory / defeat, queued skills and pending frame callbacks clean up without console errors.

## Results

- Project revision:
- Test date:
- Shizuru Effective ATK:
- Shizuru Max HP:
- Skill Level:
- Observed damage:
- Observed barrier:
- Confirmed visible impact frame:
- Mana / cooldown:
- VFX and cleanup:
- Regression notes:
- Overall result: PENDING

**Acceptance boundary:** Source syntax and data consistency checks are not an RPG Maker MZ playtest. Keep the overall result pending until the impact frame, combat values, barrier lifecycle, VFX and regression items have been tested in the actual MZ project.
