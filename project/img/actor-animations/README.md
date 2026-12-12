# Actor 1 sprite sheets — Rino

These are the new per-action sprite sheets for the `actor_01` asset folder. They replace the previous 72 individually extracted PNG frames.

Each sheet is 3240×3200 pixels, arranged as 6 columns × 5 rows. Each frame cell is 540×640 pixels (30 frames per sheet). The optional `CC_ActorAnimation.js` add-on alpha-crops each cell at runtime.

| State | File |
|---|---|
| Idle | `actor_01_idle.png` |
| Walk / movement | `actor_01_run.png` |
| Normal attack | `actor_01_attack.png` |
| Skill rotation | `actor_01_skill0.png`, `actor_01_skill1.png`, `actor_01_skill2.png` |
| Taking damage | `actor_01_damage.png` |
| Death / downed | `actor_01_die.png` |

Copy the complete `actor_01` folder into your game's `img/actor-animations/` folder. Horizontal flipping is enabled by default so the character faces the enemy side. The top-level ZIP archives in the repository's `animation/` folder are retained as backups/source material.