# CC_ActorAnimation.js v0.8.7 — Saren pivot-calibration baseline

**Branch:** `checkpoint/0.9.9.35`  
**Engine target:** RPG Maker MZ 1.8.0  
**Core checkpoint:** `CC_Prototype.js` v0.9.9.35

## Version identification

- Plugin Manager description now reports `v0.8.7`.
- The plugin help header, runtime version property and startup console message also report `0.8.7`.
- The core battle plugin remains at v0.9.9.35; this is an animation add-on version bump only.

## Saren calibration profile

- Explicit visual offsets: X = 0px, bottom = 0px.
- `attackGroundReferenceFrames`: empty.
- Sword attack and all other non-idle states use the first visible idle frame as their vertical reference.
- Saren's ground pivot, atlas data, display bounds, playback rates and facing behavior remain unchanged.

## Preserved behavior

- Rino's profile and animation behavior are unchanged.
- Shared profile art-offset defaults remain unchanged.
- Battle logic, targeting, movement, collision, attack timing, skill behavior, damage and projectile handling are unchanged.

## Test status

The files are ready for installation and version verification in RPG Maker MZ 1.8.0. The in-editor visual alignment test is still pending.
