# Development candidate — v0.9.9.19

**Base:** previous native battleback attempt v0.9.9.18  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

## Corrected native RPG Maker battleback initialization

- The first integration attempt called `Spriteset_Battle.createBattleback()` with the prototype scene itself as `_battleField`. That skipped the engine's normal battle-field container setup, so native battleback layout / positioning was not initialized correctly.
- The corrected integration now calls the engine sequence in order: `createBattleField()`, `createBattleback()`, and `updateBattleback()`.
- The native battle-field container is attached to the prototype scene and owns both native battleback sprites, giving MZ the frame / dimensions expected by its battleback positioning code.
- The scene continues calling native `updateBattleback()` until the two battleback bitmaps are ready and the engine marks the background as located. This handles asynchronous image loading without relying on timing assumptions.
- When native battlebacks are available, the plugin no longer paints a full-screen colored tint over the background. The tactical field regions and HUD bands remain translucent; borders, text, markers, characters, and HUD remain above them.
- Map-specific battlebacks and the engine's normal automatic terrain / map-derived choice remain engine-owned. Manual overrides continue to use Map Properties > Specify Battleback or the Change Battle Background event command.
- The stable core plugin order is unchanged. `CC_ActorAnimation.js` remains v0.5.2 and is unchanged.

## Plugin versions

- `CC_Prototype.js`: v0.9.9.16
- `CC_ActorAnimation.js`: v0.5.2 (unchanged)

## Validation

- JavaScript source syntax compilation passes.
- A targeted source-level harness verifies native call order, creation and scene attachment of the proper battle-field container, attachment of both native battleback sprites to that field, and deferred positioning until their bitmaps are ready.
- The harness also verifies that the full-screen tint is omitted when native battlebacks are present.
- This is not a full RPG Maker MZ 1.8.0 in-editor Playtest. Verify map-auto-selected outdoors, indoor / map-derived backgrounds, explicit manual battleback pairs, 1280×720 visual readability, and scene exit / re-entry.
