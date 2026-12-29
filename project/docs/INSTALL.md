# Installation — Chain Chronicle MZ Prototype integration branch

**Source branch:** [`feature/shizuru-sacred-punish-ultimate`](https://github.com/Chandra7575/Rino_Normal/tree/feature/shizuru-sacred-punish-ultimate)  
**Target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720 (16:9)  
**Platforms in scope:** Windows / Android

## Current branch install state — 2026-12-30

Use the current branch manifest in [README.md](../README.md) and [VERSION.txt](VERSION.txt) as the source of truth. The current runtime candidates relevant to the latest work are:

| Position | Plugin | Version | Current status |
|---:|---|---:|---|
| #1 | `CC_Prototype.js` | 0.9.9.131 | Stabilizes Shizuru's ally-collision sidestep; prefers reachable ordinary fallback enemies and supports a collision-safe boss as last resort; retains boss edge-spacing, Rino firing-cell and delayed HEAL popup fixes. |
| #4 | `CC_DamagePopup.js` | 0.7.4 | Adds a subdued green HEAL popup showing actual HP restored. |
| #3 | `CC_SkillChain.js` | 0.5.3 | Advances successful Actor-owned skills without class-derived Guard activation; source syntax PASS, MZ playtest pending |
| #5 | `CC_Critical.js` | 0.7.3 | x2.00 base Critical and +0.02x passive ranks; source syntax PASS, MZ playtest pending |
| #6 | `CC_StatusEffects.js` | 0.7.5 | Removes the retired Arcane Nova class Burn wrapper; generic Poison / Burn API retained |
| #7 | `CC_DatabaseBridge.js` | 0.8.19 | Shizuru / Actor 3 assigned to KNIGHT; `<CCBattleAttackRange:...>` can tune WARRIOR / KNIGHT basic strike range |
| #8 | `CC_BuffDebuff.js` | 0.9.3.8 | Exposes shared live Effective ATK for Saint Heal; preserves Protection damage-type handling |
| #9 | `CC_ActorAnimation.js` | 0.9.1.20 | Supports per-slot skill-atlas facing, forward art offsets up to ±400px, and current-frame visible-art bounds without moving tactical anchors. |
| #10 | `CC_ArrowProjectile.js` | 0.3.23 | Preserves Break Arrow's confirmed continuation fix and adds Arrow Rain-only pale-cyan airborne trail; source PASS, MZ playtest pending |
| #11 | `CC_SkillProgression.js` | 0.3.8 | Adds Knight Sacred Punish alongside Protection; passive progression retained |
| #12 | `CC_ProgressionUI.js` | 0.2.2 | Displays Protection barrier potency in Character Info |
| #13 | `CC_ProgressionMenu.js` | 0.7.6 | Shows Sacred Punish damage coefficient and self-barrier scaling per Skill Level; retains Protection capacity display |
| #14 | `CC_SkillDatabaseAdapter.js` | 0.1.8 | Maps nine active skills, including `knightSacredPunish` / PUNISH at Skill 169 |
| #17 | `CC_BattleSkillDefinitions.js` | 0.3.4 | Validates source-only barriers, ranged barriers and frame-timed damage / protection metadata |
| #18 | `CC_ActorSkillExecution.js` | 0.5.10 | Executes Actor-owned healing / damage / barriers and frame-timed ordered impact groups |
| #19 | `CC_LeaderSkill.js` | 0.1.2 | Leader Skill effects user-confirmed MZ pass; persistent top-HUD row source-checked, MZ playtest pending |
| #20 | `CC_BattleVFX.js` | 0.8.40 | Adds the localized gold Sacred Punish target impact on the strike frame and captures the delayed self-barrier shell; Protection remains compatible. |

The remaining plugins are listed in the README manifest. Preserve plugin positions #1–#19 and add optional `CC_BattleVFX.js` as plugin #20 immediately after `CC_LeaderSkill.js` (#19). **The VFX plugin must be present in `js/plugins/` and enabled (ON) in Plugin Manager; merely copying its JavaScript file does not load it.** Copy `data/CC_BattleVFXPresets.json` and `data/CC_BattleSkillDefinitions.json` into the deployed project's data folder. Existing `img/skill-effects/fire_slash.png` and `img/skill-effects/fire_cleave.png` remain required for the existing Saren presets; Break Arrow uses its procedural precision-charge effect. Arrow Rain no longer uses a custom bow-side VFX preset.

## Installing Shizuru Sacred Punish Ultimate — Skill 169 / Slot 3

Install this coordinated Sacred Punish update from `feature/shizuru-sacred-punish-ultimate`. Back up the project first. Replace these files:

| Position / data | Destination | Source |
|---|---|---|
| #9 | `js/plugins/CC_ActorAnimation.js` | [v0.9.1.20 raw](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/js/plugins/CC_ActorAnimation.js) |
| #11 | `js/plugins/CC_SkillProgression.js` | [v0.3.8 raw](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/js/plugins/CC_SkillProgression.js) |
| #13 | `js/plugins/CC_ProgressionMenu.js` | [v0.7.6 raw](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/js/plugins/CC_ProgressionMenu.js) |
| #14 | `js/plugins/CC_SkillDatabaseAdapter.js` | [v0.1.8 raw](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/js/plugins/CC_SkillDatabaseAdapter.js) |
| #17 | `js/plugins/CC_BattleSkillDefinitions.js` | [v0.3.4 raw](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/js/plugins/CC_BattleSkillDefinitions.js) |
| #18 | `js/plugins/CC_ActorSkillExecution.js` | [v0.5.10 raw](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/js/plugins/CC_ActorSkillExecution.js) |
| #20 | `js/plugins/CC_BattleVFX.js` | [v0.8.40 raw](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/js/plugins/CC_BattleVFX.js) |
| Data | `data/Actors.json` | Actor 3 gains `<CCBattleSkillSlot3:169>` |
| Data | `data/Skills.json` | Skill 169 becomes Sacred Punish; Skills 167 / 168 remain Saint Heal / Protection |
| Data | `data/CC_BattleSkillDefinitions.json` | Adds Skill 169 `knightSacredPunish` |
| Data | `data/CC_BattleVFXPresets.json` | Adds `shizuru_sacred_punish`; impact frame 8 and personal shell frame 18 |
| Data | `data/CC_AnimationProfiles.json` | Sets Shizuru Slot 3 source facing to right and forward visual offset to +300px |

Copy the five updated data files from the branch's `project/data/` folder. Keep plugin positions #1–#19 unchanged and keep optional #20 `CC_BattleVFX.js` enabled immediately after #19 `CC_LeaderSkill.js`. Replace `data/CC_AnimationProfiles.json` with the included profile update; it sets Shizuru's Slot 3 source-facing to right and applies a +300px forward offset. Sacred Punish still uses the existing `actor_03_skill2.png` clip, and no actor atlas is replaced. No new image asset, native MP / TP cost, or Plugin Manager parameter is required.

After restarting MZ, verify the Skill Definition loader and Actor Skill Kit both report nine definitions / nine mappings with no errors or duplicate IDs. Actor 3 must resolve Slot 1 = 167, Slot 2 = 168 and Slot 3 = 169. The database adapter must report `knightSacredPunish` with the compact `PUNISH` label. VFX diagnostics must report version `0.8.40`, preset state `ready`, and include `shizuru_sacred_punish`.

Sacred Punish currently costs 2 Mana, starts a 20-second Slot 3 cooldown, deals 2.20 × Effective ATK Physical damage to one frontmost valid enemy in Shizuru's existing strike range, then grants Shizuru a 12%-of-Max-HP personal Physical barrier for 10 seconds. Both damage and barrier grow by +10% relative per Skill Level above Level 1. The barrier replaces Shizuru's current barrier and does not modify other allies' Protection barriers. Auto Skill remains disabled.

**Current timing test:** the user identified visible Slot 3 frame 8 for the damage popup and frame 18 for the personal shield VFX. Damage and the ordered self-barrier are applied by the callback immediately before visible frame 8; the localized ground impact uses completed-frame callback 7 so it appears as visible frame 8. The captured personal barrier shell uses callback 17 so it appears as visible frame 18. Shizuru's Slot 3 artwork receives a +300px forward offset; her logical battlefield anchor is unchanged. Confirm all three visual timings / positions in MZ before acceptance. Mana and cooldown commit on successful activation; if the animation ends / is interrupted before the frame-8 callback, pending damage and barrier are discarded without refund. Follow the current [Sacred Punish 0.1.4 playtest checklist](PLAYTEST_SHIZURU_SACRED_PUNISH_ULTIMATE_0.1.4.md), the [design document](SHIZURU_SACRED_PUNISH_ULTIMATE_V1.md), and the [forward-direction changelog](CHANGELOG_SHIZURU_SACRED_PUNISH_FORWARD_DIRECTION_0.1.4.md).


## Updating the Sacred Punish forward offset — 0.1.2

For projects already updated to Sacred Punish timing / offset 0.1.1, this adjustment requires **only one file replacement**:

| Destination | Source |
|---|---|
| `data/CC_AnimationProfiles.json` | [Latest raw JSON](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/data/CC_AnimationProfiles.json) |

The Shizuru Slot 3 forward art offset is now +100px instead of +24px. No JavaScript plugin, other JSON file, animation atlas, Plugin Manager order, or Plugin Manager parameter changes are required. Keep `CC_ActorAnimation.js` v0.9.1.18 installed. The offset remains limited to Sacred Punish / Slot 3 and does not move Shizuru's logical battlefield position, collision, targeting, or popup anchors.

## Updating the Sacred Punish forward offset — 0.1.3 (+300px test)

For a project already on Sacred Punish offset 0.1.2, replace these two files:

| Destination | Source |
|---|---|
| `js/plugins/CC_ActorAnimation.js` | [v0.9.1.19 raw](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/js/plugins/CC_ActorAnimation.js) |
| `data/CC_AnimationProfiles.json` | [Latest raw JSON](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/data/CC_AnimationProfiles.json) |

The Shizuru Slot 3 forward art offset is +300px. This 0.1.3 entry is superseded by 0.1.4 below, which adds a per-slot source-facing correction after the Slot 3 atlas was found to be authored facing right. Keep this entry as the historical offset-only package.

See the [0.1.3 changelog](CHANGELOG_SHIZURU_SACRED_PUNISH_FORWARD_OFFSET_0.1.3.md) and [playtest checklist](PLAYTEST_SHIZURU_SACRED_PUNISH_ULTIMATE_0.1.3.md).

## Correcting Sacred Punish forward direction — 0.1.4

For a project already on Sacred Punish offset 0.1.3, replace these two files:

| Destination | Source |
|---|---|
| `js/plugins/CC_ActorAnimation.js` | [v0.9.1.20 raw](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/js/plugins/CC_ActorAnimation.js) |
| `data/CC_AnimationProfiles.json` | [Latest raw JSON](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/shizuru-sacred-punish-ultimate/project/data/CC_AnimationProfiles.json) |

The Slot 3 atlas is authored facing right, unlike Shizuru's general attack / skill source-facing setting. Version 0.9.1.20 reads the new `skillSourceFacingBySlot["3"] = "right"` profile override to stop mirroring this sheet incorrectly. The +300px offset now follows Shizuru's configured combat-facing direction (`defaultFacing`), independent of the atlas's source orientation. Slot 1 / Slot 2, normal attacks and other animation states retain their existing source-facing rules. The offset still resets automatically when Slot 3 exits its skill state.

Keep Plugin Manager positions and parameters unchanged. No atlas replacement is required. See the [0.1.4 changelog](CHANGELOG_SHIZURU_SACRED_PUNISH_FORWARD_DIRECTION_0.1.4.md) and [playtest checklist](PLAYTEST_SHIZURU_SACRED_PUNISH_ULTIMATE_0.1.4.md).

## Installing Shizuru KNIGHT fallback stability — v0.9.9.131

Replace only plugin #1 `js/plugins/CC_Prototype.js` with v0.9.9.131 from the current branch:

- [Raw CC_Prototype.js](https://raw.githubusercontent.com/Chandra7575/Rino_Normal/feature/rpgmaker-class-role-integration/project/js/plugins/CC_Prototype.js)
- [v0.9.9.131 changelog](CHANGELOG_SHIZURU_KNIGHT_FALLBACK_STABILITY_0.9.9.131.md)
- [v0.9.9.131 playtest checklist](PLAYTEST_SHIZURU_KNIGHT_FALLBACK_STABILITY_0.9.9.131.md)

The update preserves Shizuru's full vertical collision sidestep so her pursuit target no longer pulls her back into the same ally. The user confirmed this up/down vibration fix in RPG Maker MZ 1.8.0 on 2026-12-28. If her current target is blocked, she first considers reachable ordinary enemies; the active boss is considered only when the existing boss planner finds a collision-safe approach slot. Boss fallback and broader regression cases remain to be playtested. A boss fallback retains its planned approach side, row and offset and triggers an immediate Auto Battle replan.

Keep plugins #2–#20, Plugin Manager order / parameters, database records, skills, animation profiles, assets and save data unchanged. No other file is required for installation. Source validation passes; the user confirmed the Shizuru vibration fix in RPG Maker MZ 1.8.0 on 2026-12-28. Other fallback and regression cases remain pending.

## Installing Protection shield durability color — v0.8.38

Replace only optional plugin #20 `js/plugins/CC_BattleVFX.js` with v0.8.38 from this branch. Keep it enabled immediately after `CC_LeaderSkill.js` (#19). Do not replace `CC_Prototype.js`, `data/CC_BattleVFXPresets.json`, `data/CC_AnimationProfiles.json`, skill definitions, assets or any other plugin.

The existing golden Protection shell now reads the remaining capacity from its exact barrier object (`amount / maxAmount`). At full capacity it keeps its original saturation / brightness. As capacity falls, both are reduced linearly toward 34% saturation and 76% brightness near depletion. Its original hue / golden identity is retained. This is a color-only durability cue: the shell's existing alpha, spawn / dismissal fades, scale, position, foot ring, particles and timing are unchanged. Barrier damage, expiry, refresh, Mana, cooldown, skill targeting and physical-only absorption are unchanged. Debuff-removal and shield-break VFX are not part of this change.

Source syntax and focused assertions pass. The user confirmed on 2026-12-28 that the shield durability color works in RPG Maker MZ 1.8.0. Extended expiry / refresh / multi-shield / cleanup regression remains open; see the [v0.8.38 playtest checklist](PLAYTEST_SHIZURU_PROTECTION_DURABILITY_COLOR_0.8.38.md). See the [v0.8.38 changelog](CHANGELOG_SHIZURU_PROTECTION_DURABILITY_COLOR_0.8.38.md).

## Installing Shizuru self-skill VFX ground-anchor fix — v0.8.37

Replace only `js/plugins/CC_BattleVFX.js` with v0.8.37 from this branch. Keep it enabled at optional plugin #20, immediately after `CC_LeaderSkill.js` (#19). Do not replace `data/CC_BattleVFXPresets.json` or `data/CC_AnimationProfiles.json`; no database, skill-definition, image, animation-atlas, Plugin Manager parameter or plugin-order change is required.

The fix routes Shizuru's Slot 1 / Slot 2 `healGather` caster motes through the stable profile-based ground pivot already used by the Protection shell. It also uses that pivot when Shizuru herself is the Saint Heal recipient. All other Actors retain their previous art-ground anchor. Preset offsets, particle behavior, event frames, timing, shell behavior, popup timing, healing, Mana and cooldown values are unchanged. After restarting MZ, `CC_BattleVFX.diagnostics(SceneManager._scene)` should report version `0.8.37` and a ready preset library. **MZ 1.8.0 visual playtest PASS — user-confirmed on 2026-12-28.** Diagnostics reported version `0.8.37`, eight loaded presets, `installed: true`, `issueCount: 0` and `textureReady: true`; the user then confirmed all tested behavior works as intended. The dedicated [v0.8.37 playtest checklist](PLAYTEST_SHIZURU_SELF_VFX_GROUND_ANCHOR_0.8.37.md) is complete. See the [v0.8.37 changelog](CHANGELOG_SHIZURU_SELF_VFX_GROUND_ANCHOR_0.8.37.md).


## Installing core Auto Battle corrections — v0.9.9.130

Replace only plugin #1 `CC_Prototype.js` with v0.9.9.130 from this branch. Keep plugin positions #2–#20, all other plugin versions, Plugin Manager parameters, database records, actor animation profiles / atlases, assets and save data unchanged. No new plugin parameter, database tag, asset or plugin-order change is required.

This core update retains the Shizuru / KNIGHT alternate-target fallback from v0.9.9.128 and the Rino / ARCHER boss firing-position correction from v0.9.9.129. It also corrects boss melee spacing so Saren / WARRIOR and Shizuru / KNIGHT are not frozen when their approach points overlap near a battlefield edge. For ranged positioning, old pending formation destinations belonging to melee allies that are about to receive a new boss-pursuit assignment no longer reserve Rino's boss-row firing cells. Their current formation cells remain protected. Successful boss-melee assignments reset the obsolete grid destination so the unique-cell guard does not reclaim an old cell. Archer remains first in ranged assignment. If no boss-aligned firing cell is currently available, the ranged unit holds its current committed formation cell instead of moving to a row where the boss cannot be attacked. The normal-wave ranged fallback remains unchanged.

The melee spacing correction searches each ally's full legal vertical attack interval, preferring full collision clearance and otherwise choosing the widest separation possible while both points remain within melee attack reach. If a few pixels of ally-footprint overlap remain unavoidable at a battlefield edge, two allies pursuing the same boss are exempt from collision shoving and the basic-attack overlap gate only while both are actually inside that boss's strike range. The exception ends when either ally leaves range or changes target. Boss target identity, approach side, horizontal standoff, Saren's front-side rule and actual attack-range validation are preserved. No changes are made to Rino's range, damage, attack cadence, frame-20 projectile release, projectile behavior, Break Arrow, Concentration, Arrow Rain, Mana or cooldowns. No other plugin, database record, skill definition, animation profile, asset or Plugin Manager entry changes.

V8 syntax and focused harness checks pass: the actual extracted boss stabilizer produces 112px separation for a centered boss and 100px maximum legal separation at top / bottom edges, with both actors inside the tested melee attack band and no hold flag. The same-boss overlap gate allows both in-range attacks while retaining normal overlap blocking if either ally is out of range or pursuing another boss. Rino's focused firing-cell planner tests also remain passing. RPG Maker MZ 1.8.0 playtest remains pending. Follow the [v0.9.9.130 playtest checklist](PLAYTEST_BOSS_MELEE_EDGE_SPACING_0.9.9.130.md) and see the [v0.9.9.130 changelog](CHANGELOG_BOSS_MELEE_EDGE_SPACING_0.9.9.130.md), plus the [Rino v0.9.9.129 playtest checklist](PLAYTEST_RINO_ARCHER_BOSS_FIRING_CELL_0.9.9.129.md). The earlier Shizuru fallback remains documented in [its v0.9.9.128 changelog](CHANGELOG_KNIGHT_AUTO_PURSUIT_FALLBACK_0.9.9.128.md) and [playtest checklist](PLAYTEST_KNIGHT_AUTO_PURSUIT_FALLBACK_0.9.9.128.md).

## Previous core Auto Battle corrections — v0.9.9.129

The earlier v0.9.9.129 update corrected Rino's boss firing-cell reservation. Its behavior remains included in v0.9.9.130. See the [v0.9.9.129 changelog](CHANGELOG_RINO_ARCHER_BOSS_FIRING_CELL_0.9.9.129.md) and [playtest checklist](PLAYTEST_RINO_ARCHER_BOSS_FIRING_CELL_0.9.9.129.md) for its original scope.

## Installing Shizuru Saint Heal — Skill 167 / Slot 1

Replace these plugin files at their existing positions and the two data files below. Do not change Plugin Manager order or Actor skill-slot assignments.

| Position | File | Required version / data |
|---:|---|---|
| #1 | `CC_Prototype.js` | v0.9.9.130 — retains the recovery API / visible-art HEAL popup anchor, Rino's boss firing-cell correction and boss melee edge-spacing fix |
| #4 | `CC_DamagePopup.js` | v0.7.4 — green HEAL popup |
| #8 | `CC_BuffDebuff.js` | v0.9.3.8 — shared Effective ATK read API |
| #9 | `CC_ActorAnimation.js` | v0.9.1.17 — current-frame visible-art bounds API |
| #17 | `CC_BattleSkillDefinitions.js` | v0.3.3 — validated `heal` effect |
| #18 | `CC_ActorSkillExecution.js` | v0.5.9 — Actor-owned recovery execution |
| #20 | `CC_BattleVFX.js` | v0.8.37 — Shizuru self-VFX stable ground pivot; retains tick-72 HEAL popup release |
| Data | `data/Skills.json` | Updated Skill 167 description; native MP / TP remain zero |
| Data | `data/CC_BattleSkillDefinitions.json` | Skill 167: Mana 1, cooldown 10s, lowest-HP target, Effective-ATK heal |

Saint Heal restores `floor(Effective ATK × [1 + 0.10 × (Skill Level − 1)])` HP. Effective ATK uses Shizuru's live MZ Actor ATK, including equipped weapon / armor, ATK passive ranks and active ATK buffs. It does not use enemy DEF, damage variance, Critical or Skill Chain. With the current level-1 loadout (Knight base ATK 18 + Cestus +5 = 23 Effective ATK), expected healing at Skill Levels 1–5 is **23 / 25 / 27 / 29 / 32 HP**.

Saint Heal selects the living deployed ally with the lowest HP percentage, including Shizuru. Party-order tie-breaking and queued-target re-evaluation remain unchanged; no target range is added. Recovery caps at the target's Max HP, cannot revive defeated allies, and a full-HP target fails before Mana / cooldown commit. The skill preview shows the expected capped heal; a full-HP target shows `NO ALLY NEEDS HEALING`, while missing recovery dependencies show `SAINT HEAL NOT READY`. Auto Skill remains disabled. The existing `shizuru_saint_heal` preset, offsets, frame timings, 84-tick lifetime and subdued brightness are unchanged. In plugin v0.8.37, only Shizuru's caster motes and the recipient effect when she heals herself now use the stable profile-based ground pivot; other Actors retain their prior art-ground anchor. The actual recovery still occurs on activation; only the popup is deferred. `CC_Prototype.js` v0.9.9.130 and `CC_ActorAnimation.js` v0.9.1.17 anchor the popup to the current frame's alpha-cropped visible artwork, including Shizuru's fixed-cell renderer. The popup point is 28px inside that visible top edge. `CC_BattleVFX.js` v0.8.37 still releases it at tick 72 of the 84-tick receiver effect, immediately after the convergence sparkles fade. If the VFX event cannot claim the popup, a 120-tick delayed fallback uses the same current-frame bounds helper when available. Install and enable optional plugin #20 for the VFX-synchronized timing.

Replace all listed files and restart MZ. The current-frame popup-bounds playtest has been completed and user-confirmed in RPG Maker MZ 1.8.0; see the [completed popup-bounds playtest record](PLAYTEST_SHIZURU_SAINT_HEAL_POPUP_TIMING_0.8.5.md). The separate [Saint Heal 0.8.1 diagnostic checklist](PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.8.1.md) tracks its own validation scope.

## Installing Shizuru Protection — Skill 168 / Slot 2

Replace the current plugin candidates in the table above plus `data/Actors.json`, `data/Skills.json`, and `data/CC_BattleSkillDefinitions.json`. Keep the existing Plugin Manager order unchanged.

Protection costs 1 Mana and has a 12-second cooldown. It gives each living deployed ally within 150 tactical pixels of Shizuru (including Shizuru herself) an independent physical-damage barrier for 12 seconds. Capacity is 8% of Shizuru's Max HP at Skill Level 1, rising by 10% relative potency per level to 11.2% at Level 5. Reapplication replaces / refreshes the barrier; it does not stack. Physical direct hits consume capacity after DEF / DMG RES. Magical hits and Poison / Burn ticks bypass it. Auto Skill is disabled pending the per-Actor evaluator.

Verify Shizuru Actor 3 has `<CCBattleSkillSlot1:167>` and `<CCBattleSkillSlot2:168>`. The loader should report eight definitions / active mappings (161–168), no duplicate keys or cross-validation errors, and Skill 169 should remain empty. Skill 168 now references `shizuru_protection` in `CC_BattleSkillDefinitions.json`. Use `CC_BattleVFX.js` v0.8.37 at optional plugin #20 and the existing matching `data/CC_BattleVFXPresets.json`; keep the existing plugin order unchanged. Its caster motes now use Shizuru's stable profile-based ground pivot instead of the fixed-cell bitmap bottom; the recipient shell / foot-ring anchor remains unchanged. Its caster particles appear during visible `skill1` frames 12–24. After completed frame 25, each recipient captured at the moment Protection applied its barrier receives a persistent shell. The shell follows the ally's stable logical floor pivot and fades when that exact barrier is depleted, expires or is replaced. Its foot ring and four short-lived motes no longer inherit the per-frame bitmap-crop offset. A barrier consumed during the casting animation still gets a short broken-shell fade; if the animation ends before frame 25, the shell event runs at animation end. The user confirmed on 2026-12-27 that the intermittent ring-positioning defect is fixed and on 2026-12-28 that the v0.8.37 caster-mote / self-recipient positioning correction works as intended in MZ 1.8.0; see [the ring-anchor playtest record](PLAYTEST_SHIZURU_PROTECTION_RING_ANCHOR_0.8.34.md) and [the v0.8.37 self-VFX playtest record](PLAYTEST_SHIZURU_SELF_VFX_GROUND_ANCHOR_0.8.37.md). These are visual passes for the reported positioning defects; the separate gameplay and lifecycle checklist remains tracked below. Follow [the Protection playtest checklist](PLAYTEST_SHIZURU_PROTECTION_SKILL_0.1.0.md) and [the Protection VFX playtest checklist](PLAYTEST_SHIZURU_PROTECTION_VFX_0.1.0.md) for the remaining gameplay and lifecycle regression.

## Historical installation — Saint Heal 167 / retired Guard and Arcane Nova

The following instructions record the accepted earlier migration. Their former note that Skill 168 is empty is historical and superseded by Protection above.

## Installing the Skill ID migration — Saint Heal 167 / retired Guard and Arcane Nova

Back up the deployed project, then replace the following files from this branch. This is a coordinated data-and-plugin migration; do not copy only the database JSON.

| Position | File | Required version / change |
|---:|---|---|
| #1 | `js/plugins/CC_Prototype.js` | v0.9.9.120 |
| #6 | `js/plugins/CC_StatusEffects.js` | v0.7.5 |
| #8 | `js/plugins/CC_BuffDebuff.js` | v0.9.3.6 |
| #11 | `js/plugins/CC_SkillProgression.js` | v0.3.6 |
| #13 | `js/plugins/CC_ProgressionMenu.js` | v0.7.3 |
| #14 | `js/plugins/CC_SkillDatabaseAdapter.js` | v0.1.6 |
| Data | `data/Actors.json` | Shizuru / Actor 3 Slot 1 = 167; clear Michelle / Actor 4's former Slot 1 = 167 assignment |
| Data | `data/Skills.json` | Skill 167 is Saint Heal; Skills 168 and 169 are `null` placeholders |
| Data | `data/CC_BattleSkillDefinitions.json` | Move `knightSaintHeal` definition to key 167; remove keys 168 and 169 |

Keep plugin positions unchanged. `CC_BattleSkillDefinitions.js` #17, `CC_ActorSkillExecution.js` #18, `CC_CharacterRegistry.js` #15 and `CC_ActorSkillKit.js` #16 remain unchanged; their resolvers read the updated data generically. Keep optional `CC_BattleVFX.js` #20 and `data/CC_BattleVFXPresets.json` unchanged. Saint Heal still references the existing `shizuru_saint_heal` preset, so no image, animation-profile or VFX replacement is required.

After restarting MZ, verify Shizuru / Actor 3 `activeSkillIds[0]` resolves to 167 and the skill kit reports Saint Heal in Slot 1. The definition loader and metadata adapter should report seven current definitions / seven active mappings with no duplicate ID or cross-validation errors. Michelle / Actor 4 must have no active Skill 167 assignment. Skills 168 / 169 were empty during the accepted migration; Skill 168 is subsequently reused for Protection, and Skill 169 remains empty. Do not shift later Skill records.

In battle, activate Shizuru's Slot 1. The queue must automatically select the living deployed ally with the lowest HP percentage, including Shizuru herself; equal ratios retain deployed-party order, and the recipient is re-evaluated while queued. The effect remains a visual-only preview: no HP restoration, and its 0 Mana / 0 cooldown values remain temporary placeholders. There must be no Guard / Arcane Nova fallback skill in the Knight / Mage class slots and no retired Guard / Nova Auto Skill activation.

Saint Heal keeps `actor_03_skill0.png`, the accepted casting / receiver VFX, stable movement anchor, lower placement, 84-tick duration and current brightness values. This migration does not include the separately requested small brightness increase for the next Saint Heal update.

Source syntax and database / definition consistency checks are to be rerun after installation. Actual RPG Maker MZ 1.8.0 battle / UI / VFX regression is **pending**. Follow [the Skill ID migration playtest checklist](PLAYTEST_SHIZURU_SKILL_ID_MIGRATION_0.1.0.md) and see [the changelog](CHANGELOG_SHIZURU_SKILL_ID_MIGRATION_0.1.0.md).

## Installing the Arrow Rain VFX preset-load fix v0.9.3.10

Replace only this file in the deployed RPG Maker MZ project:

| Destination | Source |
|---|---|
| `js/plugins/CC_BattleVFX.js` | v0.8.17 |

Keep optional plugin #20 enabled immediately after #19 `CC_LeaderSkill.js`. No preset JSON, skill definition, projectile plugin, image asset or Plugin Manager position change is required for this source fix. Retain the previously installed `data/CC_BattleVFXPresets.json` containing `rino_arrow_rain_charge`, `saren_sword_of_phoenix` and `ultimate_activation`.

Restart the MZ playtest, then run `CC_BattleVFX.diagnostics(SceneManager._scene)` in the developer console. Confirm `version: "0.8.17"`, `presetState: "ready"`, and that `presetIds` contains at least `rino_arrow_rain_charge`, `saren_sword_of_phoenix` and `ultimate_activation`. Check `issues` for absence of a preset-load validation error.

After casting Rino's Arrow Rain, expect `lastActivation.outcome: "sequence-created"`, `presetAvailable: true`, `cueApplied: true` and `sequenceId > 0`. Also cast Saren's Sword of Phoenix and confirm its existing charge / cleave / shockwave effects return with the same shared 0.40 fade. Recheck Fire Slash, Break Arrow and Concentration to confirm the other presets load.

The failure was caused by the schema validator omitting `windGather` from its persistent gather event allow-list. Since loading is all-or-nothing, that single invalid event prevented every preset from becoming ready. The fix changes only the validator; it does not change preset data, actor animations, projectile behavior, skill timing, damage, Mana or cooldown. MZ retesting is still required. See [the v0.9.3.10 changelog](CHANGELOG_RINO_ARROW_RAIN_PRESET_LOAD_FIX_0.9.3.10.md) and [MZ playtest checklist](PLAYTEST_RINO_ARROW_RAIN_PRESET_LOAD_FIX_0.9.3.10.md).

**MZ confirmation — 2026-12-27:** The user confirmed that the Rino and Saren skill effects are working again after installing `CC_BattleVFX.js` v0.8.17. Runtime diagnostics showed `version: "0.8.17"`, `presetState: "ready"`, all six preset IDs, `issueCount: 0`, `textureReady: true`, and both spritesheets ready. The dedicated [v0.9.3.10 playtest record](PLAYTEST_RINO_ARROW_RAIN_PRESET_LOAD_FIX_0.9.3.10.md) records the confirmed restoration; detailed interruption / cleanup and performance checks remain separate.

## Installing the Path of Exile-inspired Arrow Rain area-volley presentation v0.9.3.11

Update these two data files in the deployed RPG Maker MZ project:

| Destination | Source |
|---|---|
| `data/CC_BattleSkillDefinitions.json` | Skill 163 keeps `actionCue: "skill"` but no longer references a custom VFX preset |
| `data/CC_BattleVFXPresets.json` | Remove the obsolete `rino_arrow_rain_charge` preset; retain the other five presets |

No JavaScript plugin replacement is needed. Keep `CC_BattleVFX.js` v0.8.17 and `CC_ArrowProjectile.js` v0.3.23 unchanged and enabled at their existing Plugin Manager positions. The orange enemy-side scatter circles, natural curved arrows, 3 / 3 / 4 release waves and pale-cyan projectile trails are existing Arrow Projectile behavior and remain unchanged. The shared `ultimate_activation` cue still applies to every successful Slot 3 skill when Skill 163 has no custom VFX preset.

After copying the data files, restart the MZ playtest. Confirm the preset library is ready with five preset IDs and no `rino_arrow_rain_charge`. Activate Arrow Rain and inspect `CC_BattleVFX.diagnostics(SceneManager._scene)`: expect `requestedPresetId: ""`, `presetId: "ultimate_activation"`, `automaticUltimateCue: true`, `presetAvailable: true`, `cueApplied: true` and `outcome: "sequence-created"`. Visually confirm there is no bow-side charge or release flare, while the enemy-side orange area markers and ten arcing arrow projectiles remain visible. Test Break Arrow to confirm its crimson charge is unchanged.

**MZ visual confirmation — 2026-12-27:** The user confirmed the revised Path of Exile-inspired Arrow Rain presentation works in RPG Maker MZ 1.8.0 after replacing the two data files. This confirms acceptance of the new presentation direction. The exact post-cast diagnostic fields, interruption / cleanup and broader regression checks remain open.

The old v0.9.3.9 bow-side Arrow Rain charge instructions below are historical and are superseded by this v0.9.3.11 data update. See [the changelog](CHANGELOG_RINO_ARROW_RAIN_IMPACT_ZONE_STYLE_0.9.3.11.md) and [MZ playtest checklist](PLAYTEST_RINO_ARROW_RAIN_IMPACT_ZONE_STYLE_0.9.3.11.md).


## Installing Rino Arrow Rain visible charge and shared Ultimate fade v0.9.3.9

Update these four files in the deployed RPG Maker MZ project:

| Destination | Source file |
|---|---|
| `js/plugins/CC_BattleVFX.js` | v0.8.16 |
| `js/plugins/CC_ArrowProjectile.js` | v0.3.23 |
| `data/CC_BattleVFXPresets.json` | Includes `rino_arrow_rain_charge` |
| `data/CC_BattleSkillDefinitions.json` | Skill 163 references `rino_arrow_rain_charge` |

Keep optional plugin #10 immediately after `CC_ActorAnimation.js` (#9), and optional plugin #20 immediately after `CC_LeaderSkill.js` (#19). Do not change other plugin positions. Both plugins must be enabled in Plugin Manager. No new image assets are required.

After restarting the playtest, run `CC_BattleVFX.diagnostics(SceneManager._scene)` in the developer console. Confirm VFX version `0.8.16`, `presetState: "ready"`, and `rino_arrow_rain_charge` in `presetIds`. After casting Arrow Rain, inspect `lastActivation`: `automaticUltimateCue: true`, `ultimateCuePresetId: "ultimate_activation"` and `cueApplied: true` confirm the shared Slot 3 fade was composed. The same shared fade applies automatically to Saren's Sword of Phoenix and every other successful Slot 3 skill; it is not duplicated when a custom preset already owns a dim / flash. Keep the established 3 / 3 / 4 launch, arc, landing, damage, Mana and cooldown behavior unchanged.

Actual RPG Maker MZ 1.8.0 visual and regression testing is required before accepting the update. See [the Arrow Rain charge / trail changelog](CHANGELOG_RINO_ARROW_RAIN_CHARGE_TRAIL_0.9.3.8.md) and [playtest checklist](PLAYTEST_RINO_ARROW_RAIN_CHARGE_TRAIL_0.9.3.8.md).

## Installing Rino Break Arrow charged-precision presentation v0.8.4

Update these files in the deployed project:

| Destination | Source file |
|---|---|
| `js/plugins/CC_BattleVFX.js` | v0.8.4 |
| `data/CC_BattleVFXPresets.json` | Includes `break_arrow_charged_precision` |
| `data/CC_BattleSkillDefinitions.json` | Skill 161 references the new preset |

In Plugin Manager, add / enable `CC_BattleVFX.js` as optional plugin #20 immediately after `CC_LeaderSkill.js` (#19). Keep plugin positions #1–#19 unchanged. Restart the playtest after making the Plugin Manager change.

The effect is deliberately tied only to Actor 1 / Skill 161 / Slot 1. If the plugin is not loaded, no custom VFX preset can render. To verify the runtime installation, open the MZ developer console (F8) during playtest and run:

```js
CC_BattleVFX.diagnostics(SceneManager._scene)
```

Expected: version `0.8.4`, `presetState: "ready"`, and `break_arrow_charged_precision` in `presetIds`. After using Break Arrow, `lastActivation` should identify Skill 161 and `presetId: "break_arrow_charged_precision"`.

The existing frame-15 projectile release, trajectory, projectile size and combat rules are not changed. Concentration, Arrow Rain and Saren's VFX presets are not assigned this effect. See the [Break Arrow charged-precision changelog](CHANGELOG_BREAK_ARROW_CHARGED_PRECISION_0.8.4.md) and [playtest checklist](PLAYTEST_BREAK_ARROW_CHARGED_PRECISION_0.8.4.md).

## Installing Shizuru pursuit / frame-14 hit update v0.9.9.115

Replace only plugin #1 `CC_Prototype.js` with v0.9.9.115 and replace `data/CC_AnimationProfiles.json` with the branch copy. Keep `CC_ActorAnimation.js` v0.9.1.13, `CC_DatabaseBridge.js` v0.8.19, the existing plugin order, Plugin Manager parameters, other database records, animation assets and save data unchanged. No new plugin parameters or plugin reordering are required.

This update makes KNIGHT's pursuit stopping point respect the same body-gap calculation as its 42px basic-attack threshold, with a 2px approach margin. Shizuru's basic-attack damage / popup now occurs on frame 14. KNIGHT's 180px engagement / pursuit radius and WARRIOR / Saren behavior are preserved.

Run the focused [Shizuru v0.1.1 playtest checklist](PLAYTEST_SHIZURU_PURSUIT_AND_FRAME14_HIT_0.1.1.md). RPG Maker MZ 1.8.0 in-engine verification is still required; source checks are not a playtest pass.

## Installing Saren Auto target retention v0.9.9.113

Replace only plugin #1 `CC_Prototype.js` with v0.9.9.113 from the active branch. Keep plugin positions #2–#20, Plugin Manager parameters, database records, assets and existing save data unchanged. No plugin reorder or new parameters are required.

The user confirmed in RPG Maker MZ 1.8.0 on 2026-12-25 that this update fixes the previously persistent Saren solo-melee Auto Battle pursuit bug. Broader regression coverage and frame-time comparison remain pending.

This update prevents a temporary lack of a clear bypass corridor from erasing Saren's Auto pursuit target. Her exact target remains committed, so the v0.9.9.111 ground-pivot engagement exception can still make that enemy acquire her instead of marching past. The waypoint solver continues retrying its route as the enemy arrangement changes. KNIGHT / other obstacle-aware melee classes retain their previous route-reachability checks.

The previous v0.9.9.112 assigned-target collision exclusion is retained. All unrelated active enemies remain physical blockers. Actual RPG Maker MZ 1.8.0 playtest is required; source checks are not an in-engine pass. See [the v0.9.9.113 changelog](CHANGELOG_SAREN_AUTO_TARGET_ROUTE_HOLD_0.9.9.113.md) and [playtest checklist](PLAYTEST_SAREN_AUTO_TARGET_ROUTE_HOLD_0.9.9.113.md).

## Installing proactive enemy engagement bypass v0.9.9.108

Replace only plugin #1 `CC_Prototype.js` with v0.9.9.108 from the active branch. Keep plugin positions #2–#20, Plugin Manager parameters, database records, assets and existing save data unchanged. No new Plugin Manager parameters or plugin reordering are required.

This update starts bypass routing before a moving enemy physically reaches a stationary enemy that is already engaging an Actor or resolving a telegraph. A newly engaged enemy can supersede an existing bypass route if it becomes the follower's forward blocker. The follower moves vertically until its ground-contact footprint clears the anchor, then resumes forward movement and returns toward its marching lane. The engaged enemy remains stationary.

v0.9.9.107 ranged lane discipline, melee / ranged attack-path obstruction and stationary engagement anchors are retained, as are the v0.9.9.106 marching lanes, enemy-only collision, persistent crowd routing, forward-only movement and spawn queue.

Full source JavaScript syntax and structural checks pass. Actual RPG Maker MZ 1.8.0 crowd playtest and frame-time comparison remain required. See [the v0.9.9.108 changelog](CHANGELOG_ENEMY_ENGAGED_ANCHOR_BYPASS_0.9.9.108.md) and [MZ playtest checklist](PLAYTEST_ENEMY_ENGAGED_ANCHOR_BYPASS_0.9.9.108.md).

## Installing Saren's Elegant Air cooldown support v1 (current compatible files)

Replace only these files in the deployed RPG Maker MZ 1.8.0 project:

| Position | File | Required version / data |
|---:|---|---|
| #14 | `CC_SkillDatabaseAdapter.js` | v0.1.4 |
| #17 | `CC_BattleSkillDefinitions.js` | v0.2.9 |
| #18 | `CC_ActorSkillExecution.js` | v0.5.6 |
| Data | `data/Actors.json` | Saren Slot 2 = Skill 165 and Slot 3 = Skill 166 |
| Data | `data/Skills.json` | Skill 165 Elegant Air and Skill 166 Sword of Phoenix records / adapter Note tags |
| Data | `data/CC_BattleSkillDefinitions.json` | Contains Skill 165 cooldown reduction and Skill 166 Ultimate definitions |

Keep all plugin positions #1–#18 unchanged. Do not change the optional Leader Skill plugin #19. No new Plugin Manager parameters, save migration, battle Mana rules or native MP / TP costs are introduced.

Elegant Air costs 0 Mana and starts an 18-second cooldown on Saren's Slot 2 after a successful activation. It selects the nearest other living deployed ally who has an assigned active Ultimate and a positive Slot 3 cooldown. It reduces that timer by up to 4 seconds; if less than 4 seconds remain, the timer becomes zero. It does not modify normal skill cooldowns. If no eligible ally exists, it does not activate and does not start Saren's cooldown.

See [Elegant Air v1 source changelog](CHANGELOG_ELEGANT_AIR_V1.md) and [MZ playtest checklist](PLAYTEST_ELEGANT_AIR_V1.md).


## Installing Saren's Sword of Phoenix Ultimate — Slot 3

This source candidate includes Saren / Actor 2's Fire Slash Slot 1 cleave and Sword of Phoenix Slot 3 Ultimate. Slot 2 Elegant Air (165), the universal three-slot contract and Saren's existing actor animation atlas mapping remain unchanged.

Replace the following files in the RPG Maker MZ 1.8.0 project:

| Position / data | File | Required version / change |
|---|---|---|
| #8 | `CC_BuffDebuff.js` | v0.9.3.3 — optional current-HP damage formula scaling |
| #11 | `CC_SkillProgression.js` | v0.3.5 — includes Sword of Phoenix in WARRIOR progression |
| #14 | `CC_SkillDatabaseAdapter.js` | v0.1.4 — recognizes `warriorSwordOfPhoenix` |
| #17 | `CC_BattleSkillDefinitions.js` | v0.2.9 — validates circle and ellipse area geometry plus currentHpScaling formula metadata |
| #18 | `CC_ActorSkillExecution.js` | v0.5.6 — resolves Fire Slash / Sword of Phoenix AoE; Slot 3 impact / popup on visible frame 29 |
| Data | `data/Actors.json` | Saren Note includes `<CCBattleSkillSlot3:166>` |
| Data | `data/Skills.json` | Skill 164 Fire Slash description and Skill 166 `<CCBattleSkill:warriorSwordOfPhoenix>` record |
| Data | `data/CC_BattleSkillDefinitions.json` | Skill 164 80 × 36 px elliptical cleave and Skill 166 125 px circular `areaAroundPrimary` damage geometry |

Keep all plugin positions #1–#20 unchanged. The existing Actor Animation profile already maps Slot 1 / 2 / 3 to `skill0` / `skill1` / `skill2`; no animation plugin, atlas or profile change is required. Fire Slash's approved spritesheet VFX tuning and Elegant Air's confirmed behavior remain unchanged. Skill 164 now contains only its damage effect; no ATK buff is applied.

**Current assumed tuning:** Fire Slash costs 1 Mana, has a 7-second cooldown, and hits valid enemies inside an 80 × 36 px horizontal ellipse around its primary target. It applies no ATK buff or other secondary buff. Sword of Phoenix costs 2 Mana, has a 22-second cooldown, and hits valid enemies within a 125 px circle around its primary target. Both acquire the primary target using Saren's existing 42 px default front-side melee reach; Fire Slash uses footprint-axis gaps while Sword of Phoenix retains `enemyAreaDistance`. Damage coefficient starts at 2.10× Effective ATK at full HP and adds up to 1.20× based on missing HP, reaching a maximum 3.30× as HP approaches 0. The bonus is linear. Skill Levels add the existing +10% relative factor per level above 1. Auto Skill trigger conditions remain the existing boss / group checks based on Saren's strike-range candidates; the 125 px secondary AoE can hit additional enemies beyond that trigger count.

This is a source candidate. Actual RPG Maker MZ 1.8.0 playtest is required for Slot 3 button / preview, the `skill2` animation and new cinematic sequence, frame-29 damage popup, HP scaling, AoE target set, Mana and cooldown. No MZ playtest pass is claimed yet.

See [Saren skill AoE design](SAREN_SWORD_OF_PHOENIX_V1.md), [playtest checklist](PLAYTEST_SAREN_SWORD_OF_PHOENIX_V1.md) and [changelog](CHANGELOG_SAREN_SWORD_OF_PHOENIX_V1.md).

## Installing the shared Battle VFX engine v1 — optional plugin #20

1. Replace `js/plugins/CC_BattleVFX.js` with v0.8.3 and enable it as plugin #20, immediately after CC_LeaderSkill.js (#19).
2. Copy data/CC_BattleVFXPresets.json into the deployed project's data folder.
3. Copy img/skill-effects/fire_slash.png and img/skill-effects/fire_cleave.png into the deployed project's matching img/skill-effects/ folder.
4. Ensure the deployed project uses CC_ActorAnimation.js v0.9.1.13 and CC_BattleSkillDefinitions.js v0.2.9 in their existing positions. No plugin positions #1–#19 are changed.
5. If the earlier CC_SarenFireSlashVFX.js prototype was installed, disable and remove that plugin entry before enabling CC_BattleVFX.js. Do not run both at once.

CC_BattleVFX.js is the single shared renderer for all Actors and skills. Skills opt in through presentation.vfxPreset in data/CC_BattleSkillDefinitions.json; visual components and frame events are defined in data/CC_BattleVFXPresets.json. Fire Slash / Skill 164 references fiery_slash. The preset's spriteSheet component selects the allow-listed fire_slash asset at img/skill-effects/fire_slash.png; the engine preloads the 3072×1536 PNG and crops its 6×3 grid of 512×512 cells with RPG Maker's Sprite frame API. No external animation plugin or additional Plugin Manager parameter is required. Version 0.2.2 removes a timing-sensitive actor-animation-state gate; v0.2.3 resolves `presentation.vfxPreset` from the validated tactical skill definition when the runtime slot config omits it and re-resolves the target after successful activation. Version 0.2.6 corrects PIXI opacity values to the 0–1 range. Version 0.3.1 added source anchoring; v0.4.0 uses the uploaded Fire Slash spritesheet; v0.4.1 fixes the invalid-image-size diagnostic path. Version 0.5.1 introduced the first procedural Sword of Phoenix pass; v0.6.0 temporarily replaced its compact slash with a screen-scale flame wave; v0.7.0 replaces that selected wave with the uploaded target-anchored downward cleave and a horizontal ground shockwave. Diagnostics expose lastActivation, lastAnimationFrame and spriteSheets readiness / dimensions. Keep plugin positions #1–#19 unchanged.

The fiery_slash preset starts its charge after completed skill frame 8 and stops the charge after completed frame 16. The spritesheet starts after completed frame 16, when visible skill frame 17 begins, and plays all 18 cells over 30 scene ticks (0.5 seconds), aligned through visible skill frames 17–26. The effect follows the ally's position and mirrors for facing; it does not fly toward the enemy. The sheet includes the slash progression and breakup particles, so the renderer adds no second slash mask or ember trail. No ground-impact effect is used. The existing actor atlas, animation FPS, damage, target selection, buff, Mana and cooldown are unchanged. User-approved baseline: scaleX 0.80, scaleY 0.50, offsetX +100px, offsetY −60px, rotation +15°, opacity 100%, duration 30 ticks. Preserve these values unless a later tuning request replaces them.

### Sword of Phoenix reference animation timing

The supplied reference clip is aligned to Saren's existing 30-frame, 20-FPS `skill2` animation. Every successful Slot 3 Ultimate now receives the shared, low-intensity activation cue on visible skill frame 2. Saren's custom `saren_sword_of_phoenix` sequence then adds the orb / starburst after completed callbacks 3 / 9 (visible frames 4 / 10), the downward cleave after callback 15 (visible frame 16), and the ground shockwave after callback 19 (visible frame 20). The damage packet and popup remain on visible frame 29 (after callback 28).

The Skill 166 impact timing change does not alter its 125 px circular AoE, current-HP damage coefficient, 2-Mana cost or 22-second cooldown. Fire Slash / Skill 164 continues to use its existing spritesheet preset and visible-frame-18 damage timing. The new Sword of Phoenix effects are generated procedurally; they do not require another image file or plugin position.


**Browser live VFX editor:** `tools/vfx-preview/index.html` requests `../../data/CC_BattleVFXPresets.json`, then falls back to the active branch's raw JSON URL. It supports Fire Slash / `fiery_slash` and Sword of Phoenix / `saren_sword_of_phoenix`, and previews the shared Slot 3 Ultimate activation cue. It loads the real `fire_slash.png` and `fire_cleave.png` sheets, previews the 6×3 / 512px and 6×5 / 192px atlases respectively, and includes playback / replay / frame stepping, a scrub timeline extended to show lingering VFX, draggable actor / target markers, live scale / offset / rotation / opacity / duration controls, plus Sword of Phoenix horizontal flip, alpha boost and ground-shockwave controls. Use **Download tuned preset JSON** to export the full edited preset file. The file picker requires the actual JSON from the deployed project's `data` folder. A GitHub `blob` URL is HTML, not JSON; use the **Open raw JSON** link or **Load latest preset**. The canvas is an approximation of RPG Maker's PIXI renderer; confirm final size, orientation, placement, facing and frame timing in MZ 1.8.0.

See [Battle VFX engine specification](BATTLE_VFX_ENGINE_V1.md), [implementation changelog](CHANGELOG_BATTLE_VFX_ENGINE_V1.md) and [MZ playtest checklist](PLAYTEST_BATTLE_VFX_ENGINE_V1.md).

## Installing Leader Skill v1 — optional plugin #19

Replace plugin #1 `CC_Prototype.js` with v0.9.9.102. Replace plugin #19 `CC_LeaderSkill.js` with v0.1.2 and keep it immediately after `CC_ActorSkillExecution.js` at position #18. Keep `CC_LeaderSkillDefinitions.json` unchanged in the project's `data/` directory.

| Position | File | Required version / data |
|---:|---|---|
| #1 | `CC_Prototype.js` | v0.9.9.102 |
| #19 | `CC_LeaderSkill.js` | v0.1.2 |
| Data | `data/CC_LeaderSkillDefinitions.json` | schema v1 |

Do not replace or reorder plugins #1–#18. No Plugin Manager parameters, Actor Notes, native database records, save data, active skills, battle-start passives, progression, animation profiles or projectile assets change.

The first Actor in RPG Maker's `$gameParty.battleMembers()` list is the only Leader. Rino / Actor 1 gives all deployed allies +5% damage; Priscilla / Actor 2 reduces damage taken by all deployed allies by 5%. Only the selected leader's effect activates. If the first party member has no Leader Skill or is not deployed, the system does not fall through to the next party member.

The active effect is announced through the existing battlefield status message and shown persistently in the battle HUD. Leader Skill data is validated during boot; a missing / invalid optional file disables this feature without blocking normal battle startup. A Party / formation menu display is planned for a later UI pass.

The v0.1.2 display places the leader's 18×18 face portrait, name, Leader Skill name and effect in the second row of the existing top HUD beneath temporary status text. It replaces the v0.1.1 floating badge after the user reported that placement was poor. Core and Leader Skill plugin syntax pass; the extracted top-HUD method harness passes 8/8. The underlying Leader Skill effects were user-confirmed in actual RPG Maker MZ 1.8.0 on 2026-12-23; this revised top-HUD location still needs an MZ playtest. Follow [the playtest checklist](PLAYTEST_LEADER_SKILL_V1.md), see [the design specification](LEADER_SKILL_V1.md), and review [the changelog](CHANGELOG_LEADER_SKILL_V1.md).

## Installing PriConne-style Target Priority v1

Replace only these files:

| Position | File | Required version / data |
|---:|---|---|
| #1 | `CC_Prototype.js` | v0.9.9.97 |
| #17 | `CC_BattleSkillDefinitions.js` | v0.2.5 |
| #18 | `CC_ActorSkillExecution.js` | v0.5.0 |
| Data | `data/CC_BattleSkillDefinitions.json` | Skills 161 / 163 / 164 / 167 use the frontmost primary-target mode |

Keep Plugin Manager positions #1–#18 and all other files unchanged. No plugin parameters, Actor Notes, saves, equipment, animation profiles, projectile assets or skill values change.

Automatic attacks and primary skill acquisition select the most advanced valid enemy in strike range. Balanced Auto Battle melee pursuit uses the same rule. Enemy basic attacks choose the allied front formation column, then distance and stable party order. Bosses retain invasion priority. Valid manual focus and queued target locks remain authoritative. Arrow Rain still affects every valid enemy in range; only assignment order becomes frontmost-first.

JavaScript syntax, JSON parsing and deterministic target-priority assertions pass. User-confirmed actual RPG Maker MZ 1.8.0 playtest PASS on 2026-12-23. Follow [the Target Priority v1 checklist](PLAYTEST_TARGET_PRIORITY_V1.md), see [the design specification](TARGET_PRIORITY_V1.md), and review [the changelog](CHANGELOG_TARGET_PRIORITY_V1.md).

## Installing Rino's Actor 1 name + skill balance v1

Replace these current-branch files in the deployed RPG Maker MZ 1.8.0 project:

| Position | File | Required version / data |
|---:|---|---|
| #1 | `CC_Prototype.js` | v0.9.9.96 |
| #8 | `CC_BuffDebuff.js` | v0.9.3.2 |
| Data | `data/Actors.json` | Actor 1 name becomes Rino; Actor ID / Class / equipment / slot tags unchanged |
| Data | `data/Skills.json` | Native descriptions for Skills 161–163 |
| Data | `data/CC_BattleSkillDefinitions.json` | Rino Skills 161–163 only |

Keep Plugin Manager positions #1–#18 unchanged. The Buff/Debuff update raises the maximum explicit skill-buff duration to 120 seconds so Concentration's 99-second Crit Rate effect is not clipped by the former 60-second cap. The Plugin Manager default and all existing shorter skill effects remain unchanged.

Only Actor 1 / Rino's three skills are rebalanced. No other Actor skill definition is changed. See [Rino Skill Balance v1](RINO_SKILL_BALANCE_V1.md) for the PriConne comparison, exact values and the MZ playtest checklist. Actual RPG Maker MZ 1.8.0 balance acceptance is pending.

## Installing Damage Formula v1 — M4C9 source candidate

Back up the deployed project, then replace only these files:

| Position | File | Required version |
|---:|---|---:|
| #3 | `CC_SkillChain.js` | v0.5.2 |
| #5 | `CC_Critical.js` | v0.7.3 |
| #8 | `CC_BuffDebuff.js` | v0.9.3.2 |
| #10 | `CC_ArrowProjectile.js` | v0.3.20 |
| #17 | `CC_BattleSkillDefinitions.js` | v0.2.4 |
| #18 | `CC_ActorSkillExecution.js` | v0.4.9 |
| Data | `data/CC_BattleSkillDefinitions.json` | schema v1 formula-mode definitions |

Keep Plugin Manager positions #1–#18 unchanged. Do not replace Actor / Class / Enemy / Skill database files, Actor Notes, saves, animation profiles, projectile assets, unrelated plugin files or existing Plugin Manager parameters. The x2.00 Critical minimum is enforced by the v0.7.3 code even when the deployed Plugin Manager value is older and lower.

The formula conversion covers Rino's Break Arrow / Arrow Rain and Saren's Fire Slash / Sword of Phoenix using ATK-coefficient damage. Saint Heal / Skill 167 uses the separate Effective-ATK recovery formula, not the damage formula. Basic attacks also use live Actor ATK. Enemy database DEF applies through the DEF/300 denominator. Each direct packet rolls 85%–115% variance; Critical and Skill Chain are applied once after formula resolution. Poison / Burn retain their status-specific behavior. Element matchup factors remain neutral until their separate design is approved.

Source syntax passed for all six changed plugins; JSON parse and exact-source effect-array validation pass; the formula helper harness passes 16/16 assertions. Actual RPG Maker MZ 1.8.0 Playtest is **pending**. Follow [the Damage Formula v1 checklist](PLAYTEST_DAMAGE_FORMULA_V1.md) and see [the changelog](CHANGELOG_DAMAGE_FORMULA_V1.md). Do not treat this source candidate as MZ-accepted until the checklist is completed.

## Installing M4C8 — Actor-owned status / debuff execution

Replace only these three files in the deployed project's `js/plugins/` folder:

| Position | Plugin | Version |
|---:|---|---:|
| #6 | `CC_StatusEffects.js` | v0.7.4 |
| #8 | `CC_BuffDebuff.js` | v0.9.2.2 |
| #18 | `CC_ActorSkillExecution.js` | v0.4.7 |

Keep all other plugin files, Plugin Manager parameters, plugin positions, Actor Notes, Skill records, `data/CC_BattleSkillDefinitions.json`, database data, save data, animation profiles and projectile assets unchanged. Do not reorder or disable the legacy plugins.

The generic executor now handles ordered flat damage, timed buffs, Burn / Poison status and supported enemy debuffs. The former Arcane Nova / Skill ID 167 and Guard / Skill ID 168 records have been removed by the 2026-12-27 migration; Skill 167 is now Shizuru's Saint Heal and its definition uses `singleAlly` / `lowestHpAlly` with a validated ATK-scaled `heal` effect. No Mage Actor or Mage damage skill is currently assigned. The current playable Power Slash / Skill ID 164 reads the existing Plugin Manager values for ATK UP magnitude and duration. The legacy class wrappers continue to support non-Actor-owned prototype skills. They stand down for every configured Actor-owned skill, so no class-derived secondary effect can be inherited unless it is present in that skill's definition.

Source syntax passed for all three changed plugins and the tactical definition JSON parses. The exact-source executor harnesses passed 17 main assertions, 7 edge assertions and 1 explicit order assertion, covering the historical Arcane Nova targeting and damage → Burn → SPD DOWN effect order, independent per-target chance outcomes, empty secondary areas, plugin parameter overrides / switches, Power Slash buff values, Mana / cooldown accounting and legacy Guard deferral. A separate exact-source legacy-wrapper harness passed 6 assertions for Actor-owned bypass and non-Actor-owned compatibility. Actual RPG Maker MZ 1.8.0 Playtest is **pending**; follow [the M4C8 checklist](PLAYTEST_M4C8_ACTOR_OWNED_STATUS_DEBUFF_EXECUTION.md) and see [the changelog](CHANGELOG_M4C8_ACTOR_OWNED_STATUS_DEBUFF_EXECUTION.md).

## Installing the v0.3.19 projectile boss-HP HUD refresh

Replace only optional plugin **#10 `CC_ArrowProjectile.js`** with v0.3.19.

Keep the arrow asset `img/projectiles/arrow_steel_blue.png` unchanged. Preserve plugin positions #1–#18 and all other plugin files, parameters, database records, skill definitions, animation profiles, and assets.

The update preserves v0.3.18's Break Arrow behavior: a released arrow never changes direction after its target dies, and it can hit only the first valid enemy physically intersecting its original straight path. The frame-15 pre-release fallback remains enabled.

After a successful delayed projectile impact, the plugin now refreshes the boss HP HUD before checking the battle result. This is required because the core intentionally freezes its normal HUD refresh during the victory presentation delay. The boss bar therefore shows the current HP or disappears when the boss is defeated, rather than retaining its last pre-impact value. Arrow Rain damage (34 per arrow), scatter area, release frames, impact timing and boss HP values are unchanged.

JavaScript syntax, 4 focused source-structure assertions, and 8 exact-source impact-resolution harness assertions passed. The user confirmed on 2026-12-22 that v0.3.19 works in the actual RPG Maker MZ 1.8.0 project; all items in [the v0.3.19 playtest checklist](PLAYTEST_ARROW_RAIN_BOSS_HUD_REFRESH_0.3.19.md) are recorded as passed. See [the changelog](CHANGELOG_ARROW_RAIN_BOSS_HUD_REFRESH_0.3.19.md).

## Installing the v0.9.9.95 optional FPS display

Replace only stable plugin **#1 `CC_Prototype.js`** with v0.9.9.95.

Keep plugins #2–#18 unchanged and preserve their existing Plugin Manager order. No Plugin Manager parameter, database, skill JSON, animation profile, or asset changes are required. The new **Show FPS** option appears in Options alongside Battle Grid, defaults to OFF, and saves through ConfigManager. When ON, the upper-right badge reads RPG Maker MZ's live FPS counter only during `Scene_CCPrototype`; it does not change the fixed 1/60 battle simulation step or the native F2 meter. Source syntax and focused config / menu / overlay tests passed; actual MZ 1.8.0 playtest is pending. Follow [the v0.9.9.95 checklist](PLAYTEST_PROTOTYPE_FPS_OVERLAY_0.9.9.95.md) and see [the changelog](CHANGELOG_PROTOTYPE_FPS_OVERLAY_0.9.9.95.md).

## Installing the v0.9.2.1 Buff / Debuff optimization

Replace only stable plugin **#8 `CC_BuffDebuff.js`** with v0.9.2.1.

Keep plugins #1–#7 and optional plugins #9–#18 unchanged and preserve their existing load order. No Plugin Manager parameter, Skill database, battle-skill JSON, animation profile, or asset changes are required.

The update reduces per-frame allocations in the timed-effect and battlefield-indicator paths and caches badge placement until its anchor or overlay inputs change. Effect durations, stat modifiers, refresh / expiry behavior, indicator text / order / colors, movement tracking, panel avoidance, and draw-layer ordering remain unchanged. JavaScript syntax and 10,000-case differential tests for indicator rendering, timer behavior, and panel placement passed. The user confirmed the v0.9.2.1 build works great in actual RPG Maker MZ 1.8.0 on 2026-12-22; see the [completed v0.9.2.1 checklist](PLAYTEST_BUFF_DEBUFF_INDICATOR_OPTIMIZATION_0.9.2.1.md) and see [the changelog](CHANGELOG_BUFF_DEBUFF_INDICATOR_OPTIMIZATION_0.9.2.1.md).

## Historical installation note — v0.9.9.94 core optimization

Replace only **plugin #1 `CC_Prototype.js`** with v0.9.9.94.

Keep all other plugin files, parameters, database records, saved data, animation profiles, projectile assets, and plugin positions unchanged. No JSON or asset replacement is required.

The change affects only enemy target selection inside `updateEnemyAttacksAndMovement()`. It preserves boss invasion priority, nearest-distance ordering, stable party-order ties, the existing 0.35-lane current-target retention margin, and same-update Actor death handling.

Source validation passed: JavaScript syntax, 12,000 differential comparisons against the previous target-selection logic, and focused priority / tie / retention / death checks. The user confirmed the RPG Maker MZ 1.8.0 playtest on 2026-12-22, reporting all requested target-selection and combat checks good / normal. Follow [the completed v0.9.9.94 playtest checklist](PLAYTEST_ENEMY_TARGET_SELECTION_OPTIMIZATION_0.9.9.94.md) and see [the changelog](CHANGELOG_ENEMY_TARGET_SELECTION_OPTIMIZATION_0.9.9.94.md).

## Current skill architecture

Every allied Actor uses three permanent slots: Slot 1 = Normal Skill 1 / `skill0`; Slot 2 = Normal Skill 2 / `skill1`; Slot 3 = Ultimate / `skill2`. Actor-owned Skill IDs define individual skill ownership; Class / Combat Archetype continues to control combat role and positioning. See [the locked skill-slot architecture](SKILL_SLOT_ARCHITECTURE_LOCK.md).

Reid / Actor 1 currently uses Skill IDs 161 / 162 / 163 in Slots 1 / 2 / 3 respectively: Break Arrow, Concentration, and Arrow Rain. The repository's Actor note shows the intended assignments; the user's complete local RPG Maker project remains the deployment target.

## Historical implementation notes

The version-specific sections that follow are retained as project history and troubleshooting references. They are not a replacement for the current plugin versions and install instructions above. When a historical section names an older candidate, do not install that old version unless a current changelog explicitly instructs you to do so.

### Native RPG Maker party selection — v0.9.9.75 historical implementation note

Replace only plugin **#1 `CC_Prototype.js`** with v0.9.9.75. Keep plugin positions #2–#18 and all existing plugin parameters / database records unchanged.

The custom battle scene now uses RPG Maker's active `$gameParty.battleMembers()` list. This connects the editor's built-in **Event Command → Party → Change Party Member** Add / Remove actions to the prototype battle roster. Removed Actors are not spawned, and their animation / buff / skill add-ons are not initialized.

For a Reid-only test, make sure **Reid / Actor 1** remains in the party, then remove any other currently playable Actors through Change Party Member before running `StartPrototypeBattle`. Do not add Actor 4 / Michelle for this test; the current playable roster has no Mage Actor.

Only Actor IDs mapped in CC_DatabaseBridge are eligible for the custom battle. The branch retains a historical / reserved MAGE = 4 mapping, but Actor 4 / Michelle is not part of the current playable roster; do not deploy her solely to match that mapping. KNIGHT = 0 remains intentionally unassigned. If no mapped Actor is in the active battle party, the battle command is blocked with a map message. The prior four-slot fallback remains only when the Database Bridge / native party API is unavailable.

Source syntax and seven focused party-selection assertions passed. Actual MZ 1.8.0 validation is pending; follow [the playtest checklist](PLAYTEST_PARTY_EVENT_INTEGRATION_0.9.9.75.md) and see the [changelog](CHANGELOG_PARTY_EVENT_INTEGRATION_0.9.9.75.md).

## Character Registry and Database Bridge integration (v0.8.17)

The Character Data Registry is installed as optional plugin #15, immediately after `CC_SkillDatabaseAdapter` #14. Database Bridge remains plugin #7. In v0.8.17, the Bridge reads the registry's normalized Combat Archetype when the registry is ready.

- Existing Class Notes using `<CCBattleRole:...>` remain supported; no immediate database migration is required.
- The canonical Class Note is `<CCBattleArchetype:...>`. When both tags are present and valid but disagree, the canonical tag wins. Correct conflicting notes after reviewing the registry diagnostics.
- An invalid or missing canonical tag falls back to a valid legacy tag.
- If both tags are missing / invalid, the original prototype-slot archetype is retained.
- If optional plugin #15 is unavailable, Database Bridge v0.8.17 uses its own canonical-first / legacy-compatible resolver. The registry is recommended but is not a boot or battle requirement.
- Actor Attribute, Strategic Role, and Skill Slot Notes are not required for this integration. Do not assign example IDs or invent missing metadata.

Replace `CC_DatabaseBridge.js` with v0.8.17 from this branch. Keep plugin positions #1–#15 unchanged. See [the v0.8.17 changelog](CHANGELOG_DATABASE_BRIDGE_REGISTRY_INTEGRATION_0.8.17.md) and [the dedicated MZ Playtest checklist](PLAYTEST_DATABASE_BRIDGE_REGISTRY_INTEGRATION_0.8.17.md).

## Actor Skill Kit Resolver v0.1.0 (M3, optional plugin #16) — COMPLETE

Copy `CC_ActorSkillKit.js` into `js/plugins/` and enable it immediately after `CC_CharacterRegistry.js` #15. Keep all positions #1–#15 unchanged.

This is a read-only resolver. It exposes the three Actor-owned Skill ID slots as native RPG Maker Skill identity records; it does not alter the current battle buttons or class-based skill execution. The Actor Note assignments are now confirmed in the user's MZ 1.8.0 project. M4 will connect these Actor-owned assignments to battle execution after the reusable definitions and compatibility path are implemented.

Historical Actor Skill Kit resolver assignments in the branch snapshot (not a statement of the current playable roster) are:

| Actor | Slot 1 | Slot 2 | Slot 3 |
|---|---|---|---|
| Reid / Actor 1 / ARCHER | Break Arrow (161) | Concentration (162) | Arrow Rain (163) |
| Priscilla / Actor 2 / WARRIOR | Fire Slash (164) | Empty | Empty |
| Michelle / Actor 4 / MAGE | Empty (former Arcane Nova 167 retired) | Empty | Empty |

The former Guard / Skill ID 168 and Arcane Nova / Skill ID 167 records were retired by the 2026-12-27 migration; Skill 167 is now assigned to Shizuru / Actor 3. No battle-start passive is assigned.

Confirmed F8 diagnostics: `ready: true`, `actorCount: 8`, `actorsWithAssignments: 3`, `assignedSlotCount: 5`, `passiveAssignmentCount: 0`, `legacyMappedSlotCount: 5`, `legacyUnmappedSlotCount: 0`, and `issues: []`. The user also confirmed the existing battle regression passes; current class-based skills and their Mana, cooldown, targeting, Auto Battle, damage, critical, chain, popup, status, animation and progression behavior continue working.

For reference, these are the post-install checks:

```js
CC_ActorSkillKit.isReady()
CC_ActorSkillKit.diagnostics()
CC_ActorSkillKit.getActorKit(1)
CC_ActorSkillKit.getActorKit(2)
CC_ActorSkillKit.getActorKit(4)
CC_ActorSkillKit.getLegacySkillMappings()
```

See [the M3 changelog](CHANGELOG_ACTOR_SKILL_KIT_RESOLVER_0.1.0.md) and [the M3 Playtest checklist](PLAYTEST_ACTOR_SKILL_KIT_RESOLVER_0.1.0.md).

## M4A / M4B — Battle Skill Definitions v0.1.0 (optional plugin #17) — MZ CONFIRMED

Copy `CC_BattleSkillDefinitions.js` from `project/js/plugins/` into the project's `js/plugins/` folder, and copy `CC_BattleSkillDefinitions.json` from `project/data/` into the project's `data/` folder. Enable optional plugin #17 immediately after `CC_ActorSkillKit.js` #16. Keep plugin positions #1–#16 unchanged.

The user confirmed the expected diagnostics in the actual RPG Maker MZ 1.8.0 project on 2026-12-19: state ready, schemaVersion 1, six definitions, six legacy mappings covered, five configured active slots covered, zero errors, zero warnings and `issues: []`. This accepted the original v0.1.0 data-loader milestone. It does not mean those definitions were executing battle effects at that time; existing class-based battle execution was still active during that test. The current superseding versions are `CC_SkillDatabaseAdapter.js` v0.1.2 and `CC_BattleSkillDefinitions.js` v0.2.1; the latter now fails closed if Actor mapping / configured-slot validation cannot complete. See [the 2026-12-20 hardening changelog](CHANGELOG_SKILL_PLUGIN_ALIGNMENT_0.2.1.md) and its source-level regression checklist.

See [schema v1](BATTLE_SKILL_DEFINITION_SCHEMA_V1.md), [changelog](CHANGELOG_BATTLE_SKILL_DEFINITIONS_0.1.0.md), and [MZ Playtest checklist](PLAYTEST_BATTLE_SKILL_DEFINITIONS_0.1.0.md).

## M4C1.1 — Actor-owned skill slot binding v0.1.1 (optional plugin #18) — COMPLETE / MZ CONFIRMED

Replace `CC_ActorSkillExecution.js` with v0.1.1 in the project's `js/plugins/` folder. Keep it enabled immediately after `CC_BattleSkillDefinitions.js` #17 as optional plugin #18. Keep all plugin positions #1–#17 unchanged.

This connects each configured deployed Actor's `databaseActorId` to its three Actor-owned Skill ID slots and their validated battle definitions. It supplies the native Skill identity, Mana cost, cooldown, target type and definition metadata to the existing skill-slot consumer. Configured Actors' empty slots remain empty and no longer inherit class defaults. Unconfigured prototype Actors retain the current class-based fallback.

This is a resolver / slot-binding milestone only. The current plugin build targets the project's actual `Scene_CCPrototype` battle scene; its readiness diagnostic explicitly reports whether that hook was installed. The existing class-based effect executor, targeting geometry, status and buff/debuff wrapper behavior, Guard chain handling and Auto Skill strategy are not yet generic. Keep the current Actor / skill combinations unchanged; do not assign a skill to a different Combat Archetype until those later M4 changes are implemented.

The Plugin Manager description should show **v0.1.1**. The corrected code hooks the project's actual `Scene_CCPrototype.getSkillSlotConfig`; it does not target native `Scene_Battle`.

Run:

```js
CC_ActorSkillExecution.version
CC_ActorSkillExecution.isReady()
CC_ActorSkillExecution.diagnostics()
CC_ActorSkillExecution.getActorSlotConfig(1, 0)
CC_ActorSkillExecution.getActorSlotConfig(1, 1)
CC_ActorSkillExecution.getActorSlotConfig(1, 2)
CC_ActorSkillExecution.getActorSlotConfig(2, 0)
CC_ActorSkillExecution.getActorSlotConfig(2, 1)
CC_ActorSkillExecution.getActorSlotConfig(4, 0)
```

Historical M4C1.1 binding diagnostics (before the semantic slot reassignment): version `0.1.1`, `ready: true`, `dependenciesReady: true`, `sceneHookInstalled: true`, `hookTarget: "Scene_CCPrototype.getSkillSlotConfig"`, three configured Actors, five assigned slots, five resolved slots and `issues: []`. The historical M4C1.1 acceptance record used Actor 1 = 162 / 163 / 161. The new locked order requires the local Actor 1 Note to be updated to 162 / 161 / 163; Actor 2 = 164 and Actor 4 = 167 remain unchanged; their empty slots must return `null`. **Actual MZ result (2026-12-19):** the user confirmed all three configured Actors and five occupied slots resolved with `issues: []`, and reported the tested skill slots / battle behavior work perfectly. M4C1.1 is accepted. The completed [MZ Playtest record](PLAYTEST_ACTOR_SKILL_EXECUTION_0.1.1.md) documents the boundary: remaining generic effect dispatch and other Class-based runtime paths are still later M4 work. See [v0.1.1 changelog](CHANGELOG_ACTOR_SKILL_EXECUTION_0.1.1.md).

## M4C2 — Generic single-target damage pilot (historical implementation snapshot)

> Historical note: the pilot's old regression list below predates the 2026-12-27 skill-ID migration. Arcane Nova / Skill 167 and Guard / Skill 168 are no longer current database skills; Skill 167 is Saint Heal. Use the current migration instructions at the top of this file for active skill IDs. (v0.2.0) — HISTORICAL / SUPERSEDED BY v0.9.9.78

**Historical pilot:** this records the pre-reassignment behavior and versions. Do not install these older files or use the old slot/skill semantics for the current branch. The current mapping and playtest are documented above.

This slice introduced the first generic effect-execution path for an Actor-owned definition. It currently supports only one definition shape: one flat direct-damage effect targeting one primary enemy. The current pilot is Reid / Actor 1 / Arrow Rain / native Skill ID 163 / legacy key `archerPiercingShot`.

Replace these three files from this branch:

| Position | Plugin | Candidate version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | v0.9.9.73 |
| #6 | `CC_StatusEffects.js` | v0.7.2 |
| #18 | `CC_ActorSkillExecution.js` | v0.2.0 |

Keep all other plugins, `data/CC_BattleSkillDefinitions.json`, database records, and the existing plugin order unchanged. The core handoff is inside the original `activateSkill()` method, so Skill Chain, Critical, damage scaling, damage popups, Status Effects, Buff/Debuff, progression and Actor Animation wrappers remain in their established call sequence.

The generic executor calls the existing `damageEnemy()` pipeline. It retains the resolved damage value from the existing Skill Progression adapter, spends the definition Mana cost once, sets the cooldown for the activated slot, and refunds Mana if damage resolution reports failure.

Unsupported definitions deliberately fall back to the legacy executor. This includes the other current skills: Concentration (162), Break Arrow (161), Fire Slash (164), Arcane Nova (167), and Guard (168). Generic Auto Skill condition evaluation, multi-target geometry, status/buff/debuff definition dispatch, Guard and chain classification, and progression-save migration are not included.

### F8 diagnostics

Run:

```js
CC_ActorSkillExecution.version
CC_ActorSkillExecution.isReady()
CC_ActorSkillExecution.diagnostics()
```

Expected v0.2.0 fields:
- `ready: true`
- `dependenciesReady: true`
- `sceneHookInstalled: true`
- `executionHookInstalled: true`
- `hookTarget: "Scene_CCPrototype.getSkillSlotConfig"`
- `executionHookTarget: "Scene_CCPrototype.executeActorOwnedSkillDefinition"`
- `genericExecutionMode: "singleTargetFlatDamage"`
- Three configured Actors, five assigned slots, five resolved slots, and `issues: []`

### Required battle checks

1. Reid / Actor 1, slot 2: activate Arrow Rain against one valid enemy in strike range. Confirm one hit, one Mana spent, a 10-second slot cooldown, and the normal skill animation.
2. Verify the damage matches the current progression-resolved value. The definition's base power is 52; the existing Skill Progression rank and passive ATK may increase it. Critical / chain multipliers may also change the final result.
3. Verify the hit still uses existing Critical, Skill Chain, ATK / DEF scaling, actual-HP damage popup, enemy defeat, Mana-on-kill and battle-result handling.
4. Verify an invalid / unavailable target does not spend Mana or start cooldown.
5. Historical pilot check: verify Concentration does not apply Poison. The legacy Archer Volley / Concentration Poison path was removed; the Mage Nova Burn wrapper was subsequently removed in Status Effects v0.7.5.
6. Historical regression scope: Reid's Concentration / Break Arrow, Priscilla's Fire Slash and the then-reserved Michelle / Arcane Nova path. The latter definition was later removed and Skill 167 reassigned to Saint Heal.
7. Test Arrow Rain through Auto Skill once its existing Archer execute threshold is met. The decision logic remains class-based; only the execution of the selected supported definition is generic.
8. Check the F8 console for errors and complete at least one normal battle.

Do not assign a skill across Combat Archetypes or add a new Actor during this pilot. **Acceptance:** the user confirmed that the M4C2 update worked in the actual RPG Maker MZ 1.8.0 project on 2026-12-19. No full diagnostics dump or item-by-item test report was supplied; see the [M4C2 playtest record](PLAYTEST_M4C2_GENERIC_DAMAGE_PILOT.md) for the exact confirmation boundary. Other skill effect families remain deferred. See [the M4C2 changelog](CHANGELOG_M4C2_GENERIC_DAMAGE_PILOT.md).

## M4C3 — Generic area damage pilot (v0.3.0) — HISTORICAL / SUPERSEDED BY v0.9.9.78

**Historical pilot:** this records the pre-reassignment area-damage test and versions. Do not install these older files or use the old slot/skill semantics for the current branch. The current mapping and playtest are documented above.

M4C3 extended the accepted M4C2 single-target executor to support one flat direct-damage effect against an area around a validated primary enemy. The pilot is Reid / Actor 1 / Break Arrow / native Skill ID 161 / `archerArrowStorm`.

Replace these two files from this branch:

| Position | Plugin | Candidate version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | v0.9.9.74 |
| #18 | `CC_ActorSkillExecution.js` | v0.3.0 |

Keep `CC_StatusEffects.js` v0.7.2 and every other plugin / database file unchanged. Plugin order remains unchanged.

The executor uses the definition's existing targeting rules:
- primary target: nearest valid enemy in the Actor's strike range;
- area distance: within 125 px using the existing `enemyAreaDistance()` calculation;
- row distance: at most one row using the existing `enemyRowDistance()` calculation;
- flat base damage: 34; Mana cost: 2; cooldown: 14 seconds.

The area cast spends Mana once, calls the existing `damageEnemy()` pipeline once per eligible target, and sets the slot cooldown once. It preserves progression-resolved damage and the existing critical / chain / popup / defeat / Mana-on-kill integrations. If no damage resolves, Mana is refunded and cooldown remains unchanged.

The M4C2 single-target Arrow Rain / Skill ID 163 executor remains supported. Unrecognized definitions continue through the legacy executor; multi-effect, status, buff, debuff, protection and generic Auto Skill migration are not included.

### F8 diagnostics

Run:

```js
CC_ActorSkillExecution.version
CC_ActorSkillExecution.isReady()
CC_ActorSkillExecution.diagnostics()
```

Expected M4C3 mode is `singleAndAreaFlatDamage`, with version `0.3.0`, readiness true, both slot and execution hooks installed, three configured Actors, five assigned and resolved slots, and `issues: []`.

### Required MZ checks

1. Activate Reid's Break Arrow / slot 3 against a cluster. Confirm only enemies inside the 125 px / one-row area around the primary target are hit.
2. Confirm each eligible target is hit once, Mana is spent once for the cast, and the cooldown is 14 seconds.
3. Verify damage still uses the existing progression scaling, Critical, Skill Chain, ATK / DEF, popup and defeat pipelines.
4. Verify dead, inactive, entering, distant and out-of-row enemies are excluded.
5. Verify manual focus uses the focused primary target as the area center; automatic targeting uses the nearest valid in-range primary.
6. Verify Arrow Rain still works through the M4C2 generic single-target path.
7. Historical regression scope included Concentration, Fire Slash, Arcane Nova and Guard through the legacy fallback; Arcane Nova and Guard are not current database skills.
8. Test normal and boss battles, Auto Skill, movement locks, Saren's behavior and F8 console.

Do not add another Actor or assign a cross-archetype skill during this pilot. M4C3 remains pending until the actual MZ Playtest passes. See [M4C3 changelog](CHANGELOG_M4C3_GENERIC_AREA_DAMAGE_PILOT.md) and [MZ Playtest checklist](PLAYTEST_M4C3_GENERIC_AREA_DAMAGE_PILOT.md).

## Shared Auto / manual WARRIOR pursuit and enemy collision stability (v0.9.9.59)

Replace only `CC_Prototype.js` with v0.9.9.59. Keep the existing plugin order, `CC_ActorAnimation.js` v0.9.1.2, `CC_AnimationProfiles.json` schema v2, and all animation assets unchanged.

For WARRIOR / Saren, manual focus and Auto Battle now call one shared movement helper. Auto Battle preserves the target selected by its planner; it no longer changes Saren's target to an incidental enemy that blocks the straight-line route. The shared helper keeps the front-side approach, animation-ground target Y, obstacle bypass waypoint, swept collision guard and movement-step calculation consistent between both command modes. The two modes still use their own configured movement speeds.

When a normal enemy is already in attack range, it now holds its forward movement but continues through the existing body-collision solver. This allows two enemies that have crowded together to separate instead of having both bypass collision resolution and remain overlapped. The one-enemy-per-cell rule is unchanged.

The source passed JavaScript syntax compilation. Focused simulations confirmed identical manual / Auto Warrior movement with the same target and speed and stable vertical separation for two overlapping enemies already in attack range. These are source-level tests only; the RPG Maker MZ 1.8.0 Playtest is still required.

The exact previous core is preserved as `project/backups/CC_Prototype_v0.9.9.58.js`. See [the v0.9.9.59 changelog](CHANGELOG_0.9.9.59.md) and [the backup manifest](../backups/README.md).

Playtest Auto Battle and manual focus against the same normal-enemy formation, particularly when another enemy stands between Saren and her selected target. Confirm she continues toward the assigned target rather than retargeting the blocker. Also test two enemies that meet while attacking the same ally, including one case with both enemies in normal attack range. Check regular waves, a base-boundary encounter and a boss so the existing boss pursuit staging remains intact.

## Saren step-level collision and runtime ground-pivot alignment (v0.9.9.58)

Replace only `CC_Prototype.js` with v0.9.9.58; keep the existing plugin order and `CC_ActorAnimation.js` v0.9.1.2 unchanged. The ground-alignment fix now uses the animation plugin's normalized runtime fields (`profile.pivot.type`, `profile.artBottomOffset`, current-frame crop anchor and frame Y offset). The earlier v0.9.9.57 code checked manifest-style property names that do not exist on the normalized runtime profile, so that ground-pivot branch did not activate.

Both manual-focus and Auto Battle movement now run a final swept enemy-body check on the actual next movement step, after calculating the detour waypoint. A step that crosses an active enemy footprint is rejected. If Saren begins already overlapping, she may move only to increase separation and may not cross the enemy's horizontal centerline. The detour now reaches the full vertical clearance before beginning its horizontal crossing. Her basic attacks still wait for movement to stop.

Before installing, v0.9.9.57 is preserved exactly in `project/backups/CC_Prototype_v0.9.9.57.js`. This is the recommended fallback source if the new candidate causes a regression; the older v0.9.9.55 fallback also remains available. See [the backup manifest](../backups/README.md) and [the v0.9.9.58 changelog](CHANGELOG_SAREN_RUNTIME_PIVOT_AND_STEP_COLLISION.md).

Playtest Auto Battle and manual focus against ordinary enemies in all three lanes. Check that Saren cannot cross an enemy even if a detour point is stale, that she escapes an existing overlap without crossing to the opposite side, and that her feet line up with the enemy's visible ground level in idle / run / attack states. Also check a base-boundary case, one SCOUT and one boss. Source-level simulation does not replace the RPG Maker MZ 1.8.0 Playtest.

## Saren swept pursuit movement and ground alignment (v0.9.9.57)

Replace only `CC_Prototype.js` with v0.9.9.57; keep the existing plugin order unchanged. The core now checks Saren's movement segment against enemy bodies for both Auto Battle and manual focus. When the direct route crosses an enemy, Saren uses a vertical bypass lane before crossing beyond the expanded enemy footprint. If there is not enough legal battlefield space to clear the body, she holds rather than moving through it.

Saren's target Y is calculated from the enemy sprite's rendered bottom and the active ground-pivot / frame-crop offset in her Actor Animation profile. Enemies pursuing her use the matching ground line. Her basic attack also pauses while she is moving and resumes after she reaches a stationary front-side position. The v0.9.9.55 minimum body-gap / front-side attack gate remains in force.

Before installing, the exact v0.9.9.56 source is preserved as `project/backups/CC_Prototype_v0.9.9.56.js`, but that intermediate build contains a bypass-Y initialization defect and must not be installed. Use `project/backups/CC_Prototype_v0.9.9.55.js` as the fallback restore point. See [the backup manifest](../backups/README.md) and [the v0.9.9.57 changelog](CHANGELOG_SAREN_SWEPT_PURSUIT_AND_GROUND_ALIGNMENT.md).

Playtest both Auto Battle and manual focus against normal enemies in all three lanes. Confirm Saren routes around enemy bodies, no longer attacks during movement, and attacks only after reaching a stationary front-side position. Check the relative ground line during idle / run / attack frames. Test an enemy near the base boundary, one ranged SCOUT, and one boss. The source-level tests do not replace an in-editor RPG Maker MZ 1.8.0 Playtest.

## Saren front-side melee attack clearance (v0.9.9.55)

For normal enemies, Saren / WARRIOR's pursuit side is now always the enemy's base-facing (right/front) side. Her basic-attack distance check also requires both conditions below before a hit is allowed:

- Saren's logical root is to the right of the enemy's logical center (`player.x > enemy.x`).
- The visible enemy and ally collision footprints have at least 18px of body-to-body clearance. The threshold scales with battlefield cell width and is capped at 24px.

The ordinary attack range is still the maximum reach after these safety checks; it does not permit an attack from behind or through touching / overlapping bodies. The boss-side selection logic remains unchanged, as do non-Warrior melee and ranged attack rules. If an enemy reaches a point where the battlefield has no legal front-side approach space left, the existing boundary hold is retained and the attack gate prevents an unsafe hit.

Before installing, the previous core is preserved exactly in `project/backups/CC_Prototype_v0.9.9.54.js`. See [the backup manifest](../backups/README.md) and [the v0.9.9.55 changelog](CHANGELOG_SAREN_FRONT_SIDE_ATTACK_CLEARANCE.md).

After replacing `CC_Prototype.js`, test Auto Battle and manual focus against normal enemies in all three lanes. Confirm Saren stays on the right/front side, does not attack when touching or overlapping, and begins attacking once the minimum body gap is restored and the target is within her normal range. Also test a base-side boundary case, one ranged SCOUT, and one boss. The source-level checks do not replace an in-editor RPG Maker MZ 1.8.0 Playtest.

## Saren animation-aware front clearance (v0.9.9.54)

Saren's active animation profile declares a 172px display width and a -20px X offset. Its farthest enemy-facing edge is therefore 106px from the logical root, but the old core used a fixed 66px collision half-width. Version 0.9.9.54 calculates Saren / WARRIOR's collision width from those live profile values and uses it for the pursuit standoff, melee body-gap checks, and allied collision resolution. Melee enemy movement now uses the same 0.44 / 0.40 visible-body footprint as melee contact calculations; ranged SCOUT movement keeps its previous 0.38 / 0.36 envelope.

Before installing v0.9.9.54, the previous core was preserved in `project/backups/CC_Prototype_v0.9.9.53.js`. The backup manifest is `project/backups/README.md`; the change details and source-level test notes are in [the v0.9.9.54 changelog](CHANGELOG_SAREN_ANIMATION_AWARE_FRONT_CLEARANCE.md).

After replacing `CC_Prototype.js`, run a fresh normal-enemy battle. Confirm Saren remains on the base-facing side with a visible gap, still attacks at that distance, and does not get pushed through or overlapped by a moving enemy. Repeat with manual focus and all three lanes. Also check a ranged SCOUT and one boss encounter to verify ranged firing and AOE behavior. The source-level tests do not replace an in-editor RPG Maker MZ 1.8.0 Playtest.

## Install the stable prototype

1. Back up your existing RPG Maker MZ project.
2. Copy all eight stable plugin files from `project/js/plugins/` in this branch into your game's `js/plugins/` folder, replacing the older files.
3. In Plugin Manager, enable the stable plugins in exactly this order:

   1. `CC_Prototype`
   2. `CC_CharacterInfo`
   3. `CC_SkillChain`
   4. `CC_DamagePopup`
   5. `CC_Critical`
   6. `CC_StatusEffects`
   7. `CC_DatabaseBridge`
   8. `CC_BuffDebuff`

4. Save the Plugin Manager settings and run Playtest in RPG Maker MZ 1.8.0.

### Important: replace these two older plugins

Both files must come from the same `feature/actor2-sword-melee` branch:

- **`CC_CharacterInfo.js` v0.4.26** — battlefield ally clicks are reserved for selection, focus targeting, and dragging. Only tapping an ally portrait in the bottom party panel opens the character profile. The older v0.4.24 behavior opened the profile from a battlefield ally tap.
- **`CC_DatabaseBridge.js` v0.8.13** — Actor 1 / ARCHER and Actor 2 / WARRIOR are mapped to Rino and Saren respectively; the animation add-on resolves the Actor 2 / WARRIOR profile. Ally name, class, HP, and status information belong to the bottom party panel. The battlefield ally sprite is only a centered visual/animation anchor. The older v0.8.8 version drew the ally name, class, and HP directly on the battlefield card.

Do not leave an older copy of either plugin enabled. Check Plugin Manager for duplicate entries and make sure each plugin is enabled only once. Keep `CC_CharacterInfo` below `CC_Prototype` and preserve the eight-plugin order above.

## Optional: animated Rino, Saren and Shizuru actors

The animation add-on is optional and does not replace or change the stable eight plugins.

1. Copy `project/js/plugins/CC_ActorAnimation.js` into your game's `js/plugins/` folder.
2. Copy `project/data/CC_AnimationProfiles.json` into your game's `data/` folder (keep the exact filename).
3. Copy all three complete asset folders, `project/img/actor-animations/actor_01/`, `actor_02/` and `actor_03/`, into the matching `img/actor-animations/` folder in your game.
4. In Plugin Manager, enable `CC_ActorAnimation` **after** `CC_BuffDebuff` as optional plugin number 9.
5. Keep the stable eight-plugin order unchanged.
6. Verify the saved Database Bridge parameters: `ArcherActorId = 1`, `WarriorActorId = 2`, `KnightActorId = 3`, and `MageActorId = 4`. Existing projects may retain saved Plugin Manager values; manually change a saved `KnightActorId = 0` to `3` to assign Shizuru to the KNIGHT prototype slot.
7. Confirm `Enabled = true`. Normal battle orientation is defined by each profile's `defaultFacing` in `data/CC_AnimationProfiles.json`. For attack / skill art, all three profiles use `sourceFacing = left` and `defaultFacing = right`. Idle source art faces right and is displayed left (`idleSourceFacing = right`, `idleFacing = left`); run art faces right and follows horizontal movement. The old `FlipAllAllyAnimations` setting is not used. Only animated artwork is mirrored; vertical-only movement does not change facing and the logical root, UI and projectile direction remain unchanged. Shadows, UI and projectile direction are not mirrored.
8. Save and run Playtest. Check Rino, Saren and Shizuru's idle, run, normal attack, all three skill slots, damage, death and victory animations. For Shizuru, verify Slot 3 loads its wider 5790×3200 atlas without clipping or changing display scale.

`CC_ActorAnimation.js` v0.9.1.9 loads Rino and Saren from the existing `data/CC_AnimationProfiles.json` schema v2, respects the core's five-hit melee stun resistance, and protects an active skill clip from nonlethal damage-flinch replacement. The new priority behavior still requires the Playtest documented in [the v0.9.1.9 checklist](PLAYTEST_SKILL_ANIMATION_PRIORITY_0.9.1.9.md).

Grounding is configured through `grounding.defaultMode` and optional `grounding.states` overrides. `perFrame` preserves authored frame placement relative to the fixed pivot. `idleReference` reuses the first visible idle frame's crop reference for a configured state. Supported states are idle, walk, attack, skill, damage, death and result. Intentional per-frame corrections remain in `frameArtOffsetYByState` profile data.

For Shizuru, the database Actor note defaults to `<CCBattleAttackRange:42>`. This controls basic strike distance only; the existing `range:180` is retained for engagement / pursuit planning. The note tag can be changed to tune the melee strike distance. For detailed file maps, see [the Rino atlas notes](../img/actor-animations/actor_01/README.md), [the Saren atlas notes](../img/actor-animations/actor_02/README.md) and [the Shizuru atlas notes](../img/actor-animations/actor_03/README.md).

## Animation Quality option

After enabling `CC_ActorAnimation` as plugin 9, open the normal RPG Maker **Options** screen. **Animation Quality** cycles through Low, Medium and High. **Ground Pivot Guides** toggles the calibration overlay ON/OFF and defaults to OFF. Both settings are saved in normal MZ configuration; cyan marks the logical root and amber marks the profile pivot after visual offset.

- **Low:** 1× compact texture resolution (lowest texture memory).
- **Medium:** 1.5× compact texture resolution (about 2.25× Low's atlas pixel count).
- **High:** 2× compact texture resolution (about 4× Low's atlas pixel count).

All presets use the same animation frame count, FPS, display size, and positioning for each actor. The larger presets only increase compact texture sampling resolution; they do not enlarge Rino or Saren on screen. These memory ratios describe compact atlas pixels only and do not promise a specific frame rate.



## Optional: Rino normal-attack arrow projectile

Install this add-on after the stable eight plugins and the optional Actor 1 animation:

1. Copy `project/js/plugins/CC_ArrowProjectile.js` into your game's `js/plugins/` folder.
2. Copy `project/img/projectiles/arrow_steel_blue.png` into your game's `img/projectiles/` folder. Keep the filename unchanged.
3. In Plugin Manager, enable `CC_ArrowProjectile` as plugin number 10, immediately after `CC_ActorAnimation`.
4. Save Plugin Manager settings and run Playtest.

Rino's normal Archer attack launches this 78px arrow after attack frame 20 has remained visible for its full duration. The arrow waits for the frame-completion callback; it no longer uses a fixed release delay. **Damage is applied only when the projectile hits its selected enemy.** If that enemy dies or breaches before impact, the projectile disappears without damage. Archer skills (VOLLEY, PIERCING SHOT, and ARROW STORM) and all other classes' attacks retain their existing behavior.

During the Playtest, check that attack frame 20 has remained visible for its full duration before the 78px arrow appears at Rino's bow side; the remaining attack frames should finish naturally. Confirm the arrow travels in the correct direction, remains visible over the battlefield, follows a moving enemy, and applies exactly one hit on impact. Also verify that an invalidated target causes no damage and that the damage popup / defeat / mana reward still occur on impact.

## Death and victory result animations

The death animation remains active after the core removes the normal ally sprite at zero HP. Rino plays `actor_01_die.png` through cells 0–13 and holds on cell 13; Saren plays all 30 frames of `actor_02_die.png` and holds its final frame. A zero-HP check is also used as a fallback if the unit's `alive` flag is delayed.

When the battle result is **VICTORY**, each living animated actor plays its own 30-frame result atlas once at 20 FPS and holds the final frame. Defeat does not trigger the result animation. The result sheet is loaded on demand and uses the currently selected Low / Medium / High texture quality.

Verify all nine atlas PNG files are copied to both `img/actor-animations/actor_01/` and `img/actor-animations/actor_02/`. Both sets use the same 3240×3200 dimensions and 6×5 / 540×640 frame layout.

## Three Archer skills in 0.9.9.12

Archer's three bottom-card skill slots are active and have independent cooldowns. The initial candidate values are:

| Slot | Skill | Mana | Cooldown | Effect |
|---|---|---:|---:|---|
| 1 | VOLLEY | 1 | 8s | 26 damage to enemies in attack range |
| 2 | PIERCING SHOT | 1 | 10s | 52 damage to one in-range enemy |
| 3 | ARROW STORM | 2 | 14s | 34 damage to clustered enemies near the primary target |

These are starter tuning values. Slot 1 plays all 30 frames of `actor_01_skill0.png`, slot 2 all 30 frames of `actor_01_skill1.png`, and slot 3 all 30 frames of `actor_01_skill2.png`. No animation rotation is used. Other classes retain their existing slot-1 skill; slots 2 and 3 are still reserved for future designs.

## Quick UI verification

- Each skill button's dimmed / ready appearance follows that specific slot's cooldown, not slot 1's cooldown.

- Ally sprites should not overlap while Auto Battle repositions allies or while melee allies approach the same enemy. The movement collision pass does not block deliberate manual dragging.


After installing the matching files, verify the intended behavior:

- With Auto Battle enabled, confirm Saren approaches the assigned enemy from its front edge, does not remain displaced above/below it after an ally collision, and attacks that same enemy rather than a nearer enemy elsewhere in the formation.
- Confirm the five-hit melee stun resistance is unchanged: the first five successful hits do not stun; hit six does.

- Tapping an ally battler on the battlefield selects it; it does not open the profile.
- Tapping an ally portrait in the bottom party panel opens that ally's profile.
- Ally battlefield anchors do not display the ally name, class, HP number, or HP bar.
- The bottom party panel continues to display ally portraits, names, classes, HP, status markers, and skill slots.

## Important scope note

This repository folder is a source snapshot of the custom battle prototype plugins and related assets. It is **not** a complete RPG Maker MZ project: the actual `Game.rmmzproject`, database JSON files, maps, audio, and complete original game assets are not included. Copy the required files into your existing MZ project; do not try to open this repository folder as a standalone game.

`CC_ActorAnimation.js` v0.9.1.2, `CC_DatabaseBridge.js` v0.8.13, and `CC_ArrowProjectile.js` v0.1.3 remain the companion versions for the v0.9.9.43 baseline; the current core candidate is v0.9.9.59.


## Archer horizontal range balance (introduced in 0.9.9.2)

The allied Archer's basic attack and VOLLEY range were reduced to 4.5 cells (10% shorter than the previous 5-cell radius). The Mage remains at 4 cells. Enemy Archer / SCOUT horizontal range remains at 5 cells. This earlier balance change is included in the current 0.9.9.7 plugin.


## Ranged vertical reach in 0.9.9.4

Allied Archer / Mage and enemy ranged SCOUT attacks retain their full horizontal reach but are restricted to a vertical band of 0.8 allied lane heights beyond the target's visible body edge. Their attack areas now have rounded corners: horizontal reach tapers near the top and bottom of the band. Actual hit checks, range previews, and Auto Battle firing-position planning use the same shape. Standard enemies, bosses / boss AoE, and melee alignment are unchanged. Use the current `CC_Prototype.js` v0.9.9.7 file; plugin load order does not change.


## Rounded ranged attack areas in 0.9.9.4

The capped vertical range is now drawn and checked as a rounded rectangle. Its corner radius is 0.24 lane heights, so horizontal reach remains full through the middle and tapers smoothly near the top / bottom. Both allied ranged attacks and enemy ranged SCOUT attacks use the same corner shape in actual hit detection and the displayed range preview. No plugin load-order changes are needed.


## Equipment-ready ally attack range in 0.9.9.5

The character profile now displays the **effective maximum horizontal range** and its **Base / Gear** breakdown. The current ranged units start with Archer 4.5 cells and Mage 4 cells, both with a zero equipment bonus. Melee units continue to display **MELEE** rather than a cell value.

The core stores:
- `baseRangeCells`: the character's innate horizontal range.
- `rangeBonusCells`: the combined range bonus from equipped items.
- `rangeCells` and `range`: the effective values used by combat, previews, and Auto Battle.

When an equipment system changes the combined bonus, call `setPlayerRangeBonusCells(unit, bonusCells)` on the battle scene. Do not update only the profile fields: this setter keeps hit checks, previews, and Auto Battle in sync. Rounded ranged-area geometry and vertical reach remain unchanged; plugin load order is unchanged.


## Single ally per grid cell in 0.9.9.6

Auto Battle now keeps a melee ally's reserved formation cell separate from its temporary combat-pursuit position. The sprite can follow an enemy into a different lane without changing the ally's legal `row` / `col` reservation. In addition, each ally keeps both its current cell and pending destination reserved while moving; another ally cannot claim its old cell until it physically arrives at the new one. Ranged planning also chooses an available cell when its current targets have no reachable vertical band, instead of reusing a potentially occupied old destination.

Replace `CC_Prototype.js` with v0.9.9.7. Keep the existing eight-plugin load order unchanged. The actual RPG Maker MZ 1.8.0 Playtest is still required.


## Manual movement can override pending Auto Battle cells in 0.9.9.7

A grid cell reserved only as another ally's **pending Auto Battle destination** can now be claimed by manually dragging an ally onto it. A cell currently occupied by another ally remains blocked. When a manual move takes a pending destination, Auto Battle immediately replans the displaced ally around the new occupied cell.

The drag / range preview distinguishes these cases: red means currently occupied and unavailable; amber means reserved as an Auto Battle destination but available for manual takeover. Replace only `CC_Prototype.js` with v0.9.9.7. Plugin load order remains unchanged.


## Unique ally cells during AoE evacuation in 0.9.9.8

AoE evacuation now reserves each ally's committed legal formation cell using its stored `row` / `col`, rather than estimating a cell from the sprite's current visual position. This prevents a melee ally pursuing an enemy outside the allied grid from appearing to leave its legal cell available to another ally. Non-evacuating allies' pending destinations are also kept reserved, and each new evacuation destination is reserved before the next ally is processed.

Replace `CC_Prototype.js` with v0.9.9.8. Keep the existing eight-plugin load order unchanged. The actual RPG Maker MZ 1.8.0 Playtest is still required.


## Auto Battle destination integrity in 0.9.9.9

A final uniqueness check now runs immediately before automated movement on every frame, after normal formation planning and AoE evacuation. It reserves each ally's committed formation cell and accepted destination, redirects duplicate destinations and cells owned by another ally, and repairs stale duplicate formation-cell claims by sending the non-priority ally to a free cell. Manual drag overrides and active manual focus orders retain priority.

Replace `CC_Prototype.js` with v0.9.9.9. Keep the existing eight-plugin load order unchanged. The actual RPG Maker MZ 1.8.0 Playtest is still required.


## Three-second manual Auto Battle override in 0.9.9.10

When Auto Battle is ON, manually dragging an ally gives that ally a 3-second override. Repositioning it again resets its own countdown. The timer uses a small floating-point tolerance so the handoff occurs on the intended 180th 60Hz update. When the timer expires, Auto Battle immediately replans and resumes control of that ally, even if other allies are still moving. The unique-cell integrity check from v0.9.9.9 remains active, so the returning ally must use a valid unclaimed destination; it cannot share another ally's cell.

Replace only `CC_Prototype.js` with v0.9.9.10. Keep the existing eight-plugin load order unchanged. **This checkpoint has been confirmed working by the user in RPG Maker MZ 1.8.0.**


## Melee hit-stun resistance (introduced in v0.9.9.49)

All melee-role allies can take their first **five successful damaging hits** without movement hit-stun or the animated damage-flinch lock. The **sixth hit** triggers the normal 0.42-second stun and damage reaction. The counter then resets, so hits 7–11 are immune and hit 12 stuns. HP damage still applies on every hit. Ranged allies retain their previous per-hit hit-stun behavior. Install `CC_ActorAnimation.js` v0.9.1.2 together with core v0.9.9.55 so animated actors also skip the movement-locking damage-flinch on immune hits. Plugin order remains unchanged.


## Skill and passive progression (v0.3.2 — DEF / DMG RES and role specializations)

The progression wallet and party-wide Change EXP integration remain in place. The current source candidate separates the actual RPG Maker DEF rating from direct damage mitigation and adds role-specific critical specializations. These new code paths are source-checked; **actual RPG Maker MZ 1.8.0 validation is pending**.

### Plugin replacement

Keep the existing Plugin Manager order. Replace these files from this branch:

| Position | Plugin | Version |
|---:|---|---:|
| Stable #5 | `CC_Critical.js` | v0.7.1 |
| Optional #10 | `CC_ArrowProjectile.js` (when using Rino's projectile) | v0.1.4 |
| Optional #11 | `CC_SkillProgression.js` | v0.3.2 |
| Optional #12 | `CC_ProgressionUI.js` | v0.2.0 |
| Optional #13 | `CC_ProgressionMenu.js` | v0.7.1 |
| Optional #14 | `CC_SkillDatabaseAdapter.js` | v0.1.0 |

Do not change the stable eight-plugin order or optional positions 9–14. `CC_Critical` remains plugin #5 and resolves the progression API dynamically after plugin #11 has initialized. When Rino's arrow add-on is enabled, use v0.1.4 so the Actor's CRIT ranks are read when the projectile impacts.

### Universal and role-specific passive effects

Each passive rank costs 1 Skill Point; the maximum rank is 5.

| Passive | Every rank | Rank 5 |
|---|---|---|
| HP | +1% Max HP | +5% Max HP |
| ATK | +1% basic / direct-skill damage | +5% damage |
| DEF | +1% RPG Maker Actor DEF rating | +5% DEF rating |
| DMG RES | -1% direct damage received | -5% direct damage |
| SPD | +1% basic-attack cadence | +5% cadence |

WARRIOR, ARCHER and MAGE additionally receive **CRIT RATE** (+1 percentage point per rank) and **CRIT DAMAGE** (+0.02x multiplier per rank). With the default Critical parameters (10% chance / x1.50 multiplier), Rank 5 produces 15% / x1.60. These bonuses are added to the configured parameters; the multiplier is capped at x3.50.

KNIGHT receives only the five universal branches. Critical specialization ranks remain saved but have no active effect while an Actor is assigned to KNIGHT; they reactivate if the Actor returns to WARRIOR, ARCHER or MAGE. Access follows the current RPG Maker Class Note tag `<CCBattleRole:...>`, not hardcoded Actor IDs.

### DEF and DMG RES layers

The DEF rating is read from the mapped RPG Maker Actor's final `param(3)` value (including Class / level / equipment calculations). Rank 5 increases that rating by 5%.

Direct damage applies:
`DefenseFactor = 1 / (1 + DEF / 300)`

DMG RES then applies a separate reduction multiplier. Temporary DEF UP / DOWN and Guard remain additional layers. Poison and Burn ticks bypass DEF and DMG RES; Guard continues to mitigate status ticks according to its existing behavior.

### Existing-save migration

The old v0.2.3 saved key `def` represented direct damage reduction. The new schema migrates the old rank to `dmgRes` once and initializes the new `def` rank at 0. If `dmgRes` already exists, its value is preserved. Skill Points, skill levels and all other ranks remain unchanged. No points are refunded or charged.

### Existing progression behavior retained

- 1 Skill Point for each new character level reached.
- Skill levels remain Lv 1–5; each upgrade costs 1 point.
- Direct-damage skills retain +10% configured base damage per skill level above Lv 1.
- The previous Guard skill-level bonus (50% base plus 5 percentage points per rank above Lv 1) is retired with the Guard record; shared base Guard mitigation remains available for future Protection.
- Party-wide Change EXP still mirrors only to mapped Database Bridge Actors outside the actual MZ party.
- SPD affects basic-attack interval, not movement speed or animation playback.
- There is still no refund / respec feature.

Current active skills are Rino / ARCHER — Break Arrow (161), Concentration (162), Arrow Rain (163); Saren / WARRIOR — Fire Slash (164), Elegant Air (165), Sword of Phoenix (166); and Shizuru / KNIGHT — Saint Heal (167), Protection (168). Guard / 168 and the former Arcane Nova / 167 have been removed; Skill 169 is an empty placeholder. The active `CC_SkillDatabaseAdapter.js` v0.1.6 maps the seven current native skills to their legacy keys. Native MZ skill-learning / learned-state integration remains a separate later step.

### Test documentation

- [Skill progression changelog v0.3.2](CHANGELOG_SKILL_PROGRESSION_0.3.2.md)
- [Skill progression MZ Playtest checklist v0.3.2](PLAYTEST_SKILL_PROGRESSION_0.3.2.md)
- [Critical passive changelog v0.7.1](CHANGELOG_CRITICAL_0.7.1.md)
- [Archer projectile changelog v0.1.4](CHANGELOG_ARROW_PROJECTILE_0.1.4.md)
- [Character Info progression changelog v0.2.0](CHANGELOG_PROGRESSION_UI_0.2.0.md)
- [Progression menu changelog v0.7.1](CHANGELOG_PROGRESSION_MENU_0.7.1.md)
- [Progression menu MZ Playtest checklist v0.7.1](PLAYTEST_PROGRESSION_MENU_0.7.1.md)
- [Skill database adapter changelog v0.1.0](CHANGELOG_SKILL_DATABASE_ADAPTER_0.1.0.md)
- [Skill database adapter MZ Playtest checklist v0.1.0](PLAYTEST_SKILL_DATABASE_ADAPTER_0.1.0.md)

The `CC_ProgressionMenu.js` v0.7.1 header / legend and scrolling layout was confirmed in MZ 1.8.0 on 2026-12-18. The new skill database metadata adapter v0.1.0 is source-checked and needs its actual MZ Note-tag / icon display Playtest. The separate DEF / DMG RES / critical / projectile behavior and Character Info progression UI retain their own validation status. The earlier party EXP confirmation remains in [PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.2.2.md](PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.2.2.md).

### Actor availability check

The KNIGHT prototype slot now defaults to Shizuru / Actor 3. Existing Plugin Manager settings must set `KnightActorId = 3`; Shizuru's actor-owned skill progression remains pending until her three Skill IDs are assigned. The WARRIOR / Priscilla slot must use `WarriorActorId = 2` and should show progression. Existing RPG Maker projects may retain saved Plugin Manager values that override the source defaults. Run the F8 diagnostic in [PLAYTEST_SKILL_PROGRESSION_0.2.1.md](PLAYTEST_SKILL_PROGRESSION_0.2.1.md) if a mapped Actor is missing the UPGRADE screen.


## Out-of-battle progression in Menu > Skills (optional plugin 13)

The current `CC_ProgressionMenu.js` v0.7.1 retains the scrollable six-column tree and live detail panel. The ACTIVE SKILLS title and four-colour node legend now use a fixed header strip; the first branch row, hit-testing and maximum-scroll bounds reserve that space. It displays the five universal passive branches for KNIGHT and adds CRIT RATE / CRIT DAMAGE for WARRIOR / ARCHER / MAGE. DEF, DMG RES and critical values are read from progression API metadata.

1. Replace optional plugin #13 with `CC_ProgressionMenu.js` v0.7.1.
2. Keep optional plugin #11 at `CC_SkillProgression.js` v0.3.2.
3. Keep optional plugin #12 at `CC_ProgressionUI.js` v0.2.0.
4. Keep plugin positions 1–12 unchanged and save Plugin Manager settings.
5. Open Menu → Skills → Progression during Playtest.

The Actor selector, connected skill / passive tree, scroll behavior, rank circles, connector painting, keyboard movement, click / touch detail refresh, purchase confirmation and one-point purchase validation are retained.

The detail panel displays:
- DEF as a positive increase to the Actor's DEF rating.
- DMG RES as a reduction to eligible direct damage taken.
- CRIT RATE as percentage points.
- CRIT DAMAGE as multiplier increments.

**Playtest status:** the user confirmed in the actual RPG Maker MZ 1.8.0 project on 2026-12-18 that the v0.7.1 fixed header / four-colour legend, first-row spacing, scrolling to the final branch, and mouse / touch / keyboard node selection work as intended. The separate progression combat effects and Character Info progression UI retain their own validation status. See [PLAYTEST_PROGRESSION_MENU_0.7.1.md](PLAYTEST_PROGRESSION_MENU_0.7.1.md) and [PLAYTEST_SKILL_PROGRESSION_0.3.2.md](PLAYTEST_SKILL_PROGRESSION_0.3.2.md).

## Optional: RPG Maker skill database metadata (plugin 14)

This section's original v0.1.0 pilot is historical. The active adapter is `CC_SkillDatabaseAdapter.js` v0.1.6 at optional plugin #14; the current seven-skill mapping is listed below. Keep plugin positions unchanged.

In Database → Skills, add exactly one matching tag to the Note field of each corresponding native Skill record:

| Actor / skill | Native ID | Note tag |
|---|---:|---|
| Rino / Break Arrow | 161 | `<CCBattleSkill:archerArrowStorm>` |
| Rino / Concentration | 162 | `<CCBattleSkill:archerVolley>` |
| Rino / Arrow Rain | 163 | `<CCBattleSkill:archerPiercingShot>` |
| Saren / Fire Slash | 164 | `<CCBattleSkill:warriorPowerSlash>` |
| Saren / Elegant Air | 165 | `<CCBattleSkill:warriorElegantAir>` |
| Saren / Sword of Phoenix | 166 | `<CCBattleSkill:warriorSwordOfPhoenix>` |
| Shizuru / Saint Heal | 167 | `<CCBattleSkill:knightSaintHeal>` |

Each key must appear on only one Skill record. The adapter reads the mapped Skill ID, name, icon index and description. Full native names / descriptions appear in the long-press preview; the compact party-card skill buttons use short labels with the native icon to preserve the current layout.

**Important:** this is read-only metadata integration. Existing custom battle settings remain authoritative for Mana, cooldown, damage, targeting, effect, skill progression and AI. MZ MP / TP costs, damage formulas, scopes, effects, occasions, weapon requirements and learned-skill state are ignored. Native Actor / Class learning integration is a separate later step.

See [CHANGELOG_SKILL_DATABASE_ADAPTER_0.1.0.md](CHANGELOG_SKILL_DATABASE_ADAPTER_0.1.0.md) and [PLAYTEST_SKILL_DATABASE_ADAPTER_0.1.0.md](PLAYTEST_SKILL_DATABASE_ADAPTER_0.1.0.md). Native Skills 168 and 169 are empty placeholders; do not assign the retired Guard / Arcane Nova keys. Skill 167 is Shizuru's Saint Heal. See the current Skill ID migration instructions above.


## Optional: read-only Character Data Registry (plugin 15)

Install `CC_CharacterRegistry.js` v0.1.0 after `CC_SkillDatabaseAdapter.js` as optional plugin #15. Keep stable plugins #1–#8 and optional plugins #9–#14 unchanged.

The registry reads RPG Maker Actor, Class, and Skill records after `DataManager.isDatabaseLoaded()` returns true. It caches normalized metadata for the game session. It does not modify database records, Actor save data, battle units, skill execution, damage, targeting, movement, progression, or animations. The current `CC_DatabaseBridge.js` remains the live tactical-role resolver.

No new Actor, Class, or Skill Note tags are required for the initial Playtest. Existing Actors without the new Attribute / Strategic Role tags safely resolve to NEUTRAL / UNASSIGNED. Existing Class tags `<CCBattleRole:...>` remain supported. The registry can also read the future canonical `<CCBattleArchetype:...>` tag, but the live Database Bridge has not yet been migrated to consume that canonical tag; do not replace existing Class tags in this step.

The registry parses these Actor Note tags when supplied:
- `<CCBattleAttribute:FIRE>` (also WATER, WIND, LIGHT, DARK, NEUTRAL)
- `<CCBattleStrategicRole:ATTACKER>` (also BREAKER, BUFFER, DEBUFFER, BOOSTER, HEALER, TANK, JAMMER)
- `<CCBattleSkillSlot1:17>`, `<CCBattleSkillSlot2:18>`, `<CCBattleSkillSlot3:19>` (positive IDs from Database → Skills)
- `<CCBattleBattlePassive:42>` (reserved passive Skill ID; no passive execution is implemented)

The numeric IDs above are examples only. Do not enter these tags until the corresponding Actor identities and actual Skill ID assignments are deliberately chosen. The three slot positions are fixed; an empty slot remains null.

### F8 diagnostics

After the game has loaded its databases, run:

```js
CC_CharacterRegistry.isReady()
CC_CharacterRegistry.diagnostics()
CC_CharacterRegistry.getConfiguredActors()
CC_CharacterRegistry.getActor(1)
CC_CharacterRegistry.getActor(2)
CC_CharacterRegistry.getActor(4)
```

Expected with the current configured Actor mapping:
- Registry readiness is true.
- WARRIOR resolves to Actor 2, ARCHER to Actor 1, and MAGE to Actor 4.
- KNIGHT resolves to Shizuru / Actor 3 when `KnightActorId = 3`; her individual Skill IDs remain pending.
- Existing Class tags resolve the current ARCHER / WARRIOR / MAGE archetypes.
- Until Attribute / Strategic Role tags are assigned, records report NEUTRAL / UNASSIGNED.
- Until Actor skill-slot tags are adopted in a later milestone, active Skill IDs remain `[null, null, null]`.

Missing Attribute / Strategic Role warnings are expected until those fields are assigned. Invalid database references and duplicate slot assignments are reported in `diagnostics().issues`; they must not prevent boot or battle startup.

See [CHANGELOG_CHARACTER_REGISTRY_0.1.0.md](CHANGELOG_CHARACTER_REGISTRY_0.1.0.md) and [PLAYTEST_CHARACTER_REGISTRY_0.1.0.md](PLAYTEST_CHARACTER_REGISTRY_0.1.0.md). The user confirmed the registry and protected battle regression in actual RPG Maker MZ 1.8.0 on 2026-12-19.


## Optional shared battlefield VFX — plugin #20

For the shared Fire Slash and Sword of Phoenix presentation, enable `CC_BattleVFX.js` v0.7.1 as optional plugin #20 immediately after `CC_LeaderSkill.js` (#19). Use `CC_ActorAnimation.js` v0.9.1.12 or later and `CC_BattleSkillDefinitions.js` v0.2.9. Copy `data/CC_BattleVFXPresets.json` into the deployed project's `data` folder and both Fire Slash / Fire Cleave PNGs into `img/skill-effects/`.

Current renderer: CC_BattleVFX.js v0.8.19. Sword of Phoenix uses the `saren_sword_of_phoenix` preset for the compact gold orb, white-yellow starburst, battlefield dim, target-anchored 30-frame downward `fire_cleave` animation and a separate flattened horizontal ground shockwave / dust burst. The cleave begins on visible `skill2` frame 16; the shockwave and near-white flash begin on frame 20. Skill 166's damage and popup resolve on visible `skill2` frame 29; its 125 px AoE, missing-HP scaling, 2-Mana cost and 22-second cooldown are unchanged. The cleave sheet is 1152×960, 6×5 cells at 192×192, and is preloaded through the shared sprite-sheet allow-list. Its current preset uses flipX=true, scale 2.0×2.0 and alphaBoost=1.05 (peak alpha 1.0). Fire Slash uses the uploaded 18-frame spritesheet (6×3 cells at 512×512 each). It is preloaded and played over 30 scene ticks, aligned with visible skill frames 17–26 after the existing sword cut begins on frame 16. The effect follows the ally's position and mirrors for facing; its authored animation includes the slash progression and breakup particles. The preview exposes size, stance offsets, rotation, opacity and duration. If automatic fetch fails, use the preview's file picker to select the `E:\RPG MZ\Chain Chronicle\data\CC_BattleVFXPresets.json` file directly. For automatic loading, serve the game root with `py -m http.server 8000` and open `http://localhost:8000/tools/vfx-preview/`. A separate ground shockwave event now accompanies the cleave at visible frame 20. Replace CC_BattleVFX.js, data/CC_BattleVFXPresets.json and tools/vfx-preview/index.html; keep plugin #20 and CC_ActorAnimation.js v0.9.1.12 unchanged. Keep the earlier CC_SarenFireSlashVFX.js prototype disabled / removed. The shared renderer also includes the target-only `healRise` component and the prepared `shizuru_saint_heal` preset; it is not active until that preset is linked from Saint Heal's tactical skill definition. No extra image asset is required for the healing VFX. See [BATTLE_VFX_ENGINE_V1.md](BATTLE_VFX_ENGINE_V1.md), [PLAYTEST_BATTLE_VFX_ENGINE_V1.md](PLAYTEST_BATTLE_VFX_ENGINE_V1.md), and the [latest Shizuru Saint Heal receiver checklist](PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.7.1.md).


## Shared Slot 3 Ultimate cue — CC_BattleVFX.js v0.8.3

No Actor Note, Skill definition or per-Actor preset assignment is required. The shared VFX plugin detects a successful Slot 3 activation (zero-based slot index 2) and adds the common cue to the existing custom preset, or uses the common cue alone when no custom preset exists. The cue begins on visible `skill2` frame 2.

Current examples: Rino / Actor 1 / Arrow Rain (Skill 163) and Saren / Actor 2 / Sword of Phoenix (Skill 166). Future Actors automatically receive it when a Slot 3 Ultimate is assigned and successfully activated. Slots 1 and 2 are unaffected.

The cue consists of a soft pale ring around the casting Actor (0.22 opacity / 22 ticks), a darker black battlefield tint (0.40 peak opacity), and no full-screen white flash; the cue relies on the low-contrast dim and caster-attached pulse. The dim uses a 12-tick smooth fade-in, a 12-tick hold, then a smooth fade-out over 60 ticks (1 second); total dim duration is 84 ticks. The battlefield gently darkens and then returns to normal brightness. Saren's existing custom charge, cleave and shockwave remain. Replace both `js/plugins/CC_BattleVFX.js` with v0.8.3 and `data/CC_BattleVFXPresets.json` with the matching preset. Actual MZ 1.8.0 visual comfort / layering testing is required before treating the change as accepted.


## Break Arrow red projectile trail — v0.3.21

Replace optional plugin #10 `CC_ArrowProjectile.js` with v0.3.21 from the active branch. Keep the existing `arrow_steel_blue.png` asset and Plugin Manager position unchanged. Only Break Arrow / Actor 1 / Skill 161 enables the short red trailing effect; normal Archer attacks and Arrow Rain remain unchanged. The trail follows the arrow behind its sprite, fades over about 0.18 seconds, and is cleaned up with the projectile. Actual MZ 1.8.0 visual / regression testing is required.
