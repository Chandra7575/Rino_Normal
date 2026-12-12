# Changelog 0.9.9.6 — Single Ally Per Grid Cell

Target engine: RPG Maker MZ 1.8.0  
Resolution baseline: 1280×720 (16:9)  
Branch: `feature/free-enemy-movement`

## Root cause

Auto Battle used `autoTargetRow` both as a legal formation-cell reservation and as the lane a melee ally should follow while pursuing an enemy. When the enemy changed lanes, Auto Battle overwrote the reserved row but retained the previous column. That could make two allies logically occupy the same row / column, despite the planner having initially reserved distinct cells.

## Fix

- Added `autoPursuitRow` as a separate temporary combat-lane value.
- Melee allies now follow enemy lane changes using `autoPursuitRow`; their reserved `row` / `col` and `autoTargetRow` / `autoTargetCol` remain the legal formation-cell reservations.
- Reaching a pursuit position changes the sprite position and live lane, but does not convert that combat position into a new grid cell.
- Current grid cells remain reserved until physical arrival. A pending destination is reserved in addition to the current cell, and only an obsolete pending destination is released when re-planning.
- When pursuit ends, Auto Battle can return the ally to its assigned legal formation destination as before.
- Ranged planner fallback now searches for the closest unreserved cell when no enemy has a reachable vertical band. It no longer blindly restores a stale target cell.
- Manual moves, Auto Battle disable, target loss, and telegraph evasion clear the temporary pursuit lane.

## Preserved

- One ally per legal grid cell.
- Existing ally visual collision separation and melee front / rear spacing.
- Archer 4.5-cell and Mage 4-cell base range, plus the equipment-ready range bonus model.
- Rounded ranged hit / preview geometry and vertical range cap.
- Enemy movement, entry queues, boss targeting, battle UI, skill logic, animation add-on, and plugin load order.

## Validation

- Core JavaScript syntax compilation passed.
- Source checks confirm that enemy lane tracking no longer writes into `autoTargetRow`, and that melee pursuit movement does not rewrite the reserved `row` / `col`.
- Source checks confirm current-cell reservations are retained by both ranged and general Auto Battle destination planning until physical arrival, and that the ranged no-target fallback searches only unreserved cells.
- Actual RPG Maker MZ 1.8.0 Playtest has **not yet been performed for this fix**. Verify Auto Battle on normal waves and boss fights, especially after enemy lane changes and telegraph evasion.
