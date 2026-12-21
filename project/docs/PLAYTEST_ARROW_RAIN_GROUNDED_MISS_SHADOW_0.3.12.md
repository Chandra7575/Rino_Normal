# Playtest — Arrow Rain Grounded Landing and Contact Shadow

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Superseded by v0.3.13, which uses a tinted copy of the actual arrow texture instead of separate shadow geometry.

## Installation

Replace only plugin #10:

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.12 |

Keep Skill data, plugins #17 / #18, plugin order #1–#18, and Actor skill assignments unchanged.

## Landing motion

- [ ] Force or find an Arrow Rain cast that produces at least one missed arrow.
- [ ] Confirm the miss makes a tiny settle motion at touchdown rather than a visible bounce.
- [ ] Confirm the maximum dip is subtle (about 2–3px) and the arrow returns to its resting pose within roughly 0.16 seconds.
- [ ] Confirm the settle does not make the arrow jump, drift, or detach from the ground.

## Ground shadow and contact point

- [ ] Confirm the soft narrow shadow runs parallel to the full arrow shaft for vertical, diagonal and near-horizontal landing angles.
- [ ] Confirm it appears slightly down-screen / right of the arrow, but remains close enough to read as ground contact.
- [ ] Confirm the tiny contact mark appears beneath the arrowhead, not the tail.
- [ ] Confirm both shadow and contact mark render behind the arrow.
- [ ] Confirm no shadow or contact mark appears during flight or after a successful hit.

## Hold, fade and cleanup

- [ ] Misses remain visible for the existing 1.0-second ground hold after the brief settle.
- [ ] Arrow and ground effect fade together over 0.7 seconds.
- [ ] Both are removed after fade and during battle-scene cleanup.
- [ ] Successful-hit arrows still disappear immediately; one arrow that damages multiple enemies is removed only after all impacts resolve.

## Regression checks

- [ ] Ten arrows still release 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- [ ] Scatter remains 1.0 live cell width; impact radius remains 26px.
- [ ] Continuous natural arc / tangent rotation and 39px boundary clearance remain unchanged.
- [ ] Target tracking / final-known-position behavior remains unchanged.
- [ ] Damage, popup, critical, Skill Chain, Mana and cooldown behavior remain unchanged.
- [ ] Break Arrow and normal Archer arrows remain unchanged.
- [ ] Plugin positions #1–#18 remain unchanged.

Record whether the landing motion and ground-contact details look natural in an actual MZ battle.
