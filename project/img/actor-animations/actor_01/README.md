# Rino / Actor 1 animation atlases

These eight atlas PNGs are used by `CC_ActorAnimation.js` v0.3.0. Install this complete folder at `img/actor-animations/actor_01/` in the RPG Maker project.

All eight images are 3240×3200 (6 columns × 5 rows, 540×640 pixels per cell).

| Animation | Atlas | Cells |
|---|---|---|
| Idle | `actor_01_idle.png` | Row 1, columns 1–4 |
| Run | `actor_01_run.png` | Row 3, columns 1–6 |
| Normal attack | `actor_01_attack.png` | Row 1, columns 5–6 |
| Skill slot 1 | `actor_01_skill0.png` | Row 2, columns 1–3 |
| Skill slot 2 | `actor_01_skill1.png` | Row 2, columns 1–3 |
| Skill slot 3 | `actor_01_skill2.png` | Row 2, columns 1–3 |
| Damage | `actor_01_damage.png` | Row 2, columns 4–6 |
| Death | `actor_01_die.png` | Logical frame 2-8 → atlas cell 13 (physical row 3, column 2) |

Skill slots are mapped directly to their respective files; the animation never cycles between them. Horizontal flipping is enabled so Rino faces the enemy side.

The plug-in alpha-scans only the active frame cell and caches the bounds. It preserves the stable center-bottom anchor compensation from the previous v0.2.0 add-on.
