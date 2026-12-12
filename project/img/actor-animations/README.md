# Archer Rino animation atlases

The optional `CC_ActorAnimation.js` v0.5.1 add-on reads nine atlas PNG files in `actor_01/`. Copy that complete folder to your game's `img/actor-animations/actor_01/` directory.

Each atlas is 3240×3200 pixels, arranged as 6 columns × 5 rows. Each cell is 540×640 pixels. Atlas cells are zero-based internally and are cropped from the active atlas at runtime.

| State | Atlas | Playback |
|---|---|---|
| Idle | `actor_01_idle.png` | 30 cells, loops |
| Run | `actor_01_run.png` | 30 cells, loops |
| Normal attack | `actor_01_attack.png` | 30 cells, one-shot |
| Skill 1 | `actor_01_skill0.png` | 30 cells, one-shot |
| Skill 2 | `actor_01_skill1.png` | 30 cells, one-shot |
| Skill 3 | `actor_01_skill2.png` | 30 cells, one-shot |
| Damage | `actor_01_damage.png` | 30 cells, one-shot |
| Death | `actor_01_die.png` | Cells 0–13, then holds on cell 13 |
| Victory result | `actor_01_result.png` | 30 cells, one-shot at 20 FPS, holds final frame |

The death state is triggered by the unit's dead flag or zero HP and remains visible after the core removes the regular actor sprite. Victory result plays only on a VICTORY battle result and only for a living Rino.

For lower memory and CPU overhead, the plug-in loads large source sheets one at a time, samples alpha bounds through one shared half-resolution canvas, and packs each action into a quality-dependent compact runtime atlas. Low / Medium / High change texture resolution only; screen size, frame count and animation speed stay constant. Compact atlases are shared across actors using the same action and quality. Action sheets remain on-demand; no eager preloading is added.
