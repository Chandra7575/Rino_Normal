# Saren swept pursuit movement and ground alignment — v0.9.9.57

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.57`  
**Core commit:** `f0ab658d31d7cce31d1bdc3a5cdbc6bd611ff791`  
**Core blob SHA:** `233617cb19409ae8cda73f2a562eaebd91c8af92`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; in-editor Playtest still required.

## User report after v0.9.9.55

The user still saw Saren pass through enemies and sometimes move while playing an attack animation that appeared to strike near the enemy's head. Source inspection showed that the v0.9.9.55 attack gate only controlled hit eligibility. The manual-focus and Auto Battle movement functions still advanced Saren directly toward the target coordinates without checking the swept movement segment against the pursued enemy. The enemy movement solver protects allies from moving enemies; it does not provide the reciprocal obstacle check for an ally moving through an enemy.

The coordinate systems also differ: normal enemy battler sprites are center-anchored, while Saren's animated art is bottom-center anchored and positioned using a ground pivot plus profile / per-frame crop offsets. Assigning her root the enemy's center Y does not align the rendered ground lines.

## Changes

- Added `warriorSegmentEnemyEntry()`, a swept segment-versus-expanded-enemy-rectangle check using Saren's collision half-width / height and the enemy's visible 0.44 / 0.40 footprint plus a small margin.
- Added `warriorPursuitWaypoint()` and used it in both manual-focus and Auto Battle pursuit. When the direct route crosses an enemy body, Saren first moves to a legal vertical bypass lane, crosses beyond the expanded body footprint, and only then returns to the final target point. If the arena has no room for a safe crossing, she holds rather than being sent through the enemy.
- The blocker and bypass side remain locked during a crossing to avoid switching sides from frame to frame. Each bypass leg is checked against the other active enemy bodies as well.
- Added `warriorEnemyVisualHalfHeight()` and `warriorVisualGroundOffset()`. Saren's pursuit Y target now aligns her ground pivot / current frame crop offset with the rendered bottom of the enemy battler sprite. Enemies pursuing a ground-anchored WARRIOR use the corresponding target ground line.
- Saren's basic attack now waits until she is physically stationary, rather than starting the attack animation while she is moving through a pursuit path. The shared attack timer is paused during movement and resumes normally after arrival.
- The v0.9.9.55 front-side-only rule and minimum 18–24px body-gap attack gate remain active. Boss pursuit, other melee classes, ranged attacks, plugin order, and one-enemy-per-cell behavior are unchanged.

## v0.9.9.57 follow-up correction

The first implementation was committed as v0.9.9.56. Its focused simulation caught a null-sentinel issue: converting an unset bypass Y with `Number(null)` produced `0`, which could select the top edge rather than a legal bypass lane. Version 0.9.9.57 corrects the unset-value check and is the version to install. The exact v0.9.9.56 intermediate source is preserved for audit only; use v0.9.9.55 as the fallback restore point if needed.

## Validation performed

- The complete v0.9.9.57 core passes JavaScript syntax compilation.
- Focused tests extracted the production movement helpers and confirmed a rear-side approach selects a legal vertical bypass, crosses to the front side without intersecting the swept expanded enemy rectangle, and reaches the final target point.
- Focused checks confirm an already-clear front-side approach remains direct, a base-side position without enough crossing room holds instead of forcing passage, and the Saren ground target is calculated from the rendered enemy bottom minus her profile / frame ground offset.
- Static checks confirm both manual-focus and Auto Battle use the new waypoint helper and Saren's basic attack is no longer allowed during physical movement.
- No RPG Maker MZ 1.8.0 runtime was available for this source edit. Actual Playtest remains required.

## RPG Maker MZ 1.8.0 Playtest

1. Replace only `CC_Prototype.js` with v0.9.9.57; keep the existing plugin order unchanged.
2. With Auto Battle ON, test Saren against normal enemies in all three lanes. Confirm she does not cross through an enemy, takes a visible route around it when necessary, and attacks only after reaching a stationary front-side position.
3. Repeat with manual focus. Confirm the route and attack behavior are the same as Auto Battle.
4. Watch the relative feet / ground line between Saren and the enemy during idle, running and attack states. Confirm the attack no longer appears to strike at the enemy's head because of center-versus-ground alignment.
5. Test enemies close to the base boundary. If no legal front-side route exists, Saren should hold instead of clipping through the enemy. Report whether this causes an acceptable temporary pause or leaves her unable to re-engage.
6. Test one ranged SCOUT and one boss to verify their previous movement, firing and boss positioning remain unchanged.

## Restore points

- Exact previous candidate: `project/backups/CC_Prototype_v0.9.9.56.js` (blob SHA `902b17bcc408375e39028b2a0f8b38fbfa798d34`). This is an intermediate source with the bypass-Y initialization defect; do not install it.
- Recommended fallback: `project/backups/CC_Prototype_v0.9.9.55.js` (blob SHA `0ab67790287da321353a9f61dd22c818fa2882aa`).
- Older v0.9.9.54, v0.9.9.53 and v0.9.9.52 backups remain listed in `project/backups/README.md`.
