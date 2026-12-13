# Development candidate — v0.9.9.23

**Base:** candidate 0.9.9.22 (persistent Battle Grid ON/OFF option)  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

## Allied formation border remains visible when Battle Grid is OFF

- Split the allied 3x3 formation cell boundaries into their own bitmap and Sprite layer.
- The allied grid border layer remains visible regardless of the Battle Grid preference.
- With Battle Grid ON, the appearance remains consistent with the previous candidate: ally cell fills, cell markers, labels, enemy-field tint and the ally cell boundaries are all visible.
- With Battle Grid OFF:
  - Allied 3x3 grid retains its four horizontal and four vertical boundary lines, including the outer edges and internal cell separators.
  - Central battlefield tint and lane fills are hidden.
  - Cell-center markers, enemy-field grid, defense line and field labels are hidden.
  - The native battleback remains unobstructed apart from the visible allied formation boundaries and the existing HUD.
- The actual allied formation cells, drag placement, occupancy, AI reservations, movement, targeting, AoE and combat behavior remain unchanged.
- The option still defaults to ON and persists through RPG Maker MZ ConfigManager.

## Plugin versions and order

- `CC_Prototype.js`: v0.9.9.20
- `CC_ActorAnimation.js`: v0.5.2 (unchanged)
- Stable plugin order remains unchanged. The optional animation add-on remains plugin 9 after `CC_BuffDebuff`.

## Validation

- JavaScript syntax compilation passes.
- Focused harness executes the actual `createBackgroundLayer()` method with Battle Grid OFF and verifies that the board tint and general details are hidden, while the separate allied border sprite stays visible and contains all eight 3x3 boundary lines.
- Source checks verify that combat telegraphs and other combat visual layers are not disabled by the grid option.
- This candidate still requires an in-editor RPG Maker MZ 1.8.0 Playtest.
