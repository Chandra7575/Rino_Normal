# Saren / Actor 2 animation atlases

These nine atlas PNGs are used by the KNIGHT / Saren profile in `CC_ActorAnimation.js` v0.8.9. The Database Bridge default mapping is Actor ID 2 → KNIGHT. Copy this complete folder to your game's `img/actor-animations/actor_02/` directory.

All nine atlases use a 3240×3200 image arranged as 6 columns × 5 rows. Each cell is 540×640 pixels. Frame indices are zero-based internally.

| Animation | Atlas | Playback |
|---|---|---|
| Idle | `actor_02_idle.png` | All 30 cells, loop at 10 FPS |
| Run | `actor_02_run.png` | All 30 cells, loop at 20 FPS |
| Normal sword attack | `actor_02_attack.png` | All 30 cells, one-shot at 30 FPS |
| Skill slot 1 | `actor_02_skill0.png` | All 30 cells, one-shot at 20 FPS |
| Skill slot 2 | `actor_02_skill1.png` | All 30 cells, one-shot at 20 FPS |
| Skill slot 3 | `actor_02_skill2.png` | All 30 cells, one-shot at 20 FPS |
| Taking damage | `actor_02_damage.png` | All 30 cells, one-shot at 20 FPS |
| Death / downed | `actor_02_die.png` | All 30 cells, one-shot at 15 FPS; holds the final pose |
| Victory result | `actor_02_result.png` | All 30 cells, one-shot at 20 FPS; holds the final frame |

Saren's source artwork is mirrored horizontally so she faces the enemy side. This uses the shared `FlipAllAllyAnimations = true` default, which applies to every supported ally actor profile. The current visual calibration candidate sets X = -20px, bottom = 25px and the same 380px source-Y ground pivot as Rino: normalized source-cell coordinate (0.5, 0.59375). Only the first complete attack pose (frame 0) is used in `attackGroundReferenceFrames: [0]`; the previous [0, 1, 2, 3] median is removed. This changes only the visual profile; it does not move the logical battlefield anchor or alter selection / drag behavior. Explicit per-frame vertical motion can still be configured with `frameArtOffsetYByState` in the KNIGHT profile inside `CC_AnimationProfiles.json`; this is a data-manifest setting, not a Plugin Manager parameter. Horizontal crop compensation remains active. Rino remains unchanged: X = 0px / bottom = 35px, with his original per-frame bottom-anchor compensation preserved. None of these visual adjustments moves the battlefield anchor. Core v0.9.9.37 prioritizes visible Saren artwork when resolving ally selection and calculates drag rows from the logical ground anchor rather than the pointer's grab point. Animation add-on v0.8.9 checks world-space and local-space sprite bounds with a direct sprite-rectangle fallback.

Skill slots map directly to their corresponding files: slot 1 → `skill0`, slot 2 → `skill1`, and slot 3 → `skill2`. The current KNIGHT slot-1 ability is GUARD, so it uses `actor_02_skill0.png`. Saren's normal sword attack uses the core melee attack logic; it does not use Rino's arrow projectile.

The animation plug-in establishes Saren's display scale from his first loaded atlas (normally idle) and reuses that scale for his other action sheets. Rino has a separate scale baseline, so the two character sets may use different native proportions. Source sheets are loaded on demand, decoded one at a time, compacted to the selected Low / Medium / High texture quality, and released after conversion.

## Installation

1. Copy `actor_02/` into your game's `img/actor-animations/` directory.
2. Keep all nine PNG filenames unchanged.
3. Enable `CC_ActorAnimation.js` as optional plug-in 9, after `CC_BuffDebuff.js`.
4. Verify `KnightActorId = 2` in `CC_DatabaseBridge`.
5. In `CC_ActorAnimation`, keep `Enabled = true` and `FlipAllAllyAnimations = true`. The current Saren profile candidate uses X = -20px / bottom = 25px, pivot (0.5, 0.59375), matching Rino's 380px source-Y pivot, and `attackGroundReferenceFrames` [0].
6. Playtest idle, run, sword attack, skill, damage, death, and victory states in RPG Maker MZ 1.8.0.

The plug-in does not alter Saren's melee damage, range, attack interval, targeting, collision, formation movement, or skill effects. Only the visual animation layer is added.
