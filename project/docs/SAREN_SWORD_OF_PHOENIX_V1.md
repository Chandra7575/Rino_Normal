# Saren — Sword of Phoenix Ultimate v1

**Date:** 2026-12-24  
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

### Fire Slash (Slot 1) cleave geometry

Fire Slash remains Saren's 1-Mana / 7-second Normal Skill, keeps its existing 2.7368421053× Effective ATK damage coefficient, and retains the approved `fiery_slash` spritesheet / VFX settings. It no longer applies an ATK buff; its only combat effect is its damage cleave. Its damage now cleaves enemies in a compact horizontal ellipse around the selected primary enemy:

| Setting | Value |
|---|---:|
| Primary target | Frontmost valid enemy in Saren's existing 42 px front-side melee strike reach |
| Damage shape | Ellipse centered on the selected primary target |
| Horizontal footprint-gap radius | 80 px |
| Vertical footprint-gap radius | 36 px |
| Damage impact | Visible `skill0` frame 18; callback after frame 17 completes |
| Preview | Translucent orange ellipse, follows the primary target, fades over 1.2 seconds |

The resolver measures the remaining horizontal and vertical gaps between enemy footprints using the same 0.42 footprint inset as `enemyAreaDistance`, then checks the ellipse equation `(horizontalGap / 80)^2 + (verticalGap / 36)^2 <= 1`. The primary target is always inside the ellipse. This is not a strict lane filter: enemies in adjacent lanes can be hit only when their vertical footprint gap also fits the 36 px semi-axis. The target set is re-evaluated at the visible frame-18 impact. Manual focus selects the ellipse center but does not restrict the cleave to one enemy.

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
| Damage impact | Visible `skill2` frame 29; callback after frame 28 completes |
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

PriConne's original 700 range value is not copied as 700 battlefield pixels. Sword of Phoenix uses the established direct-AoE geometry: **125 px circular radius**, matching the existing Mage Nova damage radius. The 125 px check uses `enemyAreaDistance`, which measures the gap between enemy footprints in 2D; the primary target itself is included. The existing 42 px WARRIOR strike reach remains only the primary-target acquisition requirement.

Fire Slash deliberately uses different geometry: an **80 × 36 px horizontal ellipse** measured against footprint gaps. This keeps the Normal Skill a close cleave rather than duplicating the Ultimate's wider circular blast.

## Damage impact timing

Damage is committed on the selected visible frame of Saren's existing non-looping skill clip:

| Skill | Slot | Visible impact frame | Callback threshold |
|---|---:|---:|---|
| Fire Slash (164) | 1 | 18 | After completed frame 17 |
| Sword of Phoenix (166) | 3 | 29 | After completed frame 28 |

`onActorAnimationFrame` reports the frame that has just completed before the next frame is applied. The executor therefore triggers at callback 17 / 28 so the HP change and damage popup align with visible frame 18 / 29. Mana and cooldown remain committed at successful activation; only the damage packet and popup are deferred. Sword of Phoenix samples Saren's live HP when the frame-29 hit resolves and re-evaluates the 125 px AoE around the originally selected primary target at impact.

If the skill clip is interrupted before its impact frame, the pending hit is discarded. When Saren's Actor Animation runtime is unavailable, the existing immediate-damage path remains the compatibility fallback. Slot 2 Elegant Air and all other Actor skills keep their existing timing.

## AoE range previews

Both markers reuse the existing Arrow Rain marker collection, enemy-field mask, update, follow, fade and cleanup lifecycle. They are presentation-only and do not enlarge the damage area.

**Fire Slash / Slot 1:** translucent orange ellipse with 80 px horizontal and 36 px vertical radii, 0.13 fill alpha, 0.72 outline alpha at 3 px, 0.9 overall alpha and 1.2-second lifetime. It follows the selected primary enemy and is clipped to the enemy battlefield half.

