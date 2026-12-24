# Playtest — shared enemy body collider

**Plugin:** `CC_Prototype.js` v0.9.9.100  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Pending.

## Installation

Replace only plugin #1 `CC_Prototype.js` with v0.9.9.100. Keep plugin positions #2–#20 and all other plugins, parameters, database records and assets unchanged.

## Enemy-to-enemy collision

- [ ] Observe two normal enemies entering the same lane; confirm they keep a visible gap and do not vibrate.
- [ ] Test a fast SCOUT behind a slower BRUTE.
- [ ] Test multiple enemies in a dense cluster; confirm they separate into stable passing lanes instead of freezing or repeatedly reversing direction.
- [ ] Test enemies whose logical footprints differ, including large-footprint bosses.
- [ ] Confirm a defeated / removed blocker no longer holds another enemy's route.
- [ ] Confirm ranged enemies and melee enemies maintain consistent physical spacing.

## Enemy-to-ally collision and melee approach

- [ ] Let a melee enemy approach a stationary allied Warrior / Knight; confirm it stops at its normal body-gap distance.
- [ ] Move an allied melee unit through a crowded enemy group; confirm swept collision prevents tunnelling through enemy bodies.
- [ ] Test an enemy moving through the allied formation; confirm it cannot pass through an ally during normal (non-entry) movement.
- [ ] Test a ranged enemy approaching a ranged ally and confirm the established firing standoff is preserved.
- [ ] Test a ranged enemy near a melee ally and confirm the selected target's existing attack-range behavior remains unchanged.
- [ ] Test Saren / Knight and Warrior bypassing an unrelated enemy blocker; confirm no visible overlap or route oscillation.
- [ ] Test a 2x2 and 3x3 boss with melee allies in more than one lane.

## Spawn and combat regression

- [ ] Confirm same-lane spawn queue ordering and visible entry spacing remain stable.
- [ ] Confirm the incoming enemy's entry movement remains unchanged. (Spawn-entry ally collision protection is not part of this release.)
- [ ] Confirm enemy target priority and target retention remain unchanged.
- [ ] Confirm melee and ranged attack reach, damage, popups, telegraphs, skills and base breach behavior remain unchanged.
- [ ] Confirm Auto Battle and manual focus both behave normally.
- [ ] Confirm no console errors occur during a complete encounter.

## Completion record

- MZ version:
- Test date:
- Result:
- Notes:

Do not mark this checklist complete from source inspection alone. The source has one shared physical enemy collider, but movement spacing, crowded clusters and combat regressions must be checked in RPG Maker MZ 1.8.0.
