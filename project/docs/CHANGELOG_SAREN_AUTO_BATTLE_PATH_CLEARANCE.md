# Saren Auto Battle all-enemy path clearance — v0.9.9.46

## Problem

The v0.9.9.45 bypass checked only the assigned target enemy and assumed that Saren crossed it in one horizontal direction. Auto Battle could still take a direct route through another enemy, or miss a reverse-direction crossing.

## Changes

- Check the complete proposed Auto Battle movement segment against expanded visible-body rectangles for every active enemy.
- Select the nearest intersecting enemy footprint as the current blocker.
- Route vertically beyond that enemy's expanded body, cross horizontally on the clear lane, then continue toward the final destination.
- Re-check the remaining movement segment every frame so another enemy farther along the route is handled in turn.
- Hold position if no safe vertical bypass corridor is available.
- Retain the v0.9.9.44 front-edge destination guard. Manual focus and other melee roles are unchanged.

## Validation

- JavaScript syntax compilation passed.
- Headless tests use the extracted route and Auto Battle methods; test cases include the assigned target, a different enemy blocking the route, reverse-direction crossing, a moving blocker, and no available bypass lane.
- This is not an RPG Maker MZ runtime test. Playtesting in MZ 1.8.0 is pending.
