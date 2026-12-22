# Changelog — optional prototype battle FPS display

**Plugin:** `CC_Prototype.js` v0.9.9.95  
**Date:** 2026-12-22  
**Engine target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source syntax and focused configuration / overlay tests PASS; actual MZ playtest pending.

## Summary

Adds a small, optional FPS readout to the prototype battlefield. It is controlled by a standard ON/OFF setting in RPG Maker's Options menu and saved through the existing MZ ConfigManager integration. It is disabled by default.

## Behavior

- Adds **Show FPS** to Options, alongside the existing Battle Grid option.
- The setting uses ConfigManager key `ccBattleFps`, is serialized with normal MZ config data, and defaults to OFF when loading an older config without that key.
- The readout appears only inside `Scene_CCPrototype`; it does not add a meter to maps, the main menu, or native MZ battles.
- The small 70×22 badge sits at the upper-right edge immediately below the 54px top HUD, at an 8px right margin. It does not overlap the EXIT / Auto controls in the top HUD.
- Reads RPG Maker MZ's live smoothed `Graphics._fpsCounter.fps` measurement. The displayed value is rounded to a whole number.
- Redraws the badge only when the displayed value changes. The badge is not interactive and does not consume pointer input.
- Turning the option OFF hides the badge. Turning it ON creates / shows it on the next prototype battle update.
- The built-in MZ F2 FPS / milliseconds display remains unchanged and independent.

## Scope deliberately unchanged

- Battle simulation remains on its existing fixed 1/60-second update step.
- No movement, targeting, enemy AI, collision, damage, skill, projectile, animation, status, buff / debuff, or victory timing logic changes.
- Existing Battle Grid config and Options behavior remain intact.
- Plugin order #1–#18 is unchanged. Only plugin #1 is replaced.

## Validation

- JavaScript syntax parse: PASS.
- ConfigManager checks: default OFF, save serialization, config restore, and backward compatibility with config data that lacks the new setting: PASS.
- Options checks: option registration, ON/OFF status text, OK / left / right toggles, and existing Battle Grid option flow: PASS.
- Overlay checks: disabled state creates no sprite, reads the engine FPS counter, rounds the value, redraws only when the displayed integer changes, and hides / reappears when toggled: PASS.
- MZ 1280×720 mock placement: upper-right x=1202, y=58: PASS.
- Actual RPG Maker MZ 1.8.0 playtest: pending.

## Installation

Replace only plugin **#1 `CC_Prototype.js`** with v0.9.9.95. Keep the established plugin order #1–#18 and all other plugins, Plugin Manager parameters, database records, skill JSON, animation profiles, and assets unchanged.

See [the MZ playtest checklist](PLAYTEST_PROTOTYPE_FPS_OVERLAY_0.9.9.95.md).
