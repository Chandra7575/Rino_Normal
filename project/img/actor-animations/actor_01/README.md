# Rino / Actor 1 animation atlases

These nine atlas PNGs are used by the Rino / ARCHER profile defined in `data/CC_AnimationProfiles.json` and loaded by `CC_ActorAnimation.js` v0.9.1.1 (manifest schema v2). Install this complete folder at `img/actor-animations/actor_01/` in the RPG Maker project.

All nine images are 3240×3200 (6 columns × 5 rows, 540×640 pixels per cell).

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
| Victory result | `actor_01_result.png` | All 30 cells, one-shot at 20 FPS; holds final frame |

Skill slots are mapped directly to their respective files; the animation never cycles between them. Rino uses the shared `FlipAllAllyAnimations = true` setting, which mirrors all supported ally actor animations to face the enemy side by default. He explicitly uses X = 0px / bottom = 35px; profiles without artOffset inherit neutral X = 0px / bottom = 0px defaults. The victory result animation plays only when the battle result is VICTORY and Rino is still alive.

## Fixed pivot (manifest-driven)

Rino's profile in `data/CC_AnimationProfiles.json` declares a fixed **shadow pivot** at normalized source-cell coordinate **X = 0.5, Y = 0.59375** (equivalent to 270×380 pixels inside the current 540×640 cells). The intended anchor is the center of the red base/shadow beneath the character, not the visible body center. Every action atlas uses the same pivot.

Rino's profile uses grounding.defaultMode = perFrame for every state, preserving authored frame movement relative to the fixed pivot. The renderer alpha-trims each frame for compact texture packing, but reads Rino's pivot from the profile manifest and measures the crop offset relative to that pivot. The pivot itself is now the actual positioning origin: its screen position is the battlefield actor anchor plus Rino's existing X = 0px / bottom = 35px art offsets. This correctly moves the red base/shadow down to the battlefield anchor instead of preserving the old cell-bottom placement that left the sprite too high. Display scale and animation timing are unchanged.

**Validation status:** the pivot placement correction is implemented, but the (270, 380) coordinate still needs visual confirmation in the user's RPG Maker MZ 1.8.0 playtest. Check idle, run, all skills (especially airborne poses), damage, death and victory before treating the coordinate as final.

The plug-in samples alpha bounds through a shared half-resolution canvas, then packs frames into quality-specific runtime atlases. Low uses the baseline texture resolution, Medium uses 1.5×, and High uses 2×. All presets retain the same character display size and use Rino's own source-to-display scale. Saren has a separate profile scale. Large 3240×3200 source sheets are decoded one at a time and destroyed after conversion. Repeated Rino instances share compact atlases for the same action and quality; one backdrop Bitmap is shared, and unchanged position transforms are skipped.


Options > Ground Pivot Guides shows the logical root in cyan and the profile pivot after art offset in amber. The overlay defaults OFF.

Profile edits belong in `data/CC_AnimationProfiles.json`, not in `CC_ActorAnimation.js`. The manifest maps default Actor ID 1 to profileId `rino`; when the Database Bridge's Archer Actor ID is changed in Plugin Manager, that configured ID takes precedence over the manifest default.
