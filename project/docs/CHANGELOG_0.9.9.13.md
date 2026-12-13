# Development candidate — v0.9.9.13

**Base:** user-confirmed 0.9.9.10, extended by candidate 0.9.9.12  
**Previous candidate:** 0.9.9.12  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

> This is still a development candidate. The latest user-confirmed in-editor checkpoint remains 0.9.9.10. The scale correction passes source syntax checks, but visual playback must still be verified in the user's RPG Maker MZ 1.8.0 project.

## Rino animation size consistency

The optional `CC_ActorAnimation.js` plug-in is now v0.4.1.

- Removed independent per-frame auto-fitting, which caused narrow poses to be enlarged and wider poses to be reduced.
- The first successfully loaded animation atlas (normally idle) establishes one pixels-to-screen scale using the largest visible frame bounds in that sheet.
- The same scale is reused for every frame in every action atlas: idle, run, normal attack, skill 1, skill 2, skill 3, damage, and death.
- Compact atlas cells retain the scaled dimensions of the original 540×640 source cell. This leaves room for extended poses without clipping them to the reference pose's visible bounds.
- Each frame is still alpha-cropped for texture efficiency. Its original center-bottom anchor compensation is calculated with the shared scale, preserving the established battlefield anchor.
- All 30 cells remain enabled for the full action sheets; death still plays cells 0–13 and holds cell 13.
- Horizontal flipping, serial source-atlas loading, shared compact-atlas caching, and the shared backdrop bitmap are retained.

## Validation

- `CC_ActorAnimation.js` passes JavaScript source syntax compilation.
- Source checks confirm the per-frame scale calculation is removed, one shared scale is used by all compact atlases, and compact frame selection uses the stored cell dimensions.
- The eight stable core plugins and their load order are unchanged.
- This is not a live RPG Maker MZ 1.8.0 Playtest. Verify that Rino remains the same apparent size when switching between idle, run, attack, all three skills, damage, and death. Also check that wide poses are not clipped and the original battlefield anchor remains stable.
