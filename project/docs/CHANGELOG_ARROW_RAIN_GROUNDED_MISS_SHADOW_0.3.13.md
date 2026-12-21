# Arrow Rain Arrow-Silhouette Ground Shadow — v0.3.13

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Inspection findings

The actual `arrow_steel_blue.png` texture is a narrow, long arrow with the arrowhead at the top and a centred sprite anchor. The previous versions drew a generic oval plus separate contact marks, then added a whole-arrow dip / flex / return. That introduced extra shapes and motion unrelated to the very thin arrow art, making the landed result look detached.

## Changes

- Replace the generated oval and contact marks with a second Sprite using the exact same arrow Bitmap.
- Copy the arrow's anchor and rotation, multiply both scale axes by 1.04, and offset the shadow 2px right / 3px down-screen.
- Tint the shadow dark slate (`0x101820`) with 0.18 opacity.
- Insert the shadow immediately behind its arrow. The shape therefore exactly follows the arrowhead, shaft, fletching and any future sprite changes.
- Remove the separate contact mark and remove the 0.16-second whole-arrow dip / flex / return. The arrow stops at its final impact coordinate without bouncing or twitching.
- Keep the shadow only for misses. Successful-hit arrows still disappear immediately without a shadow.
- Preserve the existing 1.0-second hold, 0.7-second synchronized fade and cleanup. Clear the shadow's reference to the shared arrow Bitmap before destroying the shadow Sprite.

## Preserved behavior

- Ten arrows release in 3 / 3 / 4 waves after Slot 3 frames 11 / 12 / 13.
- Scatter remains 1.0 live battlefield cell width; per-impact radius remains 26px.
- Continuous natural arc, tangent-aligned flight rotation, 39px edge clearance and final-known target position behavior remain unchanged.
- Damage, popups, critical context, Skill Chain context, Mana / cooldown, Break Arrow and normal Archer arrows remain unchanged.
- Plugin order, Skill JSON and plugins #17 / #18 remain unchanged.

## Files changed

| File | Change |
|---|---|
| `project/js/plugins/CC_ArrowProjectile.js` | Version 0.3.13; use a tinted arrow-sprite copy as ground shadow; remove contact mark and settle animation |
| `project/README.md` | Update current candidate and landing-effect description |
| `project/docs/VERSION.txt` | Add v0.3.13 checkpoint |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.12.md` | Mark previous approach superseded |
| `project/docs/CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.13.md` | Add this changelog |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.13.md` | Add updated visual checklist |

Replace only plugin #10.

## Validation

- **JavaScript syntax:** PASS.
- **Sprite silhouette:** PASS — tests confirm the shadow reuses the same Bitmap and matches the arrow anchor, rotation and 1.04x scale at five different angles.
- **Placement:** PASS — shadow is offset 2px right / 3px down and inserted immediately behind the arrow.
- **Cleanup:** PASS — shared Bitmap reference is cleared before shadow destruction.
- **Ground hold:** PASS — arrow stays static through the 1.0-second hold.
- **Fade:** PASS — shadow fades proportionally with the arrow over 0.7 seconds.
- **Actual RPG Maker MZ 1.8.0 visual playtest for v0.3.13:** **PENDING**.

Previous visual candidate: [v0.3.12](CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.12.md).
