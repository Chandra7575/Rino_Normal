# Playtest — Arrow Rain Hit / Miss Visibility

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Passed in the user's RPG Maker MZ 1.8.0 playtest, per user confirmation on 2026-12-22. Individual checklist boxes remain a reusable test record; item-level results were not separately supplied.

## Installation

Replace only plugin #10:

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.8 |

Keep Skill data, plugins #17 / #18, plugin order #1–#18, and Actor skill assignments unchanged. Keep `img/projectiles/arrow_steel_blue.png` installed.

## Successful hit visibility

- [ ] Cast Arrow Rain against one durable enemy.
- [ ] Confirm each arrow that successfully damages the enemy disappears immediately on impact.
- [ ] Confirm the damage popup still appears for each successful arrow hit.
- [ ] Confirm an arrow does not disappear before reaching its impact point.
- [ ] Confirm repeated arrows can still hit the same enemy, with one damage event per arrow.

## Miss visibility

- [ ] Cast Arrow Rain with landing points that fall outside every valid enemy footprint.
- [ ] Confirm each missed arrow remains visible at its final ground position for 1.0 second.
- [ ] Confirm each miss then fades over 0.7 seconds and is removed.
- [ ] Confirm the arrows remaining on the ground are only missed impacts.
- [ ] Confirm an empty impact does not create damage or a popup.

## Multi-enemy impacts

- [ ] Place two or more enemies so one arrow's 26px impact circle intersects multiple valid footprints.
- [ ] Confirm that arrow damages every eligible enemy once, creates the corresponding popup(s), then disappears once.
- [ ] Confirm an arrow that intersects one enemy but misses another is counted as a hit, not retained as a miss.
- [ ] Confirm overlapping hits from separate arrows continue to stack normally.

## Regression checks

- [ ] Ten arrows still release 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- [ ] Scatter remains 1.0 live cell width; impact radius remains 26px.
- [ ] Continuous natural arc / tangent rotation remains unchanged.
- [ ] Bottom / top / left / split-boundary clamping remains unchanged.
- [ ] Moving-target tracking and final-known-position behavior after target loss remain unchanged.
- [ ] Mana 2 and cooldown 14 seconds are committed once for the whole skill.
- [ ] Critical / Skill Chain context and damage values remain unchanged.
- [ ] Break Arrow's frame-15 straight projectile and normal Archer frame-20 homing arrow are unchanged.
- [ ] Misses continue holding / fading during result state and all projectile sprites are cleaned up when the battle scene terminates.
- [ ] Plugin positions #1–#18 remain unchanged.

Record the number of arrows released, successful damage events / popups, arrows that disappear on hit, and arrows remaining as misses. Report any hit arrow that remains on the field or miss that disappears immediately.
