# Playtest — Boss melee edge-spacing fallback 0.9.9.130

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Source syntax and isolated stabilizer tests PASS — MZ playtest pending.

## Installation

- [ ] Replace only plugin #1 `js/plugins/CC_Prototype.js` with v0.9.9.130.
- [ ] Keep plugins #2–#20, Plugin Manager order / parameters, database records, skills, animation profiles / atlases, assets and save data unchanged.
- [ ] Confirm the plugin header reports v0.9.9.130 and battle starts without console errors.

## One-row boss — melee engagement

- [ ] Enable Auto Battle and enter a one-row boss encounter with Saren / WARRIOR and Shizuru / KNIGHT alive.
- [ ] Start with both melee allies approaching from the same side of the boss. Confirm they do not remain idle when their initial approach points overlap.
- [ ] Confirm both melee allies move into valid boss attack positions and perform their normal basic-attack animations.
- [ ] Confirm both attacks connect and reduce boss HP; neither ally repeatedly holds position or waits indefinitely.
- [ ] At top- and bottom-edge positions where full sprite clearance is impossible, confirm both same-boss allies still attack while in strike range, even if their visible footprints overlap slightly.
- [ ] Confirm the overlap exception ends when either ally moves out of strike range or changes target; ordinary collision separation / attack blocking must apply again.
- [ ] Repeat when the boss occupies the top row and is close to the upper battlefield boundary.
- [ ] Repeat when the boss occupies the bottom row and is close to the lower battlefield boundary.
- [ ] Repeat with the boss near the vertical center. Confirm normal full-body separation is preferred when space permits.
- [ ] Observe both allies after the boss moves or changes position. Confirm their spacing is recalculated without target flicker or oscillation.

## Regression guards

- [ ] Confirm Saren remains on the base-facing / front side of the boss.
- [ ] Confirm Shizuru does not cross through the boss to reach an invalid rear approach.
- [ ] Confirm both target Y positions remain within melee attack reach and actual attack validation still controls hits.
- [ ] Confirm manual focus, drag override, attack / skill animation locks, hit recovery and AoE evasion remain respected.
- [ ] Confirm Rino still receives a legal firing cell on the one-row boss's occupied row, and Mage does not claim the same cell.
- [ ] Confirm larger multi-row bosses still allow melee allies to use distinct legal approach positions.
- [ ] Confirm ordinary enemy-wave pursuit, Shizuru's KNIGHT alternate-target fallback, Rino's range / projectile timing, skills, Mana and cooldowns remain unchanged.
- [ ] Confirm no persistent hold flag, collision-push oscillation, unintended overlap between unrelated allies, target oscillation, console error or warning occurs.

## Acceptance boundary

The source harness verifies the position solver's geometric choices, not the RPG Maker scene's actual movement or attacks. Record the observed MZ result after testing; do not mark the checklist complete from source validation alone.
