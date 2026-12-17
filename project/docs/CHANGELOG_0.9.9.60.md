# Saren rendered enemy-battler ground alignment — v0.9.9.60

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.60`  
**Core commit:** `c60eca26f3e5823a738cf6f3c5042c9b62d58d1e`  
**Core blob SHA:** `50aef1a2b4eb8bfa6ec4c24e110215b8394226d9`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source fix committed; actual MZ 1.8.0 Playtest still required.

## Confirmed integration mismatch

`CC_DatabaseBridge.js` creates a transparent `enemy.sprite` hit-anchor (112×74) and renders the actual RPG Maker enemy battler separately as `enemy._ccDatabaseBattlerSprite`.

The v0.9.9.59 `warriorEnemyVisualHalfHeight()` helper measured `enemy.sprite.bitmap.height`. With DatabaseBridge enabled, this measured the placeholder instead of the actual enemy artwork. It also assumed the artwork's bottom was exactly half its scaled bitmap height below the enemy root, ignoring the separate artwork sprite's actual Y position and anchor.

This made the ground-alignment target inconsistent with the visible enemy artwork.

## Changes

- Replaced `warriorEnemyVisualHalfHeight()` with `warriorEnemyVisualBottomOffset()`.
- When DatabaseBridge artwork is available, calculate its rendered bottom from:
  - `enemy._ccDatabaseBattlerSprite.y`
  - the actual battler bitmap height
  - the sprite's vertical scale
  - the sprite's vertical anchor
  - the enemy's logical root Y
- Saren's ground-pivot pursuit target now aligns to that rendered bottom.
- Enemies pursuing a ground-pivot WARRIOR use the same rendered-bottom offset when calculating their vertical target.
- Retained the previous `enemy.sprite` bitmap / scale / anchor calculation as a fallback when DatabaseBridge artwork is unavailable or its bitmap is still loading.
- No changes to pursuit target selection, waypoint routing, swept collision checks, attack cadence, enemy collision separation, animation profiles, animation assets, or plugin order.

## Validation

- The updated JavaScript passed syntax compilation without executing the plugin.
- Static source checks confirm both ground-alignment call sites use the new bottom-offset helper.
- The new helper prioritizes `_ccDatabaseBattlerSprite` and retains the old hit-anchor path only as a fallback.
- No RPG Maker MZ runtime was available for an in-editor test. Actual MZ 1.8.0 Playtest is still required to confirm the visual alignment.

## Playtest

1. Replace only `project/js/plugins/CC_Prototype.js` with v0.9.9.60. Keep the existing plugin order, `CC_DatabaseBridge.js`, `CC_ActorAnimation.js`, profiles and animation assets unchanged.
2. Test Saren pursuing a normal enemy with Auto Battle.
3. Repeat with manual focus on the same enemy.
4. Compare Saren's feet / ground line with the visible enemy battler bottom during idle, running and attack.
5. Test an enemy moving vertically while approaching Saren, and repeat with a boss to ensure the shared rendered-bottom calculation does not break boss positioning.
6. Confirm Saren still attacks only after reaching her stationary, front-side attack position and that enemy collisions remain stable.

## Restore point

The exact v0.9.9.59 core is preserved as `project/backups/CC_Prototype_v0.9.9.59.js` (blob SHA `3033680d9dc0ab0784fe1fd1f13cef9652530652`; backup commit `2d10ca9fc9fa7e299c23deaddffb33812f427dda`).
