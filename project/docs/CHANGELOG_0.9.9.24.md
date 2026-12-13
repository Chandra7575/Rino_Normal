# Development candidate — v0.9.9.24

**Base:** user-confirmed candidate 0.9.9.23  
**Target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rino-actor1-skills`

## Remove the large rectangle behind the animated actor

Inspection of the rendering code identified the large rectangle as an explicit backing plate created by `CC_ActorAnimation.js`, not the character's ground shadow:

- A shared 92x112 Bitmap was filled completely with solid `#142635`.
- That Bitmap was drawn by a separate Sprite behind the animated character and followed the actor's position.
- The filled rectangle has now been removed. The shared Bitmap remains transparent so existing sprite ordering, positioning and death cleanup behavior remain unchanged.

## Preserve the actual ground-shadow marker

- The small 84x6 translucent black marker on the actor's transparent movement / hit anchor remains unchanged.
- Selection-frame behavior, actor animation alignment, frame scaling, death fade and victory result animation remain unchanged.
- No changes to `CC_Prototype.js`, `CC_DatabaseBridge.js`, plugin order, or the 3x3 formation system.

## Plugin version

- `CC_ActorAnimation.js`: v0.5.3
- `CC_Prototype.js`: v0.9.9.20 (unchanged)
- Core plugin order remains unchanged; `CC_ActorAnimation` stays optional plugin 9 after `CC_BuffDebuff`.

## Validation

- JavaScript syntax compilation passes.
- A focused harness executes the exact shared-backdrop helper and verifies the Bitmap remains 92x112, is shared, and receives no filled pixels.
- Source inspection verifies the separate 84x6 translucent ground-shadow marker remains in the database bridge.
- This visual change still requires an in-editor RPG Maker MZ 1.8.0 Playtest.
