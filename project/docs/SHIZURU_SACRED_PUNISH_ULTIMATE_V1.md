# Shizuru — Sacred Punish Ultimate v1

**Status:** Source implementation candidate 0.1.0 / RPG Maker MZ 1.8.0 playtest pending  
**Development branch:** `feature/shizuru-sacred-punish-ultimate`  
**Base:** `feature/rpgmaker-class-role-integration` @ `a0ff52909b55bf9c1b3565492aa589d018f448df`  
**Engine:** RPG Maker MZ 1.8.0  
**Battle resolution:** 1280×720 / Windows and Android

## 1. Design intent

Sacred Punish is Shizuru / Actor 3's Slot 3 Ultimate. Preserve the original Shizuru identity: a strong single-target Physical strike followed by a personal Physical damage-absorbing barrier.

The skill must complement, not replace, Shizuru's two existing Normal Skills:

- Saint Heal (Slot 1): heals the living deployed ally with the lowest HP percentage.
- Protection (Slot 2): grants an individual Physical barrier to nearby living allies.
- Sacred Punish (Slot 3): deals a strong single-target Physical hit, then grants a stronger personal barrier to Shizuru.

Party-wide defensive effects remain the responsibility of Protection. Sacred Punish does not add party healing, party buffs, or a second team-wide shield.

## 2. Actor / database assignment

| Property | Value |
|---|---|
| Actor | Shizuru / Actor 3 |
| Combat Archetype | KNIGHT |
| Slot | 3 / Ultimate |
| Native Skill ID | 169 (currently a null record) |
| Native Skill name | Sacred Punish |
| Actor animation | `actor_03_skill2.png` |
| Definition key | `knightSacredPunish` |
| Compact label | `PUNISH` (subject to UI width validation) |

The intended Actor Note becomes:

```text
<CCBattleAttackRange:42>
<CCBattleSkillSlot1:167>
<CCBattleSkillSlot2:168>
<CCBattleSkillSlot3:169>
```

No Actor ID, Class ID, animation profile, slot meaning, or existing Skill ID is renumbered.

## 3. Working gameplay values

These are the initial design values for implementation and playtesting. They are not a final balance lock.

| Setting | Initial value |
|---|---:|
| Mana cost | 2 |
| Slot 3 cooldown | 20 seconds |
| Damage target | One valid enemy |
| Primary target policy | Frontmost valid enemy in Shizuru's existing strike range |
| Damage type | Physical |
| Level 1 damage coefficient | 2.20 × Effective ATK |
| Damage Skill Level growth | +10% relative per level above Level 1 |
| Barrier recipient | Shizuru only |
| Level 1 barrier capacity | 12% of Shizuru's Max HP |
| Barrier Skill Level growth | +10% relative capacity per level above Level 1 |
| Barrier duration | 10 seconds |
| Auto Skill | Disabled |

### 3.1 Physical damage

Use the shared formula pipeline. Do not use a native RPG Maker damage formula, MP, TP, or a separate damage resolver.

```
RawDamage = EffectiveATK * 2.20
            * (1 + 0.10 * (SkillLevel - 1))
```

The current shared pipeline then applies the target DEF denominator, DEF state modifier, element factor, other damage modifiers, 85%–115% variance, Critical and Skill Chain. Sacred Punish does not receive special DEF penetration.

Illustrative Level 1 reference: with Shizuru at 23 Effective ATK and a target at 20 DEF, pre-variance damage is approximately 47. This is a comparison point, not a guaranteed combat result.

### 3.2 Personal barrier

Use the existing physical-barrier implementation and calculate capacity from Shizuru's live Max HP:

```
BarrierCapacity = floor(
    ShizuruMaxHP * 0.12
    * (1 + 0.10 * (SkillLevel - 1))
)
```

At the prototype's current 130 Max HP baseline:

| Skill Level | Capacity |
|---:|---:|
| 1 | 15 HP |
| 2 | 17 HP |
| 3 | 18 HP |
| 4 | 20 HP |
| 5 | 21 HP |

The barrier absorbs Physical direct damage through the existing barrier path. Magical damage and Poison / Burn ticks bypass it. DEF / damage-resistance handling remains owned by the existing incoming-damage pipeline.

**Barrier replacement rule:** there is only one active physical-barrier record per Actor. Sacred Punish replaces Shizuru's existing barrier with its newly calculated personal barrier; it does not stack. This affects only Shizuru's barrier. Protection barriers already applied to other allies are unchanged.

