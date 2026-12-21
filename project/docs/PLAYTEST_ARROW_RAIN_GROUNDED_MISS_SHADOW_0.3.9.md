# Playtest — Arrow Rain Grounded-Miss Contact Shadow

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Superseded by v0.3.10; its shadow offset was moved farther down.

## Installation

Replace only plugin #10:

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.9 |

Keep Skill data, plugins #17 / #18, plugin order #1–#18, and Actor skill assignments unchanged.

## Ground shadow appearance

- [ ] Force or find a test where Arrow Rain produces at least one missed arrow.
- [ ] Confirm a small dark oval shadow appears directly beneath each missed arrow after touchdown.
- [ ] Confirm the shadow is subtle and does not obscure the arrow sprite, battlefield markers, enemy sprites, or damage popups.
- [ ] Confirm the shadow is drawn behind the arrow.
- [ ] Confirm the shadow follows the arrow's final ground angle and does not remain at an earlier flight position.
- [ ] Confirm no shadow appears during flight.

## Hit / miss behavior

- [ ] Confirm arrows that successfully damage one or more valid enemies still disappear immediately and do not create a shadow.
- [ ] Confirm arrows that hit multiple enemies still resolve every eligible damage / popup call and disappear once.
- [ ] Confirm misses remain visible with their shadows throughout the 1.0-second ground hold.
- [ ] Confirm arrow and shadow fade together over 0.7 seconds.
- [ ] Confirm both arrow and shadow are removed after the fade.
- [ ] Confirm scene termination / battle cleanup removes all remaining arrow and shadow graphics.

## Regression checks

- [ ] Ten arrows still release 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- [ ] Scatter remains 1.0 live cell width; impact radius remains 26px.
- [ ] Continuous natural arc / tangent rotation and 39px boundary clearance remain unchanged.
- [ ] Target tracking / final-known-position behavior remains unchanged.
- [ ] Mana / cooldown, damage, popup, critical and Skill Chain behavior remain unchanged.
- [ ] Break Arrow and normal Archer arrows remain unchanged.
- [ ] Plugin positions #1–#18 remain unchanged.

Record whether the shadow looks too dark, too large, too far below the arrow, or misaligned with its direction. The intended result is a small contact cue, not a long cast shadow.
