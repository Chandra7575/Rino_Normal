# Changelog — v0.9.9.8

## Fixed: unique ally cells during AoE evacuation

- AoE danger detection still checks the ally's current visual position so the warning follows the actual on-screen combat position.
- Evacuation occupancy and movement scoring now use the ally's committed legal formation `row` / `col` instead of `playerGridCell()`.
- This distinction is important for melee allies: they can pursue enemies outside the allied grid while retaining a legal formation-cell reservation. Their visual X coordinate can be closest to the grid's edge column, which is not the cell they own.
- All living allies' committed cells are reserved before evacuation assignments begin.
- Non-evacuating allies' pending destinations are also reserved.
- Evacuating allies are processed in role priority order; each chosen safe destination is reserved immediately before the next ally is evaluated.
- A candidate that belongs to another ally's current cell is rejected. If a duplicate current-cell claim already exists, the unit being evacuated must move to a genuinely free cell.

## Preserved behavior

- Manual movement can still take over a cell that is only another ally's pending Auto Battle destination.
- A cell currently occupied by another ally remains unavailable for manual placement.
- The main Auto Battle planner continues to reserve both current and pending destinations.
- Melee combat pursuit remains separate from the legal formation reservation.
- Plugin load order is unchanged; RPG Maker MZ 1.8.0 and 1280x720 remain the target baseline.

## Validation

- Source change and targeted reservation-path review completed.
- Actual RPG Maker MZ 1.8.0 Playtest is still required; this release has not been user-tested in MZ yet.