This is intentionally stronger than Protection's Level 1 8% / Level 5 11.2% barrier, but applies only to Shizuru and lasts 10 seconds rather than 12 seconds.

## 4. Animation and effect order

Shizuru's existing Slot 3 atlas is already registered as a 30-frame, 6-column × 5-row sheet at 20 FPS. Its wide 965 × 640 cells and fixed-cell renderer must remain unchanged.

Intended order:

1. Player activates Sacred Punish; 2 Mana and the 20-second Slot 3 cooldown are committed once.
2. Shizuru plays the existing Slot 3 animation.
3. At a frame-aligned impact callback, execute the Physical damage against the locked primary target.
4. After the damage action, grant Shizuru the personal barrier.
5. The golden personal barrier VFX is shown and remains attached to Shizuru while that exact barrier remains active.

**Impact-frame selection is pending visual frame inspection / MZ playback.** Do not guess a frame from Saren's animation or trigger damage immediately just to avoid implementing frame timing. The callback must be selected from Shizuru's own `actor_03_skill2.png` clip and confirmed in RPG Maker MZ 1.8.0.

Mana and cooldown commit on successful activation, matching the existing deferred-hit behavior. If the animation is interrupted before its impact callback, pending damage and barrier actions are discarded; the committed cost and cooldown are not refunded. Once the impact callback runs, both ordered gameplay effects complete.

## 5. VFX direction

Use a restrained golden / warm-white presentation consistent with the current Protection identity:

- A short, source-anchored charge cue during Shizuru's preparation.
- A localized gold-tinted, target-grounded impact burst on the same callback as the damage, immediately before visible Slot 3 frame 10.
- A personal golden barrier shell around Shizuru after the barrier is granted.
- The persistent shell follows Shizuru's stable profile-based ground pivot and is linked to the exact barrier object. Depletion, expiry, replacement, recipient removal, and battle-end cleanup must use the existing shell lifecycle.
- No screen-wide flash, screen dim, camera shake, or excessive pulsing.

Reuse the shared Battle VFX renderer and procedural textures where practical. No new actor animation sheet is required. The existing Saint Heal and Protection presets must remain visually unchanged.

## 6. Engine integration requirements

The current branch already has the core building blocks:

- Actor-owned single-enemy skill targeting and frontmost target acquisition.
- Formula-based Physical damage through Effective ATK and target DEF.
- Skill Level scaling, variance, Critical, Skill Chain, Mana and per-slot cooldown handling.
- Physical barrier application and incoming Physical damage absorption.
- Persistent Protection shell rendering, barrier-object tracking, durability tint, stable ground pivot, and cleanup.

Required extensions for Sacred Punish:

1. Add the Skill 169 native record, Actor 3 Slot 3 assignment, and `knightSacredPunish` mapping.
2. Add a validated Skill 169 tactical definition with a single-target formula damage effect followed by a self-only physical barrier effect.
3. Extend the protection effect target selector to support the acting Actor (`source`) without changing Protection's existing `allAlliesWithinRange` behavior.
4. Add data-driven frame timing for the damage and the following barrier effect. Prefer a reusable per-effect timing contract over another Actor / Skill-ID-specific hardcoded callback.
5. Generalize the existing VFX barrier-capture path so a successful Sacred Punish cast can capture the barrier object applied to Shizuru and render its shell. Do not break the existing Shizuru Protection capture / animation-end fallback.
6. Add the new skill to Knight Skill Progression and the read-only Skill Database Adapter.
7. Update README / version / install notes and provide a dedicated MZ playtest checklist after source implementation.

No plugin positions should change. Native MP / TP, PriConne Union Burst behavior, native `Game_Action`, and additional battle currencies are out of scope.

## 7. Validation checklist

### Data and skill identity
- [ ] Skill 169 is Sacred Punish; Skills 167 and 168 remain Saint Heal and Protection.
- [ ] Actor 3 owns Slot 3 = 169; Slot 1 and Slot 2 assignments remain unchanged.
- [ ] All eight prior definitions remain valid and the new definition loads without duplicate legacy mappings.
- [ ] Slot 3 still selects `actor_03_skill2.png`; no animation profile or atlas geometry changes.

### Activation and target
- [ ] Sacred Punish requires 2 Mana and starts a 20-second Slot 3 cooldown exactly once.
- [ ] An invalid / missing primary target prevents activation without spending Mana or starting cooldown.
- [ ] Target selection uses Shizuru's current valid strike-range query and respects a valid manual focus.
- [ ] The selected enemy remains locked while the skill is queued.
- [ ] Damage occurs on the approved Shizuru animation impact frame, not on activation.
- [ ] Interruption before impact discards both pending effects; no duplicate hit or late barrier occurs.

