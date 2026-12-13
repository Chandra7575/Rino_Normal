# Actor animation atlases

The optional `CC_ActorAnimation.js` v0.6.5 add-on currently supports two battle roles: The shared `FlipAllAllyAnimations` setting defaults to **true**, so every supported ally profile is mirrored toward the enemy side. New actor profiles inherit this same default.

- **Rino / Actor 1 / ARCHER** — assets in `actor_01/`; mirrored by the shared ally-animation setting.
- **Saren / Actor 2 / KNIGHT** — assets in `actor_02/`; uses the same shared flip setting, with a character-specific 90px art-bottom offset (Rino remains at 35px), plus a -20px horizontal screen-space offset for the mirrored artwork.

Copy the complete `actor_01/` and `actor_02/` folders into your game's `img/actor-animations/` directory. Keep all atlas filenames unchanged.

Both character sets use nine 3240×3200 PNG atlases per actor, arranged as 6 columns × 5 rows with 540×640-pixel cells. The plug-in reads only the atlas required by the current action and compacts it into a runtime atlas. Each character has an independent display-scale baseline, shared by all of that character's action sheets; the two characters do not have to use the same source-to-screen scale.

| Battle role | Folder | Database Actor ID | Profile |
|---|---|---:|---|
| ARCHER — Rino | `actor_01/` | 1 | [Actor 1 atlas notes](actor_01/README.md) |
| KNIGHT — Saren | `actor_02/` | 2 | [Actor 2 atlas notes](actor_02/README.md) |

The stable eight-plugin load order is unchanged. Enable `CC_ActorAnimation.js` as optional plug-in 9, after `CC_BuffDebuff.js`. Keep `CC_ArrowProjectile.js` as optional plug-in 10, after the animation plug-in.
