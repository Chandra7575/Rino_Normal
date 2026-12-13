# Changelog — v0.9.9.10

## Three-second manual Auto Battle override

- Manual placement while Auto Battle is ON now protects that ally's chosen cell for exactly 3 seconds instead of 4.
- Each successful manual placement resets only that ally's timer.
- When one or more manual override timers reach zero, Auto Battle sets a forced replan immediately on that update. It does not wait for the regular 1.25-second plan interval or for other allies to stop moving. A small floating-point tolerance keeps the handoff on the intended 180th 60Hz update.
- Expired allies are no longer classified as fixed players, so the normal ranged / melee formation planner may choose their next position and resume automatic combat positioning.
- The status line briefly reports which ally or allies have returned to Auto control.

## Unique-cell protection preserved

- The v0.9.9.9 per-frame destination integrity guard remains in place.
- Expiring manual overrides release the ally back into normal planning, but its new destination must still be unique and cannot be another ally's current formation cell.
- Manual overrides that have not expired and active manual focus orders retain their reservation priority.
- Existing AoE evacuation and melee pursuit reservation behavior is unchanged.

## Validation

- JavaScript syntax check passed.
- Targeted simulation verifies 3-second expiry, forced replan on the expiry frame while another ally is still moving, movement beginning on that frame, and unique destinations after Auto control resumes.
- User confirmed that v0.9.9.10 works in the actual RPG Maker MZ 1.8.0 project, including the three-second manual override and preserved unique-cell behavior.
