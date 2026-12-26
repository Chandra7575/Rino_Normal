# Playtest — Rino Arrow Rain Charge and Airflow Trail v0.9.3.8

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Skill:** Actor 1 / Rino / Skill ID 163 / Slot 3 — Arrow Rain  
**Status:** PENDING — source checks pass; actual MZ visual / regression confirmation is required.

## Installation

- [ ] Replace optional plugin #10 `js/plugins/CC_ArrowProjectile.js` with v0.3.23.
- [ ] Replace optional plugin #20 `js/plugins/CC_BattleVFX.js` with v0.8.15; keep it enabled after #19 `CC_LeaderSkill.js`.
- [ ] Copy the matching `data/CC_BattleVFXPresets.json` and `data/CC_BattleSkillDefinitions.json` into the deployed project's `data/` folder.
- [ ] Keep plugin positions #1–#20 unchanged; no new image assets are required.
- [ ] Restart the MZ playtest and confirm `CC_BattleVFX.version === "0.8.15"` and `CC_ArrowProjectile.version === "0.3.23"`.
- [ ] Confirm the VFX preset library loads without validation warnings and contains `rino_arrow_rain_charge`.

## Short charge and release

- [ ] Activate Rino's Slot 3 / Arrow Rain.
- [ ] Confirm the pale-cyan / white wind gather appears near the bow after completed animation frame 2.
- [ ] Confirm the curved airflow ribbons and small motes converge toward the bow / arrowhead area; the effect follows Rino's live position.
- [ ] Confirm the gather stops after completed frame 10 and fades quickly without leaving a persistent aura.
- [ ] Confirm a compact release flare appears after completed frame 11.
- [ ] Confirm the charge does not add a floor ring, a full-screen flash or a second long-duration dim effect.
- [ ] Confirm the effect remains readable without obscuring Rino's silhouette or the HUD.

## Airborne arrow trail

- [ ] Confirm all Arrow Rain arrows receive a narrow pale-cyan / white airflow trail during flight.
- [ ] Confirm each trail follows its own curved trajectory and remains attached behind its arrow.
- [ ] Confirm the trail is short and fades naturally; ten simultaneous arrows remain visually distinguishable.
- [ ] Confirm the trail stops at touchdown and never remains beneath a grounded miss during its 1.0-second hold / 0.7-second fade.
- [ ] Confirm successful-hit arrows and their trails disappear cleanly on impact.
- [ ] Confirm no orphaned Graphics objects remain after impact, battlefield exit or scene termination.
- [ ] Confirm ordinary Archer arrows do not receive this effect.
- [ ] Confirm Break Arrow keeps its existing red trail and charge / release presentation.

## Gameplay and timing regression

- [ ] Confirm the clip remains `actor_01_skill2`, 30 frames at 20 FPS.
- [ ] Confirm the release remains 3 arrows after frame 11, 3 after frame 12, and 4 after frame 13.
- [ ] Confirm no change to the continuous natural arc or tangent-aligned arrow rotation.
- [ ] Confirm the 1.0-cell scatter radius, 26px impact radius and battlefield-edge clearance are unchanged.
- [ ] Confirm live-target tracking, saved final target coordinates and already-launched arrow continuation remain unchanged.
- [ ] Confirm successful hits still disappear immediately; misses retain the existing ground hold, fade and arrow-silhouette shadow.
- [ ] Confirm each arrow still resolves the existing 0.162 × Effective ATK damage packet, Critical and Skill Chain context.
- [ ] Confirm Mana cost (2), cooldown (14 seconds), target selection and Auto Skill rules are unchanged.
- [ ] Confirm the existing damage popup, boss HUD refresh and victory handling remain correct.

## Interruption, cleanup and performance

- [ ] Interrupt the skill during the charge; confirm no later Arrow Rain waves release and the charge is cleaned up.
- [ ] Interrupt after one or more waves have released; confirm already-launched arrows finish using the existing behavior.
- [ ] Defeat or remove an assigned target while arrows are airborne; confirm the existing final-known landing behavior is preserved.
- [ ] Finish the battle while trails are active; confirm all effect objects are removed.
- [ ] Check the console for VFX preset, renderer or projectile errors.
- [ ] Compare frame pacing with a ten-arrow cast before and after the update, especially on lower animation-quality settings.

Record any clipping, excessive glow, trail overlap, frame hitch, premature trail removal or residual sprite before accepting the change.
