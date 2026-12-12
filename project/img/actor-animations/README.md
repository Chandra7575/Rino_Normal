# Actor 1 animation frames

Extracted from the six ZIP archives in the repository's top-level `animation/` folder.

Each action set contains 12 transparent PNG frames at 540×640. Keep the filenames unchanged and copy this folder's PNG files into your game's `img/actor-animations/` directory.

| State | Base filename |
|---|---|
| Idle | `101161_101161_0_97` |
| Walk / movement | `101161_101161_0_66` |
| Normal attack | `101161_101161_0_125` |
| Skill | `101161_101161_1_291` |
| Damage | `101161_101161_0_41` |
| Death / downed | `101161_101161_0_116` |

The optional `CC_ActorAnimation.js` plug-in loads these image basenames from the matching game folder. Horizontal flipping is enabled by default.
