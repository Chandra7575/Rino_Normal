# Harden enemy target references

**Core:** CC_Prototype.js v0.9.7.9  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Feature-branch test candidate

## Fixed: repeated TypeError reading `player`

The previous empty-lane guard covered an empty ranked list, but the attack path still relied on a selected target object always containing a living player.

## Change

- Target candidates are filtered to valid player objects and finite distances.
- The selected target is normalized once into a validated `targetPlayer` reference.
- All attack, telegraph, and movement logic uses that validated reference rather than independently dereferencing `target.player`.
- If the player is missing, stale, dead, or has no valid grid cell for a telegraph, the enemy safely skips the attack and continues normal movement.
- Same-lane regular enemy targeting, SCOUT's straight-row threat, boss lane exceptions, and the v0.9.7.6 collision fix remain intact.

## Validation

- Updated core plugin passes JavaScript syntax compilation.
- Source audit confirms there are no unguarded attack-path dereferences of `target.player`.
- Static empty / stale-target checks pass. This is not a live MZ Playtest.
