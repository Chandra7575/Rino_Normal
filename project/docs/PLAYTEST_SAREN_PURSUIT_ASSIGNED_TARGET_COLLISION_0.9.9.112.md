# Playtest — CC_Prototype v0.9.9.112

## 1. Saren as the only surviving melee ally

1. Leave Saren as the only living melee ally. Also repeat once with Saren as the only living Actor, if that is the intended one-survivor setup.
2. Enable Auto Battle and observe Saren approaching a regular enemy.
3. Confirm she does not freeze during the final horizontal / vertical approach.
4. Confirm the assigned enemy stops to engage her while she remains on its front side.
5. Confirm Saren's basic attack repeatedly damages the assigned target until it is defeated or the target becomes invalid.
6. Repeat with the target initially in each of the three lanes and with enemy groups where another enemy stands between Saren and her assigned target.

Acceptance:
- Saren continues moving when her assigned target's body envelope intersects a proposed approach segment.
- The target itself does not block Saren's pursuit step.
- Other active enemies still block movement and trigger waypoint bypass.
- Saren never crosses the assigned target's centerline or attacks from its rear.
- The target does not pass Saren without either engaging her or being explicitly released by valid target-loss logic.

## 2. Regression checks

- With multiple melee / ranged allies alive, previous behavior remains unchanged.
- Top / middle / bottom lane isolation from v0.9.9.110 remains symmetric.
- Saren's exact manual and Auto pursuit target can acquire her across the ground-pivot root offset.
- Unrelated regular enemies remain restricted to their own nearest lane.
- Scouts still change lanes before acquiring a target in another lane.
- Boss cross-lane acquisition and boss melee pursuit remain unchanged.
- v0.9.9.109 follower anchor wait/retry and 2–4 member group entry remain unchanged.

## 3. Performance

- Compare FPS / frame time against v0.9.9.111 using the same encounter and enemy count.
- The new ignored-target check does not add scans or allocations; it only skips one object in the existing segment loop.

Actual RPG Maker MZ 1.8.0 playtest: PENDING.