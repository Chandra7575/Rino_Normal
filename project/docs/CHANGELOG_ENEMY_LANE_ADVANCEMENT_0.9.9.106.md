# Changelog — Chain Chronicle-style enemy lane advancement v0.9.9.106

**Plugin:** `CC_Prototype.js` v0.9.9.106  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Design change

Enemy navigation is now objective-driven rather than Actor-driven. Ordinary enemies advance toward the player's base along their assigned marching lane. Actors are combat targets, not navigation destinations or movement obstacles.

## Changes

- Record each enemy's initial continuous-field Y position as `marchLaneY`.
- Normal enemy navigation returns toward `marchLaneY`; it no longer uses a selected Actor's Y coordinate.
- Acquire an Actor only when the Actor is currently inside the enemy's valid attack range. Ranged enemies additionally require a clear line of fire through enemy body footprints.
- Keep target priority and same-tier target hysteresis for Actors who are actually attackable. Clear the target when it leaves valid attack range; the enemy resumes forward movement.
- Remove Actor-specific movement collision and persistent Actor bypass routes. An Actor standing in the enemy's path no longer diverts or blocks ordinary enemy movement.
- Preserve enemy-to-enemy ground-footprint collision, stable passing lanes, persistent enemy bypass routes and forward-only movement.
- After an enemy blocker is passed, steer back toward the original marching lane.
- Preserve explicit lane-change transitions. When a configured lane change completes, its destination becomes the new marching lane.
- Keep ranged line-of-fire obstruction checks against other living enemies.

## Optimization

- Replace the separate ranged clear-target pre-scan plus target-selection scan with one candidate pass that checks current attack eligibility.
- Return the selected target directly instead of allocating a per-enemy result wrapper; reuse the already calculated body-gap distance for melee range checks; remove unused Actor frame-position and ground-offset maps from the enemy movement update.
- Reuse the existing enemy array as the movement-obstacle source rather than allocating a filtered enemy-plus-Actor array for every enemy update.
- Replace selected per-candidate array callbacks in collision checks with direct loops and early exits.
- Remove Actor obstacle scans and Actor bypass-lane calculations from the enemy movement update.
- Do not add spatial indexing or a new navigation subsystem before profiling establishes a need. Preserve deterministic routing and keep the current solver as the baseline for measured optimization.

## Scope deliberately unchanged

- Actor movement, formation planning, Auto Battle, manual movement and ally collision handling.
- Enemy spawn warnings, wave scheduling, same-lane entry queue and boss scheduling.
- Enemy attack range, damage, target priority among attackable Actors, telegraphs, damage effects and base-breach rules.
- Ranged shot-path collision geometry.
- Plugin order, database records, assets and save-data format.

## Source verification

- [x] Full plugin source parses successfully.
- [x] Normal movement destination reads `marchLaneY`, not a target Actor position.
- [x] Target selector rejects Actors outside valid attack range and ranged targets without a clear shot.
- [x] Actor-specific movement blocker helpers and state are removed.
- [x] Movement obstacle source is enemy-only.
- [x] March lane is updated after an explicit lane transition completes.
- [ ] Actual RPG Maker MZ 1.8.0 playtest remains pending.

See [the MZ playtest checklist](PLAYTEST_ENEMY_LANE_ADVANCEMENT_0.9.9.106.md).
