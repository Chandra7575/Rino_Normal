# Development candidate — v0.9.9.21

**Base:** user-confirmed native MZ battleback implementation in 0.9.9.20  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

## Lighter central battlefield tint

- The large central enemy-field and allied-formation fills now use a dedicated `boardBitmap` / `Sprite`, separate from the top and bottom HUD bands.
- When a native MZ battleback is present, the central board tint uses `Sprite.opacity = 64` (about 25% opacity). This allows substantially more of the map / battleback artwork to show through while preserving a faint contrast layer for enemies, movement and grid areas.
- The top and bottom HUD bands retain their prior opacity, so HUD readability is not reduced by the center-board change.
- Player lane striping remains, but is also blended through the lighter center tint.
- Grid dividers, cell markers, text and the defense line remain on the separate full-opacity detail layer.
- If native battleback creation is unavailable, the existing fallback remains fully opaque so the tactical layout is still visible.

## Preserved behavior

- Native `Spriteset_Battle` lifecycle and automatic map / terrain battleback selection.
- Map Properties > Specify Battleback and the Change Battle Background event-command override.
- Custom prototype characters, enemies, tactical grid, HUD and combat behavior.
- Existing plugin order; `CC_ActorAnimation.js` remains optional plugin 9 after `CC_BuffDebuff`.

## Plugin versions

- `CC_Prototype.js`: v0.9.9.18
- `CC_ActorAnimation.js`: v0.5.2 (unchanged)

## Validation

- JavaScript syntax compilation passes.
- Source checks verify that center-board fills use only the separate board bitmap, the center board sprite is set to 64/255 opacity when native battlebacks are available, HUD bands retain the prior 122/255 opacity, and the detail layer remains separate.
- This candidate still requires an in-editor RPG Maker MZ 1.8.0 Playtest to judge the visual balance on both bright and dark battlebacks.
