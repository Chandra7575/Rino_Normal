# Changelog — Break Arrow Continuation Body Collision

**Date:** 2026-12-26  
**Engine target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Plugin:** `CC_ArrowProjectile.js` v0.3.22  
**Skill:** Actor 1 / Rino / Skill ID 161 / Slot 1 — Break Arrow  
**Status:** User-confirmed in RPG Maker MZ 1.8.0 that the reported target-death continuation miss is fixed; broader regression checks remain open.

## Reported issue

When Break Arrow's assigned enemy died after the arrow had been released, the arrow sometimes continued flying past another living enemy that appeared to intersect its path.

## Root cause

- Target-death continuation used a small circle around each candidate enemy's centre.
- The circle radius was only 20% of the smaller enemy-footprint dimension, clamped to 14–32 px.
- The core battle system defines a substantially larger physical body footprint: `enemyBodyHalfWidth()` and `enemyBodyHalfHeight()` (normally 44% of footprint width and 40% of footprint height).
- As a result, the arrow could visually cross an enemy's body while missing the smaller centre-circle test.

## Fix in v0.3.22

- Replaced only Break Arrow's post-target-death swept collision test with a segment-vs-body-rectangle (AABB slab) intersection.
- Uses the core's `enemyBodyHalfWidth()` / `enemyBodyHalfHeight()` methods so projectile continuation matches the canonical enemy body collider.
- Retains a compatibility fallback based on the same 44% / 40% footprint ratios if those core helpers are unavailable.
- Chooses the earliest body-entry point along each movement segment, so the first living, active, non-entering enemy intersecting the remaining straight path is hit.
- Retains the original direction and speed. There is no homing, curve, off-path retargeting or multi-hit piercing; the projectile is removed after its next valid hit.

## Preserved behavior / scope

- Break Arrow's original living-target impact path and target lock are unchanged.
- The existing frame-15 release, 1.30× projectile scale, straight trajectory, red trail, damage formula context, damage popup, critical / Skill Chain context, Mana and cooldown are unchanged.
- Normal Archer basic arrows keep their original homing and small target-hit-radius behavior.
- Arrow Rain's arc, scatter, impact-area logic, damage and landing presentation are unchanged.
- No changes to `CC_Prototype.js`, Actor Animation, VFX presets, assets or plugin order. `CC_ArrowProjectile.js` remains plugin #10.

## Source validation

- JavaScript syntax compilation: **PASS**.
- Focused body-collision harness: **4/4 PASS**:
  - A line crossing an enemy body outside the old centre-circle radius is detected.
  - The closest body entry is selected when multiple enemies lie on the same path.
  - An enemy outside the body rectangle remains a miss.
  - A segment beginning inside an enemy body registers at entry fraction 0.
- Reported in-engine regression: **USER-CONFIRMED PASS** — after the original target dies in flight, Break Arrow now hits the next enemy intersecting the same straight path.
- Broader projectile / combat regression checks listed in the playtest checklist remain **PENDING**.

## Installation

Replace only:

`project/js/plugins/CC_ArrowProjectile.js`

Keep it enabled at optional plugin position #10, immediately after `CC_ActorAnimation.js`. Restart the MZ playtest so the updated JavaScript is loaded.

See [the v0.3.22 playtest checklist](PLAYTEST_BREAK_ARROW_CONTINUATION_0.3.22.md).


## In-engine confirmation — 2026-12-26

- User confirmed that v0.3.22 fixes the reported case: Break Arrow no longer flies past the enemy behind the defeated original target when that enemy intersects the continuation path.
- This confirmation applies to the reported continuation bug only; unrelated boundary, large-footprint, tunnelling, original-target and skill-isolation checks remain open unless separately confirmed.
