# Development candidate — v0.9.9.15

**Base:** user-confirmed 0.9.9.10, extended by candidates 0.9.9.12–0.9.9.14  
**Previous candidate:** 0.9.9.14  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

> This is still a development candidate. The latest user-confirmed core checkpoint remains 0.9.9.10; the uniform-scale animation fix was confirmed by the user. The death and victory result changes pass source syntax and behavior-harness checks, but still require an in-editor Playtest.

## Reliable Rino death animation

The core battle's `damagePlayer` method removes the normal battler sprite and clears `unit.sprite` when HP reaches zero. The animation add-on previously checked for `unit.sprite` before returning the already-created overlay object. This meant the per-frame animation updater could skip the dead Archer after the core removed that sprite.

- `createAnimation` now returns an existing animation overlay before checking the normal battler sprite.
- If an overlay must be created after the normal sprite is gone, it can use the unit's stored X/Y position as a fallback anchor.
- Death detection checks both `unit.alive === false` and HP at or below zero.
- On death, the regular backdrop is hidden, the animated figure remains visible, the death atlas is selected, and the final frame is held after playback.
- The normal damage animation still plays when the Archer survives.

## Victory result animation

The newly uploaded `actor_01_result.png` is now registered as a ninth action atlas.

- Source dimensions: 3240×3200.
- Layout: 6 columns × 5 rows, 540×640 per cell.
- Uses all 30 frames.
- On a VICTORY result, a living Archer plays all 30 frames once at 20 FPS and holds the final frame.
- Defeat does not trigger the result animation.
- The result atlas is loaded on demand and follows the selected Low / Medium / High texture quality.
- The animation overlay is brought above the result card so it remains visible during the victory screen.

## Retained behavior

- The three quality settings, ConfigManager persistence, and quality-specific compact-atlas caches remain.
- Low / Medium / High still change texture resolution only; displayed character size, FPS, frame count, and anchor positioning remain unchanged.
- Idle, run, attack, three skill sheets, damage, death, and result all use the same shared display scale.
- The eight stable core plugins and their load order are unchanged. `CC_ActorAnimation` remains optional plugin 9, after `CC_BuffDebuff`.

## Validation

- All nine plugin files pass JavaScript source syntax compilation.
- A runtime behavior harness confirms that when the core removes Rino's normal sprite on death, the animation overlay remains, switches to `death`, plays through cell 13, and holds that pose.
- The same harness confirms that VICTORY triggers `actor_01_result`, plays through cell 29 once, holds the final frame, and layers the animation above the result card. DEFEAT does not trigger the result animation.
- The newly uploaded PNG IHDR confirms 3240×3200 dimensions. The full grid is consistent with the existing 6×5 / 540×640 atlases.
- This is not a live RPG Maker MZ 1.8.0 Playtest. Verify death from a lethal hit, death caused by AoE, the last-death result condition, victory playback, quality switching, and scene exit / cleanup in the actual MZ project.