**Sword of Phoenix / Slot 3:** translucent orange circle with 125 px radius, the same fill / outline style, 0.9 overall alpha and 2.4-second lifetime. It follows the selected primary enemy and is clipped to the enemy battlefield half.

No new image asset or plugin position is required; Skill 166 now references a dedicated preset in the shared VFX engine.

## Implementation

- `Actors.json`: Actor 2 Note assigns Skill 166 to Slot 3.
- `Skills.json`: Skill 166 keeps its native ID / name, has a current-HP description and uses `<CCBattleSkill:warriorSwordOfPhoenix>`.
- `CC_BattleSkillDefinitions.json`: Skill 166 owns Mana, cooldown, primary-target acquisition, the 125 px `areaAroundPrimary` damage AoE, formula and Auto Skill policy; its presentation references `saren_sword_of_phoenix`.
- `CC_SkillDatabaseAdapter.js` v0.1.4: recognizes the new stable legacy key and compact label.
- `CC_SkillProgression.js` v0.3.5: exposes Sword of Phoenix in the WARRIOR skill-level progression list.
- `CC_BattleSkillDefinitions.js` v0.2.9: validates circular radii or paired horizontal / vertical ellipse radii, plus the optional formula-owned `currentHpScaling` object while keeping schemaVersion 1.
- `CC_ActorSkillExecution.js` v0.5.6: resolves Skill 164's 80 × 36 px footprint ellipse and Skill 166's 125 px circle at impact, defers damage to visible frames 18 / 29, and creates the matching skill-specific AoE preview.
- `CC_BattleVFX.js` v0.8.0 / `CC_BattleVFXPresets.json`: assigns the `saren_sword_of_phoenix` sequence to Skill 166 and automatically merges the shared low-intensity Slot 3 Ultimate cue; the unique horizontally flipped fire_cleave atlas and target-ground shockwave are retained.
- `CC_BuffDebuff.js` v0.9.3.3: resolves the additive coefficient from the source Actor's live HP ratio.

## Compatibility boundaries

- Fire Slash's targeting is now a compact horizontal cleave; its approved spritesheet, scale, offsets, rotation, opacity, duration and VFX preset remain unchanged.
- Saren's Slot 2 Elegant Air (0 Mana / 18-second cooldown / up to 4-second ally Ultimate reduction) is unchanged.
- Universal Slot 3 remains the Ultimate and still maps to Actor animation `skill2`.
- No change to native MP / TP, normal attacks, party Mana cap, Skill Chain, Critical, Damage Popup, target priority, other Actors or plugin order.
- No external image asset is required. Skill 166 uses the procedural `saren_sword_of_phoenix` preset in `CC_BattleVFXPresets.json`.
- Auto Skill remains data-owned by Skill 166.

## Validation boundary

Source syntax / JSON checks pass. The loader harness resolves eight definitions and eight legacy mappings with zero errors / warnings. The focused geometry harness confirms Fire Slash includes its primary target and enemies within its footprint-based 80 × 36 px ellipse while excluding targets outside the ellipse; the circular 125 px Sword of Phoenix path remains unchanged. The existing Skill 166 execution harness applied three 270-damage packets at 50% HP / 100 ATK, committing 2 Mana once and a 22-second Slot 3 cooldown. The standalone formula test also matches the expected 2.10×–3.30× coefficient curve. Source syntax, the impact-scheduler harness and the AoE marker lifecycle / style harness pass. Actual RPG Maker MZ 1.8.0 testing must confirm Slot 1's 80 × 36 px ellipse / frame-18 multi-target popup / 1-Mana and 7-second cooldown / no ATK buff applied; Slot 3's UI, current-HP damage curve, 125 px area target set, frame-29 popup, circular marker visibility / fade and 2-Mana / 22-second cooldown; plus regression of Elegant Air. Android concurrency / performance is also separate validation; the current cinematic sequence uses the uploaded 30-frame fire_cleave spritesheet plus a bounded target-ground shockwave / dust / impact-particle effect. The prior v0.6.0 procedural flame wave is no longer selected.


