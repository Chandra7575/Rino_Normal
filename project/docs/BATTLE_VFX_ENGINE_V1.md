# Shared Battle VFX Engine v1

**Engine:** RPG Maker MZ 1.8.0  
**Branch:** feature/rpgmaker-class-role-integration  
**Implementation:** CC_BattleVFX.js v0.8.33, optional plugin #20  
**Preset data:** data/CC_BattleVFXPresets.json, schema v1  
**Status:** v0.8.30 preserves Saint Heal's stable target anchor / reduced receiver brightness and adds Shizuru Protection's golden caster / recipient VFX. Saint Heal's green caster particles and existing receiver effect are unchanged. Protection uses a golden-tinted `healGather` emitter on visible `skill1` frames 12–24, followed after completed frame 25 by a target-following translucent shield shell on allies that actually received the barrier. The v0.8.33 Protection shell is scene-owned and advanced by a dedicated updater, separate from transient animation visuals. Recipient barriers are captured at the instant they are applied, including early-depleted barriers, and an animation-completion fallback prevents a missed frame-25 event. It remains visible while its exact physical barrier is active and fades when depleted, expired, replaced or removed. Actual RPG Maker MZ 1.8.0 visual retest is pending.

## Ownership

The system separates data selection from visual rendering:

- CC_BattleSkillDefinitions.json assigns an optional preset ID through presentation.vfxPreset.
- CC_BattleVFXPresets.json stores reusable components, event frames, offsets, sizes, particle counts and lifetimes.
- CC_BattleVFX.js loads the preset library, validates its restricted schema and allow-listed asset IDs, preloads / caches image assets, generates legacy procedural textures, advances spritesheet cells, manages layer order and cleans up.
- CC_ActorAnimation.js emits the generic completed-frame callback for attack / skill playback.
- Actor IDs, Skill IDs, class names and per-character conditions do not belong in the shared VFX engine.

A skill without presentation.vfxPreset has no skill-specific VFX; however, a successful Slot 3 activation still receives the shared `ultimate_activation` cue. Several skills or Actors may reference the same custom preset. Preset variations belong in data; new renderer component types are implemented in the shared engine once, not in a separate plugin per Actor.

## Data contract

The `spriteSheet` component type references a built-in allow-listed asset ID rather than an arbitrary file path. `fire_slash` maps to `img/skill-effects/fire_slash.png` (3072×1536 PNG; 6×3 cells at 512×512), while `fire_cleave` maps to `img/skill-effects/fire_cleave.png` (1152×960 PNG; 6×5 cells at 192×192). Asset paths and cell geometry are defined once in the shared plugin; preset JSON controls anchor, position, scale, rotation, opacity and duration.

A skill definition may contain:

```json
{
  "presentation": {
    "actionCue": "skill",
    "vfxPreset": "fiery_slash"
  }
}
```

The battle-skill validator checks that vfxPreset is a valid identifier. The VFX engine resolves that identifier against the loaded preset library. An unknown or missing preset is reported and ignored; gameplay execution continues unchanged.

A preset has a presets object with named entries. Each preset contains:

- components: a dictionary of named reusable visual components.
- events: ordered, one-based animation frame events referencing those components.

Supported v1 event actions are start, stop and play. Events are processed once when the matching completed animation frame is reported. Event frame numbers must be positive integers in non-decreasing order and cannot exceed 60.

Current and retained component renderers are:

| Type | Purpose | Event use |
|---|---|---|
| windGather | Short source-attached pale-cyan / white wind charge with inward motes | start / stop |
| flameGather | Persistent source-attached flame / ribbon with ember emission | start / stop |
| slashArc | Legacy procedural slash renderer retained for older / future presets | play |
| spriteSheet | Preloaded, frame-cropped image atlas animation attached to a source / target / between anchor | play |
| groundBurst | Flattened target-ground flare, sparks and dust | play |
| ultimatePulse | Subtle source-attached pale ring identifying the Actor activating Slot 3 | play |
| buffRise | One-shot source-attached spirit wisps that weave upward with small sparkle motes | play |
| healRise | Five live-target-anchored descending light streaks, softened chest halo / pulse and lower-opacity outward sparkles | play |
| healGather | Larger source-attached green-white motes emitted at the caster's ground point and drifting upward during the casting-frame window | start / stop |
| protectionShell | Translucent golden shield shell with sparse geometric facets, foot ring and target-following rise motes | play |

`healRise` is target-only: its anchor must be `target`, and its sprites follow the selected target's live `CC_ActorAnimation` art-bottom point instead of the caster or the target's sprite center. `shizuru_saint_heal` is the first preset using it. After completed `skill0` frame 10, five larger elongated green-white light streaks descend from above the recipient in a stagger and converge into a tight group at the upper torso. Their convergence triggers a softer expanding pale-green chest halo, a restrained central restoration pulse and eight lower-opacity sparkles that radiate outward. Each receiver element resolves the recipient's stable tactical X coordinate plus live art-ground Y every update. This prevents the skill-to-idle facing flip from inheriting the animation crop's horizontal anchor shift while preserving tracking during walking, pursuit, attacks and repositioning. The 84-tick one-shot has no floor ring, orbital ribbon, petal cloud, rising column, persistent aura, screen-wide dim or flash. The separate source-anchored `healGather` emitter starts after completed frame 11 and stops after completed frame 25, spawning larger particles at Shizuru's live ground point and sending them upward past her body; this caster-side presentation is unchanged by v0.8.28. The preset is visual data only and does not apply HP restoration.

