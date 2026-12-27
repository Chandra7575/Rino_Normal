# Playtest — Shizuru Saint Heal HP-ratio target and ground-up VFX 0.3.0

**Recipient-VFX follow-up:** use [the 0.4.0 playtest checklist](PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.4.0.md) for the slower receiving-Actor animation. The Shizuru caster-particle checks remain valid.

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Candidate source update. Complete this checklist in the actual MZ project; source checks are not visual acceptance.

## Install

- [ ] Replace `data/Skills.json`.
- [ ] Replace `data/CC_BattleVFXPresets.json`.
- [ ] Replace `js/plugins/CC_Prototype.js` with v0.9.9.119 (#1).
- [ ] Replace `js/plugins/CC_BattleVFX.js` with v0.8.22 (#20).
- [ ] Keep `CC_BattleVFX.js` enabled after `CC_LeaderSkill.js` (#19).
- [ ] Keep all other plugin versions and positions unchanged; restart MZ after copying files.

## Target selection

- [ ] Confirm Skill 169 description says lowest HP percentage (current HP / maximum HP).
- [ ] Create two living allies with different Max HP where the lowest raw HP and lowest HP percentage are different; Saint Heal must select the lower percentage.
- [ ] Confirm Shizuru herself is eligible.
- [ ] Confirm defeated and entering allies are excluded.
- [ ] Confirm invalid / zero Max HP values cannot win target selection.
- [ ] Confirm equal HP ratios retain deployed-party order.
- [ ] Queue Saint Heal, change party HP before activation, and confirm the current lowest ratio is re-evaluated.
- [ ] Confirm no manual ally click is required and other `selectedAlly` skills remain unchanged.

## Recipient animation

- [ ] After completed Shizuru `skill0` frame 10, a diffuse pale-green / white bloom appears at the selected ally's feet.
- [ ] Confirm the vertical column visibly grows from the ground upward rather than appearing full-height immediately.
- [ ] Confirm its lower edge stays attached to the selected ally's live animation ground point while moving.
- [ ] Confirm the column reaches the torso / head area without obscuring the Actor's silhouette.
- [ ] Confirm staggered motes begin at the feet and rise through the body; they should not pop into existence around the torso.
- [ ] Confirm the upper-body glow is soft and brief.
- [ ] Confirm fade-out is smooth and no floor ring, screen flash, battlefield dim or persistent aura remains.
- [ ] Confirm target motion / defeat / interruption does not leave detached beam or foot-glow sprites.

## Shizuru casting particles

- [ ] Confirm emission starts after completed `skill0` frame 11 at Shizuru's feet / live ground point.
- [ ] Confirm particles are visibly larger than the previous version and drift upward past her body.
- [ ] Confirm particles have slight lateral movement without forming a noisy spiral or hiding her sprite.
- [ ] Confirm emission stops after completed frame 25; already emitted particles continue rising and fade naturally.
- [ ] Confirm Shizuru movement during the cast does not leave the emitter behind.

## Regression and cleanup

- [ ] Confirm Saint Heal still spends 0 Mana / 0 cooldown only as preview placeholders.
- [ ] Confirm recipient HP remains unchanged; no heal amount has been implemented.
- [ ] Confirm interrupted cast, battle result and scene termination remove all glow, beam, emitter and particle sprites.
- [ ] Regression-test Rino Concentration, Fire Slash, Sword of Phoenix, Break Arrow, Arrow Rain and the shared Slot 3 cue.
- [ ] Check character readability and frame pacing at 1280×720 on Windows and the intended Android device.

## Result

- [ ] HP-ratio recipient selection PASS.
- [ ] Tie / eligibility / queued re-evaluation PASS.
- [ ] Recipient ground-up column / mote animation PASS.
- [ ] Shizuru ground-origin ascending particles PASS.
- [ ] Interruption / battle-end cleanup PASS.
- [ ] Existing VFX regression / frame pacing PASS.

**Acceptance boundary:** do not mark this revision visually accepted until tested in RPG Maker MZ 1.8.0.
