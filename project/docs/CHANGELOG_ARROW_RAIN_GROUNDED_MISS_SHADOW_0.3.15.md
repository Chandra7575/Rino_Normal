# Arrow Rain Arrowhead Landing Dot Inset — v0.3.15

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Request

The landing dot appeared too far from the arrowhead. Move it closer and make the tip calculation independent of the Sprite height getter.

## Changes

- Move the dot centre 4 rendered pixels inward along the arrow shaft from the bitmap's top edge. It now sits within the visible arrowhead, rather than at / beyond its extreme endpoint.
- Calculate rendered tip distance explicitly from `bitmap.height * abs(sprite.scale.y) * anchorY`, then subtract the 4px inset.
- This replaces the `arrow.height` getter so the calculation uses the actual bitmap dimensions and current display scale.
- Keep the existing 1.65px dot radius, colour, opacity, landing-only creation, rotation-following placement, above-arrow draw order and synchronized fade.

## Preserved behavior

- The v0.3.13 same-texture silhouette shadow remains unchanged.
- Dot and shadow are created only for missed Arrow Rain impacts; successful-hit arrows still disappear immediately.
- The existing 1.0-second ground hold, 0.7-second fade and projectile cleanup remain unchanged.
- Ten-arrow 3 / 3 / 4 release, 1.0-cell scatter, 26px impact radius, continuous arc, boundary clamp, damage, popups, critical / Skill Chain, Mana / cooldown, Break Arrow and normal Archer behavior remain unchanged.
- Plugin order, Skill JSON and plugins #17 / #18 remain unchanged.

## Files changed

| File | Change |
|---|---|
| `project/js/plugins/CC_ArrowProjectile.js` | Version 0.3.15; move dot 4px inward and compute its position from bitmap height × scale |
| `project/README.md` | Update current version and dot-position description |
| `project/docs/VERSION.txt` | Add v0.3.15 checkpoint |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.14.md` | Mark previous version superseded |
| `project/docs/CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.15.md` | Add this changelog |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.15.md` | Add updated test checklist |

Replace only plugin #10.

## Validation

- **JavaScript syntax:** PASS.
- **Five-angle position:** PASS — dot remains on the arrowhead line for 0°, 90°, 180°, 270° and a diagonal angle.
- **Inset:** PASS — exactly 4 rendered pixels inward from the top-edge position.
- **Scale calculation:** PASS — test confirms bitmap height × actual sprite scale is used even when the Sprite height getter is misleading.
- **Draw order:** PASS — dot remains above its own arrow.
- **Actual RPG Maker MZ 1.8.0 v0.3.15 playtest:** **PASS — all checklist items user-confirmed 2026-12-22**, including arrow-tip placement at different final angles, miss-only shadow / dot visibility, 1.0-second hold, synchronized 0.7-second fade and cleanup, 3 / 3 / 4 release, scatter / impact radius, continuous arc / boundary clearance, target-loss persistence, damage / popups, critical / Skill Chain, Mana / cooldown, Break Arrow, normal Archer arrows and unchanged plugin order.

Previous dot version: [v0.3.14](CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.14.md).
