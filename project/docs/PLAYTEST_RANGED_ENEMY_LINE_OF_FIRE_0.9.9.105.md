# Playtest — ranged enemy line-of-fire blocker awareness v0.9.9.105

**Plugin:** `CC_Prototype.js` v0.9.9.105  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Pending.

## Installation

Replace only plugin #1, `CC_Prototype.js`, with v0.9.9.105. Keep plugin positions #2–#20, Plugin Manager parameters, database records, save data and assets unchanged.

## Required reproduction

- [ ] Use an encounter with one ranged enemy (Scout) behind or colliding with one melee enemy.
- [ ] Place an Archer / ranged Actor on the other side of the melee enemy, in the Scout's normal attack range and same firing lane.
- [ ] Confirm the Scout does not attack the Archer through the intervening melee enemy.
- [ ] Confirm the Scout keeps moving and routes around / past the melee enemy instead of holding position behind it.
- [ ] Confirm the Scout begins attacking only after the blocker is no longer between it and the target.
- [ ] Confirm the Archer is not killed by attacks that visually pass through the intervening melee enemy.

## Target selection

- [ ] If the front-priority Actor is screened but another Actor has a clear shot, confirm the ranged enemy selects the clear-shot Actor.
- [ ] If every Actor is screened, confirm the ranged enemy retains a valid target identity but continues moving rather than attacking through a blocker.
- [ ] Confirm a defeated blocker immediately stops obstructing the shot.
- [ ] Confirm an enemy behind the shooter or beyond the target does not block the shot.
- [ ] Confirm a large-footprint enemy blocks the shot across its larger body dimensions.

## Regression checks

- [ ] Melee enemies still attack their selected target through the existing melee range rules.
- [ ] Ranged attack distance / vertical reach remain unchanged when the lane is clear.
- [ ] Enemy-to-enemy ground-footprint collision and persistent detour routes remain stable.
- [ ] Enemies keep advancing while screened; no backward movement or repeated lane switching.
- [ ] Ally Auto Battle, manual movement, party cell reservations and ally collision behavior remain unchanged.
- [ ] Test Auto Battle both enabled and disabled.
- [ ] Test a full encounter with several melee and ranged enemies; confirm no console errors.

## Completion record

- MZ version:
- Test date:
- Result:
- Notes:

Do not mark this checklist complete from source inspection or the movement harness alone. Confirm actual behavior in RPG Maker MZ 1.8.0.
