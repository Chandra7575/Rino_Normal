# Saren / Actor 2 — replacement-atlas pivot validation

Branch: `checkpoint/0.9.9.35`  
Core plugin: `CC_Prototype.js v0.9.9.37` (unchanged)  
Animation add-on: `CC_ActorAnimation.js v0.9.1.1` (unchanged)  
Manifest: `CC_AnimationProfiles.json`, schema v2  
Engine target: RPG Maker MZ 1.8.0  
Status: Source / manifest update committed; visual MZ playtest required.

## Atlas review

Reviewed the latest nine Saren / Actor 2 atlas sheets in `img/actor-animations/actor_02/`. The current replacement set retains a consistent ground/shadow reference at approximately source-cell coordinate **(270, 380)** inside each 540×640 frame.

## Calibration

- Fixed anchor type: `ground`.
- Normalized pivot: `(0.5, 0.59375)`.
- Source-cell pivot: `(270, 380)`.
- Existing art offset retained: X = -20px, bottom = 30px.
- Grounding changed to `perFrame` for idle, walk, attack, skill, damage, death and result.
- `frameArtOffsetYByState` remains empty; no per-frame corrections were added.
- Existing source/display facing, animation frame mappings and playback FPS remain unchanged.

The pivot coordinates were retained because the replacement sheets still place the ground/shadow contact around the same source-cell location. Per-frame grounding is now used throughout the profile so each action preserves its authored vertical relationship to that fixed pivot, rather than using the idle crop's bottom reference for non-idle clips.

## Scope and validation

- Only `CC_AnimationProfiles.json` and documentation changed.
- `CC_ActorAnimation.js v0.9.1.1`, core plugins, all nine Saren PNGs, Rino assets and combat logic are unchanged.
- JSON schema remains v2.
- The Saren pivot and grounding configuration must still be checked visually in the actual RPG Maker MZ 1.8.0 Playtest. In particular, inspect idle/run contact, the full attack sequence, all three skills, damage, death and victory.
- The previously confirmed v0.9.1.1 lag fix remains the performance baseline; no cache or plugin runtime changes are part of this calibration.
