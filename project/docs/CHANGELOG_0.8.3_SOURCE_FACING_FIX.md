# Actor animation v0.8.3 — correct source atlas facing

**Branch:** `feature/animation-standard-v1`  
**Target:** RPG Maker MZ 1.8.0  
**Base:** explicit-facing v0.8.2

## Fix

- Corrected the source direction metadata after inspecting the actual Rino and Saren idle / attack atlases.
- Both supplied atlases already face left: `sourceFacing: left`.
- Both actors' normal battle direction is left: `defaultFacing: left`.
- No horizontal mirroring is applied at battle start; backward movement to the right mirrors the artwork to face its direction of travel.
- Forward movement to the left restores the original source orientation.
- Attacks and skills restore the manifest-defined normal facing.
- Kept the fixed-pivot compensation and per-profile movement-flip option.

## Non-changes

- No atlas artwork or dimensions changed.
- No combat movement, target selection, attack cadence, projectile travel, shadow/UI layer or plugin order changed.

## Validation

- Reviewed the current source idle and attack atlases for both actors.
- JavaScript syntax compilation passed.
- Manifest JSON and source/default direction checks passed.
- RPG Maker MZ 1.8.0 visual playtest remains required.
