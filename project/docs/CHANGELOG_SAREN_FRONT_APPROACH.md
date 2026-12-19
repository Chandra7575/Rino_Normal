# Saren / KNIGHT — enemy front-side approach correction

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.39`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; in-editor MZ Playtest pending.

## Intended approach

Saren / KNIGHT must approach the enemy's **front edge**, not its rear/player-facing edge. In the current battlefield coordinate model, `enemyFrontEdge(enemy)` is the enemy's advancing, base-facing edge (`enemy.x + enemyWidth / 2`). The pursuit point is placed just beyond that edge using `meleePursuitTargetX()`.

The prior 0.9.9.38 candidate forced Saren to `"rear"`. That was the opposite of the intended behavior and is superseded by this correction.

## Correction

- KNIGHT / Saren now prefers `"front"` in regular-enemy Auto Battle.
- KNIGHT / Saren now prefers `"front"` in regular-enemy manual focus.
- KNIGHT / Saren now prefers `"front"` in boss Auto Battle.
- KNIGHT / Saren now prefers `"front"` in manual boss focus.
- The front-edge target continues to track the enemy as it advances.
- Other melee roles retain their side-aware assignment. Per-side 118px offsets, boss vertical separation, collision-resolver pursuit offsets, and no-space hold fallback remain intact.
- Attack range, attack cadence, damage, skills, movement locks, single-enemy-per-cell behavior, and animation assets / profiles are unchanged.

## Validation required

In RPG Maker MZ 1.8.0, check:
1. Auto Battle versus an advancing regular enemy.
2. Manual focus against an advancing regular enemy.
3. Auto Battle versus a moving / advancing boss.
4. Manual boss focus while the boss moves toward the base-side boundary.
5. Saren alongside another melee ally, confirming front-side placement and collision-free spacing.
6. Saren continues attacking at the expected range and cadence while tracking the enemy front edge.

This source candidate has not yet been confirmed in the user's in-editor Playtest.
