# Actor animation 0.7.2 — Rino pivot placement correction

**Branch:** `feature/animation-standard-v1`  
**Target:** RPG Maker MZ 1.8.0

## Fix

- Removed the cell-bottom compatibility correction from the Rino pivot renderer.
- Rino's fixed shadow pivot at **(270, 380)** is now the actual positioning origin.
- The red base/shadow is mapped to the battlefield actor anchor plus Rino's existing **X = 0px / bottom = 35px** profile offset.
- Alpha trimming remains enabled. Each trimmed crop is measured relative to the same fixed pivot, so airborne poses move relative to the root without moving the root itself.
- Saren is unchanged: his default pivot is (270, 640), preserving his legacy cell-bottom crop math.
- Attack FPS, attack frame sequence, arrow release timing, scale presets, skills, damage/death/result timing, and plugin load order are unchanged.

## Validation

- JavaScript syntax and anchor-coordinate algebra checks passed.
- The previous code mapped Rino's shadow to `cardY + 35 - 260 × displayScale`, leaving it above the battlefield root. The corrected code maps it to `cardY + 35`.
- **Still requires RPG Maker MZ 1.8.0 playtest** to confirm the chosen (270, 380) artwork coordinate. Check idle, run, attack/projectile release, all three skills, damage, death and victory.
