# Development candidate — v0.9.9.18

**Base:** feature branch candidate 0.9.9.17  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

## Native RPG Maker battle backgrounds

- The custom prototype scene now creates its two background layers through RPG Maker MZ's native `Spriteset_Battle.prototype.createBattleback()` method.
- Native `Sprite_Battleback` handling therefore remains responsible for map-specific battleback selection, automatic terrain / map background selection, asset loading, and engine scaling.
- If the current map has **Specify Battleback** enabled, the map's selected battleback images are used.
- If no manual battleback is specified, RPG Maker's normal automatic selection remains in effect. The engine chooses a terrain-conforming battleback where applicable and can use its map-derived background behavior on other maps.
- The old opaque full-screen / battlefield fills have been changed to translucent overlays. Grid dividers, cell markers, defence line, text, and HUD remain crisp; the RPG Maker background can be seen underneath.
- Manual selection remains an engine/map setting, not a new plugin-specific filename parameter: use **Map Properties > Specify Battleback** or the **Change Battle Background** event command.
- No additional plugin is introduced and the stable eight-plugin load order remains unchanged.
- `CC_ActorAnimation.js` remains v0.5.2 and is unchanged.

## Plugin versions

- `CC_Prototype.js`: v0.9.9.15
- `CC_ActorAnimation.js`: v0.5.2 (unchanged)

## Validation

- The core plugin passes JavaScript syntax compilation.
- A source-level harness verifies that the prototype calls MZ's native battleback creation function with its own scene as the background container and retains both generated sprites.
- The fallback path remains available if the engine factory is unavailable.
- This is not a full in-editor RPG Maker MZ 1.8.0 Playtest. Verify an automatically selected outdoor background, an indoor / map-derived background, a manually specified pair of battlebacks, visual transparency/readability at 1280×720, and scene exit / re-entry. Also verify the 0.9.9.17 unique-cell fix because it is still a development candidate.
