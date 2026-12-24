# Saren — Sword of Phoenix Slot 3 Changelog

**Date:** 2026-12-24  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source candidate; MZ 1.8.0 playtest pending

## Added

- Changed Fire Slash / Skill 164 / Slot 1 from primary-target-only damage to a compact `areaAroundPrimary` ellipse while preserving its existing 1-Mana cost, 7-second cooldown, 2.7368421053× ATK coefficient, damage-only effect, and approved Fire Slash VFX preset.
- Added definition-schema validation for either a circular `maxDistancePx` or a paired elliptical `maxDistanceXPx` / `maxDistanceYPx` shape.
- Added a matching transient Fire Slash ellipse preview using the existing Arrow Rain marker lifecycle; Sword of Phoenix keeps its circular preview.


- Assigned native Skill ID 166 / Sword of Phoenix to Saren / Actor 2 / Slot 3.
- Registered `warriorSwordOfPhoenix` in the Skill Database Adapter with compact label `PHOENIX`.
- Added Sword of Phoenix to the WARRIOR progression list.
- Added a tactical definition for a 2-Mana / 22-second Ultimate with a primary target in Saren's melee strike range and a 125 px target-centered damage AoE.
- Implemented linear missing-HP bonus scaling: base 2.10× ATK coefficient plus up to +1.20× based on Saren's missing-HP fraction.
- Kept the existing +10% per Skill Level above Level 1.

## Fire Slash AoE adjustment

- Fire Slash / Skill 164 now uses `multipleEnemies` + `areaAroundPrimary` with `maxDistanceXPx: 80` and `maxDistanceYPx: 36`.
- Its damage target selector is `effectTargets`; the existing frontmost target inside Saren's 42 px melee strike reach remains the ellipse center.
- Secondary targets use remaining horizontal / vertical enemy-footprint gaps with the established 0.42 footprint inset, then the 80 × 36 px ellipse test. No hard row filter is used.
- Damage membership is recalculated at visible frame 18, preserving the existing frame-synchronized damage popup.
- A translucent orange 80 × 36 px ellipse follows the selected target and fades over 1.2 seconds. It is presentation-only and uses the current Arrow Rain marker layer / mask / cleanup lifecycle.

## AoE range adjustment

- Sword of Phoenix now uses `areaAroundPrimary` with `maxDistancePx: 125`, matching the existing direct-AoE radius used by Mage Nova.
- The primary enemy is still acquired through Saren's normal front-side WARRIOR strike-range check (42 px default). The selected target becomes the center of the 125 px AoE.
- Secondary targets are resolved using the existing `enemyAreaDistance` 2D footprint-gap metric, without a row restriction. Manual focus selects the center but does not suppress other enemies in the radius.
- PriConne's original 700 range is not interpreted as 700 pixels; 125 px is the local battlefield-scale equivalent chosen from the project's established AoE geometry.
- Sword of Phoenix's existing circular AoE remains unchanged. The shared resolver now also supports paired ellipse radii for Fire Slash.

## Frame-synchronized damage

- Updated `CC_ActorSkillExecution.js` to v0.5.3.
- Fire Slash / Skill 164 / Slot 1 now resolves its damage packet and popup on visible skill frame 18 (after completed callback frame 17).
- Sword of Phoenix / Skill 166 / Slot 3 now resolves its damage packet and popup on visible skill frame 20 (after completed callback frame 19).
- Mana and cooldown are still committed at activation. Formula damage, Critical / Skill Chain processing, damage popups and Sword of Phoenix's 125 px impact-time AoE resolution remain on the existing shared pipeline.
- The pending hit is cleared if the Actor Animation clip is interrupted before impact. The immediate-damage compatibility path remains when Saren's Actor Animation runtime is unavailable.
- Actual MZ 1.8.0 visual timing test is pending.

## Translucent AoE range markers

- Updated CC_ActorSkillExecution.js to v0.5.5.
- Fire Slash / Skill 164 / Slot 1 draws an orange 80 × 36 px ellipse with a 1.2-second lifetime.
- Sword of Phoenix / Skill 166 / Slot 3 retains its orange 125 px circle and 2.4-second lifetime.
- Both use fill alpha 0.13, outline alpha 0.72, 3 px outline, overall alpha 0.9, enemy-field clipping and the existing Arrow Rain target-follow / fade / cleanup lifecycle.
- Fire Slash damage uses the footprint-based ellipse resolver; Sword of Phoenix damage continues to use enemyAreaDistance. Both markers remain presentation-only.
- Focused marker harness checks cover each marker's geometry, target-follow, fade / removal and Actor / Skill / Slot isolation. Actual MZ 1.8.0 visual playtest is pending.

## Follow-up balance adjustment — remove Fire Slash ATK buff

