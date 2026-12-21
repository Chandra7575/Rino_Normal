# Playtest — Arrow Rain Arrow-Silhouette Ground Shadow

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Superseded by v0.3.14, which adds a landing dot at the calculated arrowhead position.

## Installation

Replace only plugin #10:

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.13 |

Keep Skill data, plugins #17 / #18, plugin order #1–#18, and Actor skill assignments unchanged.

## Grounded appearance

- [ ] Force or find an Arrow Rain cast that produces at least one missed arrow.
- [ ] Confirm the shadow matches the full arrow silhouette (head, shaft and fletching) without visible detached shapes.
- [ ] Confirm it sits just 2px right and 3px down-screen from the arrow.
- [ ] Confirm the shadow is subtle, with no thick outline or double-image appearance.
- [ ] Confirm it is drawn behind the arrow and matches its exact landing angle.
- [ ] Confirm no shadow appears during flight or after successful hits.
- [ ] Confirm the arrow stops at touchdown without a bounce, dip or twitch.

## Hold, fade and cleanup

- [ ] Missed arrows remain static for the existing 1.0-second hold.
- [ ] Arrow and shadow fade together over 0.7 seconds.
- [ ] Both are removed after fade and during battle-scene cleanup.
- [ ] Removing a projectile does not make the shared arrow bitmap unavailable to other projectiles.

## Regression checks

- [ ] Ten arrows still release 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- [ ] Scatter remains 1.0 live cell width; impact radius remains 26px.
- [ ] Continuous natural arc / tangent rotation and 39px boundary clearance remain unchanged.
- [ ] Target tracking / final-known-position behavior remains unchanged.
- [ ] Successful-hit arrows still disappear immediately; damage, popup, critical, Skill Chain, Mana and cooldown behavior remain unchanged.
- [ ] Break Arrow and normal Archer arrows remain unchanged.
- [ ] Plugin positions #1–#18 remain unchanged.

Record whether the silhouette shadow now looks attached to the landed arrow rather than floating beside it.
