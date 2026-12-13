# Saren / Actor 2 animation atlases

These nine atlas PNGs are used by the KNIGHT / Saren profile in `CC_ActorAnimation.js` v0.7.0. The Database Bridge default mapping is Actor ID 2 → KNIGHT. Copy this complete folder to your game's `img/actor-animations/actor_02/` directory.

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

Saren's source artwork is mirrored horizontally so he faces the enemy side. This uses the shared `FlipAllAllyAnimations = true` default, which applies to every supported ally actor profile. Saren uses the shared default visual offsets: X = -20px and bottom = 90px. His idle animation keeps its original per-frame crop alignment. Run, skill, damage, death and victory use the first visible idle frame as their vertical reference. Normal sword attack uses a separate baseline calculated from the median bottom anchor of its first four grounded poses (zero-based frames 0–3), and that one baseline is applied to all 30 attack frames. This stabilizes the attack against differences in transparent cropping, but it also normalizes vertical movement encoded only by transparent padding. Therefore, the current code does **not** automatically retain an airborne lift from frames 4–9. The actual pose artwork still changes frame by frame; only crop-derived vertical displacement is normalized. To add deliberate lift or drop, add explicit per-frame values to `frameArtOffsetYByState` in the KNIGHT profile inside `CC_ActorAnimation.js`. This is a code-level setting, not a Plugin Manager parameter; the current KNIGHT profile has no attack-frame offsets configured. Horizontal crop compensation remains active. New actor profiles use idle-reference alignment by default unless configured otherwise. Rino remains the exception: X = 0px / bottom = 35px, with his original per-frame bottom-anchor compensation preserved. None of these visual adjustments moves the battlefield anchor.

Skill slots map directly to their corresponding files: slot 1 → `skill0`, slot 2 → `skill1`, and slot 3 → `skill2`. The current KNIGHT slot-1 ability is GUARD, so it uses `actor_02_skill0.png`. Saren's normal sword attack uses the core melee attack logic; it does not use Rino's arrow projectile.

The animation plug-in establishes Saren's display scale from his first loaded atlas (normally idle) and reuses that scale for his other action sheets. Rino has a separate scale baseline, so the two character sets may use different native proportions. Source sheets are loaded on demand, decoded one at a time, compacted to the selected Low / Medium / High texture quality, and released after conversion.

## Installation

1. Copy `actor_02/` into your game's `img/actor-animations/` directory.
2. Keep all nine PNG filenames unchanged.
3. Enable `CC_ActorAnimation.js` as optional plug-in 9, after `CC_BuffDebuff.js`.
4. Verify `KnightActorId = 2` in `CC_DatabaseBridge`.
5. In `CC_ActorAnimation`, keep `Enabled = true` and `FlipAllAllyAnimations = true`. Saren's grounded attack baseline is automatic.
6. Playtest idle, run, sword attack, skill, damage, death, and victory states in RPG Maker MZ 1.8.0.

The plug-in does not alter Saren's melee damage, range, attack interval, targeting, collision, formation movement, or skill effects. Only the visual animation layer is added.
