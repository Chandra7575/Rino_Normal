# Development candidate — v0.9.9.22

**Base:** candidate 0.9.9.21 (native MZ battleback and lighter center tint)  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

## New Options menu setting: Battle Grid

- Added **Battle Grid** as an ON/OFF command in RPG Maker MZ's standard Options menu.
- The setting is registered in `CC_Prototype.js`, so it is available even when the optional `CC_ActorAnimation.js` add-on is disabled.
- Default: **ON**, preserving the existing battlefield appearance for players upgrading from an older config.
- The value is stored and restored through MZ's normal `ConfigManager.makeData()` and `ConfigManager.applyData()` flow.
- Confirm with OK / tap to toggle. Right sets ON; left sets OFF.

## What OFF hides

- Central enemy/player field tint panels.
- Formation grid dividers and cell markers.
- The top labels for open enemy field, player formation and base.
- The small "ENEMIES ADVANCE" field guide.

## What OFF does not change

- The actual 3x3 ally formation and all logical grid/cell coordinates.
- Manual dragging, cell occupancy, Auto Battle reservations, enemy movement or AI.
- Targeting, attack range calculations, telegraphs, AoE warnings, damage or combat.
- HUD panels, party cards, skill controls, boss HP bar and native MZ battleback.
- The existing translucent board is shown again when the option is switched ON.

The grid preference is read when the prototype battle scene is created. Changing it in Options affects the next battle entered; it does not dynamically rebuild a battle already running.

## Plugin versions and order

- `CC_Prototype.js`: v0.9.9.19
- `CC_ActorAnimation.js`: v0.5.2 (unchanged)
- No plugin order change. Keep the stable eight core plugins in their existing order; the optional animation add-on remains plugin 9.

## Validation

- JavaScript syntax compilation passes.
- A focused harness using the exact inserted ConfigManager / Window_Options registration verifies: command registration, default ON, OK toggles OFF, right sets ON, left sets OFF, and save/load persistence.
- Source checks verify that OFF visibility is applied only to the grid tint, grid detail layer and field guide, not to the telegraph / combat cue layer.
- This candidate still requires an in-editor RPG Maker MZ 1.8.0 Playtest.
