# Changelog — Shizuru Sacred Punish forward offset 0.1.2

**Date:** 2026-12-30  
**Branch:** `feature/shizuru-sacred-punish-ultimate`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** JSON / source configuration check pass; MZ visual test pending

## Change

- Increased Shizuru's `skillArtOffsetXBySlot["3"]` from +24px to **+100px forward** in `CC_AnimationProfiles.json`.
- The offset remains active only while Shizuru's Sacred Punish / Slot 3 artwork is playing. It follows the artwork's current facing direction.
- No JavaScript plugin update is required; `CC_ActorAnimation.js` v0.9.1.18 already supports the setting.

## Preserved behavior

- Sacred Punish damage / impact remains on visible frame 8.
- Personal barrier gameplay effect remains in the ordered frame-8 group; the persistent golden shell still appears on visible frame 18.
- Logical battlefield root, movement, collision, target selection, damage popup anchors, other skills / animation states, other Actors and battle calculations are unchanged.
- Mana cost 2, cooldown 20 seconds, 2.20× Effective ATK damage, 12% Max HP personal barrier and 10-second barrier duration remain unchanged.

## Installation

For an existing 0.1.1 installation, replace only `data/CC_AnimationProfiles.json` with the current branch copy. No plugin order, plugin parameter, image asset or other data file changes are required.

## Validation boundary

The updated JSON parses and the Shizuru Slot 3 profile value is verified as +100. Actual MZ positioning and regression remain pending.
