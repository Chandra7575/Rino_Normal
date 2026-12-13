# Changelog 0.9.9.3 — Ranged Vertical Reach

Target engine: RPG Maker MZ 1.8.0  
Resolution baseline: 1280×720 (16:9)  
Branch: `feature/free-enemy-movement`

## Balance change

Ranged attacks now use **full horizontal reach plus a capped vertical band**, rather than a full 2D circle.

- The vertical limit is `0.8 × laneHeight` beyond the target's visible body edge (about 113px at the 720p baseline).
- Allied Archer basic attacks and VOLLEY keep 4.5-cell horizontal reach.
- Allied Mage keeps 4-cell horizontal reach.
- Enemy ranged SCOUT keeps 5-cell horizontal reach.
- A ranged attack can reach a target close to one adjacent lane, but cannot snipe targets several lanes away vertically.

## Systems updated for consistency

- Actual allied ranged attack checks and skill target candidates.
- VOLLEY target selection through the shared ranged attack check.
- Auto Battle ranged firing-cell validation, scoring, and target-position planning.
- Allied ranged attack-range preview.
- Enemy SCOUT actual attack gate and selected-enemy threat preview / label.

## Deliberately unchanged

- Standard melee enemy attack geometry and boss attack / AoE geometry.
- Melee ally's 180–185px horizontal reach and 48px vertical alignment tolerance.
- Allied Archer horizontal range (already reduced to 4.5 cells in 0.9.9.2), Mage horizontal range, SCOUT horizontal range, damage, and attack intervals.
- Ally collision separation, melee front/rear pursuit spacing, enemy movement, entry queues, HUD, animation add-on, and plugin load order.

## Validation

- JavaScript syntax compilation passed.
- Source checks confirm the allied Archer remains 4.5 cells, Mage 4 cells, and enemy SCOUT 5 cells horizontally.
- Source checks confirm regular enemy / boss attack logic remains on its existing path, while SCOUT uses the capped vertical check.
- No live RPG Maker MZ Playtest was performed for this source update; test the visual range overlays and battle behavior locally before treating 0.9.9.3 as confirmed stable.
