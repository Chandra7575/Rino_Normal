# Playtest — Protection shield durability color (v0.8.38)

**Date added:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Plugin:** optional #20 `CC_BattleVFX.js`  
**Status:** MZ COLOR SMOKE TEST PASS — user-confirmed on 2026-12-28; extended regression pending

## Setup

- [ ] Replace only optional plugin #20 with `CC_BattleVFX.js` v0.8.38 and restart the project.
- [ ] Confirm diagnostics report version `0.8.38`, preset state `ready`, and no new issues.
- [ ] Confirm Protection still creates one persistent shell for each ally who receives the barrier.

## User-confirmed result

- [x] User confirmed in RPG Maker MZ 1.8.0 that the v0.8.38 shield durability color behavior works as intended (2026-12-28).

## Durability color

- [ ] At full barrier capacity, confirm the shell keeps its original bright golden appearance.
- [ ] After physical damage consumes a small portion of the barrier, confirm the gold becomes subtly less saturated / bright.
- [ ] At roughly half capacity, confirm the shell is visibly more muted than the full-capacity shell.
- [ ] Near depletion, confirm the shell is clearly duller but remains visible and retains the same golden color identity.
- [ ] Compare shields on different allies with different remaining-capacity ratios; each shell should reflect its own barrier object and capacity.

## Unchanged presentation and behavior

- [ ] Confirm color changes do not alter shell opacity, size, position, foot ring, or actor visibility.
- [ ] Confirm the initial shell fade-in and breathing animation remain unchanged.
- [ ] Fully consume a barrier with physical damage; confirm the existing shell dismissal fade remains unchanged and no new break animation appears.
- [ ] Let a barrier expire; confirm the existing shell dismissal fade remains unchanged.
- [ ] Reapply Protection before an older shell finishes fading; confirm the old shell does not attach itself to the replacement barrier and the new shell starts at full color.
- [ ] Confirm magical damage and Poison / Burn ticks still bypass the physical barrier as before.

## Regression

- [ ] Confirm Saint Heal caster / recipient VFX still use their established ground anchors.
- [ ] Confirm the Protection caster motes and all other skill VFX remain unchanged.
- [ ] Confirm there are no new console errors or persistent filters after shells are removed / the battle ends.

## Result

**MZ smoke-test result:** User-confirmed PASS on 2026-12-28. The core shield durability color cue works in the user's RPG Maker MZ 1.8.0 project. This confirms the requested feature, but does not imply that every extended expiry / refresh / multi-shield / cleanup regression item above was individually tested. Keep those remaining checks open until explicitly exercised.
