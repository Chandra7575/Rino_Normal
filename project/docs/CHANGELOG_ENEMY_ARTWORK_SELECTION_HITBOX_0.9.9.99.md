# Changelog — enemy artwork-aware selection hitbox

**Plugin:** `CC_Prototype.js` v0.9.9.99  
**Date:** 2026-12-24  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source structure guards PASS; JavaScript syntax validation and actual MZ playtest pending.

## Summary

Fixes enemy pointer / touch selection when DatabaseBridge renders the real RPG Maker enemy battler as a separate Sprite from the transparent tactical anchor.

Previously, enemy selection used only the tactical anchor's scaled 112×74 Sprite bounds. The separate battler artwork could extend above, below or to the sides of that smaller area, leaving visible parts of an enemy difficult or impossible to select.

## Implementation

- Adds `enemySelectionHitbox(enemy)` to calculate a world-space selection rectangle from Sprite geometry.
- Includes the tactical anchor rectangle so the enemy remains selectable when database graphics are disabled, missing or still loading.
- Includes the separate `_ccDatabaseBattlerSprite` rectangle when its bitmap is loaded.
- Uses each Sprite's actual bitmap width / height, absolute scale and anchor point.
- Unions the two rectangles so the entire tactical anchor and rendered battler-art rectangle are selectable.
- Routes the existing reverse enemy-order pointer selection through this helper. Existing selection ordering is preserved.

The art selection rectangle is a predictable bitmap rectangle, not a pixel-perfect alpha test. Transparent padding inside a battler image can therefore remain clickable.

## Scope deliberately unchanged

- Enemy-versus-enemy and enemy-versus-ally physical body collision.
- Enemy spawn corridor, entry movement and wave scheduling.
- Enemy movement, melee pursuit and target selection.
- Attack range, projectile collision, damage, status effects and battle results.
- Ally selection / drag priority, skill queue behavior and plugin order.
- Database Bridge rendering scale, artwork placement and HP plates.

This release fixes only the pointer / touch selection hitbox. Physical body collider unification and spawn-entry collision protection remain separate follow-up fixes.

## Source checks

- [x] Plugin description and release header both report v0.9.9.99.
- [x] Enemy pointer selection calls the shared `enemySelectionHitbox` helper.
- [x] The former anchor-only half-width / half-height pointer test is removed.
- [x] The helper includes the tactical anchor and the loaded DatabaseBridge artwork.
- [ ] JavaScript syntax validation.
- [ ] RPG Maker MZ 1.8.0 visual and pointer / touch playtest.

## Installation

Replace only plugin **#1 `CC_Prototype.js`** with v0.9.9.99. Keep plugin positions #2–#20, Plugin Manager parameters, database records, assets and all other files unchanged.

See [the MZ playtest checklist](PLAYTEST_ENEMY_ARTWORK_SELECTION_HITBOX_0.9.9.99.md).
