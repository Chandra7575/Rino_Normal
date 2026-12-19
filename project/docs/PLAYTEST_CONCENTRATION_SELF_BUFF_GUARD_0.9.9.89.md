# Playtest — Concentration Self-Buff Guard v0.9.9.89

**Target:** RPG Maker MZ 1.8.0  
**Plugin:** `CC_Prototype.js v0.9.9.89`  
**Plugin order:** unchanged (#1–#18)

## Install

Replace only `project/js/plugins/CC_Prototype.js`. Keep the current Actor Skill Execution / Skill Kit / Battle Skill Definitions files and local database unchanged for this first validation.

## Concentration checks

1. Use Reid / Actor 1 Slot 2 (Concentration).
2. Confirm the skill applies Physical ATK Up and Physical Crit Rate Up to Reid.
3. Confirm no enemy HP changes and no enemy damage popup appears.
4. Confirm Mana decreases by 1 and the 8-second cooldown begins.
5. If the skill is rejected, check the Concentration diagnostic; it must not damage an enemy.
6. Test with Auto Battle both enabled and disabled.

## Regression checks

1. Break Arrow (Slot 1) still deals damage to one valid in-range target exactly once.
2. Arrow Rain (Slot 3) still damages all valid enemies in front strike range exactly once each.
3. A malformed / wrong-target Concentration definition fails closed without spending Mana or starting cooldown.
4. Queue/FIFO layout and post-attack priority remain unchanged.
5. Plugin order remains unchanged.

Actual RPG Maker MZ 1.8.0 results remain pending until tested in the user's project.
