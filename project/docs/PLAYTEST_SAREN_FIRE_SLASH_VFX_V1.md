# Saren Fiery Slash VFX v1 — RPG Maker MZ 1.8.0 Playtest

**Status:** Superseded; do not use this Actor-specific plugin checklist  
**Branch:** `feature/rpgmaker-class-role-integration`

## Install

Append optional plugin #20 `CC_SarenFireSlashVFX.js` after `CC_LeaderSkill.js` (#19). Keep positions #1–#19 unchanged. No asset copy or Plugin Manager parameter is required.

## Visual checks

- [ ] Battle boots without plugin errors.
- [ ] Saren / Actor 2 Fire Slash / Skill 164 / Slot 1 produces the orange charge flame during wind-up.
- [ ] Charge particles stay around Saren and travel subtly toward the target; they do not obscure her actor animation.
- [ ] A bright, tapered yellow-white / orange slash arc crosses the selected target at the sword's hit portion.
- [ ] The ground burst is a flattened golden flare, not a hard outlined circle.
- [ ] Ground burst is positioned around the target's feet and expands / fades smoothly.
- [ ] Small fire fragments / embers and a soft dust puff fade after impact.
- [ ] VFX remain visible above battlefield characters / enemies but below damage popups and top UI.
- [ ] Effects clear when the battle ends or the scene terminates.
- [ ] A failed skill activation creates no VFX.
- [ ] Other Actors and Saren's Slot 2 / Slot 3 skills do not trigger these effects.

## Regression checks

- [ ] Saren's existing 30-frame Slot 1 actor animation is unchanged.
- [ ] Damage value / timing, target, buff, Mana and cooldown remain unchanged.
- [ ] Rino's skills and projectile behavior are unchanged.
- [ ] Leader Skill HUD, skill queue, buff indicators and damage popups remain unchanged.

Record deployed plugin versions and any visible timing / positioning issue. Do not mark MZ acceptance until the user playtest is complete.


This checklist belongs to the removed CC_SarenFireSlashVFX.js prototype. Use the shared-engine checklist instead: [PLAYTEST_BATTLE_VFX_ENGINE_V1.md](PLAYTEST_BATTLE_VFX_ENGINE_V1.md).
