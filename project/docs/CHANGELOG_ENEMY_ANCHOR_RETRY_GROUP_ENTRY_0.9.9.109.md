# Changelog — CC_Prototype v0.9.9.109

## Scope

This update addresses two playtest observations on enemy army movement:

1. Followers sometimes stop behind a stationary enemy engaged with an Actor.
2. Enemy arrivals often look like pairs even though formation groups can contain more members.

## 1. Preserve the follower's side of an engaged anchor

The v0.9.9.108 route allocator preferred the follower's current side when a side slot was available. However, when that side was full, it could fall through and assign a slot on the opposite side. Reaching that slot requires crossing the anchor's ground-footprint centerline. The collision solver correctly rejects that crossing, leaving the follower with a route it cannot complete.

Changes:
- A follower above an anchor can only use an upper-side slot; a follower below can only use a lower-side slot.
- A follower effectively centered on the anchor may use the deterministic preferred side, then the other side if needed.
- When no safe slot is available on the follower's side, it remains queued behind the anchor at its current Y.
- Queued followers retry allocation every 0.28 seconds instead of rebuilding the cluster route every frame.
- When a slot becomes available, the follower receives a normal full-clearance bypass route.
- Existing forward-only X movement, anchor immobility, footprint collision and route persistence remain in place.

## 2. Keep group entry positions aligned with their formation lanes

The group scheduler was already generating randomized groups of 2–4 enemies. The apparent pair arrivals were not caused by a fixed two-enemy group size. Regular enemies were assigned distinct formation lanes but then spawned at random Y positions across the entire field. The physical single-file entry queue uses actual vertical footprint overlap, so two enemies assigned to different logical lanes could still be queued behind one another.

Changes:
- Regular enemies now spawn around their assigned lane center with bounded vertical jitter.
- Jitter is capped at 6% of lane height and further limited so adjacent lane entries remain at least 2px beyond the actual full-body overlap threshold (`0.8 × laneHeight + 8px`).
- The first three members of each group retain distinct formation lanes and can enter together.
- A fourth member deliberately reuses the first lane and continues to use the existing single-file queue.
- The randomized group-size schedule (2–4), group interval, staggered release behavior and boss spawn behavior are unchanged.
- Once inside, enemies continue to navigate the continuous battlefield; this change only affects entrance positioning.

## Preserved behavior

- RPG Maker MZ 1.8.0 target and existing plugin order.
- Chain Chronicle-style forward marching.
- Combat target acquisition only within valid attack range.
- Stationary engaged / telegraphing enemies as crowd anchors.
- Enemy-only crowd collision and persistent bypass routes.
- Archer / Mage row discipline and enemy attack-path obstruction.
- Spawn warning and wave progression logic.

## Validation

- Full `CC_Prototype.js` source syntax check: PASS.
- Static source checks for side-preserving wait/retry, opposite-side fallback removal and lane-centered spawn: PASS.
- Focused side-allocation cases and lane-spacing checks: PASS (source-level harness).
- Actual RPG Maker MZ 1.8.0 playtest: PENDING.
- Frame-time comparison against v0.9.9.108: PENDING.
