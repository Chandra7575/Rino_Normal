# Unified 2D enemy field prototype

**Core:** CC_Prototype.js v0.9.7.0  
**Optional add-on:** CC_ActorAnimation.js v0.1.8  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Feature-branch test candidate

## Layout

- The enemy side is now one uninterrupted open field. Its internal horizontal and vertical grid lines, row labels, and cell markers are removed.
- The enemy-field width still follows the existing Normal / Wide / Extra Wide setting.
- The allied side is unchanged: a fixed 3×3 grid with the same divider, row and column boundaries, cell markers, drag placement, and Auto Battle cell reservations.

## Enemy movement and combat

- Enemies spawn at varied Y positions based on their initial group spread, then move continuously in X and Y instead of shifting between three discrete rows.
- Enemies select and retain a nearby living ally target, move forward while closing distance, and align vertically before attacking.
- Enemy attack reach uses two-dimensional distance. Enemy clustering and spatial spacing now account for actual X/Y positions.
- Continuous collision checks prevent enemies from occupying the same physical space while allowing them to pass one another when separated vertically.
- Boss profiles retain their existing footprint dimensions, HP, and single-object damage handling; boss bodies are clamped within the field bounds.
- Enemy attack telegraphs still mark allied 3×3 cells, so the ally dodge / evacuation controls are unchanged.
- Enemy wave progression, boss phase, status effects, damage popups, and the Gale animation add-on remain in place.

## Validation

- All nine plugin files pass JavaScript syntax compilation.
- Mock-method tests cover 2D Y movement, attack acquisition in 2D range, continuous collision separation, and free-field row targeting.
- A simulated drawing test confirms no enemy-side grid divisions are drawn and the allied 3×3 boundaries remain.
- A deterministic spawn test confirms varied vertical starting positions remain inside the field.
- These are simulated-engine checks, not a live RPG Maker MZ 1.8.0 Playtest. Test the feature branch locally before merging it into main.
