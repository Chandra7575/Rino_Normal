# Playtest — Rino ARCHER boss firing-cell reservation 0.9.9.129

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Source syntax and focused planner checks PASS — MZ playtest pending.

## Installation

- [ ] Replace only plugin #1 `js/plugins/CC_Prototype.js` with v0.9.9.129.
- [ ] Keep plugin positions #2–#20, all other plugin versions, Plugin Manager parameters, database records, skill definitions, actor animation profiles / atlases, assets and save data unchanged.
- [ ] Confirm the core header reports v0.9.9.129 and the battle starts without console errors.

## Boss firing-position behavior

- [ ] Start a boss encounter with Auto Battle ON and Rino / ARCHER alive.
- [ ] Let the regular wave clear and wait for the boss to finish entering.
- [ ] Confirm Rino moves to a firing cell in a row currently occupied by the boss.
- [ ] Confirm Rino starts her normal attack animation and releases the arrow on the existing attack frame.
- [ ] Confirm the arrow reaches the boss and reduces its HP; Rino does not remain idle while a legal firing cell is free.
- [ ] Test with Saren / WARRIOR and Shizuru / KNIGHT carrying stale pending formation destinations when the boss appears. Confirm those obsolete destinations do not block Rino's valid boss-row cell.
- [ ] Confirm Rino receives first choice of a shared firing cell; Mage uses a separate valid cell where possible.
- [ ] Move / allow the boss to change rows. Confirm Rino re-evaluates and changes firing row when needed.
- [ ] Test at least one larger boss footprint (for example 2×2 or 3×2) and confirm Rino can use any row that the boss actually occupies.
- [ ] When all legal firing cells are genuinely occupied, confirm Rino does not move to an unrelated row and remains available for a later plan when a cell opens.

## Guards and regression

- [ ] Confirm manually focused or action-locked melee allies retain their existing current / pending cell protection.
- [ ] Confirm Saren's base-facing front-side rule and boss melee spacing are unchanged.
- [ ] Confirm Shizuru's boss pursuit and KNIGHT-only regular-enemy fallback are unchanged.
- [ ] Confirm ordinary enemy waves retain the previous ranged firing-position fallback.
- [ ] Confirm Rino's range, damage, attack interval, frame-20 release, projectile speed / trail / collision, Break Arrow, Concentration, Arrow Rain, Mana and cooldowns are unchanged.
- [ ] Confirm Auto Battle OFF / manual focus behavior is unchanged.
- [ ] Confirm no duplicate firing-cell assignment, cell-reservation leak, target oscillation, console error or warning occurs.

## Acceptance boundary

Source and isolated harness checks are not a substitute for the RPG Maker MZ 1.8.0 combat test. Record the observed result here after testing; do not mark the full checklist complete from source validation alone.