### Damage and barrier
- [ ] Formula uses Effective ATK × 2.20 and +10% relative growth per Skill Level.
- [ ] Target DEF, variance, Critical, Skill Chain, and popup behavior use the existing shared pipeline.
- [ ] Barrier uses Shizuru's live Max HP and +10% relative capacity growth per Skill Level.
- [ ] Barrier is applied to Shizuru only; other allies receive no Sacred Punish barrier.
- [ ] Physical direct damage is absorbed; Magic and Poison / Burn bypass it.
- [ ] Barrier replaces rather than stacks with Shizuru's current barrier.
- [ ] Barrier expires after 10 seconds or earlier on depletion.

### VFX and regression
- [ ] Impact VFX aligns with the actual hit frame and selected target.
- [ ] Golden shell appears on Shizuru and follows her through movement, row changes and facing changes.
- [ ] Shell durability tint, fade on depletion / expiry / replacement, and battle cleanup work.
- [ ] Existing Protection recipient shells remain correct for every eligible ally.
- [ ] Saint Heal targeting, healing, delayed popup, and caster / receiver effects remain unchanged.
- [ ] Shizuru's basic attack, melee pursuit, ally collision, and all three animation clips remain correct.
- [ ] Rino and Saren skill behavior, plugin order, Mana regeneration, and victory handling remain unchanged.

## 8. Reference

- PriConne Shizuru skill reference: https://priconne.arcticpasserine.com/characters/shizuru/
- The original Sacred Punish identity is used as a design reference only. Its raw numerical values and PriConne battle loop are not copied.
- Repository baseline: `feature/rpgmaker-class-role-integration` at `a0ff529`.

## 9. Source integration 0.1.0

A first implementation candidate is now committed on `feature/shizuru-sacred-punish-ultimate`.

- Actor 3 assigns Skill 169 to Slot 3; native Skill 169 is Sacred Punish and retains the current 167 / 168 records.
- The Actor-owned definition contains ordered damage and self-barrier effects, 2 Mana, 20-second cooldown, 2.20× Effective ATK, 12% source-Max-HP barrier and 10-second duration.
- The shared executor now supports reusable `executionTiming: { mode: "skillFrame", frame: N }` groups for damage / protection actions. Sacred Punish currently uses frame 10 as a provisional impact candidate.
- The self-barrier uses the existing physical-barrier API, with replacement semantics. The VFX engine now captures barriers applied after activation and binds the shell to the exact barrier object.
- The adapter, Knight progression table, progression-menu rank details and golden VFX preset are updated. The progression menu shows both the damage coefficient and personal barrier percentage at each Skill Level. `CC_BattleVFX.js` v0.8.40 adds an optional tint to the shared `groundBurst` renderer for Sacred Punish's localized target impact. Existing plugin positions and Shizuru animation assets are unchanged.

Source validation: the six modified JavaScript plugins pass V8 syntax compilation; Actor / Skill / definition / preset consistency assertions pass; the extracted frame queue / callback helper harness passes 13/13 checks. These checks do not establish an RPG Maker MZ playtest result. The frame-10 hit, damage / popup, barrier behavior, persistent shell, interruption behavior and cross-skill regression remain pending the accompanying playtest checklist.

## 10. Timing and visual offset test 0.1.1

The user inspected the Slot 3 clip and assigned these visible-frame cues:

| Visible frame | Expected event |
|---:|---|
| 8 | Damage popup / hit result; the ordered damage effect and following self-barrier gameplay effect are committed by the callback immediately before this frame. The localized target-grounded impact cue also fires on this frame. |
| 18 | Shizuru's persistent personal golden barrier shell becomes visible. |

The gameplay barrier is still applied at frame 8 so the damage and barrier remain one atomic ordered effect group. Only the shell presentation is delayed until frame 18. The VFX sequence captures the exact barrier object when the gameplay effect applies and retains it until the authored shell event. Preset event counters represent completed-frame callbacks: callback 7 fires as visible frame 8 begins, and callback 17 fires as visible frame 18 begins.

