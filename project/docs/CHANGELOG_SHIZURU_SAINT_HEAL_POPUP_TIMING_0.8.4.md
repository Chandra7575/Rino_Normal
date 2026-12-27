# Changelog — Shizuru Saint Heal popup vertical position 0.8.4

**Date:** 2026-12-28  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0  
**Skill:** Saint Heal / Skill 167 / Shizuru Slot 1

## Adjustment

The 0.8.3 popup point used the visible custom-art top edge minus 8px. Because the popup sprite is bottom-anchored and its 58px bitmap extends upward from that point, the result placed the HEAL text too far above the character.

- `CC_Prototype.js` v0.9.9.126 now sets the popup point to 28px inside the visible custom-art top bound.
- This moves the anchor 36px downward compared with v0.9.9.125.
- The same offset applies to PIXI world-bounds and sprite-local fallback calculations.
- The popup remains horizontally centered and follows the receiver's visible animated artwork.
- The change is limited to the Saint Heal popup helper; ordinary damage popups are unaffected.

## Preserved

Tick 72 release timing, receiver/caster VFX, 84-tick VFX lifetime, sparkle timing, brightness, HP recovery, heal amount, Mana, cooldown, target selection and popup style are unchanged.

## Source validation

The modified core plugin passes V8 syntax compilation. Actual MZ visual verification remains pending.
