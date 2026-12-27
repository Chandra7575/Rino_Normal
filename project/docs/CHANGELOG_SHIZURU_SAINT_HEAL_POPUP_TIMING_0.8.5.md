# Changelog — Saint Heal popup current-frame visible bounds 0.8.5

**Date:** 2026-12-28  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0  
**Skill:** Saint Heal / Skill 167 / Shizuru Slot 1

## Adjustment

The previous popup helper used PIXI `art.getBounds()`, which returns the full animation-cell rectangle. Rino / Saren use alpha-cropped frames placed inside a uniform cell; Shizuru's fixed-cell renderer retains the full source cell. The top of that cell is not guaranteed to be the top of the visible character.

- `CC_ActorAnimation.js` v0.9.1.17 retains the current frame's visible rectangle in compact-atlas metadata.
- Cropped frames use the exact destination rectangle used when drawing the cropped pose.
- Shizuru's fixed-cell frames map source alpha-bounds into the compact cell without changing their existing pivot or rendering path.
- `visibleArtBoundsForUnit()` transforms the current frame rectangle into scene coordinates, accounting for sprite anchor, scale and horizontal facing flip.
- `CC_Prototype.js` v0.9.9.127 places the popup at the horizontal center and 28px inside the returned visible top edge.
- Existing PIXI full-cell / sprite-local positioning remains as a compatibility fallback when frame metadata is unavailable.

## Preserved

Tick 72 release timing, 84-tick `healRise`, convergence sparkles, 120-tick fallback, receiver / caster VFX, popup style / animation / lifetime, HP recovery, heal amount, target selection, Mana and cooldown are unchanged. Normal damage popup positioning is unchanged.

## Validation

Both modified JavaScript plugins pass V8 syntax compilation.

**MZ playtest confirmation — 2026-12-28:** The user confirmed that every item in the dedicated playtest checklist passed in RPG Maker MZ 1.8.0. This includes plugin setup, Rino / Saren / Shizuru visible-art positioning, horizontal centering, movement and frame transitions, tick-72 release and 120-tick fallback timing, healing behavior, popup presentation, ordinary damage popups, and console regression checks. See the completed [playtest checklist](PLAYTEST_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.5.md).
