# Playtest — enemy collision bypass routing v0.9.9.103

**Plugin:** `CC_Prototype.js` v0.9.9.103  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Pending.

## Installation

Replace only plugin #1, `CC_Prototype.js`, with v0.9.9.103. Keep plugin positions #2–#20, Plugin Manager parameters, database records, save data and assets unchanged.

## Enemy-to-enemy separation

- [ ] Let two normal enemies meet in the same lane. Confirm they separate into stable passing lanes without visible vibration or repeated up/down corrections.
- [ ] Confirm neither enemy moves backward toward spawn while separating.
- [ ] Test three enemies arriving in a tight line. Confirm the middle enemy also receives a usable detour and does not remain permanently trapped between the outer enemies.
- [ ] Test four or more enemies in a dense cluster. Confirm each enemy either progresses or visibly moves toward its assigned clearance lane; no permanent pile-up remains.
- [ ] Confirm a defeated or removed blocker releases the saved route.
- [ ] Confirm a passing route is not discarded and reacquired every few frames.

## Enemy-to-Actor pathing

- [ ] Place a non-target allied Actor in the direct path to another target. Confirm the enemy chooses an upper or lower route around the blocking Actor.
- [ ] Confirm the enemy keeps the selected side until it has passed the Actor's body footprint, then resumes its original target approach.
- [ ] Repeat with the blocker near the top and bottom battlefield boundaries. Confirm the route uses the available side and does not leave the battlefield.
- [ ] Confirm the selected target is still approached normally and is not treated as a non-target obstacle.
- [ ] Test several enemies approaching the same target behind a frontliner. Confirm followers can separate and continue instead of forming a permanent traffic jam.

## Combat and spawn regression

- [ ] Confirm melee enemies stop at their established body-gap attack distance and attack normally.
- [ ] Confirm ranged enemies preserve their firing standoff and do not walk through allied bodies.
- [ ] Confirm target priority, target retention, attack timing, damage, telegraphs, skills and base breach behavior remain unchanged.
- [ ] Confirm the v0.9.9.102 same-lane spawn queue still releases later enemies only after the preceding enemy opens the gap.
- [ ] Test wide-footprint enemies and bosses; confirm their larger physical collider remains respected.
- [ ] Repeat with Auto Battle enabled and disabled.
- [ ] Confirm no console errors occur during a complete encounter.

## Completion record

- MZ version:
- Test date:
- Result:
- Notes:

Do not mark this checklist complete from source inspection or the movement harness alone. Confirm the visual behavior in RPG Maker MZ 1.8.0.