For a positioning test, `CC_AnimationProfiles.json` now gives Shizuru a 24px forward X art offset for one-based skill slot 3. `CC_ActorAnimation.js` v0.9.1.18 resolves the direction from the profile's source-facing plus current flip state. The correction moves only the rendered actor artwork while Sacred Punish is playing; it does not move the logical battlefield anchor, party card, collision footprint, targeting, projectiles, popup anchors, or any other animation. The offset disappears automatically when the clip returns to idle.

The original frame-10 / frame-11 timing in source integration 0.1.0 is superseded by this 0.1.1 test. The new visible-frame assignments and 24px visual offset are not yet accepted in-engine; validate them with the dedicated 0.1.1 playtest checklist.

## 11. Forward offset adjustment 0.1.2

The positioning test is increased from +24px to **+100px forward** for Shizuru's one-based skill slot 3 in `CC_AnimationProfiles.json`. The `CC_ActorAnimation.js` v0.9.1.18 implementation is unchanged; it applies the profile value along the current facing direction while that skill clip is active.

This is a data-only visual adjustment. It does not move the tactical root, movement path, collision footprint, target queries, damage popup anchors, projectile anchors, or any other Shizuru action. The frame-8 impact / damage and frame-18 personal-shell presentation remain unchanged. The +100px position is a test candidate and still requires MZ visual acceptance.


## 12. Forward offset adjustment 0.1.3 — +300px test

The Shizuru Slot 3 profile value is increased from +100px to **+300px forward**. `CC_ActorAnimation.js` v0.9.1.19 raises validation for `skillArtOffsetXBySlot` from ±120px to ±400px. The profile schema and facing-relative application remain unchanged.

The offset is resolved only while the actor animation state is `skill` and the active one-based slot is 3. When Sacred Punish completes or the animation changes to idle, walk, damage, death, or another state, the slot-specific correction resolves to zero and the artwork returns to its normal profile position. It does not move the logical battlefield root, collision footprint, movement, target selection, damage popup / VFX anchors, or any other skill / animation state.

This +300px value is a visual test candidate only. Confirm the forward shift and automatic return in RPG Maker MZ 1.8.0 before acceptance.


## 13. Slot 3 source-facing correction 0.1.4

The +300px candidate in 0.1.3 moved in the wrong visual direction because the renderer used Shizuru's profile-wide `sourceFacing: "left"` for all attack / skill atlases. Inspection of `actor_03_skill2.png` shows that this Slot 3 sheet is authored facing right. Mirroring it as if it were left-facing caused the visual orientation and the perceived forward shift to be reversed.

The profile now declares:

```json
"skillSourceFacingBySlot": {
  "3": "right"
}
```

`CC_ActorAnimation.js` v0.9.1.20 validates optional per-slot source-facing overrides and uses the selected slot's source orientation when deciding whether to mirror its atlas. The +300px art offset is calculated from the profile's configured `defaultFacing` (the Actor's combat-forward direction), not from the atlas source orientation. These are separate concepts: the source-facing override determines mirroring; `defaultFacing` determines which direction is forward in the battle scene.

The correction is limited to Shizuru's Slot 3. Slot 1 / Slot 2, normal attacks, idle / walk / damage / death and other Actors retain their prior orientation rules. The offset is still active only while Slot 3's skill animation is active and returns to zero when the animation changes state or ends. The logical battlefield root, movement, collision, targeting, damage popup / VFX anchors and combat values are unchanged.

This fixes the source-level orientation mismatch; confirm the visible forward direction, +300px position and automatic reset in RPG Maker MZ 1.8.0 before marking the visual test accepted.


## 14. Slot 3 sprite orientation correction 0.1.5

The 0.1.4 test set `skillSourceFacingBySlot["3"] = "right"`. The user tested this in RPG Maker MZ and reported that Shizuru's Slot 3 artwork became flipped. The 0.1.5 profile changes this override to `"left"`, restoring the prior unflipped sprite appearance.

The +300px offset remains positive. In plugin v0.9.1.20, two independent choices are used:
- `skillSourceFacingBySlot["3"]` determines whether the selected skill atlas needs horizontal mirroring to face the Actor's combat direction.
- `defaultFacing` determines which screen direction is forward for the art translation.

For Shizuru, Slot 3 source-facing is now left and default combat-facing is right. The sprite should therefore return to its previous orientation, while the +300px visual translation still moves toward the enemy side. Do not change the atlas-facing assumption again without an MZ screenshot / playtest.

Only the profile JSON value changes from 0.1.4. The plugin, logical battlefield root, movement, collision, target selection, popups, other animation states and combat values remain unchanged. Confirm the expected orientation and forward translation in MZ 1.8.0.