`protectionShell` is target-only. At completed `skill1` frame 25, it attaches a golden translucent shell, sparse hexagonal facets and a soft elliptical foot seal to each ally whose exact new `_ccPhysicalBarrier` object is still active. The shell is stored in a scene-owned persistent list rather than the short-lived skill sequence. A dedicated scene updater follows the recipient's live art-ground anchor and keeps the shell visible while that same barrier object has positive capacity and remaining duration; its lifetime does not use the generic transient-visual duration path. It fades smoothly when the barrier is depleted, expires, is replaced by a refreshed barrier, or the recipient is removed. Four low-opacity rising motes form the shield; those particles fade normally while the shell stays. The `shizuru_protection` preset starts the caster's gold-tinted `healGather` emitter after completed `skill1` frame 11 (visible from frame 12), stops it after completed frame 24, and begins recipient shells after completed frame 25. If a barrier is already gone before frame 25, the captured recipient still gets a short shell that immediately fades as a broken / depleted barrier cue. If the one-shot clip ends or is interrupted before frame 25, the shell event is dispatched at animation end. Saint Heal remains green-white and unchanged.

Each component supports validated anchors and bounded numeric tuning. No arbitrary JavaScript, eval, function strings, or runtime asset path is accepted in preset data.

## Animation timing

CC_ActorAnimation.js v0.9.1.12 reports each completed attack / skill frame through:

```js
scene.onActorAnimationFrame(unit, state, frameNumber, skillSlot)
```

The callback occurs after the current frame has remained visible for its full configured duration. Frame number is one-based. Skill slot is zero-based. The existing selective onActorAnimationFrameComplete callback remains unchanged for normal attack frame 20, Break Arrow frame 15 and Arrow Rain frames 11 / 12 / 13. Existing projectile release timing therefore remains independent from the new VFX events.

Component lifetimes, particle cadence and fade durations use 60-Hz scene update ticks. Trigger timing uses animation frames, so VFX release points follow the actual clip FPS rather than a separate wall-clock delay. The `healGather` emitter opens and closes from completed-frame callbacks, while its final particles may remain briefly as they fade after the stop event.

## First preset: fiery_slash

Fire Slash / Skill ID 164 uses presentation.vfxPreset: "fiery_slash".

| Visible animation frame(s) | Side-view animation / effect |
|---:|---|
| 9–16 | Charge flame is visible behind Saren |
| 16–19 | Existing Saren sword artwork performs the forward cut with a slight downward angle |
| 17–26 | Uploaded Fire Slash spritesheet plays all 18 cells in row-major order over 30 scene ticks (0.5 seconds) |

Fire Slash / Skill 164 uses `img/skill-effects/fire_slash.png`, a transparent 3072×1536 PNG laid out as 6 columns × 3 rows of 512×512 cells. The VFX engine preloads this image through RPG Maker's Bitmap loader and crops the current cell with the native Sprite frame API; it does not generate or mask a procedural crescent. The 18 atlas cells play over 30 scene-update ticks, aligned with visible skill frames 17–26 (10 actor frames at 20 FPS). The sheet's own artwork includes its slash progression and breakup particles, so no additional slash-mask or fire-mote emitter is layered over it.

The effect is attached to the ally's battlefield root, follows the ally during playback and mirrors with the ally's facing direction. Preset values control its stance offset, scale, angle, opacity and duration. The user-approved Fire Slash baseline is scaleX 0.80, scaleY 0.50, offsetX +100px, offsetY −60px, rotation +15°, opacity 1.0 and duration 30 ticks. Keep these values unless the user requests a change. The charge still starts after completed skill frame 8 and stops after completed frame 16; the spritesheet begins after completed frame 16, when visible frame 17 starts. No ground-impact burst, explosion, dust puff or separate particle trail follows the slash.

The sprite sheet is preloaded when the preset library is installed. Runtime diagnostics expose `spriteSheets` readiness, error state and dimensions. The asset dimensions are checked before the renderer displays it.

## Layering and lifecycle

The VFX container is placed at the bottom of the existing damage-popup layer. Effects therefore render above battlefield units but below damage numbers. The VFX layer does not capture pointer input.

Sequences are started only after successful skill activation and only when a target is available for non-self skills. Source / target coordinates are refreshed while the effect is active. Animation completion stops persistent emitters; animation interruption cancels future events and fades active components. Battle result and scene termination clear all remaining sprites.

## Basic normal-attack VFX

`Options > Basic Attack VFX` is saved through RPG Maker MZ `ConfigManager`. It defaults to ON. OFF skips basic-attack VFX sequence creation entirely; it does not disable projectiles, damage, targeting, attack timing, or skill VFX.

Rino's first basic-attack effect uses the `rino_basic_arrow_release` preset. `CC_ArrowProjectile.js` calls the shared `CC_BattleVFX.playBasicAttackPreset` API only after Rino's normal arrow has successfully launched on completed attack frame 20. The preset reuses the cached `precisionBurst` texture as one pale-cyan / white bow-side flash (9 scene ticks), with its horizontal offset mirrored toward the assigned target. It creates no projectile, particle emitter, trail, or persistent aura.

Basic-attack sequences use `_ccBattleVfxBasicAttackSequences` and a bounded pool of 12, separate from the skill sequence pool. Each sequence is marked complete immediately after its one-shot event is dispatched; the existing shared visual lifecycle fades and removes it. Scene result and termination cleanup cover both pools. Other actors do not receive this Rino-specific preset, and the Options switch does not suppress skill presets.

`CC_ArrowProjectile.js` retains the normal Archer frame-20 arrow release, Break Arrow frame-15 release, and Arrow Rain frames 11 / 12 / 13. The new presentation hook runs after the frame-20 arrow launch succeeds; it does not move or delay any release event.

## Installation

Enable CC_BattleVFX.js as optional plugin #20 after CC_LeaderSkill.js (#19), and copy data/CC_BattleVFXPresets.json into the deployed project's data folder plus both img/skill-effects/fire_slash.png and img/skill-effects/fire_cleave.png into the matching image folder. Use CC_ActorAnimation.js v0.9.1.12 and CC_BattleSkillDefinitions.js v0.2.9.

If the earlier CC_SarenFireSlashVFX.js prototype is present, disable and remove it. Do not load both plugins.

## Validation boundary

