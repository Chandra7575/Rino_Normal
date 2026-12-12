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

The plug-in samples alpha bounds through a shared half-resolution canvas, then packs all 30 trimmed frames into a shared 1032×750 runtime atlas. Large 3240×3200 source sheets are decoded one at a time and destroyed after conversion. Actors share the compact atlas for each action; one backdrop Bitmap is shared, and unchanged position transforms are skipped. Center-bottom crop compensation is stored as per-frame anchor metadata to preserve the battler anchor without extra transparent padding.
