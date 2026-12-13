# 0.9.9.36 — Animated ally pointer hitbox and Saren placement recovery

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js` v0.9.9.36  
**Animation add-on:** `CC_ActorAnimation.js` v0.8.8  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source update committed; in-editor validation pending.

## Reported regression

After the Saren neutral-offset experiment, the user reported that Saren appeared too high, seemed out of attack range, and could not be selected / dragged.

## Root cause

- The new profile set Saren's additional visual offsets to X = 0px / bottom = 0px. His previous compatibility placement used X = -20px / bottom = 90px.
- The visual artwork moved independently of the logical battlefield unit root; the combat engine continued to calculate range, targeting and collision from the original unit coordinates.
- The core's ally pointer hit test only checked a fixed rectangle around the logical root (minimum half-width 40px, half-height 40px). It did not consider the displayed animated sprite bounds, so clicks on visually displaced artwork could miss the unit.

## Correction

- Restored Saren's previous compatibility placement: X = -20px / bottom = 90px.
- Restored the sword-attack grounded reference frames [0, 1, 2, 3].
- Added `CC_ActorAnimation.containsPoint(unit, x, y)`, which checks the animated sprite's current displayed bounds.
- Updated the core ally-selection hit test to accept either the original battlefield-root hitbox or the visible animated-art bounds.
- The drag offset still uses the logical battlefield root, so grabbing Saren by her visible artwork preserves the correct pointer-to-root offset.

## Preserved behavior

- The actual battlefield root is unchanged.
- Attack range, melee reach, movement, targeting, collision footprints and formation cells still use the original core coordinates.
- Rino's profile offsets and animation alignment are unchanged.
- Plugin order, attack timing, skills, damage, death, projectiles and boss anti-bump movement are unchanged.

## Validation

- Source-level control-flow review confirms the new path only expands pointer hit testing; it does not feed artwork coordinates into combat calculations.
- JavaScript syntax checks and RPG Maker MZ 1.8.0 in-editor dragging / range playtests are pending after installation.
