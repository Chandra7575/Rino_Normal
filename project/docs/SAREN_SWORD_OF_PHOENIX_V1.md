# Saren — Sword of Phoenix Ultimate v1

**Date:** 2026-12-23  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source implementation candidate; actual MZ 1.8.0 playtest pending

## Assignment and slot mapping

Saren / RPG Maker Actor 2 now has the complete three-skill kit:

| Slot | Type | Native Skill ID | Skill | Actor animation |
|---:|---|---:|---|---|
| 1 | Normal | 164 | Fire Slash | `actor_02_skill0.png` |
| 2 | Normal | 165 | Elegant Air | `actor_02_skill1.png` |
| 3 | Ultimate | 166 | Sword of Phoenix | `actor_02_skill2.png` |

The Actor Note is:

```text
<CCBattleSkillSlot1:164>
<CCBattleSkillSlot2:165>
<CCBattleSkillSlot3:166>
<CCBattleStrategicRole:BOOSTER>
```

No Actor Animation profile, animation atlas, slot meaning or plugin position changes are required. Slot 3 already resolves to the existing `skill2` clip in Saren's profile.

## Intended gameplay

Sword of Phoenix is a direct Physical-damage Ultimate. Saren acquires its primary target using her existing front-side melee strike rules; the actual damage area then hits every valid enemy within a 125 px radius of that primary target.

| Setting | Value |
|---|---:|
| Mana | 2 |
| Slot 3 cooldown | 22 seconds |
| Full-HP ATK coefficient | 2.10× Effective ATK |
| Maximum missing-HP bonus | +1.20× ATK coefficient |
| Near-zero-HP coefficient | 3.30× Effective ATK |
| Primary target | Frontmost valid enemy in Saren's existing melee strike range (42 px default) |
| Damage AoE | 125 px radius around the selected primary target; no row restriction |
| Damage impact | Visible `skill2` frame 20; callback after frame 19 completes |
| Auto Skill | Enabled, conditional |
| Native animation target | None; uses Saren's existing `skill2` Actor sheet |

### Missing-HP scaling

The formula adds a linear bonus based on Saren's current missing-HP fraction:

`MissingHpFraction = 1 − clamp(CurrentHP / MaxHP, 0, 1)`

`EffectiveAtkCoefficient = 2.10 + (1.20 × MissingHpFraction)`

`RawDamage = EffectiveATK × EffectiveAtkCoefficient × SkillLevelFactor`

The existing Skill Level factor remains `1 + 0.10 × (SkillLevel − 1)`; Level 1 has no additional level factor and Level 5 uses 1.40×. Existing DEF reduction, 85%–115% variance, Critical and Skill Chain processing still apply through the shared damage pipeline.

Reference points at Skill Level 1, before DEF / variance / Critical / Skill Chain:

| Saren HP | Missing HP | ATK coefficient |
|---:|---:|---:|
| 100% | 0% | 2.10× |
| 75% | 25% | 2.40× |
| 50% | 50% | 2.70× |
| 25% | 75% | 3.00× |
| Approaching 0% | Approaching 100% | Approaching 3.30× |

HP is sampled from Saren's live battler values when formula damage is resolved, not when the skill is first pressed. At 0 HP the Actor is defeated and cannot cast; 3.30× is the mathematical limit as HP approaches zero.

### Auto Skill policy

Auto Skill is eligible when Saren has at least 2 Mana and a valid primary enemy in range, plus one of:

- A boss is in Saren's strike range.
- At least three valid enemies satisfy the existing forward strike-range group check.
- Auto Strategy is Aggressive and at least two valid enemies satisfy that same group check.

Manual activation remains possible when the skill is otherwise legal and has a valid primary target. Manual focus selects the center of the AoE; it does not collapse the damage area to that one enemy.

### AoE scale

PriConne's original 700 range value is not copied as 700 battlefield pixels. This project uses its established direct-AoE geometry: **125 px**, matching the existing Mage Nova damage radius. The 125 px check uses `enemyAreaDistance`, which measures the gap between enemy footprints in 2D; the primary target itself is included. The existing 42 px WARRIOR strike reach remains only the primary-target acquisition requirement.

## Damage impact timing

Damage is committed on the selected visible frame of Saren's existing non-looping skill clip:

