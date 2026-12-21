# Playtest — Arrow Rain Grounded-Miss Shadow Offset and Alignment

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Superseded by v0.3.12, which replaces the fixed oval with a shaft-aligned contact shadow and a short landing settle.

## Installation

Replace only plugin #10:

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.11 |

Keep Skill data, plugins #17 / #18, plugin order #1–#18, and Actor skill assignments unchanged.

## Ground shadow position and alignment

- [ ] Force or find a test where Arrow Rain produces at least one missed arrow.
- [ ] Confirm each shadow centre is 20 screen pixels below the landing coordinate (10px lower than v0.3.10).
- [ ] Confirm the shadow oval's long axis runs parallel to the arrow shaft, not perpendicular.
- [ ] Check arrows landing at different angles; shadow orientation should continue matching the shaft.
- [ ] Confirm the shadow stays visually close enough to read as the arrow's ground contact, not a detached cast shadow.
- [ ] Confirm the two-layer oval remains subtle and is drawn behind the arrow.

## Hold, fade and hit / miss behavior

- [ ] No shadow appears during flight or after a successful hit.
- [ ] Misses remain visible with their shadows throughout the 1.0-second ground hold.
- [ ] Arrow and shadow fade together over 0.7 seconds.
- [ ] Both are removed after the fade and on battle-scene cleanup.
- [ ] Multi-enemy impact behavior and immediate successful-hit removal remain unchanged.

## Regression checks

- [ ] Ten arrows still release 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- [ ] Scatter remains 1.0 live cell width; impact radius remains 26px.
- [ ] Continuous natural arc / tangent rotation and 39px boundary clearance remain unchanged.
- [ ] Target tracking / final-known-position behavior remains unchanged.
- [ ] Damage, popup, critical, Skill Chain, Mana and cooldown behavior remain unchanged.
- [ ] Break Arrow and normal Archer arrows remain unchanged.
- [ ] Plugin positions #1–#18 remain unchanged.

Record whether the 20px offset and shaft-parallel oval look correctly grounded in actual battle.
