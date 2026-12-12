# Development candidate — v0.9.9.14

**Base:** user-confirmed 0.9.9.10, extended by candidates 0.9.9.12 and 0.9.9.13  
**Previous candidate:** 0.9.9.13  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

> This is still a development candidate. The latest user-confirmed in-editor core checkpoint remains 0.9.9.10; the user has confirmed the v0.4.1 uniform animation-scale correction. The new quality menu and its High / Medium / Low texture presets still require an in-editor check.

## Player-facing animation quality

The optional `CC_ActorAnimation.js` plugin is now v0.5.0.

The plugin adds **Animation Quality** to RPG Maker MZ's standard Options screen:

| Option | Texture resolution | Relative compact-atlas pixel count |
|---|---:|---:|
| Low (default) | 1× | 1× |
| Medium | 1.5× | 2.25× |
| High | 2× | 4× |

- OK / Enter and the left/right controls cycle through the three presets.
- The selected preset is stored through RPG Maker MZ's normal `ConfigManager` configuration and is restored on the next launch.
- Low is used when no saved setting exists.
- Higher presets build larger compact textures and apply inverse Sprite scaling. The on-screen character size, crop anchor, animation FPS, and number of frames therefore remain the same across quality levels.
- Quality-specific compact atlases are shared by actors using the same action. When the setting changes, cached compact textures are released; any already-decoding old-preset atlas is discarded after its load completes.
- Large source atlases remain serially decoded and destroyed after compaction. Original source PNG files are not modified.

The relative memory values describe compact atlas pixel count only. They are not guarantees of total memory usage or frame rate.

## Retained animation behavior

- All 30 frames remain enabled for idle, run, normal attack, three Archer skills, and damage.
- Death still plays cells 0–13 and holds cell 13.
- Horizontal flipping and shared center-bottom anchor compensation remain enabled.
- The shared display scale from v0.4.1 is retained across all frames and all action sheets.
- The eight stable core plugins and their load order are unchanged. `CC_ActorAnimation` remains optional plugin 9, immediately after `CC_BuffDebuff`.

## Source validation

- The updated animation plugin passes JavaScript source syntax compilation.
- Source inspection confirms the options-menu command, status label, OK / left / right cycling, ConfigManager save/load hooks, three resolution multipliers, inverse Sprite scaling, and per-quality atlas cache keys.
- This is not a live RPG Maker MZ 1.8.0 Playtest. Confirm that the Options screen shows the new row, choices persist after restarting, and Low / Medium / High look equally sized and smooth. Also verify that changing presets between battles releases old compact textures and that atlas loading still works.
