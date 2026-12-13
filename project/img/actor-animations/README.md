# Actor animation atlases

The optional `CC_ActorAnimation.js` add-on currently supports two battle roles. The shared ally-facing behavior mirrors supported ally artwork toward the enemy side. New actor profiles inherit default visual offsets unless an actor-specific override is supplied. Rino's profile declares a fixed `shadow` pivot at normalized source-cell coordinate **(0.5, 0.59375)** (270×380px); alpha trimming stores each crop offset relative to that pivot. Saren's current visual calibration candidate uses the same source-Y pivot as Rino: normalized **(0.5, 0.59375)**, or **(270×380px)** in a 540×640 cell. Saren keeps offsets X = -20px / bottom = 0px. Only the first complete attack pose (frame 0) is used as the attack-ground reference.

- **Rino / Actor 1 / ARCHER** — assets in `actor_01/`; fixed shadow pivot at (270, 380), mirrored by the shared ally-animation setting, with existing visual offsets X = 0px / bottom = 35px.
- **Saren / Actor 2 / KNIGHT** — assets in `actor_02/`; visual calibration candidate uses ground pivot (0.5, 0.59375), matching Rino's source-Y pivot, X = -20px / bottom = 0px and attack-ground reference frame [0].

Copy the complete `actor_01/` and `actor_02/` folders into your game's `img/actor-animations/` directory. Keep all atlas filenames unchanged.

Both character sets use nine 3240×3200 PNG atlases per actor, arranged as 6 columns × 5 rows with 540×640-pixel cells. The plug-in reads only the atlas required by the current action and compacts it into a runtime atlas. Each character has an independent display-scale baseline, shared by all of that character's action sheets; the two characters do not have to use the same source-to-screen scale.

| Battle role | Folder | Database Actor ID | Profile |
|---|---|---:|---|
| ARCHER — Rino | `actor_01/` | 1 | [Actor 1 atlas notes](actor_01/README.md) |
| KNIGHT — Saren | `actor_02/` | 2 | [Actor 2 atlas notes](actor_02/README.md) |

The stable eight-plugin load order is unchanged. Enable `CC_ActorAnimation.js` as optional plug-in 9, after `CC_BuffDebuff.js`. Keep `CC_ArrowProjectile.js` as optional plug-in 10, after the animation plug-in.
