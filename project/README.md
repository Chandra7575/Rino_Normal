# Chain Chronicle-inspired RPG Maker MZ prototype

## Current Shizuru Saint Heal — Skill 167 / Slot 1

Saint Heal costs **1 Mana** and has a **10-second cooldown**. It automatically heals the living deployed ally with the lowest HP percentage, including Shizuru. Healing is `floor(Effective ATK × [1 + 0.10 × (Skill Level − 1)])`: 100% of Effective ATK at Skill Level 1, scaling to 140% at Level 5. Shizuru's current level-1 loadout has 23 Effective ATK, giving 23 / 25 / 27 / 29 / 32 HP at Skill Levels 1–5. Effective ATK includes equipment, ATK passive ranks and active ATK buffs. Healing is capped at Max HP and cannot revive. A full-HP target does not consume Mana or start cooldown. Auto Skill remains disabled. Existing green casting / recipient VFX tuning remains unchanged; `CC_BattleVFX.js` v0.8.37 corrects Shizuru's caster / self-recipient positioning without retuning the effects. Core Saint Heal activation was confirmed in RPG Maker MZ 1.8.0 on 2026-12-27; the HEAL popup is now scheduled near the end of the receiver-side effect rather than appearing immediately. The delayed popup now uses the receiving Actor's live animation-art bounds and appears just after the receiver convergence sparkles fade (tick 72 of 84); the user confirmed the corrected popup position and completed its dedicated MZ checklist on 2026-12-28. The skill-button preview shows the expected heal and distinguishes a full-HP no-op from unavailable healing dependencies.

Saint Heal's restored HP is applied immediately, but its green `HEAL` popup is queued. `CC_Prototype.js` v0.9.9.128 and `CC_ActorAnimation.js` v0.9.1.17 calculate its position from the current frame's alpha-cropped visible artwork, transformed into scene coordinates with live scale and facing. The popup sits 28px inside the actual visible top edge rather than using the full atlas-cell rectangle. `CC_BattleVFX.js` v0.8.37 still releases it at tick 72 of the 84-tick `healRise`, just after the convergence sparkles fade. The delayed 120-tick fallback uses the same helper. See [popup current-frame bounds changelog](docs/CHANGELOG_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.5.md) and [playtest checklist](docs/PLAYTEST_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.5.md).

Saint Heal popup vertical positioning refinement: the captured popup anchor now sits 28px below the visible artwork's top edge instead of 8px above it. This is a 36px downward adjustment; popup timing and all VFX remain unchanged. See [popup vertical-offset changelog](docs/CHANGELOG_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.4.md) and [playtest checklist](docs/PLAYTEST_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.4.md).

## Shizuru self-skill VFX ground-anchor — v0.8.37 (MZ PLAYTEST PASS)

Optional plugin #20 `CC_BattleVFX.js` now places Shizuru's Saint Heal / Protection caster motes using the stable profile-based ground pivot also used by the Protection shell. The same Shizuru-only pivot is used when she is the Saint Heal recipient. Other Actors retain their existing art-ground placement. The existing preset JSON, particle tuning, offsets, event frames, VFX lifetimes, popup timing and gameplay are unchanged. The renderer's header and runtime diagnostic version are both v0.8.37. V8 source syntax and focused source assertions pass. The user confirmed on 2026-12-28 that the visual behavior works as intended in RPG Maker MZ 1.8.0; diagnostics reported all eight presets ready with no issues. Replace only `js/plugins/CC_BattleVFX.js`, keeping plugin #20 enabled and the existing preset / animation-profile data. The dedicated v0.8.37 playtest checklist is complete. See the [v0.8.37 changelog](docs/CHANGELOG_SHIZURU_SELF_VFX_GROUND_ANCHOR_0.8.37.md) and [completed playtest checklist](docs/PLAYTEST_SHIZURU_SELF_VFX_GROUND_ANCHOR_0.8.37.md).

## Current Shizuru Protection candidate — Skill 168

Shizuru / Actor 3 now has Saint Heal (167) in Slot 1 and Protection (168) in Slot 2. Protection costs 1 Mana, has a 12-second cooldown, grants an individual physical-damage barrier to each living ally within 150 tactical pixels for 12 seconds, and scales from 8% of Shizuru's Max HP at Skill Level 1 to 11.2% at Level 5 (8.8%, 9.6% and 10.4% at Levels 2–4). Reapplication refreshes / replaces capacity instead of stacking. Magical attacks and Poison / Burn ticks bypass it. The user smoke-tested activation in RPG Maker MZ 1.8.0 and reported no runtime errors; the complete gameplay checklist remains pending. Its caster motes now use the v0.8.37 Shizuru stable-ground-anchor correction, which the user confirmed works as intended on 2026-12-28. Skill 169 stays empty.

## Current project status

