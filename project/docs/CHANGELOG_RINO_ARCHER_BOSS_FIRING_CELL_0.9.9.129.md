# 0.9.9.129 — Rino ARCHER boss firing-cell reservation fix

**Branch:** `feature/rpgmaker-class-role-integration`  
**Core plugin:** `CC_Prototype.js` v0.9.9.129  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** V8 syntax and focused planner harness checks passed. RPG Maker MZ 1.8.0 playtest pending.

## Problem

During a boss encounter, Rino can remain idle even though she should be able to shoot. The ranged firing planner reserves every ally's current grid cell and pending destination before the boss melee planner recalculates Saren / Shizuru's approach points. A melee ally's old pending formation destination can therefore occupy a cell that is needed as Rino's valid boss-row firing position.

When the ranged planner finds no reachable candidate, its generic fallback can also choose an unreserved cell in a row the boss does not occupy. The movement planner then considers Rino assigned, while basic-attack validation correctly refuses to fire from that row.

## Correction

- Detect an active, fully entered boss before building the Auto Battle formation reservations.
- Keep every ally's current formation cell reserved.
- For melee allies that are eligible for a fresh boss-pursuit assignment, do not reserve their obsolete pending grid destination during ranged firing-cell selection.
- Preserve Archer-first ranged assignment so Rino gets first choice of an available legal boss firing cell; Mage continues to use a separate cell when one is available.
- After a melee ally receives a boss-pursuit assignment, reset its obsolete grid destination to its current committed formation cell. The later unique-destination guard therefore cannot reclaim a firing cell using an old boss-pursuit destination.
- If no boss-aligned ranged cell is currently available, hold the ranged unit at its current committed formation cell and retry on the next plan. Do not assign a cell in a row where the boss cannot be attacked.
- Keep the existing generic fallback for normal-wave ranged planning unchanged.

## Preserved behavior

No changes to Rino's base range, damage, attack interval, attack animation, frame-20 projectile release, projectile speed / collision, Break Arrow, Concentration, Arrow Rain, Mana, cooldowns, target priorities outside the boss firing-cell planner, Saren's front-side rules, Shizuru's melee behavior, or boss melee spacing. No database, skill, animation-profile, asset, plugin-order or plugin-parameter changes.

## Validation

- Full `CC_Prototype.js` source passes V8 syntax compilation.
- Focused extracted-planner harness confirms Rino takes the only available boss-row firing cell when old melee pending destinations are not reserved.
- When every boss-row cell is occupied, the boss-specific fallback holds Rino at her current committed cell instead of selecting an unrelated row.
- A normal-wave harness confirms the existing generic fallback still repositions a ranged unit to another available cell.
- Candidate selection checks confirm fixed / manually controlled melee units and Warriors behind the boss are not treated as re-plannable boss melee candidates.
- Actual RPG Maker MZ 1.8.0 visual / combat playtest remains pending. Follow [the v0.9.9.129 playtest checklist](PLAYTEST_RINO_ARCHER_BOSS_FIRING_CELL_0.9.9.129.md).
