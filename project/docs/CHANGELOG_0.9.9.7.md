# Changelog 0.9.9.7 — Manual Override of Auto Battle Destinations

Target engine: RPG Maker MZ 1.8.0  
Resolution baseline: 1280×720 (16:9)  
Branch: `feature/free-enemy-movement`

## Problem

Version 0.9.9.6 correctly reserved each ally's current cell and pending Auto Battle destination to prevent multiple allies from claiming the same cell. However, manual drag placement also rejected a cell that was only reserved as another ally's **future destination**, making it feel as though Auto Battle had locked the formation grid.

## Fix

- Manual drag still rejects a cell occupied by another ally's current `row` / `col`.
- A cell reserved only as another ally's pending Auto Battle destination can now be claimed manually.
- When a manual move takes over such a destination, the moved ally receives its usual manual override window and Auto Battle is forced to replan immediately. The displaced ally gets another available destination.
- Range / drag preview marks a physically occupied cell red and a reassignable pending destination amber.

## Preserved

- One ally per legal grid cell.
- Current cells remain reserved until the ally physically arrives at its assigned destination.
- Melee pursuit uses a separate temporary row and does not overwrite the formation-cell reservation.
- Equipment-ready attack range, rounded ranged hit / preview geometry, enemy movement, skill logic, animation, and plugin load order.

## Validation

- Core JavaScript syntax compilation passed.
- Source checks confirm the manual drop handler still blocks actual occupancy but no longer hard-blocks pending Auto Battle reservations.
- Source checks confirm a manual takeover forces Auto Battle replanning, while previews visually distinguish the pending destination from a physically occupied cell.
- Actual RPG Maker MZ 1.8.0 Playtest has **not yet been performed for this change**. Test dragging onto a pending Auto Battle destination and confirm the displaced ally moves to another cell without overlapping anyone.
