# Playtest — Shizuru KNIGHT fallback stability 0.9.9.131

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Source syntax and focused fallback harnesses PASS — MZ playtest pending.

## Installation

- [ ] Replace only plugin #1 `js/plugins/CC_Prototype.js` with v0.9.9.131.
- [ ] Keep plugins #2–#20, Plugin Manager order / parameters, database records, skill definitions, animation profiles / atlases, assets and save data unchanged.
- [ ] Confirm the plugin header reports v0.9.9.131 and battle starts without console errors.

## Ally-grid collision sidestep

- [ ] Enable Auto Battle and reproduce Shizuru / KNIGHT approaching a regular enemy while Saren or another ally occupies a nearby formation lane.
- [ ] Cause Shizuru to be displaced vertically by ally-collision correction. Confirm she keeps the required separation instead of returning into the same ally.
- [ ] Watch the Actor root position for several seconds. Confirm there is no repeated up/down vibration, rapid lane switching or collision shove / return loop.
- [ ] Repeat with Shizuru approaching from the upper and lower side of an ally.
- [ ] Repeat with two animated allies whose combined collision clearance is greater than Shizuru's previous 81px pursuit-offset cap.
- [ ] Confirm Shizuru can still approach and attack her original target when the corridor becomes clear.

## Automatic fallback priority

- [ ] Block Shizuru's current target long enough to trigger automatic fallback while at least one ordinary enemy remains reachable.
- [ ] Confirm a reachable ordinary enemy is selected before the active boss, even when the boss is closer.
- [ ] When the active boss is the only reachable alternate, confirm Shizuru selects it only when the boss approach-slot planner finds an unoccupied, collision-safe point.
- [ ] When Saren is already pursuing that boss, confirm Shizuru can take a distinct safe boss slot without target flicker or crowding Saren.
- [ ] When every boss slot is occupied, confirm the boss is not selected as a false reachable candidate; Shizuru retains her current target and retries without vibrating.
- [ ] Defeat an alternate target and confirm Shizuru restores the previous valid target from her fallback stack.
- [ ] Confirm the fallback target remains committed through periodic Auto Battle replans.

## Boss and regression checks

- [ ] Repeat the boss fallback with the boss near the top, center and bottom of the battlefield.
- [ ] Confirm Shizuru and Saren still attack from valid positions and actual melee strike-range validation controls hits.
- [ ] Confirm Saren remains on the boss's base-facing / front side.
- [ ] Confirm ordinary enemy fallback still avoids invalid routes through enemy obstacles.
- [ ] Confirm manual target focus, drag override, action locks, hit recovery, AoE evasion and normal return-to-formation behavior are unchanged.
- [ ] Confirm Rino's boss-row firing-cell reservation and the v0.9.9.130 boss edge-spacing behavior remain intact.
- [ ] Confirm no unexpected target oscillation, console error, warning, stuck hold flag or unrelated ally overlap occurs.

## Acceptance boundary

Source-level checks verify fallback ranking, boss-slot probing and temporary-state cleanup. They do not establish the RPG Maker scene's real movement or attack behavior. Record the MZ result after testing; do not mark this checklist complete from source validation alone.
