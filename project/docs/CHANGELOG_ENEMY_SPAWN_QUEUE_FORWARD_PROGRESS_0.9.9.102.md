# Changelog — restore single-file enemy spawn queue with forward-only progress

**Plugin:** `CC_Prototype.js` v0.9.9.102  
**Date:** 2026-12-24  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Exact-source JavaScript syntax and focused queue simulation PASS; actual MZ playtest pending.

## User-reported regression

After v0.9.9.101, the user reported that all enemies appeared to come into the battlefield at once. This was not intentional.

## Root cause

The v0.9.9.101 forward-only entry guard calculated:

`desiredX = Math.max(enemy.x, minimumInsideX, calculatedEntryX)`

The `minimumInsideX` term forced every entering enemy's destination to the point where its full logical footprint was inside the arena, even when `findEnemyEntryX` had intentionally assigned it a queue position outside the arena behind an earlier same-lane enemy. Later enemies therefore stopped respecting the intended single-file queue and entered together.

## Correction

The entry destination is now:

`desiredX = Math.max(enemy.x, calculatedEntryX)`

- Keep the enemy's current X as a lower bound, so a recalculated queue point cannot pull it backward toward spawn.
- Respect `findEnemyEntryX` even when that queue point is still outside the arena.
- Keep the existing `fullyInside` condition as the gate for ending the entry state.
- A later same-lane enemy remains in the queue until the preceding enemy advances enough to open the calculated gap.
- Once the queue opens, the waiting enemy moves forward normally.

The fix does not change spawn activation times, wave schedules, queue order, per-enemy entry speed, boss intro duration or enemy movement after entry.

## Retained v0.9.9.101 fixes

- Saren's post-kill manual continuation rejects behind-side / unreachable regular targets and tries the next reachable target.
- Auto Battle applies the same reachability guard when acquiring a regular target for Saren.
- Normal enemy movement remains forward-only and negative speed remains clamped to zero.
- Enemy selection artwork bounds and the shared physical enemy collider remain unchanged.

## Validation

- [x] Exact-source JavaScript syntax parse passes.
- [x] Actual production `findEnemyEntryX` method extracted into a focused harness.
- [x] A later same-lane enemy waits at its current spawn-side X while its calculated queue point is behind it.
- [x] The waiting enemy remains outside the arena while the leading enemy occupies the entry gap.
- [x] After the leading enemy advances, the calculated queue point moves forward and the waiting enemy can progress.
- [x] No minimum-inside boundary term remains in the entry destination calculation.
- [x] Forward-only normal movement and Saren pursuit protections from v0.9.9.101 remain in the source.
- [ ] RPG Maker MZ 1.8.0 visual test: several same-lane enemies should arrive single-file, not all at once.

## Installation

Replace only plugin **#1 `CC_Prototype.js`** with v0.9.9.102. Keep plugin positions #2–#20, Plugin Manager parameters, database records, assets and all other files unchanged.

Use the updated [Saren movement playtest checklist](PLAYTEST_SAREN_POST_KILL_PURSUIT_AND_ENEMY_FORWARD_PROGRESS_0.9.9.101.md) and the focused [spawn queue playtest checklist](PLAYTEST_ENEMY_SPAWN_QUEUE_FORWARD_PROGRESS_0.9.9.102.md).