## Reference-matched Sword of Phoenix cinematic sequence

The supplied 2.56-second reference MP4 was inspected directly. The existing Saren `skill2` actor clip remains the source of character motion: 30 frames at 20 FPS, with no replacement sheet or actor-specific animation plugin.

The shared VFX preset `saren_sword_of_phoenix` now reproduces the observed phases:

| Visible skill frame | Approx. clip time | Procedural effect |
|---:|---:|---|
| 4 | 0.15s | Small golden energy orb appears beside Saren |
| 10 | 0.45s | Orb expands into a gold-white star-like flash |
| 14 | 0.72s | Battlefield darkening begins; Saren starts the lunge |
| 16 | 0.80s | A screen-scale, filled triangular yellow-orange flame wave grows from beside Saren toward the upper-right, carrying dark rock fragments |
| 26 | 1.28s | Black directional speed lines cut across the flame wave |
| 27 | 1.36s | Brief near-white impact flash |
| 29 | 1.40s | Damage packet and popup resolve |

The event callbacks occur after the preceding visible frame completes. The preset uses callbacks 3 / 9 / 13 / 15 / 25 / 26 for the orb / starburst / dim / flame wave / speed lines / flash; the gameplay impact scheduler uses callback 28 for the visible-frame-29 popup. The main effect is a filled, screen-scale triangular wave, not a narrow sword slash or crescent.

Skill 166 keeps its existing 125 px target-centered AoE, 2-Mana cost, 22-second Slot 3 cooldown, formula base coefficient of 2.10× ATK and up to +1.20× missing-HP bonus. The late hit does not defer Mana / cooldown commitment; only the existing damage packet and popup are scheduled to the reference impact frame. The preset adds no new external image asset or plugin position.

The v0.6.0 source harness verifies the six-component event sequence, 24 staggered debris fragments plus eight embers, continuous wave expansion, normalized opacity and cleanup. It does not render pixels. Final scale, source positioning, facing, screen composition and visual matching remain pending confirmation in RPG Maker MZ 1.8.0.

## Uploaded downward cleave and ground shockwave — v0.7.0

The v0.7.0 preset supersedes the earlier diagonal flame-wave interpretation. Sword of Phoenix now reads as a descending fiery sword cleave that lands at the selected enemy, followed by a low horizontal ground shockwave.

The shared renderer uses the uploaded fire_cleave asset at img/skill-effects/fire_cleave.png: 1152×960 PNG, 6 columns × 5 rows, 30 frames, 192×192 per cell. The atlas contains the descending slash, ground contact, fiery eruption, debris and follow-through. It plays row-major over 60 scene ticks, starting after completed callback 15 (visible skill2 frame 16). The sprite sheet uses the target anchor, follows the selected target during playback and mirrors for Saren's facing direction.

A separate existing groundBurst renderer is configured as a flat expanding shockwave at the target's ground position. It starts after completed callback 19 (visible frame 20), expands primarily horizontally, and adds a brief dust puff and eight bounded rising impact particles. The shared low-intensity Ultimate cue begins earlier on visible frame 2; the old bright frame-20 flash is no longer part of the custom Saren preset. The charge orb / burst retain their visible frames 4 / 10.

| Visible skill frame | Effect |
|---:|---|
| 2 | Shared pale source pulse, low-opacity battlefield dim and brief warm-white flash identify Saren as the Ultimate user |
| 4 | Compact gold orb |
| 10 | Jagged white-yellow starburst |
| 16 | 30-frame downward fire_cleave animation begins at the selected target |
| 20 | Horizontal ground shockwave, dust and sparks |
| 29 | Existing Skill 166 damage packet and popup |

The old phoenixFlameWave and phoenixSpeedLines components remain available in the shared engine but are not part of the current Sword of Phoenix preset. The actor skill2 sheet remains unchanged. Skill 166 gameplay remains unchanged: 125 px target-centered AoE, missing-HP damage scaling, 2 Mana and 22-second cooldown; damage / popup remains on visible frame 29.

