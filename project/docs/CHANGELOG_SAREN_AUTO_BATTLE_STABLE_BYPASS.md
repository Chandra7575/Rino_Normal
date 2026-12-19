# Saren Auto Battle stable-side bypass — v0.9.9.47

## Reported behavior

The user tested v0.9.9.46 and reported that the problem was not fixed: Saren could still move around an enemy in a circle.

## Root cause found in v0.9.9.46

The route helper stored an absolute bypass Y coordinate, then validated it against the current enemy footprint every frame. Because enemies move vertically during the same battle update cycle, the saved coordinate became stale and the helper repeatedly selected a new candidate. The nearest-side comparison could then alternate above and below the blocker. In addition, ally collision resolution runs after Auto Battle movement, so the next route calculation starts from a position that may have been corrected after the previous waypoint step.

## Changes in v0.9.9.47

- Store the selected bypass side (above or below) for the active blocker, rather than treating an absolute Y coordinate as route identity.
- Derive the current bypass Y from the saved side and the blocker’s current footprint. Enemy movement no longer causes the side to be reselected.
- Cross only to the nearest edge beyond the current blocker, then inspect the remaining route again. Multiple blockers are cleared sequentially instead of requiring one horizontal lane to be clear all the way to the final destination.
- Keep the saved side while a temporary obstruction blocks the route; hold position instead of switching sides and circling.
- Clear the added route state when the automatic pursuit target changes or is lost. Manual focus movement and non-Warrior movement remain unchanged.

## Validation performed

- Full CC_Prototype.js JavaScript syntax compilation passed.
- Targeted headless tests passed for a vertically moving blocker with post-movement position nudges, reverse-direction crossing, two blockers cleared sequentially, no legal bypass corridor, and stale blocker-state cleanup.
- These are code-level/headless tests, not an RPG Maker MZ runtime test. The candidate still requires playtesting in the user's MZ 1.8.0 project.
