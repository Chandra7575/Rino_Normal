# Playtest — Saren post-kill pursuit and forward-only enemy movement

**Plugin:** `CC_Prototype.js` v0.9.9.102 (includes the single-file entry-queue correction)  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Pending.

## Installation

Replace only plugin #1 `CC_Prototype.js` with v0.9.9.102. Keep plugin positions #2–#20 and all other plugins, parameters, database records and assets unchanged.

## Saren — manual focus and post-kill continuation

- [ ] With Auto Battle OFF, manually focus a normal enemy and defeat it while at least two other enemies remain.
- [ ] Confirm Saren continues to the nearest reachable enemy on her base-facing side.
- [ ] Put the nearest remaining enemy behind Saren and another valid enemy ahead; confirm she skips the passed-behind target.
- [ ] Put a blocker between Saren and the nearest remaining enemy so both direct bypass lanes are occupied; confirm she does not retain an unreachable target and idle at the enemy grid.
- [ ] Confirm she tries another reachable target when the nearest candidate is blocked.
- [ ] If every remaining enemy has passed behind her or has no legal route, confirm she returns to formation instead of remaining stranded.
- [ ] Confirm manually focused targets remain locked while alive; do not retarget a living manually focused enemy.
- [ ] Repeat with a large enemy / boss; confirm the dedicated boss approach and collision reservations remain intact.

## Saren — Auto Battle

- [ ] Enable Auto Battle and defeat Saren's current target while other enemies remain.
- [ ] Confirm she acquires a forward-side target with a valid route.
- [ ] Confirm a regular enemy already behind her is not assigned as her next Warrior pursuit target.
- [ ] Test a dense enemy cluster with both immediate bypass corridors occupied.
- [ ] Confirm a defeated / removed blocker allows a fresh route and does not leave stale pursuit state.
- [ ] Confirm Saren returns to an appropriate formation / pursuit assignment when no valid regular target remains.

## Enemy forward movement and spawn queue

- [ ] Observe several enemies entering the same lane in one wave; confirm they enter single-file with visible spacing rather than all crossing the arena boundary together.
- [ ] Observe enemies from different spawn groups whose continuous Y positions begin to overlap during entry; confirm queue re-evaluation never moves an enemy left or forces it past the preceding enemy.
- [ ] Test normal enemies moving through a crowded enemy group; confirm collision avoidance does not create backward X motion.
- [ ] Test SCOUT, BRUTE and large-footprint boss entry.
- [ ] Confirm same-lane spacing, wave timing, boss scheduling and base breach remain correct.
- [ ] Confirm enemy movement continues toward the base after it clears the entry phase.

## Regression

- [ ] Enemy and boss artwork selection remains functional.
- [ ] Shared enemy body collision remains stable.
- [ ] Attack reach, targeting priority, damage, popups, status effects and battle results remain unchanged.
- [ ] No console errors occur during a complete encounter.

## Completion record

- MZ version:
- Test date:
- Result:
- Notes:

Do not mark this checklist complete from source inspection alone. The source-level harness and queue-release simulation pass, but in-editor movement and collision behavior must be confirmed in RPG Maker MZ 1.8.0.
