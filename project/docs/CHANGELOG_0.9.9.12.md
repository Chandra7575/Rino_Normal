# Development candidate — v0.9.9.12

**Base:** user-confirmed 0.9.9.10  
**Previous candidate:** 0.9.9.11  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

> This is still a development candidate. The latest user-confirmed in-editor checkpoint remains 0.9.9.10. The code changes in this release pass source syntax checks, but full animation rendering and multi-unit performance still require a Playtest in the user's RPG Maker MZ 1.8.0 project.

## Core corrections

- The six-card party panel now checks `skillCooldownRemaining(unit, slotIndex)` for each individual skill button. Slot 2 or 3 no longer appears dimmed merely because slot 1 is cooling down.
- The core plug-in version is v0.9.9.12. The stable eight-plugin load order remains unchanged.

## Full Rino frame playback

The optional `CC_ActorAnimation.js` plug-in is now v0.4.0.

| State | Frames used | Playback |
|---|---:|---|
| Idle | 30 | Loop at 10 FPS |
| Run | 30 | Loop at 20 FPS |
| Normal attack | 30 | One-shot at 30 FPS |
| Skill 1 | 30 | One-shot at 20 FPS |
| Skill 2 | 30 | One-shot at 20 FPS |
| Skill 3 | 30 | One-shot at 20 FPS |
| Damage | 30 | One-shot at 20 FPS |
| Death | 14 | Plays cells 0–13 at 15 FPS, then holds cell 13 |

Skill slots still select their own sheet directly; there is no skill animation rotation. Horizontal flip remains enabled. The death animation preserves the user's requested logical frame 2-8 (zero-based atlas cell 13; physical row 3, column 2) as the final downed pose.

## Multi-unit performance and memory work

- Large 3240×3200 source atlases are decoded one at a time through a serial queue. Actors requesting the same action share one pending load.
- After loading, each source atlas is compacted once into a 1032×750 runtime bitmap containing all 30 frames. This is about 3.1 MB decoded RGBA per action sheet instead of about 41.5 MB for the original source atlas.
- The original large source bitmap is destroyed after the compact copy is built. Compact action atlases are retained in a shared cache and reused by every animated actor using that action. Per-frame crop-center / crop-bottom anchor offsets are stored separately instead of using transparent padding in every compact cell.
- The compact cells retain anchor compensation for the cropped character bounds, so the Sprite can stay at its stable battlefield root without recalculating its crop scale and offsets on every frame.
- Alpha bounds are sampled through one shared half-resolution scratch canvas during atlas conversion. The result is baked into the compact cells; it is not recalculated during playback.
- One small backdrop bitmap is shared by all animated actors.
- Each pending source atlas has one shared load callback, not one callback per actor.
- Unchanged position, opacity, life-state, and frame transforms are skipped.
- Repeated damage / attack notifications do not continually restart the same one-shot near its beginning.
- Only action sheets that are actually requested are loaded. The serial queue limits large temporary source-atlas decoding to one sheet at a time.

These optimizations reduce repeated per-actor work and decoded texture size. They do not guarantee a specific frame rate; actual performance depends on the project device, WebGL/Canvas renderer, other battlefield sprites, and the number of active actors.

## Retained behavior

- Actor 1 remains mapped to the ARCHER role; Actor 3 remains WARRIOR, Actor 2 KNIGHT, and Actor 4 MAGE.
- The three Archer skills, their independent cooldowns, Auto Skill selection, and slot-specific animation sheets remain intact.
- The existing battlefield layout, unique ally-cell reservations, movement, targeting, collision, Auto Battle override, bottom party panel, floating normal-enemy HP bars, and boss HP bar are preserved.
- `CC_ActorAnimation` remains optional plugin 9, immediately after `CC_BuffDebuff`.
- This release animates the ARCHER / Rino role only. Enemy battlers continue to use their existing database graphics; enemy animation atlases and hooks are not part of this change.

## Validation status

- `CC_Prototype.js` and `CC_ActorAnimation.js` pass JavaScript source syntax compilation.
- Source-level checks verify the 30-frame mappings, selected death hold frame, slot-specific cooldown query, serial source-atlas queue, compact-atlas sizing, and source bitmap cleanup.
- This is not a live RPG Maker MZ 1.8.0 Playtest. Verify first-load behavior, frame alignment during all actions, all three skill sheets, death pose, repeated hits, and performance with several animated units before treating 0.9.9.12 as confirmed.
