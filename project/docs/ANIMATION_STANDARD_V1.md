# Animation Standard v1

**Status:** Actor integration and Ground Pivot Guides are confirmed in RPG Maker MZ 1.8.0 Playtest. The user has also tested add-on v0.9.1.1 in MZ 1.8.0 and reports that the lag is gone after LRU atlas eviction was removed. This confirms the reported stutter fix in the current setup; broader quality-preset / device stress testing and the generic enemy adapter remain future work.  
**Current implementation branch:** `feature/rpgmaker-class-role-integration`  
**Latest user-confirmed core behavior baseline:** `CC_Prototype.js` v0.9.9.72. The M4C2 skill-execution handoff in v0.9.9.73 is a separate source candidate and remains MZ-pending.  
**Current Actor animation add-on:** `CC_ActorAnimation.js` v0.9.1.13  
**Target:** RPG Maker MZ 1.8.0, 1280×720, Windows and Android

This document defines the common animation format and runtime architecture for future actors and enemies. Actor profile configuration is now data-driven through `project/data/CC_AnimationProfiles.json`. The runtime validates the manifest, resolves profiles from RPG Maker database Actor IDs using configurable IDs supplied by `CC_DatabaseBridge`, and uses stable profile IDs for scale and alignment caches. Rino and Saren use one generic fixed-pivot renderer. Per-state grounding and visual offsets live in profile data, not character-specific JavaScript branches. Animated enemy adapters and enemy mappings remain future work.

## 1. Goals

The animation system must scale to a roster of many playable actors, ordinary enemies and bosses without adding a new hard-coded JavaScript profile or special alignment rule for every unit.

The system should:

- Use one generic animation runtime for allies and enemies.
- Select animation profiles through data, not className-specific code branches.
- Keep each unit visually stable while its poses change.
- Support different body proportions, scales, movement styles and facing directions.
- Reuse compatible archetype clips and allow individual action overrides.
- Trigger gameplay-timed animation events, such as projectile release or melee impact, from clip data.
- Load only the assets needed and share cached resources between units using the same profile and clip.
- Retain a safe fallback to the existing RPG Maker battler graphic if an animation profile or asset is missing.
- Preserve the currently confirmed battle behavior while the new animation framework is developed separately.

## 2. First-version compatibility decisions

To avoid changing several things at once, Animation Standard v1 initially keeps the current source atlas convention:

| Property | v1 standard |
|---|---|
| File format | Transparent PNG |
| Default cell size | 540 × 640 pixels |
| Atlas layout | 6 columns × 5 rows |
| Per-sheet override | Optional `sheetCellWidths` profile map; height remains 640 px in v1 |
| Maximum cells per atlas | 30 |
| Frame indices | Zero-based, 0–29 |
| Default project canvas | 1280 × 720 |
| Runtime texture quality | Low / Medium / High, subject to device testing |

The 6×5 atlas is a container format, not a requirement that every action contain 30 frames. A clip may reference only the frames it needs; unused cells remain empty. The runtime must know the clip's frame list and must not play unused cells automatically. The default source cell is 540×640, but a profile may declare a wider individual sheet in `sheetCellWidths` when all six columns use that alternate width. Frame height and six-column / five-row indexing remain unchanged.

Do not redesign Rino's or Saren's sheet dimensions as the first task. First implement and test the common metadata and pivot rules with their existing artwork. A different atlas packing or image format can be evaluated later, after measuring actual Windows and Android performance.

## 3. Fixed-pivot artwork standard

### 3.1 One root pivot per profile

Every animation frame for a profile must use the same logical pivot coordinate inside its 540×640 cell. The pivot must not be recalculated from the visible alpha bounds on a frame-by-frame basis.

For a ground-based humanoid, the recommended pivot is the center of the character's foot contact point. A starting reference for a 540×640 cell is:

- X = 270
- Y = 600

This is a generic starting reference, not a universal hard-coded runtime coordinate. A profile may define a different pivot to suit its proportions, but that one pivot must be used consistently across all of that profile's action sheets. For the Rino pilot, the profile uses a **shadow** pivot at X = 270, Y = 380 because the red base/shadow is the meaningful contact reference in his supplied artwork. Saren uses a **ground** pivot at the same source coordinate; per-character corrections and grounding modes remain profile data.

