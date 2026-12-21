# Arrow Rain Grounded-Miss Contact Shadow — v0.3.9

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Request

After hit / miss visibility was confirmed in the user's MZ playtest, add a small shadow beneath arrows that remain on the battlefield after missing. This gives the landed arrow a clearer ground-contact cue.

## Change

- Each missed Arrow Rain arrow receives a compact, low-opacity, two-layer oval shadow immediately beneath it.
- The shadow is rendered behind the arrow, not over it.
- Its rotation matches the landed arrow's final tangent direction, so the shadow follows the arrow's ground orientation.
- It is created only for a zero-hit impact. Successful-hit arrows continue to disappear immediately and do not create a shadow.
- The shadow remains during the existing 1.0-second full-opacity ground hold and fades in sync with the arrow over 0.7 seconds.
- Projectile removal destroys the associated shadow as well, including the normal expiry and battle-scene cleanup paths.
- No blur filter or extra image asset is required. The contact shadow uses the existing PIXI.Graphics capability already used by the Arrow Rain marker layer. If PIXI.Graphics is unavailable, the arrow's miss hold / fade remains functional without a shadow.

## Preserved behavior

- Ten arrows release in 3 / 3 / 4 waves after Slot 3 frames 11 / 12 / 13.
- Scatter remains 1.0 live battlefield cell width; per-impact radius remains 26px.
- Continuous natural arc, tangent-aligned flight rotation, 39px edge clearance, and final-known target position behavior remain unchanged.
- Successful hits still disappear immediately; multi-enemy impacts resolve all eligible enemy damage calls before the single projectile is removed.
- Miss arrows remain the visible miss count.
- Enemy damage, popups, critical context, captured Skill Chain multiplier / step, Mana / cooldown, Break Arrow and normal Archer arrows remain unchanged.
- Plugin positions #1–#18, Skill data, and plugins #17 / #18 are unchanged.

## Files changed

| File | Change |
|---|---|
| `project/js/plugins/CC_ArrowProjectile.js` | Create subtle grounded-miss shadow, sync its angle / fade, and clean it up with the arrow |
| `project/README.md` | Document v0.3.9 shadow behavior and current validation state |
| `project/docs/VERSION.txt` | Add v0.3.9 checkpoint |
| `project/docs/PLAYTEST_ARROW_RAIN_HIT_MISS_VISIBILITY_0.3.8.md` | Record user-confirmed v0.3.8 playtest pass |
| `project/docs/CHANGELOG_ARROW_RAIN_HIT_MISS_VISIBILITY_0.3.8.md` | Record v0.3.8 playtest pass |
| `project/docs/CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.9.md` | Add this changelog |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.9.md` | Add the v0.3.9 MZ checklist |

Replace only plugin #10. No Skill JSON change is required.

## Validation

- **JavaScript syntax:** PASS.
- **Shadow placement:** PASS — inserted behind the arrow in the projectile layer.
- **Shadow shape:** PASS — two low-opacity ellipses create a compact contact cue.
- **Ground alignment:** PASS — shadow rotation matches the arrow's final rotation and sits 5px below its centre.
- **Hold / fade:** PASS — shadow remains through the 1.0-second hold and fades in sync over 0.7 seconds.
- **Cleanup:** PASS — shadow is detached and destroyed when its arrow is removed.
- **Hit behavior:** PASS — successful-hit arrows still disappear immediately and do not create shadows.
- **PIXI fallback:** PASS — missing PIXI.Graphics skips only the optional shadow.
- **Actual RPG Maker MZ 1.8.0 playtest for v0.3.9:** **PENDING**.

Previous checkpoint: [Arrow Rain v0.3.8 hit / miss visibility](CHANGELOG_ARROW_RAIN_HIT_MISS_VISIBILITY_0.3.8.md).
