# Playtest — Arrow Rain Arrowhead Landing Dot

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Superseded by v0.3.15, which moves the landing dot inward and recalculates its position from bitmap height and sprite scale.

## Installation

Replace only plugin #10:

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.14 |

Keep Skill data, plugins #17 / #18, plugin order #1–#18 and Actor skill assignments unchanged.

## Arrowhead dot

- [ ] Force an Arrow Rain cast that produces at least one missed arrow.
- [ ] Confirm a small dot appears exactly at the arrowhead when the arrow lands.
- [ ] Confirm the dot follows the arrow's final angle for different landing directions.
- [ ] Confirm the dot is drawn above its own arrow and does not look like a dot floating beside the head.
- [ ] Confirm the dot is absent during flight.
- [ ] Confirm successful-hit arrows still disappear immediately and do not create a dot.

## Shadow and fade

- [ ] The v0.3.13 same-texture shadow remains subtle and directly behind the arrow.
- [ ] Arrow, shadow and dot remain visible together during the 1.0-second hold.
- [ ] All three fade together over 0.7 seconds.
- [ ] Dot and shadow are removed during projectile expiry and battle-scene cleanup.

## Regression checks

- [ ] Ten arrows still release 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- [ ] Scatter remains 1.0 live cell width; impact radius remains 26px.
- [ ] Continuous natural arc / tangent rotation and 39px boundary clearance remain unchanged.
- [ ] Target tracking / final-known-position behavior remains unchanged.
- [ ] Damage, popup, critical, Skill Chain, Mana and cooldown behavior remain unchanged.
- [ ] Break Arrow and normal Archer arrows remain unchanged.
- [ ] Plugin positions #1–#18 remain unchanged.

Record whether the dot appears precisely on the arrow tip without obscuring too much of the arrowhead.
