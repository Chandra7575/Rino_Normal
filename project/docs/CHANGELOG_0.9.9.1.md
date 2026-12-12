# Allied movement collision fix

**Core:** CC_Prototype.js v0.9.9.1  
**Character info:** CC_CharacterInfo.js v0.4.25  
**Database bridge:** CC_DatabaseBridge.js v0.8.9  
**Actor animation:** CC_ActorAnimation.js v0.1.9  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Branch:** `feature/free-enemy-movement`

## Fixed: allied battlers colliding during movement

- Added a post-movement ally collision pass after Auto Battle and manual focus movement. It checks all living allied visual footprints using a shared frame-position snapshot and resolves remaining overlap in up to three passes.
- When allies' movement paths cross, the resolver prefers a temporary vertical sidestep so they can pass each other instead of being pushed horizontally into a deadlock. It uses horizontal separation only when the battlefield edge leaves insufficient room for a vertical sidestep.
- The active ally being deliberately dragged is excluded from automatic separation; manual drag/drop still uses the existing occupied-cell and reserved-cell checks.
- Ally spacing accounts for the larger animated Archer footprint as well as the normal battlefield anchor.
- Melee allies assigned to the same enemy now use staggered front/rear approach positions with 118px spacing increments, capped by the unit's melee reach. Rear approach positions are followed for regular enemies and bosses.
- Existing 3×3 cell reservations, enemy movement/collision logic, skill timing, targeting, battle damage, bottom party panel, and plugin load order remain unchanged.

## Validation

- Static source checks confirm the old 42px manual-focus offset and the old half-cell-limited Auto Battle offset have been removed.
- Simulated two-ally diagonal crossing checks cover normal/normal and animated/normal footprint sizes, including top-row and middle-row movement. The tested paths pass without residual footprint overlap.
- These are local geometry simulations, not a live RPG Maker MZ 1.8.0 Playtest. Confirm movement feel, touch dragging, and animation positioning in the actual game project.
