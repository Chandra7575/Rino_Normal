# Arrow Rain Circular Scatter and Per-Impact Damage — v0.3.3

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Requested behavior

Arrow Rain now spreads its ten landing points through a circle rather than the previous footprint-scaled ellipse. The scatter radius is **1.5 times the current battlefield cell width**, so its pixel size adapts to the Normal / Wide / Boss enemy-grid column count.

The enemy-side scatter region is shown with a translucent orange circular ring around each currently assigned target. The ring follows that enemy while the barrage resolves and fades after the final arrow release / impact window. A display mask clips the ring to the enemy battlefield half, keeping the allied formation and top / bottom HUD untinted.

## Per-arrow damage behavior

Scatter radius and per-impact damage radius are separate values:

- `scatterRadiusCells: 1.5` defines the circular disk in which an arrow's landing point is distributed around its assigned target.
- `radiusPx: 26` defines the small circular collision radius around that arrow's actual landing point.
- At each impact, the plugin checks every active, living, non-entering enemy. If an enemy's visible footprint intersects that arrow's 26px impact circle, that enemy receives one normal damage event and one popup from that arrow.
- Every arrow is evaluated independently. If three separate arrows hit the same enemy, that enemy receives three separate 34-damage events (before existing critical / Skill Chain modifiers) and corresponding popups.
- Being inside the orange scatter disk does not automatically deal damage. An enemy must be intersected by an individual arrow's impact circle.
- Each arrow remains assigned to its original round-robin target for projectile validity. If that assigned target becomes invalid before the arrow lands, that projectile is discarded and does not retarget, even if another enemy is nearby.

## Arrow Rain timing and costs preserved

- Skill ID 163 / Slot 3.
- Ten arrows total; waves remain 3 / 3 / 4 after animation frames 11 / 12 / 13.
- Flat damage baseline remains 34 per enemy hit by each arrow.
- Mana 2 and cooldown 14 seconds are committed once for the barrage.
- Actor critical and captured Skill Chain contexts remain active for each delayed hit.

## Source changes

| File | Version | Change |
|---|---:|---|
| `project/js/plugins/CC_ArrowProjectile.js` | 0.3.3 | Circular cell-scaled scatter, orange target-following markers and per-impact damage resolution |
| `project/js/plugins/CC_BattleSkillDefinitions.js` | 0.2.3 | Validates positive circular `scatterRadiusCells` alongside the circle impact radius |
| `project/data/CC_BattleSkillDefinitions.json` | schema v1 | Skill 163 uses `damageArea`, circle, 26px impact radius and 1.5-cell scatter radius |
| `project/js/plugins/CC_ActorSkillExecution.js` | 0.4.6 | Unchanged; already passes the skill-owned `impactArea` object into the barrage queue |

Schema version remains 1. Plugin positions #1–#18 are unchanged. Only plugin #10, plugin #17 and the skill-definition JSON need replacement.

## Cell-width reference at 1280×720

The core battlefield uses a 1184px-wide board and three allied columns. Therefore the cell width depends on the enemy column count:

| Layout | Enemy columns | Cell width | Scatter radius (1.5 cells) |
|---|---:|---:|---:|
| Normal | 3 | 197.33px | 296px |
| Wide | 4 | 169.14px | 254px |
| Boss | 5 | 148px | 222px |

The runtime reads the actual `scene._layout.cellWidth`; the table is a reference, not a hardcoded runtime setting.

## Validation

- **JavaScript syntax:** PASS — `CC_ArrowProjectile.js` v0.3.3 and `CC_BattleSkillDefinitions.js` v0.2.3 parse successfully.
- **Definition validation harness:** PASS — schema v1 accepts the valid circle / 1.5-cell scatter configuration and rejects `scatterRadiusCells: 0`.
- **Projectile mock-scene harness:** PASS — ten arrows release 3 / 3 / 4; landing points remain inside the 1.5-cell disk; marker radius adapts to Normal / Wide / Boss cell widths (296 / 254 / 222 px); marker follows its target, is clipped to the enemy-side board and fades; a large overlapping enemy receives ten separate impacts (340 base damage) from the ten arrows.
- **Actual RPG Maker MZ 1.8.0 playtest:** PENDING.