- Removed Fire Slash / Skill 164's `atk_up` secondary effect entirely. The definition now contains only its damage effect; no ATK buff is applied to Saren on activation.
- Updated the native Skill 164 description to describe the narrow horizontal slash only; it no longer promises an ATK increase.
- Preserved Fire Slash's 1-Mana cost, 7-second cooldown, 2.7368421053× Effective ATK coefficient, 80 × 36 px cleave, frame-18 impact / popup and approved `fiery_slash` VFX.
- No plugin JavaScript or plugin-order change was needed for this data-only balance adjustment.

## Plugin version metadata correction

- Aligned the RPG Maker Plugin Manager `@plugindesc` and help-header versions with the internal constants: `CC_BattleSkillDefinitions.js` v0.2.9 and `CC_ActorSkillExecution.js` v0.5.5.
- The ellipse / circle AoE validation, impact-time target resolution and Saren preview-marker implementations were already present; this correction makes the installed versions visible accurately in Plugin Manager and diagnostics. No runtime behavior or plugin order changed.

## Shared formula extension

- CC_BuffDebuff.js v0.9.3.3 recognizes optional `currentHpScaling` in formula damage descriptors.
- CC_BattleSkillDefinitions.js v0.2.9 validates circular and elliptical area shapes plus the optional `missingHpBonus` mode and a 0–3 maximum additive ATK coefficient.
- CC_ActorSkillExecution.js v0.5.5 passes the validated descriptor into the formula damage path / deterministic preview, resolves Fire Slash's ellipse and Sword of Phoenix's circle at their respective impact frames, and displays both AoE markers.
- Other formula definitions without this optional property retain their prior damage math.

## Preserved

- Slot meanings and animation mapping remain unchanged: Slot 3 always uses `skill2`.
- No new Actor animation sheet, VFX asset, VFX preset, plugin position or native MP / TP behavior; both range markers reuse the Arrow Rain graphics / lifecycle. Fire Slash's approved spritesheet tuning is unchanged.
- Elegant Air (165), Rino skills, Skill Chain, Critical, queue behavior and all non-Saren frame-damage paths are unchanged. Fire Slash's damage timing is intentionally moved to visible frame 18; Sword of Phoenix uses visible frame 20.

## Validation

- JavaScript syntax checks passed for `CC_BattleSkillDefinitions.js` and `CC_ActorSkillExecution.js`. Actor / Skill / tactical JSON parsing, Saren's exact three-slot assignments, adapter key, WARRIOR progression key and tactical definition consistency passed.
- The tactical definition loader harness reported ready with eight definitions, eight legacy mappings covered, six configured active slots covered, zero errors and zero warnings.
- Actor Skill Execution v0.5.2 mock-scene harness resolved Skill 166 as Slot 3 / Ultimate, damaged all three valid frontline enemies, spent 2 Mana once, set only Slot 3 to 22 seconds and produced three 270-damage packets at 50% HP / 100 ATK.
- Deterministic formula curve checks passed: at 100 / 75 / 50 / 25 / 1% HP the coefficients resolve to 2.10 / 2.40 / 2.70 / 3.00 / 3.288× ATK; Level 5 at 50% HP resolves to 3.78× ATK after the existing 1.40 level factor. Formula skills without currentHpScaling retain their old damage result.
- Focused geometry checks pass for Fire Slash's ellipse inclusion / exclusion, footprint inset and the unchanged Sword of Phoenix circle path. Actual MZ 1.8.0 test of both markers, frame timing, Mana, cooldown, confirmation that Fire Slash applies no ATK buff, and Sword of Phoenix current-HP scaling is pending. See [PLAYTEST_SAREN_SWORD_OF_PHOENIX_V1.md](PLAYTEST_SAREN_SWORD_OF_PHOENIX_V1.md).


## Reference-matched Sword of Phoenix cinematic — 2026-12-24

- Inspected the supplied 2.56-second MP4 and matched the sequence to Saren's existing 30-frame, 20-FPS `skill2` clip.
- Added the `saren_sword_of_phoenix` preset to `CC_BattleVFXPresets.json` and assigned it through Skill 166's `presentation.vfxPreset`.
- Updated shared `CC_BattleVFX.js` to v0.5.1 with reusable procedural renderers for the golden charge orb, expanding starburst, scene dim, broad diagonal flame wedge, dark falling debris and brief warm-white impact flash.
- The visual events are triggered after completed callbacks 3 / 9 / 14 / 16 / 27, aligning with visible skill frames 4 / 10 / 15 / 17 / 28.
- Updated `CC_ActorSkillExecution.js` to v0.5.6. Skill 166 damage and its damage popup now resolve on visible frame 29 (after callback 28), matching the reference's late damage-number appearance. Fire Slash remains on visible frame 18.
- Mana and the Slot 3 cooldown still commit once on successful activation. Skill 166's 125 px circle, base 2.10× ATK coefficient, up to +1.20× missing-HP bonus, and existing Skill Level factor are unchanged.
- No external image sheet or new plugin position is added. Existing Fire Slash preset and Actor animation sheets are preserved.
- Source syntax and JSON parsing PASS. The CC_BattleVFX mock-scene harness created all five new visual components on their configured callbacks, emitted 23 bounded debris / ember particles, kept PIXI alpha normalized and cleaned the sequence after completion. Actual MZ 1.8.0 rendering / timing, target-facing, clip interruption cleanup, HUD layering and Android performance remain pending user playtest.


