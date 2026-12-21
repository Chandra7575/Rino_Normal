# Playtest — Arrow Rain Persistent Impacts and Reduced Scatter

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Pending actual MZ playtest.

## Installation

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.4 |
| Data | `CC_BattleSkillDefinitions.json` | schemaVersion 1 |
| #17 | `CC_BattleSkillDefinitions.js` | 0.2.3 — unchanged |
| #18 | `CC_ActorSkillExecution.js` | 0.4.6 — unchanged |

Replace only plugin #10 and `data/CC_BattleSkillDefinitions.json`. Keep plugin order #1–#18, Actor Skill IDs and slot assignments unchanged.

## Scatter size and marker

- [ ] Confirm Skill ID 163 loads with `mode: "damageArea"`, `shape: "circle"`, `scatterRadiusCells: 0.75`, and `radiusPx: 26`.
- [ ] Confirm the orange circle around each assigned enemy is half the previous radius.
- [ ] Confirm expected scatter radii are about 148px (Normal), 127px (Wide) and 111px (Boss) at 1280×720.
- [ ] Confirm the orange marker follows a moving valid target and remains clipped to the enemy battlefield half.
- [ ] Confirm enemy sprites remain readable through the translucent fill and no tint reaches allied cells or HUD.
- [ ] Confirm the impact hit radius remains 26px and is visually / functionally separate from the larger scatter disk.

## Release and persistent flight

- [ ] Confirm ten arrows still release in waves of 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- [ ] Confirm each wave retains the original round-robin target assignment.
- [ ] Kill or remove an assigned enemy after an arrow launches but before it lands. Confirm the arrow continues to its last-known target position instead of disappearing.
- [ ] Defeat all enemies while arrows are still in flight. Confirm every already-released arrow continues to its landing point during the result state.
- [ ] Make an assigned target invalid before a later release wave. Confirm the later wave still releases toward that target's saved anchor and does not silently discard those arrows.
- [ ] Confirm arrows do not retarget to a different enemy when their assigned target becomes invalid.

## Touchdown, damage and fade

- [ ] Confirm damage and its ARROW RAIN popup resolve once, at the moment the arrow touches down.
- [ ] Confirm each arrow checks all currently valid enemy footprints against its own 26px impact circle.
- [ ] Place two enemies so one impact circle intersects both footprints. Confirm each receives one damage event / popup from that arrow.
- [ ] Allow multiple arrows to intersect the same enemy. Confirm damage and popup count match the number of impacts.
- [ ] Arrange an impact point with no valid enemy inside its hit circle. Confirm the arrow still lands visibly and completes its lifecycle with no damage or popup.
- [ ] Confirm a landed arrow stays at its final position at full opacity for 1.0 second.
- [ ] Confirm it then fades over approximately 0.7 seconds and is removed after the fade.
- [ ] Confirm the landed arrow does not apply damage again during its hold or fade.
- [ ] Confirm no arrow sprites / markers remain after the battle scene terminates.

## Regression checks

- [ ] Mana is deducted once (2 total) and Slot 3 cooldown is applied once (14 seconds).
- [ ] Base damage remains 34 per enemy hit by each arrow, before critical / Skill Chain modifiers.
- [ ] Captured critical / Skill Chain behavior and popup label remain correct.
- [ ] Break Arrow / Skill 161 remains straight, frame-15 released, and keeps its existing impact behavior.
- [ ] Normal Archer arrows remain homing and frame-20 released.
- [ ] Concentration / Skill ID 162 remains a self-buff and its cooldown / Mana behavior is unchanged.
- [ ] Interrupted Arrow Rain clips stop releasing future waves, while arrows already released keep flying and fading.
- [ ] Plugin positions #1–#18 and all Actor skill assignments remain unchanged.

Record layout, arrow count, release frames, target-loss timing, damage / popup counts, ground hold and fade timing, and any result-state or visual regression.
