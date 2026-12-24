# Changelog — ground-footprint crowd movement v0.9.9.104

**Plugin:** `CC_Prototype.js`  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Problem

The previous movement solver used a large rectangular enemy body collider for enemy-to-enemy and enemy-to-Actor movement collision. That made upper-body artwork behave like a physical wall, even when the characters' feet had enough space to pass. Dense groups could still make small repeated corrections or form a queue behind a non-target Actor.

## Changes

### Separate ground footing from body and attack geometry

- Add a small flattened elliptical ground-contact footprint for movement collision only.
- Enemy footing radius X is 20% of logical footprint width, clamped to 18–56 px. Radius Y is 7.5% of footprint height, clamped to 8–18 px.
- Actor footing radius X is 36% of its existing visual collision half-width, clamped to 16–40 px. Radius Y is 24% of its existing visual collision half-height, clamped to 8–17 px.
- Derive enemy ground contact from the rendered DatabaseBridge battler bitmap bottom, scale and anchor when available; otherwise use the enemy anchor sprite bottom.
- Derive ground-pivot Actor contact from the authored animation pivot. Other Actors use their rendered sprite bottom.
- Cache sprite-derived offsets by bitmap dimensions, scale and anchor. This prevents a one-frame delay in DatabaseBridge artwork positioning from moving the collision footprint up and down.
- Keep the larger enemy body collider for combat distance, melee approach and attack eligibility. Keep the artwork-aware pointer selection hitbox unchanged. The new ground footprint does not change damage or attack range.

### Forward-priority crowd movement

- Replace rectangular swept body checks in enemy movement with swept ellipse contact tests against the ground footprints.
- Retain deterministic persistent passing lanes for enemy clusters and the saved bypass around non-target Actors.
- Permit shallow forward ground contact while an enemy remains on the same side of another footprint. Do not allow movement through the other unit's ground-contact centerline.
- Continue forward movement while steering around crowds. Remove the generic 78%-of-attack-range early stop; an enemy holds position only when its selected target is actually attackable.
- Preserve ranged target standoff, valid melee engagement, enemy-to-base progression and forward-only X movement.
- Preserve the v0.9.9.102 same-lane spawn queue, v0.9.9.101 Saren target-reachability recovery, and the v0.9.9.103 stable route ownership.

The footing collider is invisible; no new battlefield rings or debug graphics are drawn.

## Source verification

- Exact plugin JavaScript syntax: PASS.
- Extracted production movement-method harness: PASS for two-, three- and four-enemy groups. X remains non-decreasing, no X stalls occur in the tested group interval, and vertical route direction does not reverse repeatedly.
- Non-target Actor bypass harness: PASS; the enemy selects a passing side, clears the Actor and resumes forward movement.
- Ground-offset cache test: PASS; a simulated one-frame visual-position lag does not shift the cached footing point.
- Ground-pivot Actor offset test: PASS.
- Engagement regression: PASS; an enemy with a valid attackable target holds position, while distance alone does not trigger the removed early stop.
- Spawn queue structure and existing body-based combat geometry remain present.

The harnesses do not replace an RPG Maker MZ 1.8.0 playtest. Actual visual footing alignment, dense encounter behavior, boss footprints, attack timing and complete combat regression remain pending. See [the MZ playtest checklist](PLAYTEST_GROUND_FOOTPRINT_CROWD_MOVEMENT_0.9.9.104.md).
