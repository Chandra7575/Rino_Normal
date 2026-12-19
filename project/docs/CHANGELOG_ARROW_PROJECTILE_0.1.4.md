# Archer critical-passive source context — CC_ArrowProjectile v0.1.4

**Plugin:** `CC_ArrowProjectile.js` v0.1.4  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Syntax and source-path checks passed; actual MZ Playtest pending.

Rino's arrow now preserves its originating Actor context until impact. Both projectile hit paths temporarily set the critical plugin's current attacker to the projectile owner while calling the existing `damageEnemy` pipeline, then restore the previous context.

This keeps the actual damage event at arrow impact and allows CRIT RATE / CRIT DAMAGE ranks to apply to the correct ARCHER. Frame-20 release timing, projectile travel, target validation, asset, target following, damage popup, enemy defeat and mana reward behavior are unchanged.

Install as optional plugin #10, after Actor Animation when that add-on is enabled. The plugin order is otherwise unchanged.
