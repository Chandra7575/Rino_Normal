# Playtest — ground-footprint crowd movement v0.9.9.104

**Plugin:** `CC_Prototype.js` v0.9.9.104  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Pending.

## Installation

Replace only plugin #1, `CC_Prototype.js`, with v0.9.9.104. Keep plugin positions #2–#20, Plugin Manager parameters, database records, save data and assets unchanged.

## Ground-footing alignment

- [ ] Confirm normal enemies collide by their ground contact rather than by the full visible upper-body rectangle.
- [ ] Confirm the invisible footing collider stays fixed when the battler animation changes pose.
- [ ] Confirm DatabaseBridge battler artwork loading / positioning does not cause the footing point to jump.
- [ ] Confirm ground-pivot animated Actors use their authored pivot as the Actor footing reference.
- [ ] Confirm boss and large-footprint enemies use larger ground footprints without extending beyond the battlefield.

## Enemy crowd movement

- [ ] Test two enemies approaching in the same lane. Confirm they pass with stable separation and no visible vibration.
- [ ] Test three enemies in a tight line. Confirm all three continue advancing and none remains trapped behind the others.
- [ ] Test four or more enemies in a dense group and repeat with different enemy speeds / footprints.
- [ ] Confirm enemies keep moving forward while making small ground-footprint contacts; they must not move backward toward spawn.
- [ ] Confirm passing routes do not repeatedly switch upper / lower direction.
- [ ] Confirm a defeated or removed blocker releases the route.

## Enemy-to-Actor movement

- [ ] Put a non-target frontliner in the path of an enemy targeting an Actor behind them. Confirm the enemy routes around the frontliner.
- [ ] Confirm the enemy continues forward after clearing the non-target Actor and returns to its normal target approach.
- [ ] Repeat near the top and bottom battlefield boundaries.
- [ ] Confirm an enemy with a valid attackable target stops at its normal attack position and attacks instead of walking through the target.
- [ ] Confirm being merely within the old 78%-of-range threshold no longer stops an enemy that cannot yet attack.
- [ ] Confirm ranged enemies preserve their firing standoff.

## Regression checks

- [ ] The v0.9.9.102 one-at-a-time same-lane spawn queue remains intact.
- [ ] Saren / Warrior and Knight pursuit, target retention and bypass behavior remain intact.
- [ ] Artwork-aware enemy / boss pointer selection remains intact.
- [ ] Enemy melee body-gap checks, attack ranges, ranged reach, attack timing, damage, telegraphs and skills remain unchanged.
- [ ] Base breach behavior remains unchanged.
- [ ] Repeat with Auto Battle enabled and disabled.
- [ ] Confirm no console errors occur during a complete encounter.

## Completion record

- MZ version:
- Test date:
- Result:
- Notes:

Do not mark this checklist complete from source inspection or the movement harness alone. Confirm actual collision feel and combat behavior in RPG Maker MZ 1.8.0.
