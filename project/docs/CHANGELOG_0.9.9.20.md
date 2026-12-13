# Development candidate — v0.9.9.20

**Base:** previous native battleback candidates 0.9.9.18 / 0.9.9.19  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

## Full native RPG Maker battleback spriteset

- The earlier native battleback attempts created selected engine spriteset fields manually. This did not provide the complete native spriteset lifecycle.
- The prototype now instantiates a real `new Spriteset_Battle()`. RPG Maker MZ itself runs the normal lower-layer creation, creates `Sprite_Battleback` objects, reads the current map / terrain selection, loads both battleback images, and updates their positioning.
- The native spriteset is attached to the prototype scene as a regular child, so MZ continues to update it through its ordinary scene-child update cycle.
- Only the standard MZ actor/enemy battler sprites are removed from the native battlefield. The engine's scene background and its two battleback layers are retained; custom prototype battlers remain unchanged.
- This preserves Map Properties > Specify Battleback and the Change Battle Background event command. With no manual override, MZ uses its own automatic map / terrain selection.
  
## True translucent tactical overlay

- The prior code used `Bitmap.paintOpacity` before calling `Bitmap.fillRect()`. That property does not make the filled panel pixels translucent, so the colored tactical panels continued to hide the battleback.
- Tactical panel fills now go into a dedicated overlay bitmap and its Sprite is assigned `opacity = 122` when native battlebacks are present.
- Grid dividers, cell markers, text and defence-line details use a separate full-opacity bitmap, preserving readability.
- The old full-screen colored fill is used only as a fallback when native battleback spriteset creation is unavailable.

## Plugin versions

- `CC_Prototype.js`: v0.9.9.17
- `CC_ActorAnimation.js`: v0.5.2 (unchanged)
- Core plugin order remains unchanged. `CC_ActorAnimation` remains optional plugin 9 after `CC_BuffDebuff`.

## Validation

- JavaScript syntax compilation passes.
- A focused source harness verifies the full native spriteset constructor path, retaining both native battleback sprites, removing default MZ actor/enemy visuals, and attaching the native spriteset to the scene as a child.
- Source checks verify that tactical fills use a separate overlay bitmap with actual Sprite opacity and that grid details remain on a separate crisp layer.
- This is not a full RPG Maker MZ 1.8.0 in-editor Playtest. Verify the auto-selected battleback, manually specified map battlebacks, event-command battleback changes, background visibility through the grid panels, and scene exit / re-entry.
