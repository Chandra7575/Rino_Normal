# Playtest — Arrow Rain Circular Scatter and Per-Impact Damage

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Pending actual MZ playtest.

## Installation

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.3 |
| #17 | `CC_BattleSkillDefinitions.js` | 0.2.3 |
| Data | `CC_BattleSkillDefinitions.json` | schemaVersion 1 |
| #18 | `CC_ActorSkillExecution.js` | 0.4.6 — unchanged |

Replace only #10, #17 and the JSON data file. Keep plugin order #1–#18 and all Actor Skill IDs / slot assignments unchanged.

## Circular scatter region and color marker

- [ ] Confirm Skill ID 163 loads with `mode: "damageArea"`, `shape: "circle"`, `scatterRadiusCells: 1.5`, `radiusPx: 26`.
- [ ] Confirm an orange translucent circular ring appears around each assigned enemy when Arrow Rain starts.
- [ ] Confirm each ring is centered on its assigned enemy, follows enemy movement, and fades after the barrage.
- [ ] Confirm the center fill is transparent enough that enemy sprites remain readable.
- [ ] Confirm the marker's radius matches 1.5 times the live cell width.
- [ ] Confirm the marker is clipped to the enemy battlefield half and does not tint the allied formation or top / bottom HUD.
- [ ] Repeat on Normal, Wide and Boss layouts to verify the marker adapts to each layout's cell width.
- [ ] Verify no markers remain after battle result / scene termination.

## Arrow timing and landing pattern

- [ ] Confirm ten arrows release in 3 / 3 / 4 waves after animation frames 11 / 12 / 13.
- [ ] With one assigned enemy, confirm arrow landing points are distributed around it inside the visible circular scatter ring, not in an ellipse or rectangular pattern.
- [ ] With multiple assigned enemies, confirm round-robin assignment and a separate circular scatter ring around each assigned target.
- [ ] Confirm arrow arcs, projectile size and release animation timing remain visually correct.

## Per-impact damage counting

- [ ] Confirm each arrow's actual landing point produces an individual circular hit check with radius 26px.
- [ ] Put two enemies close enough that one arrow's 26px impact circle intersects both visible footprints. Confirm both receive one 34-damage event and one popup from that arrow.
- [ ] Have several arrows hit the same enemy. Confirm the enemy receives one damage event / popup per arrow impact, and total damage reflects the number of arrows that hit it.
- [ ] Confirm an enemy inside the larger orange scatter ring does not automatically take damage if no individual arrow impact circle intersects its footprint.
- [ ] Confirm an enemy outside an arrow's 26px impact circle receives no damage from that arrow.
- [ ] Confirm only active, living, non-entering enemies are eligible.
- [ ] Confirm an arrow whose original assigned target becomes invalid is discarded without damage or reassignment.
- [ ] Confirm every successful hit still uses the existing skill damage, critical, Skill Chain and popup pipeline.

## Cost and regression checks

- [ ] Confirm Mana is deducted once (2 total) and Slot 3 cooldown is applied once (14 seconds).
- [ ] Confirm base damage remains 34 per enemy hit by each arrow, before existing modifiers.
- [ ] Confirm Break Arrow / Skill ID 161 remains straight, frame-15 released and assigned-target-only.
- [ ] Confirm normal Archer arrows remain homing and frame-20 released.
- [ ] Confirm Concentration / Skill ID 162 remains a self-buff.
- [ ] Confirm Arrow Rain waves stop releasing if its animation is interrupted; already-launched arrows resolve only while their assigned targets remain valid.
- [ ] Confirm plugin positions #1–#18 remain unchanged.

Record layout, enemy positions, arrow impact count, hit count per enemy, popup count, damage values and any visual / targeting / cooldown regression.
