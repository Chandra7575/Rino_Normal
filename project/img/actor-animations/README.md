# Archer Rino animation atlases

The optional `CC_ActorAnimation.js` v0.4.0 add-on reads the eight atlas PNG files in `actor_01/`. Copy that complete folder to your game's `img/actor-animations/actor_01/` directory.

Each atlas is 3240×3200 pixels, arranged as 6 columns × 5 rows. Each cell is 540×640 pixels. Atlas cells are zero-based internally and are cropped from the active atlas at runtime.

| State | File | Playback |
|---|---|---|
| Idle | `actor_01_idle.png` | All 30 cells, loop |
| Run | `actor_01_run.png` | All 30 cells, loop |
| Normal attack | `actor_01_attack.png` | All 30 cells, one-shot |
| Skill 1 | `actor_01_skill0.png` | All 30 cells, one-shot |
| Skill 2 | `actor_01_skill1.png` | All 30 cells, one-shot |
| Skill 3 | `actor_01_skill2.png` | All 30 cells, one-shot |
| Damage | `actor_01_damage.png` | All 30 cells, one-shot |
| Death | `actor_01_die.png` | Cells 0–13, then holds on cell 13 |

Rino faces toward the enemy side, so horizontal flipping is enabled by default. The skill sheet is selected directly from the activated skill slot; there is no successive-skill rotation.

For lower decoding and CPU overhead, the plug-in samples bounds through one shared half-resolution canvas, caches them per atlas cell across actors, shares its backdrop Bitmap, reuses each actor's active atlas reference, and skips unchanged transform updates. Atlas sheets remain on-demand; no eager preloading is added.
