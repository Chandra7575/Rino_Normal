# Ranged lane-transition attack lock

**Core:** CC_Prototype.js v0.9.6.7  
**Optional add-on:** CC_ActorAnimation.js v0.1.8  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720

## Fixed: ranged attacks during lane movement

- The ranged attack lock now also applies while an ally returns to its committed formation cell after Auto Battle is turned off.
- A direct lane-alignment check blocks attacks while the sprite is visibly between lanes, even if the planner's destination or target row changes during movement.
- Attack timers remain paused during movement instead of expiring; the normal cadence resumes after arrival.
- Melee attack behavior is unchanged.

## Validation performed

- JavaScript syntax validation and focused extracted-method tests cover Auto Battle repositioning, return-to-formation movement, vertical lane transitions, and attack resumption at the destination.
- Mock-runtime checks are not a live RPG Maker MZ 1.8.0 Playtest. Final visual confirmation is still required in the user's local project.
