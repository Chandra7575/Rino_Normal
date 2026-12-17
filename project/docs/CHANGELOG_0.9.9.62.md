# Shared Saren manual / Auto pursuit order — v0.9.9.62

**Branch:** `checkpoint/0.9.9.35`  
**Baseline branch HEAD:** `1b9ac50a85134d4bbb4bb64a3edfd6e8f4a2f089`  
**Core plugin:** `CC_Prototype.js v0.9.9.62`  
**Baseline core blob SHA:** `52b2d9e0f35937660a16a1ded6b86157a6bfa5f3`  
**Backup:** `project/backups/CC_Prototype_v0.9.9.61.js`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** User-tested in RPG Maker MZ 1.8.0. Shared pursuit is functioning, with additional bugs reported; detailed symptoms are pending.

## Problem

Manual focus and Auto Battle were not feeding Saren through one order path. The movement helper selected its side and offset from different fields based on order source. Auto Battle also had a separate target-selection branch for basic attacks and could re-run formation planning while Saren was already pursuing a living target.

This allowed Auto Battle to diverge from the manually verified approach: selecting a different side or point, shifting toward a new formation destination, or attacking an enemy other than the one being pursued.

## Changes

- Added a canonical runtime Warrior pursuit order containing the target enemy, source, approach side and spacing offset.
- Manual focus and Auto target acquisition now resolve into the same order before Saren's movement or basic-attack target selection.
- Added one target-point calculation shared by normal-enemy movement and Auto Battle's replan movement check.
- Both manual and normal-enemy Auto pursuit now call the same movement step, waypoint and swept-collision checks.
- Normal-enemy Auto pursuit now uses the known-good manual pursuit speed.
- Auto planning treats Saren's active normal-enemy pursuit as fixed, preventing periodic formation planning from replacing her target while it remains alive.
- Saren's basic attacks now use the enemy in the canonical order; she cannot pursue one enemy and select a nearer different enemy.
- Other classes and ranged allies retain their existing attack and formation paths.
- Boss target spacing remains assigned by the existing boss planner; boss Auto movement speed and boss replanning behavior remain separate.

## Validation performed

- Full `CC_Prototype.js` passed JavaScript syntax compilation.
- Extracted production methods were exercised in a focused synthetic harness for manual and Auto normal-enemy orders:
  - Both sources resolved the same front-side target point.
  - Both sources produced identical movement coordinates from the same starting position and elapsed step.
  - Both sources selected the assigned focus enemy rather than a closer decoy when attacking.
  - Repeated resolution retained the same canonical order object while target, source, side and offset were unchanged.
- Static checks confirmed both movement update paths call the shared step, Auto normal-enemy target locking is present in formation planning, Saren's shared pursuit branch runs before formation-cell validation, and boss Auto speed is preserved.

**Test scope:** These are JavaScript syntax and isolated production-method harness checks. They are not an RPG Maker MZ runtime test and do not verify live sprites, the complete enemy collision layout, or Android/Windows rendering.

## Runtime playtest update — 2026-12-17

The user tested v0.9.9.62 in the actual project and confirmed that the shared pursuit change **works**, but reported that some bugs remain.

- This is an initial positive runtime confirmation of the shared manual / Auto pursuit direction.
- The remaining bugs have not yet been described or reproduced in this checkpoint.
- No fixes are included in this documentation update.
- Keep the v0.9.9.62 plugin unchanged until the user provides the symptoms. Record and isolate each reported issue before making another code change.

## RPG Maker MZ 1.8.0 playtest

1. Keep the existing plugin order and replace only `project/js/plugins/CC_Prototype.js` with v0.9.9.62.
2. Start a normal wave with one enemy and Saren at a known starting cell. Enable Auto Battle and observe the approach.
3. Repeat the same encounter and starting placement with Auto Battle off; select Saren, then manually focus the same enemy.
4. Compare the approach side, stopping point, waypoint behavior, stationary attack start and repeated attack cadence. Auto should now follow the same movement path as manual focus.
5. Add another closer enemy after Saren has acquired her target. Confirm she continues toward and attacks the assigned enemy rather than switching to the nearer enemy.
6. Defeat the assigned target while Auto Battle remains active. Confirm target loss clears the old order and lets Auto acquire the next available enemy.
7. Toggle Auto Battle off during pursuit. Confirm the automatic order is released and the existing return-to-formation flow takes control.
8. Smoke-test a boss encounter to confirm its existing spacing assignment and Auto movement speed remain unchanged.

Do not modify `CC_ActorAnimation.js`, `CC_DatabaseBridge.js`, animation profiles, actor assets or plugin load order for this checkpoint.
