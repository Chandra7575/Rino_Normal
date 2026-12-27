# Changelog — Shizuru Saint Heal popup receiver anchor and timing 0.8.3

**Date:** 2026-12-28  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Skill:** Saint Heal / native Skill 167 / Shizuru Actor 3 Slot 1

## Positioning issue

The delayed popup was using the standard `damagePopupPointFor()` path. That path reads `unit.sprite`, which is the compact party-card sprite. The custom battlefield character is rendered separately by `CC_ActorAnimation` through `unit._ccActorAnimation.art`. On animated Actors, the card sprite is not the correct visual anchor, so the popup can appear displaced from the receiving character.

## Fix

- `CC_Prototype.js` v0.9.9.125 adds `healPopupPointFor()`. It reads the current PIXI world bounds of the receiving Actor's custom animation artwork and positions the popup just above its visible top edge.
- The helper falls back to the animation sprite's own anchor / display bounds, then to the regular popup point for Actors without loaded custom artwork.
- Both the VFX-timed popup and its 120-tick fallback pass the resolved point through the existing `createDamagePopup()` captured-point parameter.
- Only Saint Heal popup placement changes. Other damage / skill popup positioning is unchanged.

## Earlier timing

- `CC_BattleVFX.js` v0.8.36 moves the popup from tick 78 to tick 72 of the existing 84-tick receiver `healRise`.
- Tick 72 is the first update after the delayed convergence sparkles have completed their 26-tick lifetime (starting at tick 46). This makes it six frames / 0.1 seconds earlier without overlapping the sparkles.
- The existing receiver and caster VFX frames, anchor, particle values, opacity, brightness and 84-tick VFX lifetime are unchanged.

## Preserved

HP recovery timing and amount, Effective ATK formula, Max-HP cap, target selection, Mana cost, cooldown, skill queue behavior, green HEAL popup style and the existing VFX preset JSON.

## Files changed

- `project/js/plugins/CC_Prototype.js`
- `project/js/plugins/CC_BattleVFX.js`
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/VERSION.txt`
- `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.2.md`
- `project/docs/CHANGELOG_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.3.md`
- `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.3.md`

## Source validation

Both modified plugins compile in V8. Source checks confirm the heal popup uses the receiver animation-art bounds when available, the point is passed through the existing popup API, and tick 72 follows the final convergence particle update. Actual RPG Maker MZ visual verification remains pending.
