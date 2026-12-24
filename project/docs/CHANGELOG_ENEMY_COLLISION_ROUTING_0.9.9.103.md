# Changelog — enemy collision bypass routing v0.9.9.103

**Plugin:** `CC_Prototype.js`  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Problem

Enemy collision response could oscillate when two enemies met. The blocker trigger checked only the proposed endpoint, so a movement segment could be obstructed without establishing a persistent detour. Non-target allied bodies could also block an enemy's path without giving it a saved bypass lane. Dense odd-sized clusters could leave their middle member on the original lane while the outer members moved away.

## Changes

- Detect enemy blockers over the complete proposed movement segment using a swept rectangle test against the shared physical body collider.
- Select enemy-cluster lanes in stable enemy spawn order. Small deterministic offsets for odd-sized clusters prevent the middle member from being assigned the exact original contact lane.
- Keep the chosen lane while the blocker remains in front; do not switch back to the target lane just because one frame's endpoint is momentarily clear.
- Detect non-target Actor blockers on the proposed movement segment and choose an available upper or lower bypass lane.
- Keep the selected combat target as the destination. The selected target is not treated as a non-target obstacle, and the existing body-gap / attack-range checks remain authoritative.
- Release the Actor bypass only after that Actor is behind the enemy's full horizontal body clearance or is no longer a valid blocker.
- Preserve forward-only enemy X movement, same-lane spawn queue behavior, enemy body collider dimensions, attack timing, target priority and plugin order.

## Source verification

- Exact plugin JavaScript syntax: PASS.
- Extracted production movement-method harness: PASS for two-, three- and four-enemy clusters; X movement remains non-decreasing and route directions do not oscillate.
- Non-target Actor bypass harness: PASS; the enemy clears the Actor and resumes its normal target approach.
- Helper checks: PASS for swept mid-segment enemy detection, non-target Actor detection, selected-target exclusion, stable upper/lower tie-breaking and battlefield-edge route selection.

The harness is not a substitute for running the project in RPG Maker MZ 1.8.0. Actual in-game collision feel, dense waves, boss footprints and combat regression remain pending. See [the MZ playtest checklist](PLAYTEST_ENEMY_COLLISION_ROUTING_0.9.9.103.md).
