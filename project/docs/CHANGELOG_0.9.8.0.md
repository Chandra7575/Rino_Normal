# Fully free enemy movement and 2D combat

**Core:** CC_Prototype.js v0.9.8.0  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Separate feature-branch experiment

## Backup

Before changing movement, the working v0.9.7.9 source was backed up unchanged at:

`backup/pre-free-enemy-movement-v0.9.7.9`

The experiment lives separately on `feature/free-enemy-movement`. Neither `main` nor the original `feature/unified-enemy-field` branch was modified.

## Changes

- Regular enemies now spawn at randomized Y positions throughout the full enemy field instead of three lane-centered spawn bands.
- Enemy target acquisition considers every living ally and ranks targets by continuous 2D distance.
- Enemy attacks, including ranged SCOUT attacks, use 2D attack radius rather than same-lane eligibility.
- Enemy movement continues to follow the selected ally's real Y coordinate.
- Allied basic attacks, manual focus, enemy-targeted skills, and ranged auto-battle firing-cell planning use 2D distance. Enemies between the three logical ally rows remain targetable.
- Auto Battle still assigns allies to the unchanged 3×3 formation; its cell scoring now evaluates enemy positions in 2D.
- Ally and enemy threat previews show 2D range areas.
- Boss footprints, boss priority for invading allies, and AoE telegraphs against the fixed allied grid remain unchanged.
- The v0.9.7.6 collision snapshot and stable separation logic are preserved.

## Validation

- All nine plugin files pass JavaScript syntax compilation.
- Source checks confirm enemy target acquisition is not restricted by allied lane and attack range is evaluated in 2D.
- Source checks confirm allied attacks and Auto Battle firing-cell plans also use 2D distance.
- This package is a plugin-source snapshot, not a complete runnable RPG Maker project. A visual Playtest in the user's local MZ 1.8.0 project is still required.
