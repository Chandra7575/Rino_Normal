# Playtest — Arrow Rain Arrowhead Dot Position

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** PASS — user confirmed all v0.3.15 checks in RPG Maker MZ 1.8.0 on 2026-12-22.

## Installation

Replace only plugin #10:

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.15 |

Keep Skill data, plugins #17 / #18, plugin order #1–#18 and Actor skill assignments unchanged.

## Dot position

- [x] Force an Arrow Rain cast that produces at least one missed arrow.
- [x] Confirmed by user in actual RPG Maker MZ 1.8.0 on 2026-12-22: the dot sits correctly on the arrow tip after the 4px inward adjustment.
- [x] Confirm its position follows the arrow at different final angles.
- [x] Confirm it remains visually centred on the head and does not drift when the arrow scale is applied.
- [x] Confirm its 1.65px radius and subtle dark slate appearance remain appropriate.
- [x] Confirm the dot is absent during flight and after successful hits.

## Shadow / timing

- [x] Confirm the v0.3.13 silhouette shadow remains unchanged.
- [x] Confirm dot, arrow and shadow remain visible together during the 1.0-second hold.
- [x] Confirm all fade together over 0.7 seconds.
- [x] Confirm dot and shadow are removed on expiry and battle-scene cleanup.

## Regression checks

- [x] Ten arrows still release 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- [x] Scatter remains 1.0 live cell width; impact radius remains 26px.
- [x] Continuous arc / tangent rotation and 39px boundary clearance remain unchanged.
- [x] Target tracking / final-known-position behavior remains unchanged.
- [x] Damage, popup, critical, Skill Chain, Mana and cooldown behavior remain unchanged.
- [x] Break Arrow and normal Archer arrows remain unchanged.
- [x] Plugin positions #1–#18 remain unchanged.

Record whether the dot now sits naturally on the arrowhead without appearing detached.
