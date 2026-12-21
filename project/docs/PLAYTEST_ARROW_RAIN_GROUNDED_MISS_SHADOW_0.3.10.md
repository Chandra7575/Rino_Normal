# Playtest — Arrow Rain Grounded-Miss Shadow Position

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Superseded by v0.3.11; shadow moved farther down and oval orientation corrected.

## Installation

Replace only plugin #10:

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.10 |

Keep Skill data, plugins #17 / #18, plugin order #1–#18, and Actor skill assignments unchanged.

## Ground shadow position and appearance

- [ ] Force or find a test where Arrow Rain produces at least one missed arrow.
- [ ] Confirm the centre of each shadow sits 10 screen pixels below the arrow's landing coordinate (5px lower than v0.3.9).
- [ ] Confirm the shadow is visually beneath the grounded arrow, not overlapping its middle or appearing detached.
- [ ] Confirm the existing compact two-layer oval, subtle opacity, arrow-matched rotation, and behind-arrow draw order remain correct.
- [ ] Confirm no shadow appears during flight or after a successful hit.

## Hold, fade and cleanup

- [ ] Misses remain visible with their shadows throughout the 1.0-second ground hold.
- [ ] Arrow and shadow fade together over 0.7 seconds.
- [ ] Both are removed after the fade and on battle-scene cleanup.

## Regression checks

- [ ] Ten arrows still release 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- [ ] Scatter remains 1.0 live cell width; impact radius remains 26px.
- [ ] Continuous natural arc / tangent rotation and 39px boundary clearance remain unchanged.
- [ ] Target tracking / final-known-position behavior remains unchanged.
- [ ] Hit arrows still disappear immediately; damage, popup, critical, Skill Chain, Mana and cooldown behavior remain unchanged.
- [ ] Break Arrow and normal Archer arrows remain unchanged.
- [ ] Plugin positions #1–#18 remain unchanged.

Record whether the new 10px offset places the shadow correctly. The intended result is a subtle contact cue directly below the grounded arrow.