Source checks cover JavaScript syntax, JSON / preset validation, exact asset dimensions and allow-list entry, all 30 atlas frame indices, target-anchor following, event ordering and the unchanged Skill 166 gameplay source. This does not verify final PIXI pixel placement. Actual RPG Maker MZ 1.8.0 visual / timing / facing / popup-layering and Android performance tests remain pending.

## Cleave orientation / visibility adjustment — v0.7.1

Sword of Phoenix's target-anchored fire_cleave sheet is now horizontally flipped using the generic spriteSheet flipX option. Automatic left / right facing behavior still applies after the explicit atlas flip. Its configured scale is now 2.0×2.0, approximately 11% larger than v0.7.0. The new alphaBoost=1.05 raises peak sheet alpha to 100% (the prior renderer baseline was 244/255); the existing short fade-in and fade-out remain.

The sheet remains target-anchored with the current −60 / −55 px horizontal / vertical offset. Compared with the previous −35 / −35 px placement, it moves another 25 px toward Saren and 20 px upward. It keeps 30-frame row-major playback over 60 scene ticks, the frame-16 start and the frame-20 ground shockwave. Fire Slash remains unchanged because flipX defaults to false and alphaBoost defaults to 1.


## Cleave position and overlay follow-up — 2026-12-24

The Sword of Phoenix `fire_cleave` sheet now uses `offsetX=-35` and `offsetY=-35` with its target anchor. The horizontal change shifts the sheet approximately 25 px back toward Saren in the facing-relative direction. The separate ground shockwave remains centered on the selected target's ground position. The live editor fallback offset is synchronized to −35 px.

The previous strong Saren-specific dim / flash has been replaced by the shared `ultimate_activation` cue in v0.8.0. It uses a black overlay at 0.14 opacity (48 ticks), a warm-white `0xfff4d8` flash at 0.12 opacity (4 ticks), and a pale blue-white ring around the source Actor at 0.22 opacity (22 ticks). All three begin on visible `skill2` frame 2. These are PIXI overlays / sprites, not native RPG Maker screen-flash or battler-tint commands; the cleave atlas retains its authored colors.

Saren's unique orb, starburst, cleave and target-ground shockwave remain in the custom preset. The shared cue is merged without adding a second dim / flash. Skill 166's frame-29 damage, AoE, formula, Mana and cooldown are unchanged. Actual MZ visual confirmation remains pending.


## Cleave placement refinement — 2026-12-24

The `fire_cleave` sheet now uses `offsetX=-60` and `offsetY=-55` at the existing target anchor. This shifts the sheet 25 px farther toward Saren and 20 px upward from the previous −35 / −35 px position. The horizontal shift is facing-relative. The separate ground shockwave remains at its existing target-ground position.

The change is presentation-only. The actor animation atlas, Skill 166's impact frame, AoE, formula, Mana, cooldown and all other VFX timings remain unchanged. Actual placement and ground-contact alignment must still be checked in RPG Maker MZ 1.8.0.


## Shared Ultimate activation cue — v0.8.0

Saren / Slot 3 now uses the same restrained activation treatment as every other configured or future Ultimate. It begins on visible `skill2` frame 2: a subtle source-attached pale ring identifies Saren, while a low-opacity black battlefield tint and a very brief warm-white flash mark the activation. The shared cue replaces the former strong Saren-specific dim / flash; it does not add duplicate full-screen overlays.

The custom Sword of Phoenix sequence is otherwise retained: charge orb on visible frame 4, starburst on frame 10, downward cleave on frame 16, target-ground shockwave on frame 20, and damage / popup on frame 29. The accepted cleave placement remains `offsetX=-60`, `offsetY=-55`. Skill 166's 125 px AoE, missing-HP damage formula, Mana, cooldown and targeting remain unchanged.
