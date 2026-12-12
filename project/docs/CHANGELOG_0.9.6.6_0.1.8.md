# Ranged firing-position and animation stability update

**Core:** CC_Prototype.js v0.9.6.6  
**Optional add-on:** CC_ActorAnimation.js v0.1.8  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720

## Fixed: animation frame flicker

- The animated sprite no longer switches to an unloaded frame bitmap.
- The previously displayed, cropped frame remains visible until the next bitmap is ready.
- The next bitmap is assigned and its alpha-trimmed frame rectangle is applied before the renderer gets another frame.
- One frame ahead is requested through MZ ImageManager to reduce visible stalls during movement and attacks.
- ARCHER role targeting and character-selection layer handling are preserved.

## Fixed: ranged allies firing while moving

- Auto Battle ranged allies wait until they reach the free firing cell assigned by the formation planner.
- Their attack timers pause while repositioning instead of expiring during movement.
- The existing cell reservations remain responsible for keeping ranged allies out of other allies' occupied or reserved cells.
- After arrival, the normal attack cadence resumes.
- Melee attacks and ranged attacks while Auto Battle is disabled are unchanged.

## Validation performed

- All nine plugin source files pass JavaScript syntax compilation.
- Animation smoke test uses delayed bitmap loads and checks that the previous cropped frame stays visible until the next frame is ready.
- Animation smoke test checks alpha cropping, ARCHER-only targeting, and selected-character layer order.
- Core attack-method test confirms ranged attacks are withheld while moving and resume after arrival; melee and Auto Battle-off cases remain unaffected.

## Playtest note

The repository does not contain the runnable RPG Maker MZ 1.8.0 executable or the user's complete local game project. These are API-contract and mock-runtime tests, not a live editor Playtest. Final visual confirmation is still required in the user's local project.
