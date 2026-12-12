# Changelog 0.9.9.2 — Archer Range Balance

Target engine: RPG Maker MZ 1.8.0  
Baseline: 1280×720 (16:9)  
Branch: `feature/free-enemy-movement`

## Balance change

- Allied Archer basic-attack range reduced from 5 to 4.5 allied grid-cell widths (10% reduction).
- Archer's VOLLEY uses the same range check, so its valid target area is reduced consistently.
- Archer's range preview and Auto Battle firing-position planner use the same `unit.range` value and therefore follow the new 4.5-cell radius.
- Allied Mage remains at 4 cells.
- Enemy Archer / SCOUT remains at 5 cells; enemy range behavior is not changed.

## Deliberately unchanged

- Archer damage (13), attack interval (0.92s), animation, skill damage, and all other class stats.
- Mage's range and damage.
- Enemy stats, enemy movement, target selection, ally collision prevention, melee spacing, skill costs/cooldowns, and plugin load order.
- The confirmed v0.9.9.1 ally-collision behavior.

## Validation

- Source assertions confirm only the allied Archer's `rangeCells` / pixel-radius values were reduced.
- Enemy Archer / SCOUT range expression remains at 5 cell widths.
- JavaScript syntax compilation passed for `CC_Prototype.js`.
- This update still needs a live RPG Maker MZ 1.8.0 Playtest to judge the balance feel.