| Skill | Slot | Visible impact frame | Callback threshold |
|---|---:|---:|---|
| Fire Slash (164) | 1 | 18 | After completed frame 17 |
| Sword of Phoenix (166) | 3 | 20 | After completed frame 19 |

`onActorAnimationFrame` reports the frame that has just completed before the next frame is applied. The executor therefore triggers at callback 17 / 19 so the HP change and damage popup align with visible frame 18 / 20. Mana and cooldown remain committed at successful activation; only the damage packet and popup are deferred. Sword of Phoenix samples Saren's live HP when the frame-20 hit resolves and re-evaluates the 125 px AoE around the originally selected primary target at impact.

If the skill clip is interrupted before its impact frame, the pending hit is discarded. When Saren's Actor Animation runtime is unavailable, the existing immediate-damage path remains the compatibility fallback. Slot 2 Elegant Air and all other Actor skills keep their existing timing.

## AoE range preview

On successful Sword of Phoenix activation, a translucent orange circle appears around the selected primary enemy:

- Radius is read from the validated Skill 166 definition (maxDistancePx: 125).
- Visual style matches Rino's Arrow Rain marker: orange fill alpha 0.13, orange outline alpha 0.72 at 3 px, overall alpha 0.9.
- The marker follows the selected enemy and fades out over 2.4 seconds.
- It is clipped to the enemy battlefield half, keeping it off the allied formation / HUD.
- The overlay is presentation-only. It does not expand the target set or change the enemyAreaDistance footprint-gap damage check.

The marker reuses the existing Arrow Rain marker collection and update / cleanup lifecycle; no new asset, plugin position or VFX preset is required.

## Implementation

- `Actors.json`: Actor 2 Note assigns Skill 166 to Slot 3.
- `Skills.json`: Skill 166 keeps its native ID / name, has a current-HP description and uses `<CCBattleSkill:warriorSwordOfPhoenix>`.
- `CC_BattleSkillDefinitions.json`: Skill 166 owns Mana, cooldown, primary-target acquisition, the 125 px `areaAroundPrimary` damage AoE, formula, Auto Skill policy and no extra VFX preset.
- `CC_SkillDatabaseAdapter.js` v0.1.4: recognizes the new stable legacy key and compact label.
- `CC_SkillProgression.js` v0.3.5: exposes Sword of Phoenix in the WARRIOR skill-level progression list.
- `CC_BattleSkillDefinitions.js` v0.2.8: validates the optional formula-owned `currentHpScaling` object while keeping schemaVersion 1.
- `CC_ActorSkillExecution.js` v0.5.4: validates formula scaling, defers Saren Skill 164 / 166 damage to visible frames 18 / 20, and creates the Sword of Phoenix AoE range marker on successful activation.
- `CC_BuffDebuff.js` v0.9.3.3: resolves the additive coefficient from the source Actor's live HP ratio.

## Compatibility boundaries

- Saren's Slot 1 Fire Slash and approved VFX settings are unchanged.
- Saren's Slot 2 Elegant Air (0 Mana / 18-second cooldown / up to 4-second ally Ultimate reduction) is unchanged.
- Universal Slot 3 remains the Ultimate and still maps to Actor animation `skill2`.
- No change to native MP / TP, normal attacks, party Mana cap, Skill Chain, Critical, Damage Popup, target priority, other Actors or plugin order.
- No new image asset or VFX preset is required.
- Auto Skill remains data-owned by Skill 166.

## Validation boundary

Source syntax / JSON checks pass. The loader harness resolves eight definitions and eight legacy mappings with zero errors / warnings; the focused execution harness resolved Skill 166 as Slot 3 and applied three 270-damage packets at 50% HP / 100 ATK, committing 2 Mana once and a 22-second Slot 3 cooldown. The standalone formula test also matches the expected 2.10×–3.30× coefficient curve. Source syntax, the impact-scheduler harness and the AoE marker lifecycle / style harness pass. Actual RPG Maker MZ 1.8.0 testing must confirm the Slot 3 UI, current-HP damage curve, all-frontline target set, frame-20 popup timing, frame-18 Fire Slash popup timing, orange 125 px AoE marker visibility / fade, resource commit and regression of Elegant Air. Android concurrency / performance is also separate validation; this implementation adds no new animated image or runtime particle system.