The earlier 9/9 activation/lifecycle harness did not check PIXI opacity scaling and did not render pixels. v0.2.6 source validation covers JavaScript syntax, preview-script syntax, preset JSON parsing, normalized 0–1 PIXI alpha assignments, the crescent texture and the no-impact event timeline. These checks do not render pixels in RPG Maker MZ. Actual MZ 1.8.0 visual and regression playtesting remains required.

## Visual refinement — fiery half-circle

The slash texture is now a tall semicircular crescent rather than a shallow horizontal streak. It uses a broad orange outer flame, a hot gold / white inner edge, and short flame tongues that flare outward from the arc. The slash remains a shared renderer component and can be reused by any skill preset.

The Fire Slash preset increases the arc height and display duration slightly. Charge and ground-impact event frames are unchanged. No actor-specific plugin or image asset is introduced.


## Standalone browser previewer

The browser-only live editor is at `tools/vfx-preview/index.html`. It supports the Fire Slash and Sword of Phoenix presets and loads the actual `fire_slash.png` (6×3 at 512×512) and `fire_cleave.png` (6×5 at 192×192) sheets. For Sword of Phoenix it previews the 30-frame cleave, horizontal flip, target anchor, alpha boost, scale / offsets / rotation / duration and the separate ground shockwave, including the charge, dim and impact-flash timeline. Actor / target markers can be dragged in the 1280×720 Canvas. The editor exports the full tuned preset JSON; its Canvas is an approximation of the PIXI runtime, so confirm final scale, facing, position, layering and frame timing in RPG Maker MZ 1.8.0.


## Activation wrapper hardening — v0.2.2

A successful skill activation now creates its VFX sequence using the requested zero-based skill slot. It no longer requires `unit._ccActorAnimation.state === "skill"` to already be visible at the exact instant the outer activation wrapper returns. The existing completed-animation-frame callback remains the event clock for frames 8 / 24 / 26. This avoids silently rejecting a valid VFX sequence because of activation-wrapper timing. A focused mock-scene regression confirms sequence creation without a pre-existing actor-animation object and dispatch of all three configured event frames.

Runtime diagnostics now include `lastActivation` (result, Skill ID, slot, preset, target / coordinate validity, animation state and sequence ID) and `lastAnimationFrame` (last frame and number of matching active sequences). Use `CC_BattleVFX.diagnostics(SceneManager._scene)` immediately after activating Fire Slash to confirm `lastActivation.outcome === "sequence-created"`; after completed frame 8, `textureReady` should become true.


## Skill-definition metadata fallback — v0.2.3

A runtime playtest showed that the legacy class-based slot config could expose Skill ID 164 without carrying the optional `presentation.vfxPreset` property from the validated tactical definition. The VFX engine now resolves presentation metadata from `CC_BattleSkillDefinitions.getDefinition(config.skillId)` when the runtime config omits a usable VFX preset. It also re-resolves the target after successful activation if no target was visible to the outer activation wrapper before activation. Runtime diagnostics include `presentationSource` so the source of the preset reference is explicit. No skill damage, targeting, Mana, cooldown or animation timing is changed.


## Directional flame-sweep slash — v0.2.4

