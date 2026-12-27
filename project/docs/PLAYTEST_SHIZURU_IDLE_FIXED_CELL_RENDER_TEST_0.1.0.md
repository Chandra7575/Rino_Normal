# Playtest — Shizuru fixed-cell idle alignment 0.1.1

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Build:** `CC_ActorAnimation.js` v0.9.1.15  
**Status:** <span>PASS — user confirmed the fixed-cell idle looks perfect.</span>

## Confirmed result

- [x] Shizuru's idle body remains visually aligned through repeated idle playback.
- [x] The left-right body slide is eliminated in the user's playtest.
- [x] The fixed-cell path retains the existing display scale and ground placement.
- [x] The user reports the result is perfect.

## Implemented scope

- [x] Preserve Shizuru's original 540×640 idle source cells without per-frame alpha trimming.
- [x] Use one constant center/bottom offset derived from the declared profile pivot.
- [x] Keep the existing compact/cropped renderer for Shizuru's other clips.
- [x] Keep Rino and Saren on the existing renderer.
- [x] Do not modify source PNGs or the animation profile manifest.

## Regression checks retained

- [ ] Shizuru run, attack, skills, damage, death, and result clips are rechecked after this permanent version update.
- [ ] Shizuru frame-14 normal-attack damage timing is rechecked.
- [ ] Rino and Saren are rechecked.

## Notes

The core issue is resolved and user-confirmed. The remaining unchecked items are broader regression checks, not conditions for accepting the Shizuru idle alignment fix.
