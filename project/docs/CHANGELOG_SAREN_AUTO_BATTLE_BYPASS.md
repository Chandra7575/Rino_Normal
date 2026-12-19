# Saren Auto Battle enemy-body bypass — v0.9.9.45

## Problem

The v0.9.9.44 guard constrained Saren's final Auto Battle destination to the enemy's base-facing side. It did not constrain the route taken to reach that destination. If Auto Battle started Saren behind or inside an enemy footprint (for example after ally-collision displacement), straight-line movement could still cross the enemy's visible body.

## Changes

- Add an Auto Battle-only Warrior pursuit waypoint helper.
- When the path to the front-side destination crosses the enemy's expanded vertical body band, move vertically beyond the enemy footprint first.
- Once clear, move horizontally past the enemy's front edge, then return to the intended attack lane / target point.
- Re-evaluate bypass height as the enemy changes vertical position.
- Hold if neither upper nor lower bypass lane fits inside the battlefield.
- Clear the temporary route when the assigned enemy changes or becomes inactive.
- Manual focus and non-Warrior movement are unchanged. Retain the v0.9.9.44 final front-edge X guard.

## Validation

- JavaScript syntax compilation passed.
- Headless tests exercise the extracted Auto Battle movement method and route helper, including a behind-enemy start, moving target, bypass clearance, no-available-bypass hold, and a regression case for a Warrior already on the correct side.
- This is not an RPG Maker MZ runtime test. Playtesting in MZ 1.8.0 is pending.
