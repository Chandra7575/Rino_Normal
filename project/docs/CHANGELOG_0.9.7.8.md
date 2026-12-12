# Guard empty same-lane enemy target lists

**Core:** CC_Prototype.js v0.9.7.8  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Feature-branch test candidate

## Fixed: mid-battle TypeError reading `player`

After restoring same-lane targeting for regular enemies, a regular enemy could temporarily have no living ally in its permitted lane. The target-ranking array was then empty, but the code still attempted to read `target.player` from the missing first entry.

## Change

- The enemy now checks whether its lane-filtered target list contains an entry before choosing a target.
- When no valid ally is in its lane, the enemy clears its target and continues advancing normally.
- Same-lane targeting, SCOUT's forward straight-row range, boss lane exceptions, and v0.9.7.6 collision behavior remain unchanged.

## Validation

- Updated core plugin passes JavaScript syntax compilation.
- Empty-lane regression check confirms the enemy safely retains a null target without throwing.
- This is a source-level regression check, not a live RPG Maker MZ 1.8.0 Playtest.
