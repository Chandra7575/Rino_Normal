# Arrow Rain Grounded-Miss Shadow Position — v0.3.10

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Request

The v0.3.9 missed-arrow shadow appeared too high. Move it slightly farther down beneath the grounded arrow.

## Change

- Move the shadow centre from `impactY + 5` to `impactY + 10` screen pixels.
- This is an additional 5px downward shift; positive screen Y moves toward the bottom of the screen.
- Keep the same impact X coordinate, two-layer oval dimensions, fill opacities, arrow-matched rotation, and behind-arrow layer order.
- Keep shadow creation limited to missed Arrow Rain impacts. Successful-hit arrows still disappear immediately without a shadow.
- Preserve the 1.0-second ground hold, 0.7-second synchronized fade, and shadow cleanup with its projectile.

## Preserved behavior

- Ten arrows release in 3 / 3 / 4 waves after Slot 3 frames 11 / 12 / 13.
- Scatter remains 1.0 live battlefield cell width; per-impact radius remains 26px.
- Continuous natural arc, tangent-aligned flight rotation, 39px edge clearance, and final-known target position behavior remain unchanged.
- Damage, popups, critical context, Skill Chain context, Mana / cooldown, Break Arrow and normal Archer arrows remain unchanged.
- Plugin order, Skill JSON, and plugins #17 / #18 remain unchanged.

## Files changed

| File | Change |
|---|---|
| `project/js/plugins/CC_ArrowProjectile.js` | Version 0.3.10; move grounded miss-shadow Y offset from +5px to +10px |
| `project/README.md` | Update latest candidate, behavior description, plugin table and links |
| `project/docs/VERSION.txt` | Add v0.3.10 source checkpoint |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.9.md` | Mark old offset candidate superseded |
| `project/docs/CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.10.md` | Add this changelog |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.10.md` | Add updated visual checklist |

Replace only plugin #10.

## Validation

- **JavaScript syntax:** PASS.
- **Shadow Y position:** PASS — mock-PIXI test confirms centre at `impactY + 10`, which is 5px lower than v0.3.9.
- **X position / rotation:** PASS — unchanged.
- **Shadow shape / layering:** PASS — same two ellipses, inserted behind arrow.
- **Actual RPG Maker MZ 1.8.0 visual playtest for v0.3.10:** **PENDING**.

Previous shadow checkpoint: [v0.3.9](CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.9.md).
