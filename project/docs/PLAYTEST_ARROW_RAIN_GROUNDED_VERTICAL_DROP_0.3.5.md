# Playtest — Arrow Rain Wider Scatter and Vertical Ground Drop

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Pending actual MZ playtest.

## Installation

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.5 |
| Data | `CC_BattleSkillDefinitions.json` | schemaVersion 1 |
| #17 | `CC_BattleSkillDefinitions.js` | 0.2.3 — unchanged |
| #18 | `CC_ActorSkillExecution.js` | 0.4.6 — unchanged |

Replace only plugin #10 and `data/CC_BattleSkillDefinitions.json`. Keep plugin order #1–#18, Actor Skill IDs and slot assignments unchanged.

## Scatter size and markers

- [ ] Confirm Skill ID 163 loads with `mode: "damageArea"`, `shape: "circle"`, `scatterRadiusCells: 1.0`, and `radiusPx: 26`.
- [ ] Confirm the orange marker is slightly larger than v0.3.4 but still smaller than the original 1.5-cell area.
- [ ] Confirm expected scatter radii are approximately 197px (Normal), 169px (Wide) and 148px (Boss).
- [ ] Confirm the marker follows valid moving targets and remains clipped to the enemy battlefield half.
- [ ] Confirm the 26px damage impact circle remains unchanged and separate from the scatter disk.
- [ ] Repeat on Normal, Wide and Boss layouts.

## Curved flight and vertical descent

- [ ] Confirm every Arrow Rain projectile first travels in a visible curved arc.
- [ ] Confirm the arrow reaches a point above its final landing coordinate before beginning the drop.
- [ ] Confirm horizontal movement stops during the final descent; the arrow falls straight down.
- [ ] Confirm the arrow rotates point-down during the vertical descent.
- [ ] Confirm touchdown aligns with the visible ground / foot line of regular enemies, brutes and bosses.
- [ ] Confirm the arrow does not stop in mid-air, float above the ground, or sink visibly beneath the ground line.
- [ ] Move a target while the arrow is in its curved phase. Confirm the arrow updates toward the target's latest ground position until the final descent begins.
- [ ] Move the target again during the final descent. Confirm the arrow's X/Y landing point stays locked and it drops straight down rather than following the moving target.
- [ ] Confirm a target that becomes invalid after release still uses its saved ground-contact coordinate.

## Target loss, touchdown and damage

- [ ] Confirm ten arrows still release in 3 / 3 / 4 waves after Slot 3 frames 11 / 12 / 13.
- [ ] Remove or defeat an assigned target after the first release wave. Confirm later waves still launch toward the saved assignment.
- [ ] Defeat all enemies while arrows are in flight. Confirm all released projectiles complete their arc and vertical drop during result state.
- [ ] Confirm each arrow resolves damage and popup once, on ground contact.
- [ ] Confirm every valid enemy whose footprint intersects an arrow's 26px impact circle receives one damage event / popup from that impact.
- [ ] Confirm multiple impacts on the same enemy create multiple damage events / popups.
- [ ] Confirm an empty impact still touches down, holds and fades without damage / popup.
- [ ] Confirm no further damage checks occur during the ground hold / fade.

## Ground hold and fade

- [ ] Confirm each arrow stays at its final ground position at full opacity for 1.0 second.
- [ ] Confirm it fades over approximately 0.7 seconds after the hold.
- [ ] Confirm each arrow is removed when the fade completes.
- [ ] Confirm no projectile or marker sprites remain after scene termination.

## Regression checks

- [ ] Mana is deducted once (2 total) and Slot 3 cooldown is applied once (14 seconds).
- [ ] Base damage remains 34 per enemy hit by each arrow, before critical / Skill Chain modifiers.
- [ ] Captured critical / Skill Chain context and ARROW RAIN popup styling remain correct.
- [ ] Break Arrow / Skill 161 remains straight, released at frame 15, and unchanged.
- [ ] Normal Archer arrows remain homing and released at frame 20.
- [ ] Concentration / Skill ID 162 remains an unchanged self-buff.
- [ ] Plugin positions #1–#18 and all Actor skill assignments remain unchanged.

Record layout, enemy type / footprint, arrow count, vertical-drop visibility, ground contact alignment, damage / popup counts, and any visual or targeting regression.