- **Repository baseline:** `main` includes the character-system integration and M4C1.1 Actor-owned slot binding, merged through PR #2 on 2026-12-19.
- **Active development branch:** `feature/rpgmaker-class-role-integration`.
- **Latest user-confirmed queue baseline:** FIFO queue execution was confirmed in MZ 1.8.0 on 2026-12-20 with `CC_Prototype.js` v0.9.9.80 / `CC_ActorSkillExecution.js` v0.4.2. The current core candidate is v0.9.9.128; it retains the queue / panel work, Actor Skill ID-to-slot identity validation, strict Concentration handling and delayed-victory presentation, ends ally-to-ally collision separation at the enemy-field divider, and automatically resolves `lowestHpAlly` Actor-owned skills to the living party member with the lowest HP percentage. The 2026-12-27 skill-ID migration assigns Shizuru's Saint Heal to native Skill 167, removes the retired Guard / Arcane Nova class-skill fallback paths; the later Protection candidate uses Skill 168 while Skill 169 stays empty. v0.9.9.114 established Shizuru's 42px close basic-attack limit while preserving KNIGHT's 180px engagement / pursuit radius; v0.9.9.115 corrects the approach stopping point so KNIGHT pursuit enters the same body-gap range used by attack eligibility. Shizuru's normal basic-attack damage / popup is configured for attack frame 14. The core also retains Arrow Rain Auto Skill boss use and universal ordinary-hit stun / stagger immunity unless an enemy action explicitly opts in. The user confirmed on 2026-12-21 that Concentration was fixed in the deployed game after replacing stale `CC_SkillChain.js` and `CC_DamagePopup.js` copies that had discarded `chosenTarget` and `skillSlot`; see [the runtime fix note](docs/CHANGELOG_SKILL_ARGUMENT_FORWARDING_RUNTIME_FIX_2026-12-21.md).
- **Enemy roster & custom art direction v1:** The existing Goblin / Gnome / Crow / Treant / Hi_monster identities are placeholders, not the intended production roster. The art direction is to replace them with original custom enemies while retaining the four current runtime behavior profiles (Regular, Scout, Brute and Boss). The recommended first custom-art batch is four distinct designs; Support is a later role that requires explicit custom-battle healing / buff logic. No enemy battler binaries are currently tracked under `project/img/`; art production and integration remain future work. See [Enemy Roster & Custom Enemy Replacement Audit v1](docs/ENEMY_ROSTER_COMBAT_ROLE_AUDIT_V1.md).
- **Current skill database:** Saint Heal is Skill 167 / Shizuru Slot 1 (1 Mana, 10-second cooldown, ATK-scaled recovery); Protection is Skill 168 / Slot 2; Skill 169 remains empty. Eight current definitions / active mappings exist (161–168). The earlier Saint Heal migration was user-confirmed PASS in MZ 1.8.0. The user smoke-tested Protection in MZ 1.8.0 and reported that it works without errors; its detailed gameplay checks remain open. Its new golden VFX is source-integrated and awaiting visual playtest. See [Protection balance changelog](docs/CHANGELOG_SHIZURU_PROTECTION_BALANCE_0.2.0.md), [Protection balance playtest checklist](docs/PLAYTEST_SHIZURU_PROTECTION_BALANCE_0.2.0.md), the [original Protection implementation changelog](docs/CHANGELOG_SHIZURU_PROTECTION_SKILL_0.1.0.md), and [Protection VFX changelog](docs/CHANGELOG_SHIZURU_PROTECTION_VFX_0.1.0.md) and [Protection VFX playtest checklist](docs/PLAYTEST_SHIZURU_PROTECTION_VFX_0.1.0.md), plus the [stable ring-anchor changelog](docs/CHANGELOG_SHIZURU_PROTECTION_RING_ANCHOR_0.8.34.md) and [playtest checklist](docs/PLAYTEST_SHIZURU_PROTECTION_RING_ANCHOR_0.8.34.md).
- **Current core candidate:** `CC_Prototype.js` v0.9.9.128 preserves Shizuru / KNIGHT's 42px body-gap basic-strike limit and 180px engagement / pursuit radius, clamps the approach point 2px inside the same projected body-gap metric used by attack eligibility, and auto-selects Saint Heal's recipient by the lowest HP percentage (current HP / maximum HP). Shizuru herself is eligible; entering / defeated allies are skipped; party order breaks equal-HP ties. The queue re-evaluates the recipient before activation, so no manual ally click is required. Ally-body collision separation is limited to the player formation area; entering the enemy field clears regular melee collision offsets and removes ally-overlap blocks on basic attacks / applicable offensive skills. The user confirmed the reported Shizuru movement / attacking issue is fixed in MZ 1.8.0 on 2026-12-27; broader regression checks remain open. This fixes the case where the route solver considered Shizuru's current position reached at 46px even though the strike limit was 42px. `CC_AnimationProfiles.json` sets Shizuru's basic hit / popup to attack frame 14; Rino and Saren timing are unchanged. Shizuru's normal-attack artwork now advances 25px toward the assigned enemy during the attack state only; the logical root and frame-14 hit timing are unchanged. WARRIOR / Saren front-side and minimum-gap rules remain unchanged. v0.9.9.128 adds a KNIGHT-only Auto Battle fallback: when Shizuru's route is blocked, an ally-overlap gate prevents an in-range attack, or she makes no movement progress, she selects a reachable regular enemy (preferring one other than Saren's current target), retains it to prevent oscillation, and restores the previous target when the alternate is defeated. Manual focus, action locks, hit recovery and AoE evasion retain priority; boss spacing and Saren's Warrior behavior are unchanged. Source syntax passes. The user reported partial MZ improvement on 2026-12-28; detailed playtest and regression checks remain pending. See [the KNIGHT Auto pursuit fallback changelog](docs/CHANGELOG_KNIGHT_AUTO_PURSUIT_FALLBACK_0.9.9.128.md) and [playtest checklist](docs/PLAYTEST_KNIGHT_AUTO_PURSUIT_FALLBACK_0.9.9.128.md). The core also retains v0.9.9.113's Saren Auto target commitment through temporary route blocks, v0.9.9.112's assigned-target collision exclusion, v0.9.9.111 exact-target engagement across Saren's ground-pivot root offset, v0.9.9.110 lane-bound acquisition for unrelated enemies, v0.9.9.109 side-preserving anchor waits/retries and lane-coherent group entry, v0.9.9.108 proactive anchor lookahead, v0.9.9.107 ranged row discipline and attack-path obstruction, and v0.9.9.106 marching lanes, enemy-only collision, persistent crowd routing, forward-only progress and spawn queue. Full plugin source parses in V8 and focused geometry / collision-method tests pass; RPG Maker MZ 1.8.0 playtest remains pending. See [the ally collision boundary changelog](docs/CHANGELOG_ALLY_COLLISION_ENEMY_FIELD_0.1.0.md) and [playtest checklist](docs/PLAYTEST_ALLY_COLLISION_ENEMY_FIELD_0.1.0.md), plus [the Shizuru v0.1.1 changelog](docs/CHANGELOG_SHIZURU_PURSUIT_AND_FRAME14_HIT_0.1.1.md) and [playtest checklist](docs/PLAYTEST_SHIZURU_PURSUIT_AND_FRAME14_HIT_0.1.1.md), along with the original [close-range changelog](docs/CHANGELOG_SHIZURU_CLOSE_RANGE_BASIC_ATTACK_0.1.0.md).
- **Current Buff / Debuff candidate:** `CC_BuffDebuff.js` v0.9.3.8 retains the shared ATK / DEF resolver, per-packet variance, formula preview API and 120-second explicit skill-buff duration cap. It removes Rino’s persistent circular aura and floating ATK / CRIT badges while retaining the ordinary rectangular status-duration chips. Concentration’s one-shot VFX now uses three animated deep-crimson / scarlet spirit wisps in `CC_BattleVFX.js` v0.8.14: they weave upward around Rino from feet to head with 24 red sparkle motes, staggered across a 110-tick sequence. Previous gold / cyan tones are removed from this effect. There is no light curtain, arrow or floor ring. Gameplay buff magnitudes / durations are unchanged. The user confirmed that replacing the stale local v0.8.13 plugin with v0.8.14 resolved the version mismatch; full red-effect visual / cleanup acceptance remains pending. See the [red Concentration VFX changelog](docs/CHANGELOG_RINO_CONCENTRATION_BUFF_VFX_0.9.3.7.md) and [playtest checklist](docs/PLAYTEST_RINO_CONCENTRATION_BUFF_VFX_0.9.3.7.md).
- **Current Status Effects candidate:** `CC_StatusEffects.js` v0.7.5 removes the legacy Arcane Nova / Mage Burn wrapper; generic Actor-owned Poison / Burn effects and status ticking remain intact. Native Skill 167 is now Saint Heal, while former Arcane Nova record remains removed; Skill 168 is Protection and Skill 169 stays empty. The historical M4C8 harness record remains historical; actual MZ migration testing is pending.
- **Latest projectile candidate:** `CC_ArrowProjectile.js` v0.3.26 makes Rino's small, short-lived red basic-arrow trail intrinsic to the projectile, independent of optional `CC_BattleVFX.js` and the Basic Attack VFX setting. The pale-cyan / white bow-side release flash remains controlled separately by `Options > Basic Attack VFX` and fires on completed attack frame 20. Break Arrow's thicker red trail, Arrow Rain's cyan airflow trail, all skill release frames, projectile behavior and damage remain unchanged. The trail uses one lightweight PIXI Graphics object per active Rino basic arrow, a 0.12s point lifetime and a 9-point cap. MZ 1.8.0 visual confirmation remains pending. See the [release VFX changelog](docs/CHANGELOG_RINO_BASIC_ARROW_RELEASE_VFX_0.1.0.md), [release playtest checklist](docs/PLAYTEST_RINO_BASIC_ARROW_RELEASE_VFX_0.1.0.md), and [red-trail changelog](docs/CHANGELOG_RINO_BASIC_ARROW_TRAIL_0.1.0.md) / [playtest checklist](docs/PLAYTEST_RINO_BASIC_ARROW_TRAIL_0.1.0.md).
- **Current Battle VFX:** `CC_BattleVFX.js` v0.8.37 retains the stable Saint Heal receiver anchor and persistent, barrier-linked Shizuru Protection shells. Protection's shell and four short-lived motes follow the actor system's stable logical floor pivot rather than the cropped bitmap's bottom edge, preventing frame-dependent ring drift. v0.8.37 also routes Shizuru's Saint Heal / Protection caster motes and her own Saint Heal recipient effect through that stable pivot; other Actors retain their previous art-ground anchor. The user confirmed both reported positioning corrections in RPG Maker MZ 1.8.0 (ring anchor on 2026-12-27; caster / self-recipient anchor on 2026-12-28). The dedicated v0.8.37 checklist is complete; broader recipient / lifecycle / cleanup regression remains separately tracked. See [ring-anchor changelog](docs/CHANGELOG_SHIZURU_PROTECTION_RING_ANCHOR_0.8.34.md), [ring-anchor playtest checklist](docs/PLAYTEST_SHIZURU_PROTECTION_RING_ANCHOR_0.8.34.md), and [v0.8.37 self-VFX changelog / playtest](docs/CHANGELOG_SHIZURU_SELF_VFX_GROUND_ANCHOR_0.8.37.md) / [checklist](docs/PLAYTEST_SHIZURU_SELF_VFX_GROUND_ANCHOR_0.8.37.md).
- **Previous confirmed projectile behavior:** v0.3.19 remains the user-confirmed MZ baseline for Arrow Rain / Break Arrow trajectory, impact, boss HUD refresh and timing. v0.3.20 adds formula context propagation and still needs the dedicated Damage Formula v1 MZ regression. Do not treat its source tests as an actual playtest pass.
- **Previous user-confirmed Break Arrow baseline:** `CC_ArrowProjectile.js` v0.3.16 passed all 29 documented checks in RPG Maker MZ 1.8.0 on 2026-12-22. The v0.3.18 candidate preserves its tested first-contact interception, ally pass-through, battlefield-edge cleanup, impact damage / popup / critical / Skill Chain, Mana / cooldown, and interruption behavior. It also retains v0.3.17's pre-release target reacquisition while removing the unnatural in-flight redirect. See the completed [v0.3.16 playtest checklist](docs/PLAYTEST_BREAK_ARROW_CONTINUATION_0.3.16.md) and [changelog](docs/CHANGELOG_BREAK_ARROW_CONTINUATION_0.3.16.md).
- **Current Actor skill execution candidate:** `CC_ActorSkillExecution.js` v0.5.9 executes ordered ATK-scaled healing, formula / flat damage, buffs, status effects, debuffs, finite-capacity physical barriers, fixed-time Ultimate cooldown reduction and formula-owned missing-HP scaling from Actor-owned definitions. It supports `lowestHpAlly` primary-target acquisition; Saint Heal / Skill 167 now restores HP through a validated Effective-ATK heal effect. Elegant Air (Skill 165) is assigned to Saren's Slot 2 and is user-confirmed working in MZ 1.8.0 on 2026-12-23. Fire Slash (Skill 164) retains the approved `fiery_slash` preset and uploaded `img/skill-effects/fire_slash.png` spritesheet: 18 cells (6×3, 512×512) play over 30 scene ticks on visible frames 17–26. Its 0.80×0.50 scale, +100/−60px offset, +15° rotation, full opacity and 30-tick duration remain unchanged. Sword of Phoenix (Skill 166 / Slot 3) retains its custom `saren_sword_of_phoenix` presentation in shared `CC_BattleVFX.js` v0.8.3: compact gold orb, white-yellow starburst, uploaded target-anchored 30-frame `fire_cleave` atlas, and a separate horizontal ground shockwave / dust burst. The cleave starts on visible `skill2` frame 16; it remains flipped, 2.0×2.0 and alphaBoost 1.05, with the accepted −60/−55 px offset. **Every successful Slot 3 Ultimate now also receives a shared restrained activation cue on visible `skill2` frame 2:** a pale ring around the caster and 0.40-opacity battlefield dim; no full-screen white flash. Saren's previous stronger dim / flash is replaced rather than duplicated. Skill 166 damage and popup remain on visible frame 29; its 125 px AoE, 2 Mana, 22-second cooldown and missing-HP scaling are unchanged. Rino's Arrow Rain / Skill 163 receives the same shared cue automatically. v0.8.4 retains the v0.8.3 shared tint at 0.40 opacity, with a 12-tick smooth fade-in, 12-tick hold and 60-tick smooth fade-out (1 second; 84 ticks total). The battlefield smoothly darkens, holds, then smoothly returns to normal brightness. The full-screen white flash remains removed; the caster-attached source pulse remains. Rino's Break Arrow (Skill 161 / Slot 1) now has an isolated `break_arrow_charged_precision` preset in `CC_BattleVFX.js` v0.8.11: a crimson-red body aura and inward particles gather during the charge, with a red ground ring positioned from the actor animation's live bottom-center anchor and subtle upward red motes; the charge fades after frame 14 and emits a separate cyan-white bow-side release ring after frame 15. The user confirmed the red body-aura correction in RPG Maker MZ 1.8.0 on 2026-12-26; broader regression checks remain pending. This requires optional `CC_BattleVFX.js` #20 to be enabled in Plugin Manager; Skill 162, Skill 163, projectile behavior and combat values are unchanged. The renderer also preloads only textures referenced by loaded presets, caches the screen-size speed-line texture, and dispatches overdue VFX events rather than dropping them after a skipped frame callback. Code inspection identified first-use actor-atlas compaction and the overlapping full-screen cue / target cleave as possible stutter sources; repeated-cast GPU cost still needs MZ profiling. Source checks pass; actual MZ 1.8.0 visual / performance testing remains pending. See the [VFX v0.8.3 smooth-transition changelog](docs/CHANGELOG_BATTLE_VFX_SMOOTH_TRANSITION_0.8.3.md) and [MZ playtest checklist](docs/PLAYTEST_BATTLE_VFX_ENGINE_V1.md). The old Saren-only VFX plugin has been removed. Fire Slash's 80 × 36 px footprint-based horizontal ellipse and damage-only effect are retained. No Mage damage skill is currently assigned; future Mage content will receive a new approved Skill ID.
- **Leader Skill v1:** optional plugin #19 `CC_LeaderSkill.js` v0.1.2 reads the first Actor in the native MZ battle party as leader. Rino grants party ATK +5%; Saren grants party damage taken −5%. Its persistent indicator appears in the second row of the existing top HUD; the v0.1.1 floating badge was removed after user feedback. Both the underlying effects and revised integrated top-HUD placement are user-confirmed in MZ 1.8.0 on 2026-12-23. Party-menu presentation remains future work. See [spec](docs/LEADER_SKILL_V1.md), [changelog](docs/CHANGELOG_LEADER_SKILL_V1.md) and [playtest checklist](docs/PLAYTEST_LEADER_SKILL_V1.md).
- **Target Priority v1:** `CC_Prototype.js` v0.9.9.97, `CC_BattleSkillDefinitions.js` v0.2.5 and `CC_ActorSkillExecution.js` v0.5.0 implement frontmost-enemy / frontline-ally selection while preserving manual focus, queue locks, boss invasion handling and Auto Strategy boundaries. Source syntax / focused harness checks pass; user-confirmed MZ 1.8.0 playtest PASS on 2026-12-23. See [spec](docs/TARGET_PRIORITY_V1.md) and [playtest record](docs/PLAYTEST_TARGET_PRIORITY_V1.md).
- **Current skill architecture:** Slots 1–2 are Normal Skills; Slot 3 is the Ultimate; animation sheets map Slot 1 → `skill0`, Slot 2 → `skill1`, Slot 3 → `skill2`. The architecture is locked except for a documented engine-level emergency.
- **Previous movement / collision baseline:** `CC_Prototype.js` v0.9.9.72, confirmed on 2026-12-18.
- **Character-system milestone status:** M4C1.1 slot binding and M4C2 generic single-target damage are user-confirmed in MZ 1.8.0. M4C8 ordered status / debuff execution is source- and harness-complete, but its in-game status/debuff acceptance is deferred because the current playable roster has no Mage Actor. Power Slash / current-Actor regression can be tested now; do not mark M4C8 accepted from its historical Arcane Nova harness alone; a future Mage skill must be tested in MZ. Protection's physical barrier is now a data-owned source candidate; Shizuru no longer uses class-derived Guard activation. Per-Actor Auto Skill evaluation remains subsequent roadmap work.

Use [VERSION.txt](docs/VERSION.txt) as the authoritative version / validation manifest, [INSTALL.md](docs/INSTALL.md) for file replacement instructions, and [CHARACTER_SYSTEM_LONG_TERM_ROADMAP.md](docs/CHARACTER_SYSTEM_LONG_TERM_ROADMAP.md) for the migration sequence. The latest skill metadata / definition validation hardening is recorded in [CHANGELOG_SKILL_PLUGIN_ALIGNMENT_0.2.1.md](docs/CHANGELOG_SKILL_PLUGIN_ALIGNMENT_0.2.1.md). Source syntax or mock-harness success is not equivalent to an actual MZ Playtest.

## RPG Maker MZ database integration — initial pass

The native MZ database now supplies live Actor ATK / DEF through `param(2)` / `param(3)`, and mapped Enemy DEF through `Enemies.json`. The first data-integration pass also corrected Rino's Hunter weapon, Michelle's Sorcerer weapon and Gale's Martial Artist headgear to match their Class proficiencies while preserving the two weapon ATK bonuses. Tactical enemy HP / ATK remain on the prototype tuning path. See [the database integration audit](docs/MZ_DATABASE_INTEGRATION.md) for the mappings, the remaining 18 unresolved Class learning references and the MZ playtest checklist.

## Damage Formula v1 — source implementation candidate

The shared PriConne-inspired ATK / DEF resolver is now implemented in the active branch. Formula skills use live Actor `param(2)`, mapped Enemy database DEF, Skill Level scaling (+10% per level above 1), the DEF/300 denominator, 85%–115% independently rolled variance, x2.00 base Critical and the existing Skill Chain multiplier. Basic attacks also scale from live Actor ATK while preserving their starting damage baseline.

Current formula-mode damage skills: Rino / Actor 1 — Break Arrow (161) and Arrow Rain (163); Saren / Actor 2 — Fire Slash (164) and Sword of Phoenix (166). Saint Heal (167) uses an ATK-scaled recovery formula, and Elegant Air (165) uses cooldown support rather than a damage formula. No Mage damage skill is currently assigned. Element matchups remain neutral until the Attribute chart is approved. Poison / Burn remain status-specific.

Source validation: six changed plugin files pass syntax checks; the six damage / effect arrays pass the extracted exact-source effect validator with zero issues; the exact-source formula helper harness passes 16/16 assertions. Actual RPG Maker MZ 1.8.0 playtest is **pending**. Replace only the six plugin files and tactical skill-definition JSON listed in [INSTALL.md](docs/INSTALL.md). See [the implementation changelog](docs/CHANGELOG_DAMAGE_FORMULA_V1.md) and [the playtest checklist](docs/PLAYTEST_DAMAGE_FORMULA_V1.md).

## Reusable projectile impact areas

Projectile skills can declare an optional `impactArea` object in `data/CC_BattleSkillDefinitions.json`. `spreadOnly` provides visual scatter with assigned-target-only damage. `damageArea` evaluates each projectile impact independently against valid enemy footprints, so one arrow may hit multiple enemies and multiple arrows may hit the same enemy.

For circular damage areas, `radiusPx` is the impact collision radius around each arrow's landing point. Optional `scatterRadiusCells` separately controls how far projectile landing points are distributed around each assigned target, measured in live battlefield cell widths.

Arrow Rain / Skill ID 163 uses:

```json
"impactArea": {
  "mode": "damageArea",
  "shape": "circle",
  "radiusPx": 26,
  "scatterRadiusCells": 1.0,
  "targetPolicy": "allValidEnemies"
}
```

All 10 arrows are scattered in a circular disk with radius equal to 1.0 times the current battlefield cell width around each round-robin assigned target. A translucent orange circular marker shows each disk, follows its target and is clipped to the enemy-side battlefield region so it does not tint the allied formation or HUD. Each arrow follows one continuous curved flight all the way to its assigned scatter point on the target's visible ground line. Its rotation follows the curve's tangent, gradually turning downward as the arrow descends; there is no separate vertical-drop phase or mid-air direction snap. The actual landing points are clamped to the enemy battlefield interior with a 39px edge margin (half the 78px projectile length), so the arrow graphic stays inside the lower, upper and side boundaries. This clipping only affects points that would otherwise leave the battlefield; the 1.0-cell scatter radius and 26px impact collision radius are unchanged. When an arrow lands, each active, living, non-entering enemy whose visible footprint intersects the 26-pixel impact circle receives one 34-damage event and one popup. Damage stacks by the number of separate arrow impacts that hit the enemy. If an assigned target dies, leaves the battlefield or disappears after release, the arrow continues to its final known ground position and is not retargeted. At touchdown, it checks every still-valid enemy intersecting its 26-pixel impact circle. An arrow that successfully damages at least one valid enemy disappears immediately on impact. An arrow with no successful hit stays at its landing point for 1.0 second, then fades over 0.7 seconds, making the remaining arrows a visible miss count. Each grounded miss receives a dark-tinted copy of the actual arrow sprite as its shadow. The shadow uses the same anchor and rotation as the arrow, is scaled 1.04x and offset 2px right / 3px down. No separate oval, contact mark, bounce or settling movement is added; the arrow rests still for the existing 1.0-second hold and 0.7-second fade.

For other projectile skills, `damageArea` can still be used without `scatterRadiusCells` for target-centered impacts. Elliptical damage areas use `radiusX` / `radiusY`. For non-projectile direct skills, `targeting.effectTargets.mode: "areaAroundPrimary"` and `maxDistancePx` remains the direct-damage AoE mechanism. See [the schema guide](docs/BATTLE_SKILL_DEFINITION_SCHEMA_V1.md), [the v0.3.8 hit/miss-visibility note](docs/CHANGELOG_ARROW_RAIN_HIT_MISS_VISIBILITY_0.3.8.md), and [the v0.3.13 sprite-silhouette shadow note](docs/CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.13.md).

## Locked skill-slot architecture

Every ally uses the same permanent slot contract: Slot 1 = Normal Skill 1 / `skill0`; Slot 2 = Normal Skill 2 / `skill1`; Slot 3 = Ultimate / `skill2`. Each Actor owns their skill kit; Classes continue to control combat role and positioning, not skill ownership. Redesign is permitted only for a fundamental engine limitation or critical compatibility emergency. See [the locked architecture contract](docs/SKILL_SLOT_ARCHITECTURE_LOCK.md).

## Rino's corrected skill kit

| Slot | Type | Skill ID | Skill | Effect | Mana / Cooldown |
|---|---|---:|---|---|---|
| 1 | Normal | 161 | Break Arrow | 1.60 × Effective ATK to one enemy (46.4 raw reference at Level 1) | 1 / 10s |
| 2 | Normal | 162 | Concentration | Self: +12% ATK for 12s and +3 percentage points Crit Rate for 99s | 1 / 8s |
| 3 | Ultimate | 163 | Arrow Rain | 10 arcing arrows at 0.162 × Effective ATK each (1.62 total if all ten hit one target); existing 1.0-cell scatter and 26px impact circle | 2 / 14s |

Rino Skill Balance v1 is **user-confirmed working in RPG Maker MZ 1.8.0 on 2026-12-22**: Break Arrow uses 1.60 × Effective ATK; Arrow Rain uses 0.162 × Effective ATK per arrow; Concentration grants +12% ATK for 12s and +3 percentage points Crit Rate for 99s. Buff potency scales by +10% relative per Skill Level above Level 1. See [Rino Skill Balance v1](docs/RINO_SKILL_BALANCE_V1.md). `CC_BuffDebuff.js` v0.9.3.5 retains the gameplay buffs and ordinary rectangular duration chips; its persistent aura / floating badges are removed. `CC_BattleVFX.js` v0.8.14 now renders three deep-crimson / scarlet / rose-red spirit wisps that weave upward around Rino with 24 red sparkle motes over a staggered 110-tick sequence. The cue starts after completed Slot 2 frame 2; no light curtain, arrow, floor ring or persistent aura is used. The actual +12% ATK / 12s and +3 percentage-point Crit Rate / 99s effects are unchanged. The user confirmed that the local plugin was replaced with v0.8.14; detailed visual / cleanup acceptance remains pending. See the [red Concentration VFX changelog](docs/CHANGELOG_RINO_CONCENTRATION_BUFF_VFX_0.9.3.7.md) and [playtest checklist](docs/PLAYTEST_RINO_CONCENTRATION_BUFF_VFX_0.9.3.7.md). The native Skill database record supplies display name, description, icon and optional target animation; the Actor sheet itself is selected by slot.

**Break Arrow continuation (v0.3.16):** Skill ID 161 remains a single-target, straight-shot skill. If the assigned target dies after the arrow is released, the projectile continues along its original launch ray at the same speed. A swept segment-vs-body-footprint check selects the first living, non-entering enemy intersecting the remaining path, using the core's canonical enemy body dimensions; that enemy receives the normal Break Arrow damage / popup / critical / Skill Chain processing, and the arrow is removed. If no valid enemy intersects the path, the arrow continues until its enlarged sprite clears the battlefield edge. A surviving original target is still hit normally; the arrow does not pierce a survivor, curve, or home toward another target. Allied units do not participate in projectile collision, so the arrow passes through them without being removed or damaging them. User-confirmed all 29 v0.3.16 playtest checks passed in RPG Maker MZ 1.8.0 on 2026-12-22. Mana and cooldown still commit once on activation.

Arrow Rain is a ten-projectile Ultimate: three arrows release after Slot 3 animation frame 11, three after frame 12, and four after frame 13. Arrow impact points are distributed in a circular disk of radius 1.0 times the current battlefield cell width around each assigned target. A translucent orange circle marks each scatter disk on the enemy side and follows the target while the barrage is active. Each arrow follows one continuous arc to the visible ground line; its sprite rotates with the curve's tangent, naturally pointing down as it descends without a separate vertical-drop phase. Actual impact centres are clamped inside the enemy battlefield with a 39px edge margin, enough to keep the complete 78px arrow sprite visible at the lower and side boundaries. The 1.0-cell scatter radius and 26px collision radius remain unchanged except where a scattered point would leave the battlefield. Each individual arrow impact checks a 26-pixel circle against all valid enemy footprints; each enemy hit receives one formula-resolved damage packet per arrow at 0.162 × Effective ATK before DEF, variance, Critical and Skill Chain, so repeated hits stack. Released arrows continue to the assigned target's final known ground position if it becomes invalid; the final coordinate is retained even if the target moves and disappears between waves. Mana (2) and cooldown (14s) are committed once for the whole barrage. Arrows that hit one or more valid enemies disappear immediately; only missed arrows remain visible for a 1.0-second hold and 0.7-second fade, with a close, tinted silhouette shadow copied from the same arrow texture; no detached contact mark or settling movement. The v0.3.8 hit/miss behavior was user-confirmed passed on 2026-12-22. See [the v0.3.11 ground-shadow-position and alignment changelog](docs/CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.13.md) and [playtest checklist](docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.13.md). Arrow Rain now uses a Path of Exile-inspired area-volley presentation (see [Rain of Arrows reference](https://poedb.tw/Rain_of_Arrows)): the existing translucent orange enemy-side scatter circles mark the impact zones, while the ten real arrows travel along their existing natural arcs and descend into those areas in three staggered waves (3 / 3 / 4 after animation frames 11 / 12 / 13). Skill 163 no longer has the old Rino bow-side `windGather` charge or frame-11 bow flare, keeping its visual identity distinct from Break Arrow's crimson precision charge. The pale-cyan 0.16-second airborne trail on each actual Arrow Rain projectile remains in `CC_ArrowProjectile.js` v0.3.23. No fake projectiles or extra damage events are added. The shared `ultimate_activation` fade still applies automatically to every successful Slot 3 skill, including Rino and Saren: 0.40 peak black overlay, 12-tick fade-in, 12-tick hold and 60-tick fade-out, with no full-screen white flash. The v0.9.3.10 preset-loader fix and restoration of Rino / Saren skill effects were user-confirmed in MZ 1.8.0 on 2026-12-27. The user confirmed on 2026-12-27 that the revised v0.9.3.11 Arrow Rain presentation works in RPG Maker MZ 1.8.0. Detailed post-cast diagnostics, interruption / cleanup and broader regression checks remain open. See the [v0.9.3.11 Arrow Rain presentation changelog](docs/CHANGELOG_RINO_ARROW_RAIN_IMPACT_ZONE_STYLE_0.9.3.11.md) and [playtest checklist](docs/PLAYTEST_RINO_ARROW_RAIN_IMPACT_ZONE_STYLE_0.9.3.11.md).
**Mana test shortcut:** During an active prototype battle, run `SceneManager._scene.gainMana(8);` in the RPG Maker developer console to fill the universal battle Mana pool (maximum 8). The user confirmed this console call works in the live battle on 2026-12-22. For a smaller refill, replace `8` with the amount to add. The same call can also be used in an Event → Script command.


## Actor hit-stun and stagger rules

All allied Actors now ignore ordinary incoming damage as a control effect: the hit still reduces HP and creates its normal popup, but does not apply movement hit-stun or a damage-flinch animation. Lethal damage still plays the death animation. An enemy attack or skill can explicitly opt in to interruption with `stunDuration` and/or `staggerDuration` values in seconds.

For current enemy objects, use `attackControlEffects` as the shared fallback, `basicAttackControlEffects` for single/basic attacks, and `telegraphControlEffects` for telegraphed attacks. Telegraphed actions copy their effect values when the wind-up begins. An enemy skill executor can pass `{ sourceEnemy, sourceType: "skill", actionId, controlEffects: { stunDuration: 0.8 } }` as the third argument to `damagePlayer(player, amount, attackContext)`, or use `getEnemyAttackControlEffects(enemy, "skill")`. Positive durations are capped at five seconds; boolean `stun: true` / `stagger: true` uses the existing 0.42-second default. Existing enemy definitions remain non-stunning unless configured. See [the implementation note](docs/CHANGELOG_ARROW_RAIN_SPREAD_AND_CONTROL_IMMUNITY_0.9.9.93.md).

## Manual skill command queue

Manual skill presses enter a bounded six-command FIFO. The head command waits until its Actor finishes movement / attack / skill animations and its slot cooldown and Mana requirements are satisfied. Automatic commands replace a defeated / removed target with the nearest valid in-range enemy; explicitly manual-focused commands stay locked to that target and are cancelled if it dies. Repeated Actor / slot presses create repeated entries, and clicking an occupied queue segment removes that exact command. The queue remains capped at six, retains strict FIFO execution, and takes priority over Auto Skill. Its strip stays at y=84 with a fully opaque dark backing. See [the original queue changelog](docs/CHANGELOG_SKILL_COMMAND_QUEUE_0.1.0.md), [layout changelog](docs/CHANGELOG_SKILL_QUEUE_LAYOUT_0.1.1.md), [target / repeat / removal changelog](docs/CHANGELOG_SKILL_COMMAND_QUEUE_0.1.2.md), and [the new Playtest checklist](docs/PLAYTEST_SKILL_COMMAND_QUEUE_0.1.2.md).

## Battlefield layout polish (CC_Prototype.js v0.9.9.85)

The battlefield keeps the same 1280×720 composition, top HUD, bottom party cards and opaque skill queue. Empty allied-cell boundaries are now thinner and lower contrast. Occupied cells receive a subtle role tint (warm accent for melee, cool accent for ranged), and the selected / drag-preview cell receives a stronger tinted border. Incoming labels such as GROUP x2 sit in a compact top inset above the direction arrow.

Ground Pivot Guides already default to OFF and remain a persistent RPG Maker Options setting. The screenshot's cyan / amber markers mean that option is currently ON in that local MZ configuration; switch it OFF for normal gameplay. The source does not override the user's saved setting.

Install the updated `CC_Prototype.js` in plugin position #1. The bottom Ally Party panel now has five wider positions, with three skill buttons per card. This is a UI capacity change only: it does not cap RPG Maker battle members or alter the 3×3 tactical formation. Keep plugin positions #2–#18 and the skill-slot architecture unchanged. See the [five-card panel changelog](docs/CHANGELOG_ALLY_PARTY_PANEL_0.9.9.85.md) and [MZ Playtest checklist](docs/PLAYTEST_ALLY_PARTY_PANEL_0.9.9.85.md).

## Native party event integration

The prototype battle roster now follows RPG Maker's active battle party. Use the built-in **Event Command → Party → Change Party Member** Add / Remove actions before `StartPrototypeBattle`. For a Rino-only test, keep Actor 1 and remove Actors 2 and 4. Only Database Bridge-mapped Actors are deployed; an unsupported-only party is rejected. See [the event-party changelog](docs/CHANGELOG_PARTY_EVENT_INTEGRATION_0.9.9.75.md) and [MZ Playtest checklist](docs/PLAYTEST_PARTY_EVENT_INTEGRATION_0.9.9.75.md). This is source-checked and awaiting actual MZ 1.8.0 validation.

## Character-system architecture

The universal slot meanings and animation mapping are locked by [SKILL_SLOT_ARCHITECTURE_LOCK.md](docs/SKILL_SLOT_ARCHITECTURE_LOCK.md). The current Rino implementation is a reference kit, not a reason to create class-specific slot rules.

The agreed architecture separates four independent dimensions:

- **Attribute:** FIRE, WATER, WIND, LIGHT, DARK, NEUTRAL.
- **Strategic Role:** ATTACKER, BREAKER, BUFFER, DEBUFFER, BOOSTER, HEALER, TANK, JAMMER.
- **Combat Archetype:** WARRIOR, KNIGHT, ARCHER, MAGE; controls battlefield behavior, movement, strike range and positioning.
- **Individual Skill Kit:** each Actor owns three active Skill ID slots and an optional battle-start passive.

The Actor owns their skill kit. RPG Maker Class supplies the Combat Archetype, not a shared class-owned skill kit. Shizuru / Actor 3 is assigned to the KNIGHT slot and animation-profile manifest. Saint Heal / Skill 167 is assigned to Slot 1 and heals the living ally with the lowest HP percentage using Shizuru's live Effective ATK. Protection / Skill 168 is assigned to Slot 2 and grants nearby living allies individual physical-damage barriers.

## Current configured Actor skills

| Actor | Combat Archetype | Slot 1 | Slot 2 | Slot 3 |
|---|---|---|---|---|
| Rino / Actor 1 | ARCHER | Break Arrow (161) | Concentration (162) | Arrow Rain (163) |
| Saren / Actor 2 | WARRIOR / BOOSTER | Fire Slash (164) | Elegant Air (165) | Sword of Phoenix (166) |
| Shizuru / Actor 3 | KNIGHT / TANK | Saint Heal (167; ATK-scaled lowest-HP heal) | Protection (168; physical barrier candidate) | Sacred Punish (planned) |

Actor 2's native name and strategic role resolve as **Saren / WARRIOR / BOOSTER**. His three active slots are now assigned: Fire Slash (164), Elegant Air (165), and Sword of Phoenix (166). Slot 3 uses the existing `actor_02_skill2.png` animation sheet.


Michelle / Actor 4 remains reserved for the future Mage rollout and has no active skill assignment. Native Skill 168 is Protection and Skill 169 remains an empty placeholder; the former class Guard / Arcane Nova skill fallbacks remain retired. Saint Heal / Skill 167 is assigned to Shizuru's Slot 1 as a lowest-HP-percentage automatic heal. The most-injured living deployed ally is selected automatically, with party order breaking equal-HP-ratio ties; no manual ally click is required. The skill costs 1 Mana, has a 10-second cooldown and restores 100% of Shizuru's Effective ATK at Skill Level 1, scaling by +10% relative potency per level to 140% at Level 5. Healing caps at the recipient's Max HP and does not revive defeated allies.

## Saren Fire Slash — Slot 1 Normal Skill

Fire Slash (Skill 164) costs 1 Mana, has a 7-second cooldown, and deals 2.7368421053× Effective ATK to enemies inside an 80 × 36 px horizontal ellipse around its valid front-side primary target. The hit set is resolved at visible `skill0` frame 18 using remaining enemy-footprint gaps. It applies no ATK buff or other secondary combat effect. Its approved `fiery_slash` spritesheet / VFX preset is unchanged.

Source geometry and marker harnesses pass; actual RPG Maker MZ 1.8.0 damage / popup / no-buff acceptance remains pending.

## Saren Sword of Phoenix — Slot 3 Ultimate

Saren / Actor 2 assigns native Skill ID 166 to Slot 3 and plays the existing `actor_02_skill2.png` clip. The Actor-owned definition is a frontline AoE: 2 Mana, 22-second cooldown, base 2.10× Effective ATK at full HP, with up to +1.20× ATK coefficient as Saren's HP falls. The missing-HP bonus is linear: `1 − currentHP / maxHP`; Skill Levels retain the existing +10% per level above Lv 1. The primary target must be in Saren's existing front-side melee strike reach (42 px default); damage affects every valid enemy within a 125 px radius around that target. Auto Skill remains enabled for bosses, groups of three or more, or aggressive strategy against groups of two or more. The shared Slot 3 cue identifies Saren on visible frame 2. Her custom VFX then shows the orb / starburst on frames 4 / 10, downward cleave on frame 16, target-ground shockwave on frame 20, and damage / popup on frame 29. Her accepted cleave position is −60 / −55 px. Skill 166's damage, AoE, Mana and cooldown are unchanged. Actual MZ 1.8.0 visual / regression testing remains pending.

Source validation passes: plugin syntax and data parsing, Actor Skill Kit / definition cross-validation (seven definitions, seven mappings, seven assigned slots, zero errors / warnings), the 2.10×–3.30× HP coefficient curve, Slot 3 mock-scene execution, and CC_BattleVFX v0.8.0 syntax / preset-schema / Slot 3 cue routing / custom-preset merge / editor checks. Actual RPG Maker MZ 1.8.0 UI / battle / visual acceptance remains pending.

See [Sword of Phoenix design / implementation](docs/SAREN_SWORD_OF_PHOENIX_V1.md), [MZ playtest checklist](docs/PLAYTEST_SAREN_SWORD_OF_PHOENIX_V1.md), and [changelog](docs/CHANGELOG_SAREN_SWORD_OF_PHOENIX_V1.md).

## Plugin manifest

Stable positions #1–#8 and existing optional positions #9–#19 remain unchanged; optional VFX plugin #20 is appended after #19.

| Position | Plugin | Version | Current validation |
|---:|---|---:|---|
| #1 | `CC_Prototype.js` | 0.9.9.125 | Adds receiver-art anchored delayed Saint Heal popup; preserves healing / Protection behavior |
| #2 | `CC_CharacterInfo.js` | 0.4.27 | Class / tactical-role display confirmed |
| #3 | `CC_SkillChain.js` | 0.5.3 | Existing chain integration |
| #4 | `CC_DamagePopup.js` | 0.7.4 | Adds restrained green HEAL popups for actual HP restored; existing damage popup behavior retained; MZ playtest pending |
| #5 | `CC_Critical.js` | 0.7.2 | Includes temporary Physical Crit Rate buffs; syntax checked, MZ Playtest pending |
| #6 | `CC_StatusEffects.js` | 0.7.5 | Removes retired Arcane Nova Burn wrapper; generic status API and Actor-owned status effects retained; syntax PASS, MZ pending |
| #7 | `CC_DatabaseBridge.js` | 0.8.19 | `<CCBattleAttackRange:...>` now applies to WARRIOR and KNIGHT; Shizuru defaults to 42px |
| #8 | `CC_BuffDebuff.js` | 0.9.3.8 | Exposes shared Effective ATK for Saint Heal; retains incoming damage type for Protection barriers |
| #9 | `CC_ActorAnimation.js` | 0.9.1.17 | Exposes alpha-cropped visible bounds for the current animation frame; rendering and timing unchanged |
| #10 | `CC_ArrowProjectile.js` | 0.3.23 | Retains the user-confirmed Break Arrow continuation fix; adds Arrow Rain-only 0.16s pale-cyan airborne trail; MZ visual / regression test pending |
| #11 | `CC_SkillProgression.js` | 0.3.7 | Adds Knight Protection barrier ranks; Actor passive and Warrior / Archer skill ranks retained |
| #12 | `CC_ProgressionUI.js` | 0.2.2 | Displays Protection barrier potency; MZ validation pending |
| #13 | `CC_ProgressionMenu.js` | 0.7.5 | Shows Protection's 8% base barrier and level-scaled capacity values |
| #14 | `CC_SkillDatabaseAdapter.js` | 0.1.7 | Maps eight active native skills, including `knightProtection` / WARD at Skill 168 |
| #15 | `CC_CharacterRegistry.js` | 0.1.0 | Registry confirmed in MZ 1.8.0 |
| #16 | `CC_ActorSkillKit.js` | 0.1.0 | Actor-owned kit resolver confirmed in MZ 1.8.0 |
| #17 | `CC_BattleSkillDefinitions.js` | 0.3.3 | Validates bounded ATK-scaled healing, `allAlliesWithinRange` barriers and `lowestHpAlly` targeting |
| #18 | `CC_ActorSkillExecution.js` | 0.5.9 | Executes ATK-scaled Saint Heal recovery and Actor-owned Protection barriers |

| #19 | `CC_LeaderSkill.js` | 0.1.2 | Leader Skill party effects user-confirmed; integrated top-HUD display source-checked, MZ playtest pending |
| #20 | `CC_BattleVFX.js` | 0.8.36 | Anchors Saint Heal popup to receiver artwork and releases it at tick 72 after convergence sparkles; retains Protection ring fix |

The v0.9.1.13 Actor Animation integration preserves generic completed-frame callbacks and adds per-sheet cell-width support for Shizuru's wider Slot 3 atlas. The existing selective onActorAnimationFrameComplete callback still reports normal-attack frame 20, Break Arrow skill frame 15 and Arrow Rain frames 11 / 12 / 13, releasing the established projectile waves without changing their timing. The v0.3.14 projectile add-on retains v0.3.8's ten-arrow, 1.0-cell circular scatter, continuous tangent-aligned ground arc, 39px battlefield-edge clearance, final-known target positions and 26px per-impact collision radius. Successful hits disappear immediately; missed arrows stop at the landing point and remain for the existing 1.0-second hold and 0.7-second fade with a dark-tinted copy of the actual arrow sprite, offset slightly as its ground shadow. The shadow uses the same texture, anchor and rotation as the arrow, stays behind it, fades in sync and releases its shared bitmap reference during projectile cleanup. Critical context, captured Skill Chain multiplier / link step, 3 / 3 / 4 release, Break Arrow and basic Archer arrows remain unchanged. JavaScript syntax and focused hit/miss / shadow lifecycle tests pass; v0.3.8 was user-confirmed in MZ, while v0.3.15 arrow-tip placement is user-confirmed in MZ 1.8.0; broader regression checks remain unrecorded. See the [v0.3.14 changelog](docs/CHANGELOG_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.14.md) and [playtest checklist](docs/PLAYTEST_ARROW_RAIN_GROUNDED_MISS_SHADOW_0.3.13.md).

`CC_DamagePopup.js` v0.7.3 retains a still-visible final-hit popup above the result panel as a fallback. `CC_Prototype.js` v0.9.9.93 keeps the default 1.20-second victory delay, allowing the last damage popup to fade on the battlefield before VICTORY appears. DEFEAT remains immediate. Arrow Rain projectiles continue updating during result state; successful hits disappear immediately, while missed arrows use the 1.0-second ground hold and 0.7-second fade with a matching subtle ground shadow. This visual lifecycle does not depend on the victory delay. See the [victory popup fix changelog](docs/CHANGELOG_DAMAGE_POPUP_VICTORY_RETENTION_0.7.3.md) and [victory delay changelog](docs/CHANGELOG_VICTORY_RESULT_DELAY_0.9.9.91.md).

Concentration (Skill ID 162) is defined as a self-targeted +12% ATK buff for 12 seconds and +3 percentage-point Crit Rate buff for 99 seconds (Mana 1, Slot 2 cooldown 8 seconds; both magnitudes scale +10% relative per Skill Level after Level 1). The user confirmed on 2026-12-21 that Concentration no longer damages an enemy and applies the correct Slot 2 cooldown after updating the two stale deployed wrapper files. See [the runtime fix note](docs/CHANGELOG_SKILL_ARGUMENT_FORWARDING_RUNTIME_FIX_2026-12-21.md).

## Project constraints

- Target engine: RPG Maker MZ 1.8.0.
- Resolution baseline: 1280×720 (16:9).
- Platforms in scope: Windows / Android.
- Preserve the single-enemy-per-cell rule, movement / targeting behavior, current Mana and cooldown economy, damage pipeline, animation timing, and save compatibility.
- This repository is a battle-system source snapshot, not a complete standalone RPG Maker project. The original `Game.rmmzproject`, database JSON files, maps, audio, and complete original game assets remain in the user's local project.

## Shared WARRIOR pursuit and enemy collision stability — v0.9.9.59

Auto Battle WARRIOR pursuit now uses the same target-point calculation, obstacle waypoint, exact-step swept collision guard, and movement commit helper as manual focus targeting. The separate Auto Battle blocker-interception retarget layer has been removed, so Saren keeps the enemy assigned by the Auto Battle planner and routes around other enemies instead of switching to the first blocker in her path.

Enemy movement also continues through its body-collision solver while a regular enemy is holding an attack position. Previously, entering normal attack range returned early and skipped this solver; two enemies that had crowded together could therefore remain physically overlapped and appear to vibrate or stop. The updated path holds horizontal advance while still resolving enemy-to-enemy body separation.

**Validation:** JavaScript syntax compilation passed. Synthetic parity tests produced identical Saren positions for manual and Auto movement with the same target and speed. A two-enemy attack-range simulation separated the pair into stable vertical lanes. These are source-level tests, not an RPG Maker MZ Playtest; the actual MZ 1.8.0 runtime check remains pending.

Replace only `CC_Prototype.js` with v0.9.9.59. Keep `CC_ActorAnimation.js` v0.9.1.2, `CC_AnimationProfiles.json` schema v2, all animation assets, and the existing plugin order unchanged. The exact v0.9.9.58 core is preserved in `project/backups/CC_Prototype_v0.9.9.58.js`. See [CHANGELOG_0.9.9.59.md](docs/CHANGELOG_0.9.9.59.md).

## Saren step-level collision and runtime ground-pivot alignment — v0.9.9.58

Version 0.9.9.57 still failed in the user's Playtest. A source audit found that its ground-alignment code checked `profile.anchor` / `profile.artOffset`, but `CC_ActorAnimation.js` v0.9.1.2 normalizes those manifest fields to runtime properties `profile.pivot` / `profile.artBottomOffset`. The checks therefore fell back to center-Y behavior rather than using Saren's actual ground pivot. Version 0.9.9.58 reads the normalized runtime fields, the current frame's crop-bottom anchor, and any per-state frame Y offset.

The movement waypoint alone was also insufficient as a final barrier. Version 0.9.9.58 adds a second swept test to the actual proposed movement step in both manual-focus and Auto Battle paths. A step that would intersect an active enemy's expanded body rectangle is rejected even if the waypoint calculation produces an unsafe destination. When Saren is already overlapping an enemy, she may move only in a direction that increases body separation and may not cross the enemy's horizontal centerline. The bypass path now waits for the full vertical clearance (rather than a two-pixel tolerance) before beginning its horizontal leg. Stationary-only basic attacks and the v0.9.9.55 front-side / minimum-gap checks remain active.

Source-level tests passed for the normalized profile offset, ground target calculation, direct crossing rejection, rear-side routing from both outside and already-overlapping start positions, manual / Auto Battle guard integration, and stationary attack gating. This remains a source candidate pending a fresh RPG Maker MZ 1.8.0 Playtest. See [the v0.9.9.58 changelog](docs/CHANGELOG_SAREN_RUNTIME_PIVOT_AND_STEP_COLLISION.md).

## Saren swept pursuit movement and ground alignment — v0.9.9.57

Both manual-focus and Auto Battle pursuit now check Saren's full movement segment against expanded enemy-body rectangles. If the direct route crosses a normal enemy, she takes a vertical bypass lane, crosses beyond the enemy's collision footprint, and then returns to her ground-aligned front-side attack position. Blocker and bypass-side state is kept stable during the crossing. If there is no legal route inside the battlefield, Saren holds rather than clipping through the enemy.

Her pursuit Y target is based on the enemy sprite's rendered bottom and Saren's ground-pivot / per-frame crop offset, instead of copying the enemy's center Y. Enemies pursuing Saren use the corresponding ground line. Basic attacks pause while she is physically moving and resume after she reaches a stationary position. The v0.9.9.55 front-side-only and minimum body-gap checks remain active. This source candidate passed JavaScript syntax and focused synthetic route tests; a fresh RPG Maker MZ 1.8.0 Playtest is still required. Version v0.9.9.56 was an intermediate build with an unset bypass-Y initialization defect; install v0.9.9.57 instead. See [the v0.9.9.57 changelog](docs/CHANGELOG_SAREN_SWEPT_PURSUIT_AND_GROUND_ALIGNMENT.md).

## Saren front-side melee attack clearance — v0.9.9.55

Normal-enemy pursuit now assigns Saren / WARRIOR to the enemy's base-facing side, rather than retaining a rear-side approach based only on her current X position. Before her basic attack can connect, her logical root must also be on that front side and the existing visible-body collision footprints must have a positive gap of at least 18px (scaled up to 24px for wider battlefield cells). The normal attack range remains the maximum allowed body distance; it cannot bypass the front-side or minimum-gap checks. Boss-side hysteresis, non-Warrior melee behavior, ranged attacks, and the v0.9.9.54 animation-aware collision footprint are retained.

If a normal enemy has advanced so far toward the base that no legal front-side approach position fits inside the battlefield, the existing boundary hold remains in effect. In that constrained case, Saren will not attack from the rear or while her body footprint touches / overlaps the enemy. This candidate passed source-level syntax and focused helper checks; a fresh RPG Maker MZ 1.8.0 Playtest is still required. See [the v0.9.9.55 changelog](docs/CHANGELOG_SAREN_FRONT_SIDE_ATTACK_CLEARANCE.md).

## Saren animation-aware front clearance — v0.9.9.54

Saren's 172px animated profile is shifted 20px left of her logical root, so the enemy-facing visual extent reaches 106px from the root. The previous core used only 66px for every animated ally. The new core derives Saren / WARRIOR's collision half-width from the active profile and reuses it for pursuit, body-gap checks, ally collision resolution, and enemy collision stopping. Melee enemies also use the same 0.44 / 0.40 visible-body footprint as their contact-range checks; ranged SCOUT movement retains its previous envelope. This candidate still needs a fresh RPG Maker MZ 1.8.0 Playtest. See [the v0.9.9.54 changelog](docs/CHANGELOG_SAREN_ANIMATION_AWARE_FRONT_CLEARANCE.md).

## Saren / WARRIOR melee behavior — v0.9.9.43 confirmed; v0.9.9.44 candidate

Saren is now assigned to the **WARRIOR** tactical role. Her normal melee attacks, Power Slash skill, and offensive Warrior behavior now match her intended damage-dealer identity. Her established front-edge approach remains: in regular-enemy and boss encounters, Auto Battle and manual focus place the Warrior on the enemy's base-facing side. When a manually focused target dies or breaches, the Warrior selects the nearest active, non-entering enemy from her current battlefield position and continues pursuit without first returning to the ally grid. Explicitly clearing focus still returns her to formation. The KNIGHT role retains Guard and is reserved for a future defensive character.

The v0.9.9.42 normal-enemy contact adjustment uses visible body-to-body distance for assigned melee pursuers and adds attacker-width clearance to approach points. The user reports that enemy pushing is now very rare, but it has not been claimed completely eliminated. v0.9.9.43 preserves that logic. The user has confirmed that the Saren WARRIOR role, database mapping, and animation profile work in RPG Maker MZ 1.8.0. Candidate v0.9.9.44 fixed the final destination but did not prevent Auto Battle from taking a straight-line path through an enemy. Candidate v0.9.9.45 still missed cases because it checked only the assigned target and one crossing direction. Candidate v0.9.9.46 still recalculated its bypass side when moving enemy footprints changed the stored clearance Y, which could make Saren circle between sides. The user reported that v0.9.9.47 still did not fix the behavior and could leave Saren circling. The detour approach was flawed: enemies pursue Saren, so following a moving bypass point can create a chase loop. Candidate v0.9.9.48 removes moving-enemy waypoints. After Auto Battle planning, it checks Saren's direct approach segment; if another enemy blocks it, that nearest enemy becomes her next front-edge pursuit target. The assigned target itself is excluded from obstacle checks. Runtime playtesting is pending. See [the enemy contact-distance changelog](docs/CHANGELOG_ENEMY_MELEE_CONTACT_DISTANCE.md), [the Saren reclassification changelog](docs/CHANGELOG_SAREN_WARRIOR_RECLASS.md), and [the front-edge overshoot changelog](docs/CHANGELOG_SAREN_FRONT_EDGE_OVERSHOOT.md), plus [the Auto Battle bypass changelog](docs/CHANGELOG_SAREN_AUTO_BATTLE_BYPASS.md) and [the all-enemy path clearance changelog](docs/CHANGELOG_SAREN_AUTO_BATTLE_PATH_CLEARANCE.md) and [the target interception changelog](docs/CHANGELOG_SAREN_AUTO_BATTLE_TARGET_INTERCEPTION.md), and [the continuous pursuit / melee stun resistance changelog](docs/CHANGELOG_SAREN_CONTINUOUS_PURSUIT_AND_MELEE_STUN_RESISTANCE.md).
Candidate v0.9.9.49 addresses a separate structural issue missed by the previous patches: regular melee pursuit now tracks the enemy's continuous Y coordinate rather than snapping to one of three lane centers. Saren also retains the first enemy intercepting her direct approach until it is defeated, rather than reconsidering moving blockers every frame. The same core adds five-hit stun resistance for all melee allies; the optional Actor Animation v0.9.1.2 add-on suppresses the movement-locking damage-flinch on the five immune hits. Runtime validation in MZ 1.8.0 remains pending.

Candidate v0.9.9.50 addressed two additional failures found in the playtest: Saren's basic-attack selector follows her active Auto Battle pursuit target instead of independently choosing the nearest enemy, and ally collision resolution treats a pursuing WARRIOR as the position anchor. This prevents temporary ally sidesteps from becoming a lasting vertical pursuit offset. The five-hit melee stun logic is unchanged.

Candidate v0.9.9.53 follows the user's v0.9.9.52 Playtest report that normal enemies could still overlap and pass through Saren. All non-ranged enemies now use visible body-to-body distance for target ranking, approach stopping, and attack eligibility; ranged enemy distance behavior is retained. The selected ally is also included in the melee enemy swept-collision obstacle list. Saren's approach side is held until the enemy has cleared the combined collision footprint. The new candidate passed syntax and focused production-helper tests, but still requires RPG Maker MZ 1.8.0 runtime validation. The previous v0.9.9.52 core is preserved at `backups/CC_Prototype_v0.9.9.52.js`; see `backups/README.md` and [the v0.9.9.53 changelog](docs/CHANGELOG_NORMAL_ENEMY_BODY_CONTACT_AND_SAREN_SIDE_HYSTERESIS.md).

### Battle background

The prototype now uses RPG Maker MZ's native battleback creation routine rather than a solid custom background. The current map's configured battleback is used when one is specified; otherwise the engine uses its normal automatic terrain / map background selection. The central battlefield panels use a lighter ~25% tint so the native background remains prominent beneath the grid; the top / bottom HUD bands retain their existing shading and the grid labels / dividers stay crisp. The visual board can also be hidden with **Options > Battle Grid: OFF**. In that mode, the allied 3x3 formation still shows its cell borderlines, without the tinted fill, cell markers or enemy-field grid.

To set a background manually, open the current map's **Map Properties > Specify Battleback** and choose its two battleback images. You can also use the map event command **Change Battle Background** before starting the prototype battle. Leave the map battleback unspecified to let RPG Maker choose automatically.

The stable eight-plugin load order is unchanged. `CC_ActorAnimation` remains optional plugin 9, immediately after `CC_BuffDebuff`; `CC_ArrowProjectile` is optional plugin 10, immediately after `CC_ActorAnimation`. The core plugin adds **Battle Grid: ON/OFF** to RPG Maker's standard Options menu and saves it with the normal MZ configuration. `CC_ActorAnimation` separately adds **Animation Quality: Low / Medium / High** and **Ground Pivot Guides: ON/OFF** (default OFF).

## Database actor mapping

The Database Bridge defaults on this branch are:

| Battle role | Database Actor ID |
|---|---:|
| WARRIOR — Saren | 2 |
| KNIGHT — Shizuru | 3 |
| ARCHER — Rino | 1 |
| MAGE — reserved future Actor, not currently playable | 4 (reserved) |

RPG Maker may retain previously saved Plugin Manager parameters. The active playable mappings are `ArcherActorId = 1`, `WarriorActorId = 2`, and `KnightActorId = 3` (Shizuru). The branch retains `MageActorId = 4` as a reserved future mapping only; Actor 4 / Michelle is not currently part of the playable roster and must not be added just to satisfy this mapping. Saved Plugin Manager values are not automatically replaced by new source defaults. Actor names and face portraits continue to come from the local MZ database.

## Rino's three skills

The Actor-owned slot order is now authoritative and matches the universal contract. The old VOLLEY / PIERCING SHOT / ARROW STORM mapping is historical and must not be used for a current install.

| Slot | Type | Skill ID | Skill | Mana | Cooldown | Initial effect |
|---|---|---:|---|---:|---:|---|
| 1 | Normal | 161 | BREAK ARROW | 1 | 10s | 1.60 × Effective ATK to one enemy; 46.4 raw reference at Level 1 |
| 2 | Normal | 162 | CONCENTRATION | 1 | 8s | Self: +12% ATK for 12s; +3 percentage points Crit Rate for 99s |
| 3 | Ultimate | 163 | ARROW RAIN | 2 | 14s | 10 arcing arrows at 0.162 × Effective ATK each; round-robin across valid enemies in front strike range |

Rino Skill Balance v1 (1.60× Break Arrow ATK coefficient; 0.162× ATK per Arrow Rain arrow; Concentration +12% ATK / +3pp Crit Rate for 12s / 99s) was user-confirmed in RPG Maker MZ 1.8.0 on 2026-12-22. Buff potency rises by +10% relative per Skill Level after Level 1. Arrow Rain's 3 / 3 / 4 release, 1.0-cell scatter, 26px impact circle, natural arc, saved target position, Mana and cooldown behavior are unchanged. See [Rino Skill Balance v1](docs/RINO_SKILL_BALANCE_V1.md).

The remaining classes keep their individual Actor-owned slot assignments. Empty slots remain empty. Whenever a future Actor receives skills, their first two active slots are Normal Skills and their third is the Ultimate, regardless of Class. Auto Skill uses Arrow Rain for groups, Break Arrow in Slot 1 for executions / aggressive boss focus, while Concentration remains manual-only (`autoUse.enabled=false`).

## Rino normal-attack arrow projectile

The optional `CC_ArrowProjectile.js` add-on makes Rino's **normal ARCHER attack** launch `img/projectiles/arrow_steel_blue.png`. Damage is applied only when the arrow reaches its selected enemy. The projectile tracks that enemy's current battlefield position; if the enemy dies or breaches before impact, the projectile disappears without damage. The existing attack interval, range / target selection, damage calculation, damage popup, defeat handling, and mana reward remain in the core combat system. Archer skills and all non-Archer basic attacks are unchanged.

Install the add-on as plugin **10**, after `CC_ActorAnimation`. Copy `project/img/projectiles/arrow_steel_blue.png` into your game's `img/projectiles/arrow_steel_blue.png` path. The projectile releases from the animation frame-completion callback after attack frame 20 has remained visible for its full duration. The 30-frame attack sheet keeps its original 30 FPS timing (about 1 second). If Rino's 0.92-second attack timer expires before the one-shot animation completes, the ready timer holds at zero until the animation returns to idle. The arrow's display length is 78px, about 39% larger than v0.1.0. The first in-editor Playtest should check the release point, scale, orientation, impact timing, and target movement.

## Rino animation atlases

The optional animation plugin reads nine 3240×3200 atlases from `img/actor-animations/actor_01/`. Each atlas is arranged as six columns × five rows, with 540×640 cells. All 30 cells are used for idle, run, normal attack, each of the three skills, damage, and the victory result. Death plays cells 0–13, ending on the requested logical frame 2-8 (zero-based cell 13, physical row 3 / column 2).

| State | Atlas | Playback |
|---|---|---|
| Idle | `actor_01_idle.png` | 30 frames, loop |
| Run | `actor_01_run.png` | 30 frames, loop |
| Normal attack | `actor_01_attack.png` | 30 frames, one-shot |
| Skill 1 | `actor_01_skill0.png` | 30 frames, one-shot |
| Skill 2 | `actor_01_skill1.png` | 30 frames, one-shot |
| Skill 3 | `actor_01_skill2.png` | 30 frames, one-shot |
| Damage | `actor_01_damage.png` | 30 frames, one-shot |
| Death | `actor_01_die.png` | 14-frame transition, holds cell 13, then fades out over ~1.2s |
| Victory result | `actor_01_result.png` | 30 frames, plays once and holds the final frame |

Rino's source sheets declare facing per state: idle art is authored right and displayed left, attack / skill art is authored left and displayed right, and run art follows horizontal movement. Only the animated artwork is mirrored; his manifest-defined shadow pivot remains on the battlefield anchor plus his configured art offset. Skill animations are chosen directly from slots 1–3; no animation rotation is used. After the death sequence finishes, Rino fades out over 72 scene updates (~1.2 seconds). His current and pending formation cells remain reserved during the death sequence, then become available as the fade starts; Auto Battle is forced to re-plan immediately.

The animation add-on supports ARCHER / Rino and KNIGHT / Saren. Each role loads its own atlas folder and has its own display-scale baseline. Both profiles declare `sourceFacing: left` and `defaultFacing: right` for attack / skill art. Their idle art is sourced facing right and displayed facing left; run art is sourced facing right and follows horizontal movement. Only the animated artwork is mirrored; the logical root and UI are unaffected. Each profile can disable this behavior with `allowMovementFlip: false`. Omitted art offsets use neutral X = 0px / bottom = 0px defaults. Rino uses shadow pivot (0.5, 0.59375), offset (0, 35), and perFrame grounding for all states. Saren uses ground pivot (0.5, 0.59375) = source-cell (270, 380), offset (-20, 30), and perFrame grounding for all states. Saren has no attack-specific reference. Manifest schema v2 supports default grounding modes plus state overrides. The transparent animation backdrop and separate ground-shadow marker behavior are retained.

## Saren animation atlases

The optional animation plug-in supports the KNIGHT / Saren role (default Database Actor ID 2) using nine 3240×3200 atlases in `img/actor-animations/actor_02/`. Each atlas uses six columns × five rows, with 540×640 pixels per cell. All 30 cells are used for every Saren state, including death.

| State | Atlas | Playback |
|---|---|---|
| Idle | `actor_02_idle.png` | 30 frames, loop at 10 FPS |
| Run | `actor_02_run.png` | 30 frames, loop at 20 FPS |
| Normal sword attack | `actor_02_attack.png` | 30 frames, one-shot at 30 FPS |
| Skill 1 | `actor_02_skill0.png` | 30 frames, one-shot at 20 FPS |
| Skill 2 | `actor_02_skill1.png` | 30 frames, one-shot at 20 FPS |
| Skill 3 | `actor_02_skill2.png` | 30 frames, one-shot at 20 FPS |
| Damage | `actor_02_damage.png` | 30 frames, one-shot at 20 FPS |
| Death | `actor_02_die.png` | 30 frames, one-shot at 15 FPS, then fades out over ~1.2s |
| Victory result | `actor_02_result.png` | 30 frames, one-shot at 20 FPS; holds final frame |

Each actor profile declares source and display-facing directions in the manifest. Rino and Saren use `sourceFacing: left` and `defaultFacing: right` for attack / skill art; idle is authored right and displayed left, while run is authored right. When `allowMovementFlip: true` (the default), run art mirrors to face left while moving left and restores its original right-facing orientation while moving right. Vertical-only movement does not change facing; stopping preserves the last orientation; attacks and skills restore the normal enemy-facing orientation. Only the animated artwork is mirrored, not the actor root, shadow, UI or projectile sprites. Future actor profiles inherit this common setting rather than defining separate per-actor flip parameters; asymmetric profiles can set `allowMovementFlip: false`. New profiles inherit neutral art offsets X = 0px / bottom = 0px. Rino uses (0, 35); Saren uses (-20, 30) with pivot (0.5, 0.59375) and no attack-specific reference. Per-state grounding modes are stored in the profile manifest. Core v0.9.9.37 prioritizes visible-art selection when it overlaps enemy hitboxes and calculates drag destination rows from the moving logical ground anchor, so grabbing the upper body does not send the actor to the wrong row. Animation add-on v0.9.1.1 retains robust sprite-coordinate hit-test fallbacks, idle-first calibration, batched bounds and strict manifest validation. The v0.9.0 + schema-v2 grounding baseline is playtest-confirmed; the user has also confirmed that the v0.9.1.1 hotfix removes the reported lag in MZ 1.8.0. Broader stress testing across quality presets and devices remains unrecorded. Per-frame vertical motion can be configured through `frameArtOffsetYByState` in the KNIGHT profile in `CC_AnimationProfiles.json`. Rino uses perFrame grounding for all states. Saren uses perFrame grounding for all states. Options > Ground Pivot Guides displays cyan logical roots and amber profile pivots. These visual adjustments do not move the battlefield anchor. The selected KNIGHT skill slot directly selects its matching Saren skill sheet. The current KNIGHT GUARD skill therefore uses skill slot 1 / `actor_02_skill0.png`; Saren's normal melee attack continues to use the core's direct hit logic and does not create an arrow projectile.

The user has confirmed this replacement-atlas pivot and perFrame grounding setup in the actual RPG Maker MZ 1.8.0 Playtest on 2026-12-14. Idle, run, normal sword attack, all three skills, damage, death and victory were checked successfully; no further pivot correction was needed.

Copy the complete `project/img/actor-animations/actor_02/` folder into your game's `img/actor-animations/actor_02/` directory. See [the Actor 2 atlas notes](img/actor-animations/actor_02/README.md) for the full file list and installation details.

### Animation quality and performance

The standard MZ Options screen includes **Animation Quality** with three settings:

| Setting | Texture resolution | Approx. atlas memory vs Low |
|---|---:|---:|
| Low (default) | 1× | 1× |
| Medium | 1.5× | 2.25× |
| High | 2× | 4× |

These are relative pixel-count estimates for the compact atlas textures, not guaranteed total-memory or frame-rate measurements. Higher presets increase texture sampling detail while the Sprite is scaled down by the inverse factor, so character size, positioning, 30-frame playback and FPS remain unchanged. The setting is stored by RPG Maker MZ's normal ConfigManager.

### Animation performance work

- Loads large source atlases one at a time through MZ `Bitmap.load`; actions not yet used remain unloaded.
- Uses one half-resolution full-atlas scratch readback (1620×1600 RGBA) to inspect all 30 cells, replacing 30 separate per-cell readbacks while retaining the same alpha threshold and crop padding.
- Compacts each source atlas once per profile / action / quality. The idle atlas is prioritized and establishes display scale plus the idle-reference anchor before non-idle atlases can be compacted; stale waiters and unused queued requests are removed.
- Retains compact atlases for the plugin session. The earlier 48 MiB LRU policy was removed in v0.9.1.1 because evicting frequently reused sheets can cause repeated PNG decode / compaction and visible action stutter. This trades lower reload latency for higher retained texture memory; Low remains the recommended starting quality for Android. In the user's MZ 1.8.0 playtest, the lag reported with v0.9.1 is now gone after this eviction policy was removed.
- Destroys each large 3240×3200 source bitmap after conversion. Attack-timer snapshots are stored on existing animation state instead of allocating a new `Map` on every attack update.
- Strictly validates profile asset paths, facing directions, anchor types, display bounds, exactly three skill sheets and per-frame vertical offsets.
- Skips sprite transform work when position, frame bounds, opacity, and life state are unchanged.
- Coalesces all actors waiting for the same atlas behind one load callback; prevents rapid hit events from restarting an in-progress one-shot.

## Actor movement and action synchronization (0.9.9.30, extended in 0.9.9.33)

The core prevents all allied units from starting basic attacks or active skills while physically moving. For actors with animation profiles (currently Rino / ARCHER and Saren / KNIGHT), the core also locks battlefield movement during unfinished attack, active-skill, and damage-reaction animations.

**Movement → action (all allies)**
- Basic attacks wait while the actor's battlefield coordinates are changing. The attack timer pauses and resumes after movement stops; it is not reset.
- Active skills cannot be started while the actor is moving. Manual input displays a wait message; automatic skill activation also respects the guard. No mana or cooldown is spent while movement blocks activation.
- Movement is determined from actual coordinate changes after movement and ally-collision resolution, not simply from the presence of a planned destination.

**Action → movement (profile-backed animated actors)**
- For an actor with an animation profile, an unfinished, non-looping `attack`, `skill`, or `damage` animation locks its position.
- Auto Battle formation movement, automatic melee pursuit, manual-target pursuit, and return-to-formation movement pause until the action completes.
- Ally collision correction treats the action-locked actor as stationary and moves the other ally where possible.
- Manual selection / dragging cannot reposition a profile-backed animated actor during attack, skill, or damage-reaction playback.
- When the action finishes, the existing Auto Battle destination, manual focus target, or return-to-formation order resumes.

A damaging hit locks a profile-backed animated ally for the full non-looping damage clip, rather than only for the shorter fallback hit-stun. When the optional actor-animation plugin is absent or disabled, the core retains the 0.42-second hit-stun fallback. The user has confirmed that the damage-reaction movement lock works in the MZ project. The normal attack cadence still avoids restarting an unfinished attack, skill, or damage one-shot. Rino's projectile release callback remains unchanged: the arrow is released after attack frame 20 has remained visible for its full duration.

Only `CC_Prototype.js` changed for this feature. `CC_ActorAnimation.js`, `CC_AnimationProfiles.json`, all animation atlases, `CC_ArrowProjectile.js`, and the existing plugin order remain unchanged.

See [CHANGELOG_0.9.9.30.md](docs/CHANGELOG_0.9.9.30.md) for the original movement / action synchronization and [CHANGELOG_0.9.9.33.md](docs/CHANGELOG_0.9.9.33.md) for the full damage-reaction lock extension.

## Boss melee pursuit and collision-safe fallback (0.9.9.31–0.9.9.32)

The boss planner checks melee approach points against the same animation-aware physical footprints as the ally collision resolver. It checks current and planned positions of ranged allies, fixed/manual allies, and other melee attackers before committing a specialized approach point.

- Front and rear approaches are evaluated using actual ally collision dimensions.
- A melee ally may use another boss-occupied lane when it remains inside the same vertical reach used by its actual attack check.
- Candidate positions must remain within melee attack range and outside other allies' reserved physical footprints.
- **0.9.9.32 correction:** when no collision-free specialized point exists, the unit is no longer incorrectly marked as already assigned. If it is already in attack range, it stays at its current safe position; otherwise it is returned to the general Auto Battle planner to find a legal fallback destination.
- The collision resolver continues to separate real-time movement, while the planner avoids deliberately overlapping destinations.

The earlier 0.9.9.31 candidate was not confirmed by the user's playtest. Candidate 0.9.9.32 includes the fallback correction and still needs an in-editor playtest in RPG Maker MZ 1.8.0. See [CHANGELOG_0.9.9.32.md](docs/CHANGELOG_0.9.9.32.md).

## Boss melee approach separation and anti-bump movement (0.9.9.34–0.9.9.35)

The boss-specific planner keeps each melee ally on the side of the boss nearest its current position and assigns same-side attackers in travel order. Candidate 0.9.9.35 adds continuous target-point coordination: when the boss moves close to the base-side boundary and horizontal approach points collapse together, the allies receive separate vertical attack positions where the boss's melee reach permits it. They move vertically first before closing the shared horizontal slot. Collision-resolver sidesteps also persist in the pursuit target instead of being cancelled by the next movement update. If the battlefield edge leaves no legal separated pair of attack positions, one ally holds rather than being driven into the other.

**Validation status:** source syntax and isolated synthetic checks passed, including the close-to-base target-clamping case, vertical-first movement staging, persistent collision-resolver offsets across successive updates, and the no-space hold fallback. The user subsequently confirmed that the 0.9.9.35 fix resolves the intermittent boss melee ally bumps in RPG Maker MZ 1.8.0. See [CHANGELOG_0.9.9.34.md](docs/CHANGELOG_0.9.9.34.md) and [CHANGELOG_0.9.9.35.md](docs/CHANGELOG_0.9.9.35.md).

## Temporary ally hit-stun (0.9.9.32)

Every living ally now pauses movement for **0.42 seconds** after taking actual HP damage. This applies to animated and non-animated allies.

- Auto Battle movement, manual-target pursuit, return-to-formation movement, manual dragging, and ally-collision correction respect the hit-stun.
- Basic attacks and active skills wait until the hit-stun ends.
- The timer refreshes on another damaging hit, but does not stack without limit.
- The ally's existing destination / target remains stored and movement resumes after the brief reaction.
- Defeating damage does not start a movement stun on an already-dead unit.
- The visual damage animation remains handled by the optional actor-animation plugin; the core hit-stun also works when that plugin is disabled.

This is a temporary movement/action lock, not a permanent disable. The 0.42-second duration is a tuning value and can be adjusted after in-editor testing.

## Core systems retained from 0.9.9.10

This branch is based on the confirmed 0.9.9.10 core. It retains the continuous 2D enemy field, enemy movement and collision avoidance, ally collision separation, unique ally-cell reservations, ranged firing-position rules, melee pursuit spacing, redesigned bottom party panel, top HUD, floating normal-enemy HP bars, dedicated boss HP bar, and the three-second manual Auto Battle override.

## Installation

See [docs/INSTALL.md](docs/INSTALL.md) for the exact plugin order, actor parameter values, and asset folder layout.

## Validation status

- The user confirmed in RPG Maker MZ 1.8.0 that the full damage-reaction movement lock works: an ally no longer resumes movement while its damage animation is still playing.
- Candidate 0.9.9.35 passes JavaScript syntax parsing and isolated synthetic checks for the close-to-base target-clamping case, vertical-first movement staging, persistent collision-resolver offsets across successive updates, and the no-space hold fallback.
- The user has confirmed in RPG Maker MZ 1.8.0 that candidate 0.9.9.35 fixes the intermittent boss melee ally-bumping issue.
- Version 0.9.9.42 has been playtested by the user; enemy pushing is now very rare, though not confirmed completely eliminated. The single-enemy-per-cell rule and existing plugin order are retained. No animation sheets, profiles, projectile assets, or optional animation plugins were changed for that fix.
- The user confirmed that v0.9.9.43 works in RPG Maker MZ 1.8.0: Saren / Actor 2 is WARRIOR, the Actor 2 animation profile is selected, and Knight remains a separate defensive role.


### Standalone VFX browser preview

A no-build Canvas live editor is available at [tools/vfx-preview/index.html](tools/vfx-preview/index.html). It supports Fire Slash and Sword of Phoenix, loads the actual `fire_slash.png` / `fire_cleave.png` atlases, and previews the Sword of Phoenix downward cleave, target-ground shockwave, shared Slot 3 activation ring / dim / flash, charge timeline, horizontal flip, 2.0× scale, alpha boost, offsets, rotation, playback duration and draggable actor / target markers. It exports the full tuned `CC_BattleVFXPresets.json`. The Canvas is an approximation of the RPG Maker PIXI renderer, not a replacement for MZ visual testing. See [the VFX engine spec](docs/BATTLE_VFX_ENGINE_V1.md) for setup and limitations.
