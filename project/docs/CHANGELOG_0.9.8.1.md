# Narrow vertical melee reach

**Core:** CC_Prototype.js v0.9.8.1  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Separate feature-branch experiment

## Changes

- Melee allies retain their existing horizontal attack reach: Knight 180px and Warrior 185px.
- A melee attack now requires the enemy's visible body edge to be within 48px vertically of the ally. The enemy's footprint height is accounted for, so large enemies remain targetable across their actual body.
- Melee allies can still attack enemies at any X position within horizontal range, but no longer hit targets that are far above or below them.
- The melee range preview now appears as a narrow horizontal band instead of a large circular / vertical area.
- Ranged ally attacks keep the previous broad 2D distance behavior.
- Enemy target acquisition and enemy attacks are unchanged; enemies can still pursue and attack any living ally using continuous 2D distance.
- Manual melee focus and melee-targeted skills use the same vertical alignment check as basic attacks.
- Ally formation, free enemy movement, enemy collision handling, and plugin load order are unchanged.

## Validation

- All nine plugin JavaScript files pass syntax compilation.
- Static geometry checks cover melee alignment, rejection outside the 48px vertical tolerance, horizontal range limits, and unchanged ranged 2D distance.
- The v0.9.7.9 baseline remains preserved at `backup/pre-free-enemy-movement-v0.9.7.9`.
- The experiment remains isolated to `feature/free-enemy-movement`; neither `main` nor `feature/unified-enemy-field` is changed.
- This repository is a plugin-source snapshot, not a complete runnable RPG Maker project. A local visual Playtest in RPG Maker MZ 1.8.0 is still needed to confirm the feel of melee pursuit and the range overlay.
