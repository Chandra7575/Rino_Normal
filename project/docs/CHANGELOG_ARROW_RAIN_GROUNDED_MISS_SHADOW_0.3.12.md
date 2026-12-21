# Arrow Rain Grounded Landing and Contact Shadow — v0.3.12

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Request

The previous fixed-offset oval still did not make the arrow look convincingly grounded. Replace it with a shadow that follows the arrow's actual orientation and head position, and add a tiny settling motion.

## Changes

- Replace the short fixed oval with a soft, narrow, shaft-length shadow. Its long axis is parallel to the arrow shaft and uses a subtle screen-space offset (4px right / 6px down).
- Calculate the arrowhead contact position from the projectile sprite's displayed height and Y anchor, then place a very small contact mark directly beneath that point.
- Add a one-time 0.16-second landing settle: at its midpoint the arrow moves down by at most 2.4px and flexes by at most 0.018 radians (about one degree), then returns to its stable resting pose.
- Keep the ground effect behind the arrow and track its small settle movement.
- Preserve miss-only creation, immediate removal of successful-hit arrows, the 1.0-second ground hold, 0.7-second synchronized fade, and cleanup with the projectile.
- No dust cloud, flash, particle burst, or large bounce is used.

## Preserved behavior

- Ten arrows release in 3 / 3 / 4 waves after Slot 3 frames 11 / 12 / 13.
- Scatter remains 1.0 live battlefield cell width; per-impact radius remains 26px.
- Continuous natural arc, tangent-aligned flight rotation, 39px edge clearance, and final-known target position behavior remain unchanged.
- Damage, popups, critical context, Skill Chain context, Mana / cooldown, Break Arrow and normal Archer arrows remain unchanged.
- Plugin order, Skill JSON, and plugins #17 / #18 remain unchanged.

## Files changed

| File | Change |
|---|---|
| `project/js/plugins/CC_ArrowProjectile.js` | Version 0.3.12; replace fixed oval with shaft-aligned shadow / arrowhead contact mark; add short landing settle |
| `project/README.md` | Update current candidate and landing-effect description |
| `project/docs/VERSION.txt` | Add v0.3.12 checkpoint |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.11.md` | Mark prior shadow version superseded |
| `project/docs/CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.12.md` | Add this changelog |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.12.md` | Add updated visual checklist |

Replace only plugin #10.

## Validation

- **JavaScript syntax:** PASS.
- **Shadow orientation:** PASS — five-angle tests confirm the shadow axis remains parallel to the arrow shaft.
- **Arrowhead contact mark:** PASS — calculated point follows the arrowhead at all five tested rotations.
- **Ground shadow offset:** PASS — ellipse centre resolves to 4px right / 6px down-screen of arrow centre.
- **Landing settle:** PASS — reaches 2.4px / 0.018 radians at midpoint and returns to exact base position / rotation after 0.16 seconds.
- **Hold / fade:** PASS — existing 1.0-second hold and 0.7-second synchronized fade are preserved in the updater test.
- **Actual RPG Maker MZ 1.8.0 visual playtest for v0.3.12:** **PENDING**.

Previous visual candidate: [v0.3.11](CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.11.md).
