# Saren pursuit alignment and attack target lock — v0.9.9.50

## Findings from the v0.9.9.49 playtest report

Two independent code paths were responsible for the symptoms:

1. Auto Battle moved Saren toward `autoPursuitEnemy`, but `updatePlayerAttacks()` still scanned all enemies and selected the nearest enemy in range. Movement and attacks could therefore refer to different enemies.
2. `resolveAllyCollisions()` persisted vertical sidesteps as `_ccRegularPursuitOffsetY`. Regular melee pursuit then added that offset to the enemy's continuous Y coordinate, turning a temporary ally-separation correction into a lasting position above or below the target.

## Changes

- When a WARRIOR has a living Auto Battle pursuit target, her basic attack now checks only that target. She does not hit another enemy merely because it is closer or happens to be within range.
- Preserve the existing manual-focus behavior and ranged target selection.
- During a WARRIOR's active melee pursuit, ally collision resolution treats her as the position anchor and moves the colliding ally instead.
- WARRIOR regular-pursuit Y offset is cleared to zero. Horizontal collision spacing is retained.
- Five-hit melee stun resistance is unchanged: the first five successful hits do not stun, hit six stuns and resets the cycle, lethal damage is unchanged.

## Validation

- Full core JavaScript source passes syntax compilation.
- Focused headless checks cover exact pursuit-target attacks, no fallback to a different in-range enemy, unchanged ordinary nearest-target selection, WARRIOR collision-anchor behavior, and zero persistent WARRIOR pursuit Y offset.
- These checks are not RPG Maker MZ runtime tests. Playtest in MZ 1.8.0 is still required before calling the behavior fixed.
