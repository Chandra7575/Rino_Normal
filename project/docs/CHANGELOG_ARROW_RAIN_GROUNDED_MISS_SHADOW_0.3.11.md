# Arrow Rain Grounded-Miss Shadow Position and Alignment — v0.3.11

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Request

The previous shadow still appeared too close to the arrow. Improve its ground placement and make the shape read as the shadow of the arrow lying on the battlefield.

## Changes

- Move the shadow centre from `impactY + 10` to `impactY + 20` screen pixels (10px farther down).
- Correct the oval orientation. The source arrow graphic points upward, so the ellipse needs a 90-degree rotation offset relative to the sprite rotation. Its long axis is now parallel to the grounded arrow shaft instead of perpendicular.
- Keep the same impact X coordinate, oval dimensions, fill opacities, and behind-arrow draw order.
- Keep shadow creation limited to missed Arrow Rain impacts. Successful-hit arrows still disappear immediately and do not create a shadow.
- Preserve the 1.0-second ground hold, 0.7-second synchronized fade, and shadow cleanup with its projectile.

## More realistic landing recommendation

This version focuses on the contact cue: a narrow, low-opacity shadow aligned with the shaft and displaced slightly down-screen. A large dust burst or flash is intentionally avoided. The current ground-lingering arrow remains static, preserving the existing miss-visibility behavior.

## Preserved behavior

- Ten arrows release in 3 / 3 / 4 waves after Slot 3 frames 11 / 12 / 13.
- Scatter remains 1.0 live battlefield cell width; per-impact radius remains 26px.
- Continuous natural arc, tangent-aligned flight rotation, 39px edge clearance, and final-known target position behavior remain unchanged.
- Damage, popups, critical context, Skill Chain context, Mana / cooldown, Break Arrow and normal Archer arrows remain unchanged.
- Plugin order, Skill JSON, and plugins #17 / #18 remain unchanged.

## Files changed

| File | Change |
|---|---|
| `project/js/plugins/CC_ArrowProjectile.js` | Version 0.3.11; move shadow to +20px and align ellipse long axis with arrow shaft |
| `project/README.md` | Update current candidate and shadow description |
| `project/docs/VERSION.txt` | Add v0.3.11 checkpoint |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.10.md` | Mark prior playtest checklist as superseded |
| `project/docs/CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.11.md` | Add this changelog |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.11.md` | Add updated visual checklist |

Replace only plugin #10.

## Validation

- **JavaScript syntax:** PASS.
- **Shadow position:** PASS — mock-PIXI test confirms `impactY + 20`.
- **Shadow orientation:** PASS — five representative sprite rotations confirm the ellipse's major axis is parallel to the arrow shaft.
- **Shadow shape / layering:** PASS — same two ellipses, inserted behind arrow.
- **Actual RPG Maker MZ 1.8.0 visual playtest for v0.3.11:** **PENDING**.

Previous offset checkpoint: [v0.3.10](CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.10.md).