The character's visible pixels may move relative to this fixed pivot. For example, an airborne attack should be drawn higher above the pivot; the runtime should not infer a jump from changing transparent margins.

### 3.2 Non-grounded units

Flying, floating, burrowing and oversized units may use a different semantic root anchor. The profile must declare the anchor type, such as ground, body or shadow. The visible sprite anchor and any ground shadow must remain separate concepts.

A flying unit should not be forced to pretend its body touches the ground. Its battlefield position and shadow can remain grounded while its artwork is positioned above that root.

### 3.3 Transparent trimming

The runtime may trim transparent pixels to reduce texture work, but trimming must preserve the original pivot offset. The crop center/bottom offsets must be stored relative to the profile's declared pivot. The pivot itself is the actual positioning origin: no cell-bottom compatibility correction may be added for that profile. Alpha trimming is an optimization only; it must never decide where the character stands.

No actor-specific attack-reference list or character-name branch is used. Manifest schema v2 provides grounding.defaultMode and optional grounding.states overrides. Modes are perFrame (preserve each frame's authored position relative to the fixed pivot) and idleReference (reuse the first visible idle crop reference for compatibility normalization). New profile art offsets default to neutral (0, 0).

### 3.4 Attack-only visual advance

A profile may set `attackAdvanceX` to move its visible artwork toward the currently assigned enemy during the normal `attack` state. The value is a non-negative screen-pixel distance (0–80px); the runtime determines left / right direction from the target's world X relative to the Actor's world X. The value is applied to the animation-art sprite only and is removed automatically when the action state changes. It does not move the Actor's logical battlefield root, change collision / pursuit geometry, alter target selection, or change the frame that applies attack damage. It is separate from the persistent profile `artOffset` and can therefore tune weapon reach without shifting idle, movement, skills, damage or result poses.


## Shizuru fixed-cell idle exception

Shizuru's `actor_03_idle` atlas is rendered using intact 540×640 source cells rather than per-frame alpha trimming. Each frame uses the same profile-pivot offset. This is a narrowly-scoped asset/rendering exception confirmed in RPG Maker MZ 1.8.0: external playback preserved the source sheet's alignment, while per-frame crop compensation in the compact-atlas path introduced visible horizontal body slide. Do not apply the full-cell path globally; Rino, Saren, and Shizuru's other clips retain the compact renderer.

## 4. Action and clip vocabulary

The common action names are:

| Clip | Purpose | Default behavior |
|---|---|---|
| idle | Standing / waiting | Loop |
| move | Walking, running or locomotion | Loop |
| attack | Basic attack | One-shot |
| skill_1 | First active skill | One-shot |
| skill_2 | Second active skill | One-shot |
| skill_3 | Third active skill | One-shot |
| damage | Hit reaction | One-shot |
| death | Defeat sequence | One-shot, then hold / fade as configured |
| victory | Battle result pose | One-shot or hold |

Only the clips required by a unit need to be supplied. Missing clips use the fallback order defined in Section 6; the system must not require nine unique PNGs for every unit.

Suggested starting frame ranges (not hard limits):

| Clip | Typical starting range |
|---|---:|
| Idle | 4–8 |
| Move | 6–12 |
| Basic attack | 8–16 |
| Skill | 8–16 |
| Damage | 3–6 |
| Death | 6–12 |
| Victory | Optional |

Richer actions may use more frames. Rino's and Saren's existing 30-frame sequences remain valid and should not be shortened just to match these suggestions.

Playback FPS, loop behavior, frame order and optional hold behavior belong to the clip definition. There must be no assumption that every action uses the same FPS or frame count.

## 5. Archetypes and inheritance

Archetypes provide reusable defaults. Initial archetype candidates:

- humanoid_melee
- humanoid_ranged
- humanoid_caster
- beast
- small_monster
- large_monster
- flying

These are starting families, not a closed list. More can be added when a real unit needs a meaningfully different movement or anchor model.

A character profile inherits generic defaults, then its archetype defaults, then its own overrides. Resolve an individual clip using this precedence:

1. Unit profile's own clip.
2. Archetype clip.
3. Shared project fallback clip, when visually compatible.
4. Existing RPG Maker battler graphic / non-animated fallback.

Do not share a clip solely because two units have the same combat class. Reuse is appropriate only when the skeleton, proportions, facing, weapon handling and motion are compatible.

## 6. Data-driven profile manifest

The actor-only implementation is `project/data/CC_AnimationProfiles.json`. Its `actorMappings` map default RPG Maker Actor IDs and battle roles to stable profile IDs. At runtime, a positive ID configured in `CC_DatabaseBridge.actorIds` overrides the manifest's `defaultDatabaseId`, so changing an Actor ID in Plugin Manager does not require editing JavaScript. Optional `sheetCellWidths` maps a declared sheet basename to its source cell width; omitted sheets use 540px. Adding a supported actor requires artwork and a profile/mapping entry, not a character-specific code branch. Enemy mappings are reserved for the later enemy-adapter phase.

A conceptual example:

~~~json
{
  "profileId": "rino",
  "archetype": "humanoid_ranged",
  "assetRoot": "img/actor-animations/rino/",
  "sourceFacing": "right",
  "anchor": {
    "type": "ground",
    "x": 270,
    "y": 600
  },
  "displayScale": 1.0,
  "clips": {
    "attack": {
      "sheet": "rino_attack",
      "frames": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
      "fps": 30,
      "loop": false,
      "events": [
        {
          "frame": 20,
          "type": "projectile_release"
        }
      ]
    }
  }
}
~~~

This example illustrates the intended shape; it is not a drop-in manifest for the current plugin. Its frame list includes frame 20 so the projectile event has a corresponding frame. In the actual Rino migration, preserve the existing release timing and use the exact tested frame list.

Required profile concepts:

- A unique, stable profileId, independent of RPG Maker class names.
- Archetype / inheritance reference.
- Asset root or clip asset references.
- Source-art facing direction.
- Anchor type and fixed pivot coordinates.
- Display scale or a documented scale-establishment policy.
- Optional clip overrides.
- Optional action events.

RPG Maker Actor IDs and Enemy IDs should map to profile IDs in data. The runtime must not assume an actor ID equals a profile ID, nor that every actor in the same class uses the same animation.

Caches must be keyed by stable profile and asset identity, not only by className. Two characters sharing an archetype must still be able to use different scale, pivot and clip assets.

## 7. Facing and mirroring

Each profile declares source-art direction separately from its normal battle direction. Rino and Saren use `sourceFacing: left` and `defaultFacing: right` for attack / skill art. Their idle source art faces right but is displayed facing left (`idleSourceFacing: right`, `idleFacing: left`). Run source art faces right and follows horizontal battlefield movement (`walkSourceFacing: right`).

When `allowMovementFlip` is enabled (the default), the runtime samples actual horizontal battlefield movement. Moving horizontally left mirrors the right-facing run source art to face left; moving right restores the original right-facing artwork. Vertical-only movement does not change facing. A stopped actor keeps its last orientation. Starting a normal attack or skill restores the default enemy-facing orientation.

Mirroring applies only to the animated artwork. It does not mirror the battlefield root, shadow/backdrop, actor card, HP/status UI, damage popups or projectile sprites. Projectile travel remains controlled by the projectile/battle system and must not depend on the actor artwork's scale.

Do not assume every asset is safe to mirror. Profiles may set `allowMovementFlip: false` for asymmetric designs, readable symbols, one-sided equipment or art with handed effects.

## 8. Animation events

Timing-sensitive events belong to clip metadata, not to actor-specific frame checks in the plugin.

Initial event types may include:

- projectile_release
- melee_hit
- play_effect
- play_sound

The runtime should dispatch event types through a controlled handler registry. Do not execute arbitrary JavaScript from manifest data.

An event's frame number refers to the clip's playback sequence. The event must fire once when that frame has completed its configured display duration, unless the event explicitly specifies another timing rule. It must not fire again because of repeated scene updates, asset-loading delays or a cached frame redraw.


### Generic visual frame callback and shared VFX

CC_ActorAnimation.js v0.9.1.13 emits every completed attack / skill frame through Scene_CCPrototype.onActorAnimationFrame(unit, state, frameNumber, skillSlot). The callback runs after the frame's full visible duration. Frame numbers are one-based; skill slots are zero-based. Consumers can use this generic callback to dispatch frame-synchronized visual events without adding Actor-specific frame conditions.

The existing onActorAnimationFrameComplete callback remains selective: normal-attack frame 20, Break Arrow skill frame 15, and Arrow Rain skill frames 11 / 12 / 13 continue to release projectiles exactly as before. The generic callback is for reusable visual timing; it does not replace gameplay release events.

CC_BattleVFX.js is the shared visual renderer. It resolves a skill's presentation.vfxPreset against data/CC_BattleVFXPresets.json, plays preset components on completed animation frames, and owns sprite / particle cleanup. The engine contains no Actor ID, Skill ID or character-name condition. New skills can reuse an existing preset by changing data; genuinely new renderer component types are added to this shared engine once.

Gameplay timing remains owned by the battle system. The animation event tells the battle system when a visual action reaches its authored timing point; it must not silently replace attack intervals, target selection, damage rules or cooldown logic.

## 9. Generic ally and enemy runtime

The new runtime must not be limited to this._players. It needs a common animated-unit interface or adapter for ally and enemy battlers, while leaving their combat ownership and movement logic in the core battle system.

The adapter should provide, at minimum:

- Stable unit-instance identity.
- Faction / desired facing.
- Profile ID.
- Current world position and opacity.
- Current action request.
- Alive / defeated state.
- A safe link to the unit's existing battle sprite or root.

Do not force actors and enemies to share combat data structures. Only their visual animation lifecycle should be generalized.

Enemy testing must cover ordinary enemies, multiple simultaneous enemies, moving enemies, bosses and death / removal behavior. The framework must coexist with existing enemy collision, targeting, movement, HP bars, damage popups and effects.

## 10. Asset naming and reuse

For new profiles, prefer stable profile-based names, for example:

- rino_idle.png
- rino_move.png
- rino_attack.png
- saren_attack.png
- slime_idle.png
- slime_attack.png

Legacy actor_01_* and actor_02_* filenames remain valid during migration. Do not rename the current files until their replacements and manifest entries have been tested in MZ.

A profile should include only its unique clips. Archetype or shared fallback clips should be referenced rather than copied into every character folder when the art is genuinely reusable.

Keep transparent PNG as the v1 source format. Evaluate alternate formats or atlas packing only after confirming RPG Maker MZ 1.8.0 compatibility, transparency quality, load time and Android behavior.

## 11. Performance requirements

The architecture should:

- Decode source atlases on demand rather than loading every action for every unit at battle start.
- Share a loaded / compacted clip resource across units that reference the same asset and quality preset.
- Avoid duplicate source decodes for simultaneous requests.
- Release temporary source canvases and bitmaps after compaction where safe.
- Keep Low / Medium / High visual quality controls, with unchanged screen-space character dimensions.
- Avoid one permanent full-resolution texture per frame.
- Measure memory and frame time with multiple allies and enemies on the target Android device before choosing new default atlas dimensions or quality settings.

Do not estimate total game memory from PNG file size alone. GPU texture memory, decoded canvases, cached atlases and concurrent units must be measured separately.

## 12. Migration plan

Migration is deliberately incremental:

1. Freeze the current working baseline. Do not edit the 0.9.9.29 source branch or overwrite the current Rino / Saren atlases.
2. Validate the actor-only profile manifest loader in RPG Maker MZ 1.8.0. The JSON mappings, normalized anchors, per-profile clips and Actor ID resolver are implemented; confirm that missing/invalid manifests fall back to database character graphics.
3. Validate Rino first using the existing artwork. Confirm the manifest shadow pivot (0.5, 0.59375), all action clips, display size, quality presets and the unchanged attack-frame-20 projectile release.
4. Validate Saren's fixed ground pivot using the shared renderer and per-state grounding configuration. No attack-specific reference-frame list is required.
5. Add one representative enemy and verify that allies and enemies use the same generic clip playback and event dispatch.
6. Expand archetypes and roster only after the three-unit test passes.
7. Retire legacy profile exceptions only after every migrated unit passes regression tests.

The old implementation remains the rollback point until the new system has been tested in the user's MZ 1.8.0 project.

## 13. Acceptance checklist

A v1 implementation is not considered ready until all applicable checks pass:

### Artwork and alignment
- [ ] Every frame in a profile uses its declared fixed pivot.
- [ ] Idle, movement, attack, skill, damage and death do not jump because of transparent crop changes.
- [ ] Airborne poses visibly rise relative to the root pivot.
- [ ] No weapon, cape, wing or large pose is clipped by atlas compaction.
- [ ] Different character proportions retain their intended on-screen scale.

### Playback and events
- [ ] Each clip uses its configured FPS, frame order and loop behavior.
- [ ] One-shot actions finish once and return to the correct state.
- [ ] Events fire once at their configured playback frame.
- [ ] Rino's arrow release still matches the approved attack timing.
- [ ] Saren's sword attack remains visually stable and does not overlap unexpectedly.

### Ally and enemy support
- [ ] Rino and Saren can appear together.
- [ ] At least one animated enemy can appear with both allies.
- [ ] Multiple enemies can animate simultaneously without sharing the wrong profile or scale.
- [ ] Enemy movement, targeting, collision, HP display, damage popups and defeat behavior remain correct.
- [ ] Boss-sized and non-grounded profiles can define appropriate anchors.

### Performance and compatibility
- [ ] No JavaScript errors in RPG Maker MZ 1.8.0.
- [ ] Existing stable plugin load order is preserved unless a tested architectural change requires otherwise.
- [ ] Shared assets are loaded only once per cache identity.
- [ ] Low / Medium / High quality retains the same screen-space size.
- [ ] Windows and Android tests cover realistic simultaneous unit counts.

## 14. Explicit non-goals

Animation Standard v1 does not authorize changes to:

- Battle damage formulas, stats, elements or status effects.
- Attack intervals, cooldowns, target selection or auto-battle decisions.
- Formation cells, enemy movement, collision or range calculations.
- Rino's projectile mechanics or Saren's melee combat behavior.
- The confirmed 0.9.9.29 baseline on its existing branch.

Those systems may be integrated with animation events, but their behavior must remain unchanged unless a separate task explicitly changes it.

---

**Current decision:** retain the current Rino and Saren artwork and the 6×5 atlas container. Their actor configurations now live in `data/CC_AnimationProfiles.json`; Rino uses shadow pivot (0.5, 0.59375), offset (0, 35) and perFrame grounding. Saren uses ground pivot (0.5, 0.59375), offset (-20, 30), and perFrame grounding for all states. Saren has no attack-specific reference. New profiles inherit neutral offsets. Options > Ground Pivot Guides shows logical root and profile pivot; it defaults OFF. Animated enemy support remains a separate later migration.


## Implemented profile-grounding update — CC_ActorAnimation v0.9.0

Manifest schema v2 replaces preserveFrameBottomAnchor and attackGroundReferenceFrames with grounding.defaultMode and optional grounding.states overrides. Supported modes are perFrame (preserve each frame's authored relationship to the fixed profile pivot) and idleReference (reuse the first visible idle-frame crop reference for the configured state). Supported states are idle, walk, attack, skill, damage, death and result. Rino uses perFrame for every state. Saren uses perFrame grounding for every state; she has no attack-specific reference list.

Omitted art offsets resolve to neutral (0, 0). Existing corrections remain in profile data. Options > Ground Pivot Guides (default OFF) displays cyan logical-root markers and amber profile-pivot markers after visual offsets.

The user has confirmed that the v0.9.0 add-on and schema-v2 manifest work in an actual RPG Maker MZ 1.8.0 Playtest, including Ground Pivot Guides. The user has now also tested the v0.9.1.1 hotfix in MZ 1.8.0 and reports that the lag is gone after LRU atlas eviction was removed. This confirms the reported hotfix outcome in the current setup; the broader acceptance matrix, especially the future generic enemy adapter and enemy-specific tests, remains pending.


## Saren replacement-atlas pivot validation — 2026-12-14

The replacement `actor_02` atlas set was reviewed as a complete 6×5 sequence. The visible ground/shadow contact point remains at approximately (270, 380) in the 540×640 source cell, so the existing normalized ground pivot (0.5, 0.59375) remains appropriate. The existing visual art offset (-20px, +30px bottom) is retained. Saren's profile now uses `perFrame` grounding for idle, walk, attack, skill, damage, death and result. This preserves each frame's authored vertical relationship to the fixed ground pivot, including airborne / raised poses, instead of applying the idle crop's bottom reference to every action. The profile's `frameArtOffsetYByState` remains empty; no manual frame corrections were added.

This is a data-only calibration: the plugin source, animation frame lists, FPS values, actor atlases, battlefield root, and combat behavior are unchanged. The user has since confirmed the visual alignment and action transitions in the actual RPG Maker MZ 1.8.0 Playtest on 2026-12-14, covering idle, run, normal attack, all three skills, damage, death and victory. The replacement-atlas pivot and perFrame grounding policy are now playtest-confirmed.
