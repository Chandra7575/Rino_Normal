# Continuous melee pursuit and five-hit melee hit-stun resistance — v0.9.9.49

## Why the preceding pathing revisions did not resolve the circling

The v0.9.9.44–v0.9.9.48 changes altered horizontal approach clamps, bypass waypoints, and target interception, but regular melee movement still derived its Y destination from `nearestEnemyFootprintRow()`. That helper maps a continuously moving enemy to one of three allied lane centers. Enemy AI moves continuously in Y and may change which ally it follows, so the lane-derived destination can jump while the same enemy remains the pursuit target. The previous interception helper also reconsidered moving blockers frame by frame rather than retaining a combat target.

## v0.9.9.49 movement changes

- Add `meleePursuitTargetYForUnit()`, which follows the selected regular enemy's actual continuous Y position plus the existing persistent ally-collision offset.
- Clamp the destination only to the battlefield's legal vertical limits, not to one of three lane centers.
- Apply the continuous Y destination to both Auto Battle and manual regular-enemy melee pursuit. Boss pursuit retains its specialized lane / footprint logic.
- Commit Saren to the first enemy that intersects her direct approach. Keep that enemy as her Auto Battle target through normal planner cycles and moving enemy positions until it is defeated or breaches.
- The interception lock yields to manual target orders, manual movement override, and AoE evacuation. When the intercepted enemy is defeated / breaches, the lock clears and normal planning chooses the next target.

## Five-hit melee hit-stun resistance

- All units whose battle role is `melee` ignore movement hit-stun for their first five successful damaging hits.
- The sixth successful hit applies the existing 0.42-second hit-stun and resets the counter. The cycle repeats (stun on hits 6, 12, 18, and so on).
- The first five immune hits still reduce HP normally, update the UI, and show damage popups. They do not start the movement-locking damage-flinch animation.
- The sixth hit retains the normal animated damage reaction. Lethal damage always plays death.
- Ranged allies retain the original stun-on-every-damaging-hit behavior.

## Actor animation add-on v0.9.1.2

The optional add-on consumes the one-hit suppression flag set by the core. This is necessary because the animated damage clip independently locks movement; suppressing only the core timer would not provide actual movement immunity. Plugin order does not change. The exposed add-on version and installation message are updated to v0.9.1.2.

## Validation

- Both JavaScript files pass full-source syntax compilation.
- Ten focused headless tests passed: continuous Y across lane boundaries, legal Y clamping, nearest blocker commitment, stable target commitment with moving enemies, target-lock release, manual / AoE priority, first five hits immune, sixth hit stun, repeated 6th-hit cycle, unchanged ranged stun, and lethal-hit death handling.
- The headless tests are not RPG Maker MZ runtime tests. The candidate still requires playtesting in the user's MZ 1.8.0 project.
