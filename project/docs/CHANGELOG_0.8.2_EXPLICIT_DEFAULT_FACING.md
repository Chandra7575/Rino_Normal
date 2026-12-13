# Actor animation v0.8.2 — explicit normal facing

**Branch:** `feature/animation-standard-v1`  
**Target:** RPG Maker MZ 1.8.0  
**Base:** movement-facing v0.8.1

## Fix

- Fixed ally default orientation so Rino and Saren face left toward the enemy side at battle start.
- Added `defaultFacing: left` to both profiles.
- The runtime derives the initial flip from `sourceFacing !== defaultFacing`; an old saved Plugin Manager boolean can no longer force actors to face right.
- Backward horizontal movement still turns the animated artwork toward travel; forward movement restores the manifest-defined default.
- Attacks and skills restore `defaultFacing`.
- Kept the `allowMovementFlip` profile opt-out and legacy facing-state API properties.

## Non-changes

- No battle movement, attack timing, combat, projectile direction, actor pivot, sprite-sheet, shadow or UI changes.
- Plugin order is unchanged.

## Validation

- JavaScript syntax compilation passed.
- Manifest JSON parsing and explicit facing validation passed.
- Checked source-right / default-left profiles resolve to a horizontal flip for both current actors.
- RPG Maker MZ 1.8.0 visual playtest remains required.
