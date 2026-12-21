# Arrow Rain Arrowhead Landing Dot — v0.3.14

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Request

Add a small dot at the arrow tip when a missed Arrow Rain arrow reaches the ground.

## Change

- Add a small 1.65px-radius dark slate dot (`0x17232d`, 0.68 fill opacity) at the arrowhead's calculated screen position.
- The source arrow artwork points upward and uses a centred anchor. Calculate the arrowhead from the displayed sprite height, anchor Y and final rotation:
  - `tipX = arrow.x + sin(rotation) * tipDistance`
  - `tipY = arrow.y - cos(rotation) * tipDistance`
- Insert the dot immediately after / above the corresponding arrow sprite, so it appears at the tip rather than behind the arrow.
- Recalculate its position during the grounded update and fade it in sync with the arrow and shadow over 0.7 seconds.
- Create the dot only for a zero-hit Arrow Rain impact that remains visible as a miss. Successful-hit arrows still disappear immediately and do not receive a dot.
- Detach and destroy the dot when its projectile is removed.

## Preserved behavior

- The v0.3.13 same-texture silhouette shadow remains unchanged: same arrow Bitmap, anchor, rotation, 1.04x scale, 2px right / 3px down offset, tint and opacity.
- No added dust, flash, bounce, or landing-settle motion.
- The 1.0-second ground hold and 0.7-second synchronized fade remain unchanged.
- Ten arrows release in 3 / 3 / 4 waves after Slot 3 frames 11 / 12 / 13.
- Scatter remains 1.0 live battlefield cell width; per-impact radius remains 26px.
- Damage, popups, critical context, Skill Chain context, Mana / cooldown, Break Arrow, normal Archer arrows, plugin order and Skill JSON remain unchanged.

## Files changed

| File | Change |
|---|---|
| `project/js/plugins/CC_ArrowProjectile.js` | Version 0.3.14; add miss-only arrowhead dot, synchronized fade and cleanup |
| `project/README.md` | Update latest plugin candidate and Arrow Rain visuals |
| `project/docs/VERSION.txt` | Add v0.3.14 source checkpoint |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.13.md` | Mark earlier candidate superseded |
| `project/docs/CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.14.md` | Add this changelog |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.14.md` | Add updated playtest checklist |

Replace only plugin #10.

## Validation

- **JavaScript syntax:** PASS.
- **Arrowhead position:** PASS — five-angle checks confirm correct tip position for upward, diagonal, horizontal and downward orientations.
- **Draw order:** PASS — dot is inserted immediately above its own arrow.
- **Ground hold:** PASS — dot remains visible throughout the existing 1.0-second hold.
- **Fade:** PASS — dot, arrow and silhouette shadow fade together over 0.7 seconds.
- **Cleanup:** PASS — dot is detached and destroyed with its projectile.
- **Actual RPG Maker MZ 1.8.0 visual playtest for v0.3.14:** **PENDING**.

Previous visual baseline: [v0.3.13](CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.13.md).
