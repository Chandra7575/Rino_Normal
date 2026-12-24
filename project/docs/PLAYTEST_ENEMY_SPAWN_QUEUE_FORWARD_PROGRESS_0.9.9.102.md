# Playtest — enemy spawn queue forward progress

**Plugin:** `CC_Prototype.js` v0.9.9.102  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Pending.

## Installation

Replace only plugin #1 `CC_Prototype.js` with v0.9.9.102. Keep plugin positions #2–#20 and all other plugins, parameters, database records and assets unchanged.

## Same-lane queue

- [ ] Start an encounter with several enemies assigned to the same lane / overlapping lane footprint.
- [ ] Confirm the first enemy enters first while later enemies wait outside.
- [ ] Confirm the second enemy enters only after the first advances enough to open the configured gap.
- [ ] Confirm the third enemy remains behind the second rather than entering on the same frame.
- [ ] Confirm the queue maintains visible spacing and does not overlap enemy artwork at the arena boundary.
- [ ] Repeat when enemies from different spawn groups have continuous Y positions that begin to overlap.
- [ ] Repeat with a wide-footprint enemy and a large boss entry.

## Forward-only movement regression

- [ ] Confirm a waiting enemy does not move left if a queue position recalculates behind its current X.
- [ ] Confirm it begins moving forward when the preceding enemy opens the gap.
- [ ] Confirm an enemy in normal movement never moves backward toward spawn due to collision avoidance.
- [ ] Confirm all enemies eventually enter if the preceding enemy moves far enough forward or is defeated.

## Full encounter regression

- [ ] Spawn warning timing and wave intervals remain unchanged.
- [ ] Boss still waits until regular enemies are cleared and retains its intro.
- [ ] Saren post-kill target recovery remains functional.
- [ ] Enemy / boss pointer selection remains functional.
- [ ] Shared enemy body collision remains stable.
- [ ] No console errors occur during a complete encounter.

## Completion record

- MZ version:
- Test date:
- Result:
- Notes:

The focused source simulation passes, but the queue's visual spacing and timing must be confirmed in RPG Maker MZ 1.8.0.