The Fire Slash component is now a moving, left-to-right (relative to the Actor's facing direction) flame ribbon with a shallow downward angle. It travels across the source-to-target midpoint rather than displaying a stationary upright half-circle. The procedural texture combines a hot gold / white core, orange outer flame, short trailing flame tongues and a soft heat haze. Small flame particles emit repeatedly near the moving leading edge and drift backward / upward to leave a brief ember trail.

The preset controls the sweep angle, travel distance, particle interval, size and lifetime. Existing event timing is unchanged: charge starts at completed skill frame 8, the charge fades and slash begins at frame 24, and ground impact begins at frame 26. Skill damage, target selection, Mana, cooldown and Actor Animation frames are unchanged.


## Fire Slash timing correction — side-view synchronization

The Actor artwork remains the existing Saren `actor_02_skill0` clip at 20 FPS. Its visible frames 16–19 carry the forward sword swing with a slight downward direction; the VFX does not rotate or replace the Actor sprite.

The VFX event API reports a completed-frame callback before the animation advances to the next visible frame. Therefore the slash event is authored on completed callback 16 so the fire sweep first appears with visible animation frame 17. The sweep lasts 30 scene ticks, which spans ten visible animation frames at 20 FPS (three 60-Hz scene ticks per animation frame), and finishes with visible frame 26. The ground impact remains attached to completed callback 26, beginning as visible frame 27 starts.

Current timeline: charge starts after completed callback 8; charge stops and the crescent starts after completed callback 16; the crescent and trailing particles cover visible frames 17–26; no impact follows. This is a preset / preview timing change only. No Actor Animation sheet, sword artwork, skill gameplay, damage, targeting, Mana or cooldown is modified.


## Crescent slash with fire motes — v0.2.5

The Fire Slash texture is now a clean, thin, pointed crescent matching the supplied side-view slash reference. The thick flame ribbon and separate flame tongues have been removed. Small flame particles are emitted along the moving slash and drift backward / upward; the crescent itself remains the primary visual.

The Fire Slash preset contains no ground-impact event or impact component. The charge begins after completed callback 8, fades when the slash begins after completed callback 16, and the slash plus fire particles run on visible frames 17–26. No ground burst follows. The generic renderer may retain reusable groundBurst support for other future presets, but `fiery_slash` does not reference it.


## PIXI opacity and crescent readability correction — v0.2.6

PIXI Sprite alpha is normalized to 0–1. The previous renderer wrote 8-bit opacity values (for example 148 and 244) directly to Sprite.alpha, which kept the charge, slash and particles effectively opaque until their final update. v0.2.6 divides every 8-bit opacity constant by 255 for the charge, slash, burst, dust and particle lifecycle paths, allowing their intended fades to run across their full durations.

The slash texture now uses a more strongly bowed pointed crescent with a fine hot outer edge and a subtler inner filament. It remains a narrow side-view slash rather than a thick flame ribbon. The preset slightly increases vertical scale and ember size; it retains the 10-degree downward travel, 30 scene-tick duration, and visible-frame 17–26 timing. Ground impact remains absent.

The Canvas preview mirrors the new crescent geometry, preset scaling, ember size and normalized opacity envelope. It remains an approximation of the PIXI renderer. No Actor animation artwork, skill logic, damage, target selection, Mana or cooldown behavior changes.


## Near-vertical front slash orientation — v0.2.7

The previous v0.2.6 texture was 420×220 and its geometry was drawn left-to-right. Its 8–10 degree rotation only tilted that horizontal streak slightly, so the visible crescent remained horizontal. v0.2.7 replaces it with a 220×420 vertical texture: two pointed ends run from upper to lower frame, and the convex side bows toward the selected target. The renderer continues moving the sprite from source to target on its existing horizontal travel path; motion direction and slash orientation are now independent.

The preset uses an 8-degree tilt from vertical. The charge / slash event timing, 30-tick slash lifetime, normalized PIXI alpha, particle lifecycle, damage, targeting, Mana, cooldown and no-impact ending are unchanged. The Canvas preview uses the same tall texture geometry and orientation. Actual RPG Maker MZ 1.8.0 visual verification remains required.


## Upper and lower tip curvature refinement — v0.2.8

The v0.2.8 slash silhouette divides the outer and inner crescent edges into upper and lower Bézier sections. This adds a small inward hook to both pointed tips and makes the transition into the curved body more continuous. The crescent remains near-vertical and narrow; its forward travel, 8-degree lean, target-facing convex side, particle trail, frame timing, fades and no-impact ending are unchanged. The Canvas preview mirrors the updated outline. Actual RPG Maker MZ 1.8.0 visual confirmation is still required.


## Live crescent-shape tuning — v0.2.9

The slash renderer reads two validated preset values: `upperTipBend` and `lowerTipBend`, each in the 0–1 range. The values adjust the Bézier control points around the respective pointed tip. The browser preview exposes independent sliders and updates the Canvas silhouette immediately. Users can copy the two values or download a full tuned preset JSON; the same settings are consumed by the RPG Maker PIXI renderer. The default Fire Slash values are 0.80 / 0.80, a modest increase over the prior fixed contour. This visual editor remains a Canvas approximation, so final shape and layering still require MZ testing.


## Closer upper / lower pointed tips — v0.3.0

The slash preset now includes `tipClosure` (validated range 0–0.8). It moves the upper and lower endpoints toward the center by the same amount, narrowing the vertical gap between the two pointed ends while retaining the independently tunable upper / lower curvature values. Fire Slash defaults to 0.45 closure (each endpoint moves inward by 63 texture pixels). The browser preview exposes a tip-spacing slider and includes the value in copied settings and downloaded preset JSON. The shared PIXI renderer uses the same parameter and a cache keyed by all three shape settings. Animation timing, horizontal travel, lean, fire motes, fades, gameplay and no-impact behavior are unchanged. MZ visual validation remains required.


## Loading presets from a local RPG Maker project

The browser preview's automatic fetch is relative to the preview page location. For the default path `tools/vfx-preview/index.html`, serve the RPG Maker project root over HTTP so `../../data/CC_BattleVFXPresets.json` resolves to the game's `data` folder. On Windows, run `cd /d "E:\RPG MZ\Chain Chronicle"` followed by `py -m http.server 8000`, then open `http://localhost:8000/tools/vfx-preview/`. The editor also includes a file picker: select `E:\RPG MZ\Chain Chronicle\data\CC_BattleVFXPresets.json` directly when automatic fetch fails or the editor is stored elsewhere. Browsers do not let a page use fetch to read arbitrary local disk paths; the user must select the file or serve it through HTTP.


## Actor-anchored slashing reveal and expanded controls — v0.3.1

The current Fire Slash preset uses the `source` anchor. Its world position is computed from the ally's current battlefield root plus the configured sword-side horizontal offset and vertical offset. Target coordinates are used only for the ally's facing direction; they no longer determine a midpoint, travel distance or slash scale. The crescent remains attached to the ally throughout its lifetime.

A PIXI mask reveals the stationary crescent from screen-left to screen-right. The mask is removed when the effect completes and is explicitly cleared during sequence cancellation / battle cleanup. Fire motes spawn along the advancing reveal edge and drift backward / upward. The effect continues to use completed animation-frame events: the reveal begins after completed skill frame 16, aligned with visible frame 17, and normally ends after visible frame 26.

The preset and browser preview expose horizontal / vertical offset, slash width / height, angle, upper / lower tip bend, tip closure, opacity, reveal duration, glow intensity, ember size, ember frequency and ember opacity. Downloading the tuned JSON exports these runtime parameters. The canvas preview remains an approximation; confirm final position, mask rendering, facing and layering in RPG Maker MZ 1.8.0.


## Keyframe-matched Sword of Phoenix renderer — v0.6.0

The supplied contact sheet shows a sequence unlike a conventional sword crescent: a small gold orb forms beside Saren; it bursts into a white-yellow star; the battlefield darkens; then a screen-scale, triangular flame wave rises from beside Saren toward the upper-right. Dark rock fragments move along that diagonal. Black speed lines precede a near-white impact flash.

The shared engine exposes the following reusable, data-selected components. None contains an Actor ID, Skill ID or class-specific branch:

| Component | Rendered role | Event |
|---|---|---|
| `phoenixCharge` | Compact white-gold orb with a small orange glow and short sparks | play |
| `phoenixChargeBurst` | Jagged white-yellow starburst | play |
| `sceneDim` | Full-battlefield dark overlay with timed fade | play |
| `phoenixFlameWave` | Large, filled yellow-orange triangular wave, expanding from lower-left toward upper-right | play |
| `phoenixSpeedLines` | Short-lived black directional streaks over the wave | play |
| `screenFlash` | Brief near-white full-viewport impact flash | play |

All components use procedural Canvas textures in the existing PIXI VFX layer. The flame wave grows during its first 18 scene ticks, then holds before fading. Its dark debris uses normal alpha blending, staggered emission, outward/upward velocity and downward gravity; ember particles remain additive and smaller. The full-screen dim / flash / speed-line overlays do not intercept input. All effects remain below damage popups. No external image asset or new plugin position is required.

### Saren preset event alignment

Saren's existing `skill2` clip remains unchanged (30 frames at 20 FPS). The preset timeline is derived from the timestamps visible in the supplied contact sheet:

| Completed-frame callback | Next visible frame | Reference timestamp | Action |
|---:|---:|---:|---|
| 3 | 4 | 0.16s | Small gold orb appears beside Saren |
| 9 | 10 | 0.48s | Orb becomes a bright starburst |
| 13 | 14 | 0.72s | Battlefield darkening begins; Saren starts the lunge |
| 15 | 16 | 0.80s | Large diagonal flame wave begins expanding |
| 25 | 26 | 1.28s | Black speed lines appear across the wave |
| 26 | 27 | 1.36s | Near-white impact flash |
| 28 | 29 | 1.44s | Skill 166 damage and popup resolve |

The visible-frame-29 damage event remains owned by Actor Skill Execution. Its timing, Skill 166's 125 px target-centered AoE, current-HP coefficient, 2-Mana cost and 22-second cooldown are preserved. The cinematic sequence is presentation-only.

### Source validation

The focused mock-scene harness loaded both presets, dispatched all six VFX components on their configured callbacks, created 24 staggered dark debris fragments plus eight ember particles, verified that the flame wave expands rather than appearing full-size and snapping smaller, checked normalized PIXI alpha values, and cleaned the sequence after completion. This does not verify pixel appearance or final actor-relative positioning in RPG Maker MZ 1.8.0; those visual checks remain pending.

## Uploaded downward cleave and ground shockwave — v0.7.0

This is the current Sword of Phoenix presentation and supersedes the v0.6.0 rising diagonal flame-wave composition. The updated sequence uses the uploaded, transparent fire_cleave.png atlas for the downward strike and its authored ground eruption, then adds a separate low horizontal shockwave at ground contact.

The allow-listed asset is fire_cleave → img/skill-effects/fire_cleave.png, 1152×960 pixels, 6 columns × 5 rows, 30 frames, 192×192 pixels per cell. The shared spriteSheet renderer now supports source, target or between anchors. Fire Slash retains its existing source anchor and 6×3 / 512×512 layout. Sword of Phoenix uses the cleave sheet at the live target anchor so the visual impact follows the selected enemy; the sheet mirrors with Saren's facing direction.

### Current Sword of Phoenix event alignment

| Completed-frame callback | Next visible skill2 frame | Action |
|---:|---:|---|
| 3 | 4 | Compact white-gold charge orb |
| 9 | 10 | Jagged white-yellow charge burst |
| 13 | 14 | Battlefield dim begins |
| 15 | 16 | Target-anchored 30-frame fire_cleave sheet starts |
| 19 | 20 | Flattened ground shockwave and brief near-white impact flash |
| 28 (Actor Skill Execution) | 29 | Skill 166 damage and popup |

The cleave atlas plays all 30 cells in row-major order over 60 scene ticks (one second at 60 scene updates per second). It contains the descending fiery cut, contact and follow-through flame/debris animation. The separate groundBurst component is deliberately flattened: it expands primarily on the horizontal axis, with a short dust puff and a small number of rising impact particles. The previous phoenixFlameWave and phoenixSpeedLines components are no longer selected by this preset; their generic renderers remain available for other future presets.

Skill 166 gameplay is unchanged: its 125 px target-centered AoE, missing-HP damage formula, 2-Mana cost, 22-second cooldown and visible-frame-29 damage / popup remain owned by the existing skill executor. Charge, dim, cleave, shockwave and flash are presentation-only.

### v0.7.0 source validation

The plugin parses, the preset JSON parses and validates against the shared component / event schema, the new asset metadata matches the uploaded PNG dimensions, and Fire Slash still references the unchanged fire_slash asset and transform values. The sprite-sheet anchor path is now tested for both source and target anchors. These checks do not render final PIXI pixels. Actual RPG Maker MZ 1.8.0 visual alignment, left/right facing, frame-20 impact sync, popup layering, interruption cleanup and Android performance remain pending.

## Cleave flip, size and opacity tuning — v0.7.1

The Sword of Phoenix cleave sheet now sets flipX=true, reversing the atlas horizontally while retaining the existing automatic facing-direction mirror. The transform uses scaleX=2.0 and scaleY=2.0 (up from 1.8×1.8, approximately 11% larger). Its alphaBoost=1.05 raises the sprite's peak PIXI alpha from the renderer's 244/255 baseline to 1.0; the configured fade-in / fade-out envelopes remain in effect. The sheet stays target-anchored; its current offset is offsetX=−60 px and offsetY=−55 px. This is another 25 px toward Saren and 20 px upward from the previous −35 / −35 px placement. Frame timing is unchanged.

These are per-spritesheet settings. The new flipX flag and alphaBoost multiplier are optional generic spriteSheet properties; existing sheets default to no extra flip and alphaBoost=1. Fire Slash therefore retains its current appearance and approved tuning.

Source validation covers the optional boolean validation, bounded alphaBoost range, horizontal scale-sign handling at creation / update, the 2.0× transform, peak alpha clamp, target-follow behavior and unchanged Fire Slash defaults. Actual MZ 1.8.0 visual judgment of the mirrored orientation, enlarged composition and stronger visibility remains pending.


## Screen dim, flash and tint implementation

Sword of Phoenix already uses two full-screen overlay sprites in the shared PIXI VFX layer. The `sceneDim` component tints a solid overlay black (`0x000000`) at 0.70 opacity for 90 scene ticks, with a 4-tick fade-in and 24-tick fade-out. The `screenFlash` component tints a separate overlay warm white (`0xfff4d8`) at 0.92 opacity for 6 ticks, with a 1-tick fade-in and 5-tick fade-out. Both are triggered with the frame-20 shockwave event (the dim begins on visible skill frame 14).

These are custom PIXI overlay sprites, not calls to RPG Maker's native `Game_Screen.startFlash` or a battler-sprite tint command. The `fire_cleave` atlas itself is not recolored; its original sheet colors are preserved.


## Sword of Phoenix cleave placement refinement — 2026-12-24

The target-anchored fire_cleave sheet has been moved another 25 px toward Saren and 20 px upward: `offsetX=-60`, `offsetY=-55`. The horizontal offset remains facing-relative through the renderer's target-to-source direction sign. This should pull the descending sheet closer to Saren and lift its artwork away from her foot / stance area.

Only the spritesheet origin changes. The target-ground shockwave stays on its prior target anchor and offset; the charge, dim, flash, 60-tick atlas playback, frame-16 start, frame-20 impact effects, frame-29 damage popup, scale, flip, alpha and gameplay remain unchanged.

The preview editor's visible slider defaults now match the preset. Actual MZ 1.8.0 visual confirmation is still required to judge the final relationship between Saren's stance, the descending cleave and ground contact.


## Shared Slot 3 Ultimate activation cue — v0.8.0

Every successful activation through zero-based slot index 2 (the universal Slot 3 / `skill2` Ultimate) automatically receives the `ultimate_activation` presentation. No Skill ID, Actor ID, Class, Attribute or Strategic Role is hard-coded. The shared cue starts after completed skill callback frame 1, which is the beginning of visible skill frame 2; this is early enough for short clips such as Rino's Arrow Rain and does not depend on a later damage-impact frame.

The current shared cue has two deliberately restrained parts:

| Component | Settings | Purpose |
|---|---|---|
| `sceneDim` | Black overlay, peak opacity 0.40; 84 ticks total; 12-tick fade-in, 12-tick hold and 60-tick fade-out | Smoothly darkens the battlefield, holds briefly, then restores normal brightness |
| `ultimatePulse` | Pale blue-white ring at the casting Actor, opacity 0.22; 22 ticks; 2-tick fade-in / 14-tick fade-out | Identifies which Actor activated the Ultimate |

The shared preset intentionally has no `screenFlash`; the full-screen white flash stays removed. The source pulse follows the activating Actor's current battlefield position. The shared preset is merged at runtime with an Actor's own Slot 3 VFX preset. Any skill-authored `sceneDim` component is replaced by the canonical shared fade, so no custom Slot 3 preset can silently use different fade timing or stack a second battlefield overlay. A custom `screenFlash` remains skill-authored and prevents a shared flash from being added; the shared preset itself has no full-screen flash. The source pulse is still added unless a custom pulse already exists. This preserves Saren's custom charge, downward cleave and target-ground shockwave while giving Rino's Arrow Rain and every other successful Slot 3 skill the same fade. A Slot 3 skill without its own VFX preset receives the shared cue by itself.

The renderer exposes `lastActivation.ultimateCuePresetId` and `lastActivation.cueApplied` through `CC_BattleVFX.diagnostics(SceneManager._scene)` so the runtime cue composition can be checked in MZ.

Current configured Slot 3 examples are Rino / Actor 1 / Arrow Rain (Skill 163) and Saren / Actor 2 / Sword of Phoenix (Skill 166). Future Actors automatically receive the same shared treatment when their skill is successfully activated in Slot 3. Slots 1 and 2 are not affected. No skill definitions, Mana, cooldown, targeting, damage timing, projectile release timing, Actor animation profile or plugin position changes are required.

The cue is presentation-only and remains in the existing VFX layer below damage popups. It is cleared through the same sequence lifecycle on completion, interruption, battle result and scene termination.

### v0.8.0 source validation boundary

JavaScript syntax, all three preset schemas, shared-cue event frame, Slot 3 detection, custom-preset merge logic, Saren duplicate-overlay removal, Arrow Rain Slot 3 mapping and editor syntax are source-checked. Actual RPG Maker MZ 1.8.0 testing must still confirm the cue is visually restrained, appears on both Rino and Saren, follows the source Actor, and does not alter any other skill or projectile behavior.


## Smooth overlay and activation performance hardening — v0.8.1

The shared Slot 3 battlefield dim now uses smoothstep easing rather than a linear alpha ramp. Its opacity remains 0.14 and its total duration remains 48 scene ticks; the fade-in is 12 ticks (about 0.20 seconds at 60 updates per second) and the fade-out is 24 ticks (about 0.40 seconds). The fade-out reaches zero on the final update before sprite removal, avoiding a small final-frame opacity pop. The source pulse uses the same eased envelope. The warm-white activation flash retains its low opacity and original four-tick duration.

Procedural textures are now created through lazy cached factories. When the preset JSON finishes loading, the engine identifies the procedural textures actually referenced by the loaded presets and builds those textures before the battle activation path. Unused textures are not created. In the current set, this avoids constructing the large 1080×720 Phoenix flame-wave canvas because no loaded preset selects that component. The Phoenix speed-line component also reuses a cached texture for a given output resolution rather than drawing and uploading a full-screen texture for every activation.

The animation-frame dispatcher now consumes and plays every pending event whose configured frame is less than or equal to the latest completed-frame callback. This prevents a frame callback that arrives late from permanently discarding intermediate visual events. Events remain one-shot and retain their configured order.

### Saren Slot 3 performance observations

Sword of Phoenix uses the preloaded 30-cell fire_cleave atlas at 2× scale for 60 scene ticks, alongside its source charge / starburst, a full-screen dim, a local source pulse, a target-ground shockwave, dust and eight small particles. This is a higher-overlap presentation than Saren's other skills and can stress fill-rate / sprite compositing on weaker hardware. The atlas itself is loaded and cached by the Actor Animation plugin; its initial alpha-bound scan and compact-atlas canvas draw are synchronous when the unique skill sheet is first requested, but the compact result remains cached for subsequent casts in the same quality generation. Therefore, repeated-cast stutter is not explained by repeated atlas compaction in the current source; actual MZ profiling is needed to isolate the cost of repeated rendering.

Skill 166's 125 px AoE applies damage once per valid affected enemy and creates one popup per affected target. A dense group can therefore add popup work at the impact frame; the popup plugin caps simultaneous entries at 24. Compare any reported hitch at activation, the cleave start, or the frame-29 damage event separately.

No damage, target, Mana, cooldown, actor animation, projectile, or Fire Slash preset values changed in v0.8.1. Actual RPG Maker MZ 1.8.0 Windows / Android frame-pacing and visual checks remain required.


## Constant-rate battlefield dim fade — v0.8.2

The shared Slot 3 `sceneDim` now uses a constant-rate linear fade-out rather than smoothstep. The previous smoothstep curve changed alpha most rapidly near the midpoint, which could still feel like a sudden brightness transition even after its duration was extended. The battlefield tint peak is reduced from 0.14 to 0.08. It fades in with smoothstep over 18 scene ticks, holds for 18 ticks, then decreases linearly to zero over 120 ticks (2.00 seconds). Its total lifetime is 156 scene ticks (about 2.60 seconds at 60 updates per second). The separate source pulse and warm-white flash retain their previous eased curves and timing.

The current `ultimate_activation.components.dim` preset is: `opacity=0.08`, `fadeInTicks=18`, `durationTicks=156`, `fadeOutTicks=120`. Slot 3 cue routing, Saren's custom cleave / shockwave, damage, target area, Mana and cooldown are unchanged.

Source validation covers the new alpha envelope, endpoint, preset schema and version match. Actual MZ 1.8.0 visual comfort testing remains pending; the renderer's source calculations do not substitute for inspecting the effect on the user's display.


## Shared cue flicker removal — v0.8.2 preset follow-up

The shared `ultimate_activation` preset no longer includes a full-screen `screenFlash` component. The four-tick, 0.12-opacity warm-white overlay was the likely source of the quick white flicker reported after the tint intensity was reduced. The shared cue now consists only of the low-contrast black scene dim and the caster-attached source pulse. This is a preset-only adjustment; `CC_BattleVFX.js` remains v0.8.2 and its reusable `screenFlash` renderer remains available for future skill-specific use. The current preset does not use that renderer.


## Symmetric smooth battlefield dim transition — v0.8.3

The shared `sceneDim` again uses `smoothStep01` for both halves of its opacity envelope. Fade-in of the black overlay gently darkens the battlefield; after the hold, its smooth fade-out gently restores normal brightness. The current preset uses peak opacity 0.16, fade-in 12 ticks, hold 12 ticks, fade-out 60 ticks, total duration 84 ticks. The shared full-screen white flash remains removed; the caster-attached pulse remains. No skill-specific effects, animation frames or gameplay values changed.


## Visible tint preset adjustment — v0.8.3

The current shared `ultimate_activation.components.dim` preset restores peak opacity to 0.14 so the battlefield tint is visible again. Timing returns to a 12-tick smooth fade-in, 12-tick hold and 60-tick smooth fade-out (1 second; 84 ticks total). The plugin renderer still uses the same smoothstep curve for both directions. The full-screen white flash remains absent. This changes preset data only; the plugin remains v0.8.3.


## Slightly darker shared tint — preset-only adjustment

The current `ultimate_activation.components.dim` peak opacity is 0.20 (up from 0.16) for a stronger, more visible darkening. The symmetric smoothstep fade-in / fade-out is unchanged: 12-tick fade-in, 12-tick hold and 60-tick fade-out. Total dim lifetime remains 84 ticks. The shared white flash remains removed and the plugin stays at v0.8.3.


## Tint opacity 0.20 — preset-only adjustment

The current shared `ultimate_activation.components.dim` opacity is 0.20. The smooth fade-in / fade-out curve and timing are unchanged: 12-tick fade-in, 12-tick hold and 60-tick fade-out (84 ticks total). The shared white flash remains removed. The plugin stays at v0.8.3.


## Tint opacity 0.30 — preset-only adjustment

At this intermediate revision, the shared `ultimate_activation.components.dim` opacity was 0.30, increased from 0.20. The symmetric smoothstep fade-in / fade-out remains unchanged: 12-tick fade-in, 12-tick hold and 60-tick fade-out (84 ticks total). The shared full-screen white flash remains removed. `CC_BattleVFX.js` remains v0.8.3; only `data/CC_BattleVFXPresets.json` changes. Actual MZ 1.8.0 visual comfort testing remains pending.


## Tint opacity 0.40 — preset-only adjustment

The current shared `ultimate_activation.components.dim` opacity is now 0.40, increased from 0.30 at the user's request. The symmetric smoothstep fade-in / fade-out remains unchanged: 12-tick fade-in, 12-tick hold and 60-tick fade-out (84 ticks total). The shared full-screen white flash remains removed. `CC_BattleVFX.js` remains v0.8.3; only `data/CC_BattleVFXPresets.json` changes. Actual MZ 1.8.0 visual comfort testing remains pending.


## Concentration spirit spiral — renderer v0.8.14

Rino's Concentration / Skill ID 162 references the data preset `rino_concentration_blessing`. The preset starts its one-shot component after completed Slot 2 animation frame 2. It uses the shared `buffRise` renderer, whose current v0.8.14 visual is a set of three translucent deep-crimson / scarlet / rose-red spirit wisps with pale-red inner highlights. Each wisp follows the source Actor's live battlefield position and travels from the lower-body area toward the head while weaving side-to-side around the Actor silhouette. The movement is a loose rising helix, not a fixed circular orbit.

The three starts are staggered by 0, 7 and 14 scene ticks. Each wisp has a 96-tick lifetime and rises approximately 248 px with 1.05 turns of lateral weave. The final wisp therefore extends the total one-shot window to 110 scene ticks (about 1.83 seconds from the first wisp). Twenty-four small red star motes rise between the wisps; their lifetimes are capped so they cannot outlast the one-shot presentation. The final wisps fade naturally, leaving no persistent aura after the skill cue.

This preset intentionally has no vertical light curtain, arrow, floor sigil, ground ring, ellipse, full-screen flash or scene dim. Gameplay remains separate: the ATK and Crit Rate buff durations do not control VFX lifetime. The 30-frame actor clip, Mana cost, cooldown, skill effects and all other skill presets are unchanged.

Source validation for v0.8.14 passes JavaScript syntax compilation and preset JSON parsing. The user confirmed that replacing the stale local v0.8.13 plugin with v0.8.14 resolved the reported version mismatch. Actual RPG Maker MZ 1.8.0 red-tone readability, visual placement, movement, interruption, overlap and cleanup testing remains pending. See `CHANGELOG_RINO_CONCENTRATION_BUFF_VFX_0.9.3.7.md` and `PLAYTEST_RINO_CONCENTRATION_BUFF_VFX_0.9.3.7.md`.


## Historical: Rino Arrow Rain visible wind charge — v0.8.16 (superseded by v0.9.3.11)

At v0.8.16, Rino's Arrow Rain / Skill ID 163 referenced the data preset `rino_arrow_rain_charge`. That bow-side charge / release presentation was later removed from the current Skill 163 assignment in checkpoint v0.9.3.11, because it looked too similar to Rino's Break Arrow. The remainder of this subsection documents the historical implementation only. The v0.8.16 `windGather` renderer draws a brighter, larger pale-cyan / white airflow ribbon with a distinct white-cyan core near the arrowhead and stronger inward-moving motes. The charge is attached to Rino's live source position, mirrors with her facing direction and does not create a floor ring. The renderer uses the managed charge-loop lifecycle and reads its opacity from the preset.

The charge starts after completed Slot 3 frame 1, stops after completed frame 10 and fades over 6 scene ticks. The existing `precisionBurst` renderer is reused for a brighter compact cyan-white bow-side flare after completed frame 11, aligned with the first Arrow Rain release wave. The shared `ultimate_activation` cue is also composed onto this preset automatically.

The one-shot charge is presentation-only. The actor clip remains 30 frames at 20 FPS and Arrow Rain continues to release 3 / 3 / 4 arrows after completed frames 11 / 12 / 13. The separate `CC_ArrowProjectile.js` v0.3.23 update adds a 0.16-second airflow trail to Arrow Rain projectiles while they follow their existing curved flight. The trail is removed at touchdown and is not retained under grounded misses.

JavaScript syntax, preset JSON parsing, Skill ID 163 linkage and shared Slot 3 cue routing are source-checked. Actual RPG Maker MZ 1.8.0 charge visibility, fade transition, Saren regression, ten-arrow trail overlap, touchdown cleanup, interruption and performance testing remains pending. See `CHANGELOG_RINO_ARROW_RAIN_CHARGE_TRAIL_0.9.3.9.md` and `PLAYTEST_RINO_ARROW_RAIN_CHARGE_TRAIL_0.9.3.9.md`.


## Persistent wind-gather event validator fix — v0.8.17

The validator now uses a shared `PERSISTENT_GATHER_TYPES` allow-list containing `flameGather`, `windGather` and `precisionGather` for both event rules.

- `start` and `stop` are valid for all three persistent gather component types.
- `play` remains invalid for persistent gather types; they must use their managed start / stop lifecycle.
- The event runner already had a dedicated `startWindGather` handler. The existing stop routine stops a loop by component ID, independent of its specific gather type.

Before v0.8.17, the `rino_arrow_rain_charge` preset failed validation at its frame-1 `start` event. Preset installation is all-or-nothing, so the loader rejected the entire `CC_BattleVFXPresets.json` library and kept `presetState` out of `ready`. As a result, Saren's `saren_sword_of_phoenix`, other custom VFX presets and `ultimate_activation` were all unavailable too. The actor's underlying skill animation clip / frame callbacks were not changed by this validator failure.

The v0.8.17 correction is validator-only. Existing preset records, visual tuning, Actor Animation profiles, projectile code, skill definitions and combat values remain unchanged. Source syntax and exact-source validation of every preset pass. The user confirmed the restored Rino / Saren skill effects in MZ 1.8.0 on 2026-12-27; see the v0.9.3.10 playtest record. Detailed interruption / cleanup and performance checks remain separate.


## Current Arrow Rain area-volley presentation — v0.9.3.11

The current Skill 163 presentation takes its visual direction from Path of Exile's Rain of Arrows: translucent enemy-side impact zones are marked first, followed by a staggered volley of arrows descending into those areas. This uses the project's already-existing impact markers and real projectiles rather than layering another bow-side charge over Rino.

- Removed `presentation.vfxPreset: "rino_arrow_rain_charge"` from Skill 163 while retaining `presentation.actionCue: "skill"`.
- Removed the now-unused `rino_arrow_rain_charge` record from `CC_BattleVFXPresets.json`; the remaining five reusable presets are retained.
- No custom bow-side `windGather` charge or frame-11 `precisionBurst` bow flare plays for Arrow Rain.
- The existing orange scatter circles remain attached to valid assigned enemies and clipped to the enemy battlefield. They are the marked impact zones for the volley.
- The ten real projectiles still release 3 / 3 / 4 after completed animation frames 11 / 12 / 13, follow their existing natural arcs, retain the pale-cyan 0.16-second airborne trail, and preserve hit / miss cleanup.
- Because Slot 3 receives the shared cue even when no skill-specific preset is assigned, `ultimate_activation` still supplies the common 0.40 battlefield dim and caster pulse to Arrow Rain. No change to the shared cue or Saren's custom preset is required.
- Break Arrow's red precision charge, Concentration's red spirit wisps, Saren's effects, projectile logic, targeting, damage, Mana and cooldown values are unchanged.

Source checks confirm Skill 163 has no custom preset reference, the removed preset is absent, the five remaining presets validate, and the Slot 3 no-custom-preset fallback still selects `ultimate_activation`. The user confirmed on 2026-12-27 that the revised presentation works in RPG Maker MZ 1.8.0. Detailed diagnostic, interruption / cleanup and broader regression checks remain open.