## Corrected reference composition — v0.6.0 — 2026-12-24

- Replaced the previous compact diagonal slash with a screen-scale triangular flame wave. The visible reference is a broad bright-yellow mass with a thick orange perimeter, rising from beside Saren toward the upper-right and filling much of the right side of the screen.
- Reworked the early charge as a compact gold orb with short sparks and retained the bright jagged white-yellow starburst.
- Moved battlefield darkening to visible frame 14 and wave onset to frame 16, matching the 0.72s / 0.80s keyframes.
- Added a short black speed-line layer on visible frame 26 and moved the near-white impact flash to visible frame 27. Skill 166 damage / popup remains visible frame 29.
- Reworked debris into larger dark rock fragments distributed along the wave's diagonal, staggered over the attack and rendered with normal blending / downward gravity. Eight smaller ember particles remain additive.
- CC_BattleVFX v0.6.0 mock harness passes: six components dispatched, 32 particles created (24 debris + 8 embers), 21 fragments staggered, wave grows from 18% to approximately 59% over nine updates, alpha stays normalized and completion cleanup succeeds.
- Skill 166 gameplay remains unchanged: 125 px circular AoE, current-HP formula, 2 Mana and 22-second cooldown. Damage / popup remains on visible frame 29. Fire Slash and Elegant Air remain unchanged.
- Actual RPG Maker MZ 1.8.0 visual test, facing / positioning, popup layering and Android performance remain pending.

## Uploaded downward cleave and ground shockwave — 2026-12-24

- Integrated img/skill-effects/fire_cleave.png, the user's uploaded transparent 30-frame atlas (1152×960, 6×5, 192×192 cells).
- Updated shared CC_BattleVFX.js to v0.7.0. The generic spritesheet renderer now supports source / target / between anchors; Fire Slash remains unchanged and source-anchored.
- Replaced Sword of Phoenix's selected large diagonal flame wave and late speed lines with a target-anchored downward cleave spritesheet starting on visible skill2 frame 16.
- Added a separate flattened horizontal ground shockwave, dust and impact particles on visible frame 20, synchronized with the near-white impact flash.
- Retained the charge orb / starburst / dim events on visible frames 4 / 10 / 14 and the existing damage / popup on visible frame 29.
- Skill 166's gameplay is unchanged: 125 px AoE, missing-HP formula, 2 Mana and 22-second cooldown. Actor animation sheets and plugin positions are unchanged.
- Source validation: JavaScript syntax, preset JSON / component validation, sprite-sheet allow-list and dimensions, frame mapping, source / target anchor paths, event ordering and unchanged Fire Slash settings PASS. Actual MZ 1.8.0 visual / timing / facing / performance test remains pending.

## Cleave orientation / visibility adjustment — 2026-12-24 (v0.7.1)

- Enabled explicit horizontal atlas flip for Sword of Phoenix's fire_cleave sheet.
- Increased scale from 1.8×1.8 to 2.0×2.0 (about 11%).
- Added alphaBoost=1.05, moving peak sprite alpha from 244/255 to 1.0 while preserving the existing fades.
- These settings are isolated to the cleave component. Fire Slash, the target anchor / offset, frame timeline, shockwave and Skill 166 gameplay remain unchanged.
- Source syntax / config validation and horizontal flip / alpha calculations PASS; actual MZ 1.8.0 visual check remains pending.


## Shared Ultimate activation cue — 2026-12-24 (CC_BattleVFX v0.8.0)

- Replaced the previous strong Saren-only screen dim / flash with the shared, low-intensity Slot 3 cue.
- Saren's source pulse, subtle battlefield dim and short warm-white flash now begin on visible `skill2` frame 2.
- Retained the unique orb / starburst / fire_cleave / target-ground shockwave sequence and the existing visible-frame-29 damage / popup.
- The shared engine merges the cue into Saren's custom preset without duplicating overlay components. No damage, AoE, formula, Mana, cooldown or Actor animation data changed.
- Source syntax, preset validation and cue-merge routing are checked; actual MZ 1.8.0 visual validation remains pending.
