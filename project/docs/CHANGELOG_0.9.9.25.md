# Development candidate — v0.9.9.25

**Base:** candidate 0.9.9.24  
**Target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rino-actor1-skills`

## Remove the short black line beneath allies

- Removed the 84x6 px translucent black ground line from the core `makeUnitSprite()` drawing path.
- Removed the matching fill from `CC_DatabaseBridge.js`'s ally redraw path, preventing it from returning after actor binding or sprite refresh.
- Gold selection marks remain; the core selection frame and DatabaseBridge's two gold horizontal accents are unchanged.
- The large solid actor-animation backing rectangle was already removed in candidate 0.9.9.24.

## Improve attack / threat range visibility

- Raised the shared range-preview Sprite opacity from 92/255 (~36%) to 128/255 (50%).
- Range bands remain translucent, with the native battleback still visible underneath.
- The range layer is independent of Battle Grid ON/OFF, so selected-ally attack range and selected-enemy threat range remain available with the grid hidden.
- Range geometry, range colors, targeting, attack checks, enemy telegraphs and combat behavior are unchanged.

## Plugin versions

- `CC_Prototype.js`: v0.9.9.21
- `CC_DatabaseBridge.js`: v0.8.11
- `CC_ActorAnimation.js`: v0.5.3 (unchanged)

No plugin order change.

## Validation

- JavaScript syntax compilation passes for the updated core and DatabaseBridge.
- Source checks verify the black 84x6 fill is removed from both drawing paths and gold selection accents remain.
- Source checks verify range preview opacity is 128 and is not tied to Battle Grid visibility.
- This visual refinement still requires an in-editor RPG Maker MZ 1.8.0 Playtest.
