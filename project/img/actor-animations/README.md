# Archer Rino animation atlases

The optional `CC_ActorAnimation.js` v0.3.0 add-on reads the eight atlas PNG files in `actor_01/`. Copy that complete folder to your game's `img/actor-animations/actor_01/` directory.

Each atlas is 3240×3200 pixels, arranged as 6 columns × 5 rows. Each cell is 540×640 pixels. Atlas cells are zero-based internally and are cropped from the active atlas at runtime.

| State | File | Cells (1-based row / columns) |
|---|---|---|
| Idle | `actor_01_idle.png` | Row 1, columns 1–4 |
| Run | `actor_01_run.png` | Row 3, columns 1–6 |
| Normal attack | `actor_01_attack.png` | Row 1, columns 5–6 |
| Skill 1 | `actor_01_skill0.png` | Row 2, columns 1–3 |
| Skill 2 | `actor_01_skill1.png` | Row 2, columns 1–3 |
| Skill 3 | `actor_01_skill2.png` | Row 2, columns 1–3 |
| Damage | `actor_01_damage.png` | Row 2, columns 4–6 |
| Death | `actor_01_die.png` | Logical frame 2-8 → atlas cell 13 (physical row 3, column 2) |

Rino faces toward the enemy side, so horizontal flipping is enabled by default. The skill sheet is selected directly from the activated skill slot; there is no successive-skill rotation.

For lower decoding and CPU overhead, the plug-in scans alpha bounds only in the current 540×640 cell, caches the result, keeps the existing center-bottom crop compensation, and registers only one load listener per pending atlas per actor.
