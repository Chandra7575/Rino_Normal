# Saren / Actor 2 animation atlases

These nine atlas PNGs are used by the WARRIOR / Saren profile in `CC_ActorAnimation.js` v0.9.1.1 (manifest schema v2). The Database Bridge default mapping is Actor ID 2 → WARRIOR. Copy this complete folder to your game's `img/actor-animations/actor_02/` directory.

All nine atlases use a 3240×3200 image arranged as 6 columns × 5 rows. Each cell is 540×640 pixels. Frame indices are zero-based internally.

| Animation | Atlas | Playback |
|---|---|---|
| Idle | `actor_02_idle.png` | All 30 cells, loop at 10 FPS |
| Run | `actor_02_run.png` | All 30 cells, loop at 20 FPS |
| Normal sword attack | `actor_02_attack.png` | All 30 cells, one-shot at 30 FPS; damage / popup trigger when frame 12 begins |
| Skill slot 1 | `actor_02_skill0.png` | All 30 cells, one-shot at 20 FPS |
| Skill slot 2 | `actor_02_skill1.png` | All 30 cells, one-shot at 20 FPS |
| Skill slot 3 | `actor_02_skill2.png` | All 30 cells, one-shot at 20 FPS |
| Taking damage | `actor_02_damage.png` | All 30 cells, one-shot at 20 FPS |
| Death / downed | `actor_02_die.png` | All 30 cells, one-shot at 15 FPS; holds the final pose |
| Victory result | `actor_02_result.png` | All 30 cells, one-shot at 20 FPS; holds the final frame |

Saren's source artwork is mirrored according to the profile-facing rules. Her current profile uses X = -20px / bottom = 30px and a fixed ground pivot at normalized (0.5, 0.59375), or (270, 380px) in each source cell. The replacement atlas set retains this ground/shadow contact reference. Saren now uses perFrame grounding for all states, preserving each pose's authored vertical placement relative to the same pivot. No attack-specific grounding reference or per-frame Y correction is configured; the v0.9.1.7 `attackAdvanceX` setting is a separate target-side visual lunge. The manifest no longer contains attackGroundReferenceFrames or preserveFrameBottomAnchor. Explicit per-frame artistic corrections remain available in frameArtOffsetYByState. Rino remains X = 0px / bottom = 35px and uses perFrame grounding for every state. Logical battlefield coordinates and selection/drag calculations remain separate from visual profile settings. Core v0.9.9.37 prioritizes visible Saren artwork for selection and computes drag rows from the logical root; animation add-on v0.9.1.1 retains robust world/local sprite-bound checks and idle-first calibration; compact atlases remain cached for the plugin session to avoid repeated reload stutter.

Skill slots map directly to their corresponding files: slot 1 → `skill0`, slot 2 → `skill1`, and slot 3 → `skill2`. Saren's current kit is Fire Slash (164) on Slot 1 / `actor_02_skill0.png`, Elegant Air (165) on Slot 2 / `actor_02_skill1.png`, and Sword of Phoenix (166) on Slot 3 / `actor_02_skill2.png`. Her normal sword attack uses the core melee attack logic; it does not use Rino's arrow projectile. The Slot 3 sheet already existed in this atlas set; the new assignment does not require another animation asset or change the manifest.

For v0.9.1.7, Saren's attack artwork advances 18px toward the focused enemy for the normal-attack clip. The visual advance is applied to the artwork and Ground Pivot Guide only; the logical unit root, body collision, formation position, and 42px strike range are unchanged. The normal-attack hit is deferred until the 12th one-based attack frame becomes active, so the actual HP change and CC_DamagePopup number occur on the sword-contact beat. An interrupted attack or invalid target cancels the queued hit. Rino's separate frame-20 arrow release is unchanged. User-confirmed in the actual RPG Maker MZ 1.8.0 Playtest on 2026-12-18: the sword now visually reaches the enemy and the damage popup appears at attack frame 12.

The v0.9.0 add-on and schema-v2 manifest grounding baseline were confirmed in the user's RPG Maker MZ 1.8.0 Playtest. The v0.9.1.1 cache-stutter hotfix has since been tested and the user reports that the lag is gone. The later v0.9.9.43 WARRIOR reclassification has also been confirmed working in the user's RPG Maker MZ 1.8.0 project. The replacement-atlas pivot and updated Saren perFrame grounding configuration are now also visually confirmed in the actual RPG Maker MZ 1.8.0 Playtest (2026-12-14), covering idle, run, normal attack, all three skills, damage, death and victory.

The animation plug-in establishes Saren's display scale from the idle atlas before other sheets are compacted and reuses that scale for his other action sheets. Rino has a separate scale baseline, so the two character sets may use different native proportions. Source sheets are loaded on demand, decoded one at a time, compacted to the selected Low / Medium / High texture quality, and released after conversion.

## Installation

1. Copy `actor_02/` into your game's `img/actor-animations/` directory.
2. Keep all nine PNG filenames unchanged.
3. Enable `CC_ActorAnimation.js` as optional plug-in 9, after `CC_BuffDebuff.js`.
4. Verify `WarriorActorId = 2` and `KnightActorId = 0` in `CC_DatabaseBridge`.
5. Keep `Enabled = true`. Saren's profile now uses `grounding.defaultMode = perFrame` with no state overrides; no attack-specific reference is needed.
6. For a fresh installation or regression check, playtest idle, run, sword attack, all three skills, damage, death, and victory states in RPG Maker MZ 1.8.0.

The plug-in does not alter Saren's melee damage formula, strike range, attack interval, targeting, collision rules, formation movement, or skill effects. v0.9.1.7 adds a target-side visual lunge and synchronizes the existing basic hit / damage popup to attack frame 12; both behaviors are user-confirmed in MZ 1.8.0. Options > Ground Pivot Guides displays cyan logical roots and amber profile pivots during calibration.


## v0.9.1.7 normal-attack alignment — Playtest confirmed

- Confirmed in the user's RPG Maker MZ 1.8.0 Playtest on 2026-12-18.
- The 18px artwork-only advance makes Saren's normal sword attack visually reach toward the focused enemy.
- The normal basic hit and existing damage popup are synchronized to the start of attack frame 12.
- The visual advance does not alter the logical battlefield root, collision, target position, or 42px strike range. Rino's frame-20 arrow behavior is unchanged.
- See `project/docs/BUG_NOTE_SAREN_ATTACK_REACH_AND_FRAME12_DAMAGE.md` for the complete resolution process and repeatable workflow.
