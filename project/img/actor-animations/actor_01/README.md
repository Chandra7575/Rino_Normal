# Rino / Actor 1 animation atlases

These eight atlas PNGs are used by `CC_ActorAnimation.js` v0.4.0. Install this complete folder at `img/actor-animations/actor_01/` in the RPG Maker project.

All eight images are 3240×3200 (6 columns × 5 rows, 540×640 pixels per cell).

| Animation | Atlas | Playback |
|---|---|---|
| Idle | `actor_01_idle.png` | All 30 cells, loop |
| Run | `actor_01_run.png` | All 30 cells, loop |
| Normal attack | `actor_01_attack.png` | All 30 cells, one-shot |
| Skill slot 1 | `actor_01_skill0.png` | All 30 cells, one-shot |
| Skill slot 2 | `actor_01_skill1.png` | All 30 cells, one-shot |
| Skill slot 3 | `actor_01_skill2.png` | All 30 cells, one-shot |
| Damage | `actor_01_damage.png` | All 30 cells, one-shot |
| Death | `actor_01_die.png` | Cells 0–13; holds on logical frame 2-8 / cell 13 |

Skill slots are mapped directly to their respective files; the animation never cycles between them. Horizontal flipping is enabled so Rino faces the enemy side.

The plug-in samples alpha bounds through a shared half-resolution canvas and caches each cell once across actors. It reuses a shared backdrop Bitmap and each actor's current atlas reference, skips unchanged position transforms, and preserves the stable center-bottom anchor compensation.
