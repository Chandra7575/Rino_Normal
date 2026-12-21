# Playtest — Arrow Rain Continuous Natural Arc

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Pending actual MZ playtest.

## Installation

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.6 |
| Data | `CC_BattleSkillDefinitions.json` | unchanged from v0.3.5 |
| #17 | `CC_BattleSkillDefinitions.js` | 0.2.3 — unchanged |
| #18 | `CC_ActorSkillExecution.js` | 0.4.6 — unchanged |

Replace only plugin #10. Keep plugin order #1–#18, data configuration, Actor Skill IDs and slot assignments unchanged.

## Natural arc and rotation

- [ ] Confirm each arrow follows one continuous curve from launch to its landing point.
- [ ] Confirm the arrow rises and then descends naturally; there is no mid-flight pause, separate drop stage, or sudden vertical direction snap.
- [ ] Confirm the arrow sprite gradually rotates with its travel direction and points downward as it approaches the ground.
- [ ] Confirm the arrow reaches the visible ground / foot line rather than stopping at the enemy's centre anchor.
- [ ] Confirm the curve looks natural at different target distances and for different arrows in the same barrage.
- [ ] Repeat on Normal, Wide and Boss layouts; include regular enemies, Brutes and large Boss footprints.
- [ ] Confirm close-range targets still produce a visible arc with the 0.30-second minimum flight duration.

## Moving target and disappearance

- [ ] Move an enemy vertically while arrows are in flight. Confirm the arc follows the enemy's latest ground-contact position without visible snapping.
- [ ] Move an enemy horizontally while arrows are in flight. Confirm the landing endpoint follows the target until touchdown.
- [ ] Release the first wave, move the assigned target, then defeat / remove it before a later release wave. Confirm later waves use its final known coordinates, not the older initial anchor.
- [ ] Move and remove a target between two scene updates. Confirm already-launched arrows still use the final known coordinates and ground offset.
- [ ] Confirm arrows do not retarget to a different enemy after target loss.
- [ ] Defeat all enemies while arrows are flying. Confirm released arrows complete their arcs and land during result state.

## Scatter, touchdown and damage

- [ ] Confirm Skill ID 163 uses a 1.0-cell circular scatter disk and a separate 26px impact radius.
- [ ] Confirm orange markers use the same 1.0-cell radius, follow valid targets and remain clipped to the enemy battlefield half.
- [ ] Confirm ten arrows still release 3 / 3 / 4 after Slot 3 animation frames 11 / 12 / 13.
- [ ] Confirm each arrow resolves damage and its popup exactly once on ground contact.
- [ ] Confirm each impact checks every valid enemy footprint intersecting its 26px circle; multiple arrows hitting the same enemy create separate damage events / popups.
- [ ] Confirm an empty impact still reaches the ground line and completes its hold / fade without damage or popup.
- [ ] Confirm arrows do not continue damage checks during the ground hold / fade.

## Ground hold and fade

- [ ] Confirm each landed arrow stays at its ground position at full opacity for 1.0 second.
- [ ] Confirm it then fades over approximately 0.7 seconds and is removed.
- [ ] Confirm no projectile / marker sprites remain after the battle scene terminates.

## Regression checks

- [ ] Mana is deducted once (2 total) and Slot 3 cooldown is applied once (14 seconds).
- [ ] Base damage remains 34 per enemy hit by each arrow before critical / Skill Chain modifiers.
- [ ] Critical / Skill Chain context and ARROW RAIN popup styling remain correct.
- [ ] Break Arrow / Skill ID 161 remains straight, released at frame 15, and unchanged.
- [ ] Normal Archer arrows remain homing and released at frame 20.
- [ ] Concentration / Skill ID 162 remains an unchanged self-buff.
- [ ] Plugin positions #1–#18 and all Actor skill assignments remain unchanged.

Record layouts, enemy type / footprint, arrow count, curvature / facing, ground contact alignment, target movement / loss timing, damage / popup counts and any regression.
