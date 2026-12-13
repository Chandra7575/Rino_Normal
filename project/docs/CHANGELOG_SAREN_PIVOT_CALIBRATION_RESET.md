# Saren pivot calibration baseline reset

**Branch:** `checkpoint/0.9.9.35`  
**Scope:** Actor 2 / KNIGHT / Saren visual alignment only  
**Engine target:** RPG Maker MZ 1.8.0  
**Animation plugin:** `CC_ActorAnimation.js` v0.8.7

## Configuration reset

- Saren's profile now explicitly sets visual offsets to X = 0px and bottom = 0px. This overrides the shared `-20px / +90px` art-offset defaults without changing those defaults for other profiles.
- Saren's `attackGroundReferenceFrames` is now an empty list. The plugin no longer calculates a separate median grounded baseline from sword-attack frames 0–3.
- The first visible idle-frame bottom anchor is therefore used for Saren's normal sword attack, as well as his other non-idle actions.
- Saren's fixed ground anchor remains at normalized coordinate (0.5, 1.0). Atlas dimensions, frame order, playback rates, facing metadata, display bounds and frame-level artwork are unchanged.

## Preserved behavior

- Rino's profile and per-frame bottom-anchor compensation are unchanged.
- Shared art-offset defaults remain X = -20px / bottom = 90px.
- No battle logic, targeting, collision, attack timing, skill behavior, damage, projectile behavior or plugin load order is changed.

## Validation status

This is a settings reset for the next Saren pivot-alignment playtest. The neutral baseline is included in `CC_ActorAnimation.js` v0.8.7 and `CC_AnimationProfiles.json`; visual placement still requires confirmation in RPG Maker MZ 1.8.0.


## Superseded by the follow-up drag / placement fix

The neutral `0 / 0` visual offset was not suitable for the replaced Saren sheet: it separated visible artwork from the logical battlefield root and exposed the core's root-only pointer hitbox. The follow-up restores Saren's previous X = -20px / bottom = 90px placement and attack reference frames 0–3. Core v0.9.9.36 and animation add-on v0.8.8 extend ally pointer hits to the displayed animation-art bounds. See `CHANGELOG_0.9.9.36.md`.
