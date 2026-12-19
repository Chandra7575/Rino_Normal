# Battlefield layout polish — CC_Prototype.js v0.9.9.84

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source syntax and focused layout regression checks passed (13/13); actual MZ Playtest pending.

## Changes

- Allied formation grid lines are now 1px and lower contrast. The central divider remains visible but is slightly slimmer and less prominent.
- Empty-cell center dots are smaller and dimmer.
- Occupied allied cells receive a subtle inset tint and two small role-colored rails. Melee cells use a warm accent; ranged cells use a cool accent. The overlay is cached and redraws only when a deployed ally's occupied cell or living state changes.
- The selected / drag-preview cell now receives a translucent availability tint and a 4px border. Cell coordinates, drag destinations, occupancy rules and selection logic are unchanged.
- Incoming labels such as `GROUP x2` and `BOSS INCOMING` move to a compact top inset plate. The direction arrow is shifted slightly lower to avoid label overlap.

## Preserved

- Top HUD metrics and controls, bottom party cards, battle scene dimensions and battlefield boundaries.
- Skill queue position (`y=84`), full opacity and solid backing.
- Universal three-slot architecture, actor-sheet animation mapping and plugin order #1–#18.
- Enemy / ally targeting, movement, collision, skill execution, damage, buffs, status effects and Auto Battle logic.
- Ground Pivot Guides remain controlled by the saved RPG Maker Options setting. They already default to OFF; this update does not override a user's saved preference.

## Source checks

- JavaScript syntax parse passed.
- Focused layout checks passed 13/13, including cached occupancy redraw, role-specific tints, dead / invalid cell filtering, softened grid lines, selected-cell treatment, top-positioned spawn labels, queue placement / opacity and the existing Ground Pivot Guides default.
- No plugin other than `CC_Prototype.js` was modified. Actual in-editor rendering and pointer regression still require the user's MZ 1.8.0 Playtest.
