# Saren Auto pathfinding, moving attacks and evasion recovery — v0.9.9.65

**Branch:** `checkpoint/0.9.9.35`  
**Baseline commit:** `11a4f64eb23c9886143c3b57475e90766bbb5c03`  
**Baseline core blob SHA:** `9b9ebf06bb127b5dd5be3c5d9273084fa43a7285`  
**Updated core:** `project/js/plugins/CC_Prototype.js` v0.9.9.65  
**Backup:** `project/backups/CC_Prototype_v0.9.9.64.js`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate; runtime playtest required.

## User playtest report

The user reported that Warrior pathfinding, attacks, and AoE evasion felt substantially better than Saren's, and authorized a correction.

## Confirmed source causes

1. **Auto pathfinding was intentionally reduced to a direct-only approach in v0.9.9.64.** Manual Saren called `warriorPursuitWaypoint()`, which bypasses unrelated enemy bodies, while Auto skipped it and held whenever the direct movement segment hit another enemy. The assigned target was already excluded from the waypoint helper, so this restriction was broader than necessary.
2. **A previously selected bypass lane could become stale.** The old helper retained its saved vertical bypass Y and returned a hold when a moving enemy blocked that route. It did not reconsider the other vertical lane while the same blocker remained assigned.
3. **Saren's attack loop rejected all movement frames.** `updatePlayerAttacks()` exited as soon as `isPlayerMoving()` was true, even when the Warrior's locked target was currently valid, front-side, and already inside attack range. Auto pursuit follows moving enemies, so this could postpone attacks during small movement adjustments. `activateSkill()` had the same broad movement rejection for Power Slash.
4. **A blocked local AoE dodge was not replanned.** Once a safe evasion destination had been chosen, its projected cell remained safe even if a moving enemy later blocked the path. The evasion planner therefore treated the old destination as valid and did not search again.

## Changes

- Regular-enemy manual and Auto Saren pursuit now share the same obstacle-aware waypoint helper. The assigned enemy remains excluded from obstacle checks, preserving direct engagement of the chosen target rather than orbiting it.
- The helper releases stale blockers when their body no longer intersects the direct route, recalculates approach side if the target geometry changes, and validates both vertical and horizontal bypass legs every update.
- When a moving enemy invalidates the saved bypass lane, the helper searches the other reachable vertical lane. It holds only when neither legal route is clear or when crossing a blocker would violate the assigned target's front-side boundary.
- Saren can start a basic attack while moving only if her current locked Warrior target is active, not entering, in range, and passes the existing front-side/body-gap test. The attack animation still action-locks movement; overlap, hit-stun, and damage-animation gates remain unchanged.
- Power Slash can also start during movement only when its resolved single-enemy target is already valid and passes the same in-range/front-side attack test. Other classes and defensive Knight behavior retain their previous movement restrictions.
- Local Warrior AoE evasion records when the movement segment is blocked. The next update re-enters safe-cell selection and tries another reachable destination. If the current projected cell is already safe, holding position remains a valid fallback; if no route is reachable while the current cell is threatened, the planner retains a retry latch instead of silently declaring the blocked route solved.
- Boss pursuit keeps its existing staged approach. The front-only target rule, minimum attack gap, ally-overlap attack gate, side reservation, plugin order, animation profiles, database bridge, and one-enemy-per-cell rule are unchanged.

## Validation performed

- Focused route harness passed: Saren selected a vertical bypass around an unrelated enemy, crossed beyond its expanded body, resumed the direct route once the blocker cleared, and excluded the assigned target from obstacle selection.
- Dynamic-route harness passed: when a second moving enemy obstructed the saved upper bypass, Saren discarded it and selected the reachable lower bypass.
- Focused attack / skill harness passed: a moving Saren attacked and used Power Slash against an in-range forward target; out-of-range targets, rear-side targets, and skill use while dragging were rejected without spending mana.
- Static source contracts passed for Auto/manual waypoint sharing, assigned-target exclusion, the front-side movement/attack guards, moving-attack eligibility, and blocked-evasion retry state.
- Whole-file lexical delimiter, comment, and quoted-string integrity scan passed. An independent full-file Node/Acorn parser and live RPG Maker MZ runtime were not available in this inspection environment.
- These source-level checks do not substitute for a live RPG Maker MZ 1.8.0 battle.

## RPG Maker MZ 1.8.0 playtest

1. Replace only `project/js/plugins/CC_Prototype.js` with v0.9.9.65. Keep plugin order, `CC_ActorAnimation.js`, `CC_DatabaseBridge.js`, animation profiles, and actor assets unchanged.
2. **Auto pathfinding / normal wave:** let Saren pursue a target with another enemy between them. Confirm she uses a stable top/bottom bypass instead of freezing, crossing enemy bodies, or circling the assigned target.
3. **Moving blocker:** while Saren is using a bypass, allow another enemy to move into that lane. Confirm she switches to the other clear lane when possible.
4. **Front-side safety:** confirm she never attacks the assigned target from behind, including after a target changes direction or crosses behind her.
5. **Moving attack:** let the enemy move while Saren enters and remains inside front-side attack range. Confirm a sword attack starts without waiting for every small positional adjustment to stop. Confirm out-of-range movement does not trigger attacks.
6. **Power Slash:** with Auto Skills enabled, confirm Power Slash can activate while Saren is making a small movement adjustment only after a valid forward target enters range. Confirm no mana/cooldown is spent while the target is invalid or behind.
7. **AoE evasion:** trigger a telegraph while Saren is pursuing. Confirm she moves to a safe cell. If an enemy blocks her selected dodge path, confirm she tries a different reachable lane rather than remaining locked on the blocked route.
8. **Regression:** confirm Rino, Mira, Rook, boss staged pursuit, ally collision handling, and manual focus still behave as before.

## Known limitations

- The Warrior collision width remains the existing conservative symmetric envelope derived from Saren's 172px display width and -20px art offset. This patch does not redesign collision geometry, to avoid changing ally spacing and enemy-contact semantics without a separate MZ visual/collision test.
- Boss pursuit continues to use its specialized staged approach rather than regular-enemy bypass routing.
- If every bypass lane is physically blocked, or no safe cell can be reached before an AoE resolves, Saren holds rather than crossing an enemy body. This is a safety fallback, not a guarantee that every telegraph can always be escaped.

## Restore point

`project/backups/CC_Prototype_v0.9.9.64.js` is an exact copy of the pre-patch core source, SHA `9b9ebf06bb127b5dd5be3c5d9273084fa43a7285`.
