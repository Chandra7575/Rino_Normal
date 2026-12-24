# Playtest — CC_Prototype v0.9.9.113

## User playtest result — 2026-12-25

<badge>PASS — reported issue fixed</badge>

The user tested v0.9.9.113 in RPG Maker MZ 1.8.0 and confirmed: "that fixed it!"

This confirms the previously persistent Saren solo-melee Auto Battle pursuit failure is fixed in the user's game. The fix is accepted for the reported symptom.

The confirmation does not automatically mark every checklist item above as tested. Broader lane / mixed-party regression scenarios and frame-time comparison remain pending.

## 1. Saren as the only living melee ally

1. Enable Auto Battle with Saren as the only living melee ally. Repeat with Saren as the only living Actor.
2. Start against regular enemies in each of the three lanes.
3. Confirm Saren commits to a forward-side enemy even when another enemy temporarily blocks the direct bypass corridor.
4. Confirm the assigned enemy does not pass Saren without engaging her.
5. Confirm Saren attacks the committed target when it enters her valid strike range.
6. When the blocking enemy moves or the corridor opens, confirm Saren resumes pursuit without changing target unexpectedly.

## 2. Route-hold recovery

1. Repeat with an enemy engaged in front of Saren and a second enemy behind or adjacent to that anchor.
2. Confirm Saren does not silently lose `autoPursuitEnemy` solely because neither immediate bypass lane is currently clear.
3. Confirm the waypoint solver resumes movement when a route becomes clear.
4. Confirm no movement through unrelated enemy colliders and no rear-side / centerline crossing.

## 3. Targeting regressions

- An unrelated regular enemy remains restricted to its current nearest lane.
- The exact Auto-committed enemy may acquire Saren across her ground-pivot root offset while she remains on its front side.
- Boss cross-lane acquisition and boss melee pursuit remain unchanged.
- Manual target focus remains locked to the selected enemy.
- KNIGHT / other obstacle-aware melee classes retain the route-reachability candidate check.

## 4. Source validation

- Full JavaScript syntax parse: PASS.
- Exact-source target-retention harness: PASS.
- Exact-source committed-target engagement / unrelated-lane regression harness: PASS.
- These checks do not replace the in-engine playtest below.

## 5. Performance and install

- Compare FPS / frame time against v0.9.9.112 in the same encounter and enemy count.
- Replace only plugin #1 `CC_Prototype.js`; no Plugin Manager reorder or new parameters are required.

Acceptance:
- A temporarily blocked route may cause a short positional hold, but it must not erase Saren's target commitment.
- The exact assigned enemy must engage Saren rather than march past because of the ground-pivot lane mismatch.
- Saren must resume pursuit when a safe corridor opens.

Actual RPG Maker MZ 1.8.0 playtest: PENDING.
