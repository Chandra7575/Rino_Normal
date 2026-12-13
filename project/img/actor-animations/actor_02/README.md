# Saren / Actor 2 animation atlases

These nine atlas PNGs are used by the KNIGHT / Saren profile in `CC_ActorAnimation.js` v0.6.9. The Database Bridge default mapping is Actor ID 2 → KNIGHT. Copy this complete folder to your game's `img/actor-animations/actor_02/` directory.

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

Saren's source artwork is mirrored horizontally so he faces the enemy side. This uses the shared `FlipAllAllyAnimations = true` default, which applies to every supported ally actor profile. Saren uses the shared default visual offsets: X = -20px and bottom = 90px. His idle animation keeps its original per-frame vertical positioning. The first visible idle frame establishes the reference baseline used by attack, run, skill, damage, death and victory animations, preventing transparent-crop differences from shifting those poses upward or downward. The normal-attack atlas also contains a short airborne leap in zero-based frames 4–9; these six frames receive a smooth 4/8/12/12/8/4px downward adjustment to reduce excessive lift while preserving the idle position. Other animation states are unchanged. Horizontal per-frame crop compensation is retained. New actor profiles use this idle-reference alignment by default unless configured to preserve their own per-frame bottom anchors. Rino remains the exception: X = 0px / bottom = 35px, with his original per-frame bottom-anchor compensation preserved. None of these visual adjustments moves the battlefield anchor.

Skill slots map directly to their corresponding files: slot 1 → `skill0`, slot 2 → `skill1`, and slot 3 → `skill2`. The current KNIGHT slot-1 ability is GUARD, so it uses `actor_02_skill0.png`. Saren's normal sword attack uses the core melee attack logic; it does not use Rino's arrow projectile.

The animation plug-in establishes Saren's display scale from his first loaded atlas (normally idle) and reuses that scale for his other action sheets. Rino has a separate scale baseline, so the two character sets may use different native proportions. Source sheets are loaded on demand, decoded one at a time, compacted to the selected Low / Medium / High texture quality, and released after conversion.

## Installation

1. Copy `actor_02/` into your game's `img/actor-animations/` directory.
2. Keep all nine PNG filenames unchanged.
3. Enable `CC_ActorAnimation.js` as optional plug-in 9, after `CC_BuffDebuff.js`.
4. Verify `KnightActorId = 2` in `CC_DatabaseBridge`.
5. In `CC_ActorAnimation`, keep `Enabled = true` and `FlipAllAllyAnimations = true`. Saren's idle-baseline alignment is automatic.
6. Playtest idle, run, sword attack, skill, damage, death, and victory states in RPG Maker MZ 1.8.0.

The plug-in does not alter Saren's melee damage, range, attack interval, targeting, collision, formation movement, or skill effects. Only the visual animation layer is added.
