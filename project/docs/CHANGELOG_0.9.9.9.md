# Changelog — v0.9.9.9

## Fixed: Auto Battle destination integrity

- Added a final reservation integrity check immediately before Auto Battle movement on every frame.
- The check runs after the main formation planner and AoE evacuation, covering both assignment paths.
- It treats each ally's committed legal `row` / `col` as an occupied formation cell, even while a melee ally's sprite is pursuing an enemy outside the allied grid.
- Accepted destinations are reserved in deterministic priority order. Duplicate destinations and targets that collide with another ally's current cell are reassigned.
- Existing duplicate current-cell claims are detected. The first deterministic owner retains priority; a non-locked duplicate is redirected to a unique available cell and its conflicting melee pursuit is cleared so its logical cell can be repaired on arrival.
- Manual drag overrides and active manual focus orders keep priority and their destinations are reserved before automated assignments.
- The guard is limited to the 3x3 formation and current ally count; it does not add image work or per-frame UI redraws.

## Preserved behavior

- Manual movement can still take over a cell that is only another ally's pending Auto Battle destination.
- AoE evacuation still uses the committed legal cells, not the visual position of pursuing sprites.
- The normal planner still reserves both current and pending cells through movement.
- Plugin load order is unchanged. Target engine remains RPG Maker MZ 1.8.0 at 1280x720.

## Validation

- JavaScript syntax check passed.
- Targeted simulations passed for duplicate destinations, duplicate current-cell claims with an ally in melee pursuit, target/current-cell collisions, and manual-override priority.
- Actual RPG Maker MZ 1.8.0 Playtest is still required; this release has not yet been tested in the user's MZ installation.
