# Shared Battle VFX Engine v1

**Date:** 2026-12-23  
**Branch:** feature/rpgmaker-class-role-integration  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Source implementation candidate; MZ visual playtest pending

## Refactor

Replaced the Actor-specific CC_SarenFireSlashVFX.js prototype with one shared renderer:

- CC_BattleVFX.js v0.2.3, optional plugin #20.
- data/CC_BattleVFXPresets.json, preset schema v1.
- Skill ID 164 / Fire Slash references fiery_slash through presentation.vfxPreset.
- The old Saren-specific plugin file was removed from the active branch.

The shared engine has no Actor ID, Skill ID, class-name or character-specific condition. Its reusable renderers currently support a source-attached flame gather, a tall semicircular fiery crescent, and a flattened target-ground burst with sparks / dust.

## Frame event integration

- CC_ActorAnimation.js v0.9.1.12 emits generic completed attack / skill frames through onActorAnimationFrame.
- The old selective onActorAnimationFrameComplete events remain unchanged for normal attack frame 20, Break Arrow frame 15 and Arrow Rain frames 11 / 12 / 13.
- CC_BattleSkillDefinitions.js v0.2.7 validates optional presentation.vfxPreset identifiers.
- CC_ActorSkillExecution.js already carries the definition's presentation object in the resolved Actor-owned skill config; no executor change was needed.

## Fiery Slash preset

Skill 164 now references fiery_slash:

- Frame 8: start the charge and ember loop.
- Frame 24: stop the charge and play the slash arc.
- Frame 26: play the ground-impact flare, sparks and dust.

Component positions, sizes, particle count and lifetimes are editable in JSON. Renderer lifetime and particles use scene update ticks; trigger times use actual completed animation frames.

## Preserved behavior

No changes to Actor atlases, animation frames / FPS, targeting, damage formula, damage timing, buff, Mana, cooldown, Skill Chain, Leader Skill or projectile behavior. No per-skill JavaScript plugin or additional PNG asset is required.

## Validation

- CC_BattleVFX.js, CC_ActorAnimation.js, and CC_BattleSkillDefinitions.js syntax compilation: PASS.
- CC_BattleSkillDefinitions.json and CC_BattleVFXPresets.json parsing: PASS.
- Shared-engine mock scene harness: PASS (9/9), including frame gating, component lifecycle, particles, effect cleanup, failed target and scene termination.
- Actual RPG Maker MZ 1.8.0 visual / regression playtest: PENDING.

See [specification](BATTLE_VFX_ENGINE_V1.md), [playtest checklist](PLAYTEST_BATTLE_VFX_ENGINE_V1.md) and [installation instructions](INSTALL.md).

## Visual refinement

- Updated the shared slash texture from a shallow curved streak to a tall semicircular fire crescent.
- Added an orange outer flame body, bright gold-white inner edge and outward flame tongues.
- Increased Fire Slash arc height and display duration through preset data.
- Kept frame events (8 / 24 / 26), charge gather, target selection and gameplay unchanged.
- Source validation is pending final check; MZ visual playtest remains pending.


## Standalone browser previewer

- Added `tools/vfx-preview/index.html`, a no-build browser preview for the current Fire Slash preset.
- Reads the project's live VFX preset JSON; includes playback, replay, frame stepping / scrubbing, and width / height / intensity / vertical-position controls.
- Preview uses Canvas and is not pixel-identical to the MZ PIXI renderer. GitHub Pages must be enabled for a hosted URL; otherwise serve the project folder locally over HTTP.
- RPG Maker MZ visual playtest remains required.


## Activation wrapper hardening — v0.2.2

- Removed the sequence-creation requirement that the Actor Animation state already be `skill` immediately after the outer `activateSkill` wrapper returns. The successful activation's zero-based slot is now authoritative.
- Completed animation-frame callbacks still control the configured event frames; actor animation timing, gameplay and skill execution are unchanged.
- Added `lastActivation` and `lastAnimationFrame` to runtime diagnostics, including explicit sequence-creation outcome and target / coordinate checks.
- Validation: JavaScript syntax compilation PASS. A focused mock-scene regression PASS confirms a successful Skill 164 activation creates a sequence even when `_ccActorAnimation` is not yet present at the outer wrapper return; completed frames 8 / 24 / 26 are received, and frame 8 creates the charge texture. Actual RPG Maker MZ 1.8.0 retest is pending; the previous user report had `activeSequenceCount: 0` and `textureReady: false` after the skill was used.


## Skill-definition metadata fallback — v0.2.3

- Runtime diagnostics identified that successful Saren Fire Slash activation could reach the VFX hook with Skill ID 164 but without `config.presentation.vfxPreset`; the hook therefore recorded `no-preset` despite the validated skill definition containing `fiery_slash`.
- The renderer now falls back to `CC_BattleSkillDefinitions.getDefinition(skillId).presentation` when the runtime config does not carry a VFX preset. Diagnostics report `presentationSource: "tactical-definition"` for this path.
- The target is re-resolved after successful activation when the pre-activation wrapper could not see it, accommodating queued / focus target selection.
- Validation: JavaScript syntax PASS; focused mock-scene regression PASS with a legacy runtime config containing Skill ID 164 but no presentation object, and a target only becoming visible after successful activation. The preset resolved, a sequence was created, the charge texture was created on frame 8, and frame 24 / 26 callbacks were received.
- Actual RPG Maker MZ 1.8.0 retest remains pending.


## Directional flame-sweep slash — v0.2.4

- Replaced the static upright crescent with a horizontally travelling flame ribbon that sweeps from the Actor's rear side toward the target, with a slight downward angle.
- Rebuilt the slash texture as a tapered, curved orange / gold / white streak with short upward flame tongues.
- Added repeated flame-particle emission near the leading edge. Particles drift backward and upward to form a short trailing ember path.
- Added validated preset controls for sweep angle, sweep distance, trail emission interval, particle scale and particle lifetime.
- Preserved event timing (charge frame 8; slash frame 24; impact frame 26), skill gameplay, targeting, Mana, cooldown and Actor Animation clips.
- JavaScript syntax and preset JSON validation: PASS. Actual RPG Maker MZ 1.8.0 visual playtest is pending.


## Fire Slash side-view timing correction — preset timeline

- Synchronized the Fire Slash VFX with Saren's existing `actor_02_skill0` sword animation: the forward sword cut is visible on frames 16–19; the fire sweep begins with visible frame 17.
- Moved the charge stop and slash play events from completed callback 24 to completed callback 16. The callback runs before the next visible animation frame is applied, so callback 16 aligns the effect with visible frame 17.
- Extended the directional flame sweep from 21 to 30 scene ticks. At the 20-FPS Actor clip rate, this spans ten visible frames (17–26) and retains its leading-edge flame particles / trailing embers.
- Kept the ground-impact event on completed callback 26, so it appears as visible frame 27 begins.
- The Actor Animation sprite sheet / sword artwork, skill gameplay, damage, targeting, Mana and cooldown are unchanged. Only preset timing and browser-preview frame mapping were adjusted.
- Validation: preset JSON parsing and preview JavaScript syntax PASS. Actual RPG Maker MZ 1.8.0 visual verification is pending.


## Crescent slash and no-impact correction — v0.2.5

- Reworked the procedural slash texture into a clean, thin, pointed crescent matching the user's side-view reference image.
- Removed the thick flame ribbon and separate flame tongues; small fire motes now provide the flame treatment around the crescent.
- Kept the directional left-to-right sweep with a slight downward angle and the existing particle trail emission through visible frames 17–26.
- Removed the ground-impact event and impact component from the `fiery_slash` preset. No ground burst, explosion or dust effect follows the slash.
- Preserved the existing charge start / fade timing, sword animation, damage, target, Mana and cooldown.
- Validation: JavaScript syntax, preview script syntax and preset JSON parsing PASS. Actual RPG Maker MZ 1.8.0 visual retest is pending.


## PIXI opacity and crescent readability correction — v0.2.6

- Corrected every PIXI Sprite.alpha lifecycle assignment to the normalized 0–1 range by converting the existing 8-bit opacity values through / 255. Charge fade, slash envelope, particles, ground-burst support and dust fade now use their intended full lifetimes instead of remaining effectively opaque until the last update.
- Reworked the slash silhouette into a more strongly bowed, pointed crescent with a fine bright outer edge and a restrained inner filament. It remains a narrow crescent, not a thick flame ribbon.
- Increased the preset's vertical scale from 0.72 to 0.82 and ember scale from 0.13 to 0.17; retained the directional 10-degree downward sweep, 30-tick duration and visible frames 17–26.
- Kept the fiery_slash preset free of ground impact, explosion and dust events. Generic groundBurst support remains available for other future presets.
- Updated the Canvas preview and current playtest instructions to reflect the corrected renderer and no-impact timeline.
- Source validation: JavaScript syntax, preview JavaScript syntax, preset JSON parsing and focused assertions for normalized alpha values / preset timing PASS. Actual RPG Maker MZ 1.8.0 visual retest is pending.


## Near-vertical front slash orientation — v0.2.7

- Corrected the Fire Slash orientation: the v0.2.6 renderer used a 420×220 horizontal texture and only applied a small travel-angle rotation, so the crescent naturally read as horizontal.
- Replaced it with a 220×420 near-vertical pointed crescent. Its convex edge faces the selected target, like a front-facing sword cut.
- Kept forward movement independent: the upright crescent still travels horizontally from Saren toward the selected target, leaning only 8 degrees from vertical.
- Updated the browser preview and playtest checklist to show / verify the vertical slash orientation.
- Preserved the v0.2.6 normalized PIXI alpha correction, charge timing, visible frames 17–26, particles, no-impact ending, gameplay and plugin order.
- Source syntax, preview syntax, preset JSON and orientation assertions PASS; actual RPG Maker MZ 1.8.0 visual retest is pending.


## Upper and lower crescent tip curvature — v0.2.8

- Split the near-vertical crescent's outer and inner contours into upper and lower Bézier sections.
- Added a subtle inward hook to both pointed tips so the top and bottom bend more naturally into the arc; kept the middle narrow rather than turning it into a broad flame ribbon.
- Mirrored the exact silhouette in the browser Canvas preview.
- Preserved horizontal forward travel, the 8-degree lean, target-facing convex side, frame 17–26 appearance, normalized opacity, fire motes, no-impact ending, damage, target, Mana and cooldown behavior.
- Validation covers source / preview syntax, shape-path presence and preset JSON consistency. Actual RPG Maker MZ 1.8.0 visual retest is pending.


## Live crescent tuning controls — v0.2.9

- Added validated `upperTipBend` and `lowerTipBend` preset values (0–1) to the shared slash renderer.
- Increased the default Fire Slash bend slightly and exposed independent upper / lower tip sliders in the browser preview.
- The preview updates the crescent in real time and offers copyable bend values plus a downloadable full preset JSON for use in MZ.
- Preserved frame timing, horizontal forward travel, 8-degree lean, particle trail, fade behavior, no-impact ending and all gameplay behavior.
- Validation: plugin / preview JavaScript syntax, preset JSON parsing, slider-to-renderer mapping, default bend values and no-impact timing assertions PASS. Actual RPG Maker MZ 1.8.0 visual retest remains required.


## Closer crescent tips and spacing control — v0.3.0

- Added the validated `tipClosure` preset value (0–0.8), moving both pointed endpoints inward equally and reducing the opening gap.
- Defaulted Fire Slash to 0.45 closure while preserving 0.80 upper / lower bend values.
- Exposed a live tip-spacing slider in the browser visual editor; copied settings and downloaded preset JSON now include tipClosure.
- The shared renderer generates / caches slash textures using upper bend, lower bend and tip closure together.
- Preserved frame timing, forward travel, 8-degree lean, fire motes, opacity fades, no-impact ending and all gameplay behavior.
- Validation: plugin / preview syntax, preset JSON, shape parameter mapping and event timeline PASS; actual RPG Maker MZ 1.8.0 visual retest pending.


## Local preset loading fallback — preview maintenance

- Added a file input so the preview can read a user-selected `CC_BattleVFXPresets.json` from the actual RPG Maker project, even when automatic relative fetch fails or the preview is opened through `file://`.
- Automatic fetch failure now gives an actionable prompt instead of leaving the user without a tuning path.
- Preset validation checks schema v1, preset set ID, selected preset and slash component before activating the visual editor.
- Kept the browser sliders, tuned JSON export, game plugin, preset schema, animation timing, and all battle behavior unchanged.


## Actor-anchored left-to-right crescent and expanded tuning — v0.3.1

- Reworked Fire Slash from a source-to-target travelling effect into an actor-anchored stance slash. The crescent is positioned relative to the ally's battlefield root and follows that ally during the effect; it does not fly toward the enemy.
- Added a left-to-right reveal mask. The stationary crescent is uncovered from its screen-left edge to its screen-right edge over the configured duration.
- Changed the preset anchor to `source`; target distance no longer controls slash location or width.
- Added exported preset controls for horizontal / vertical stance offset, slash width / height, angle, opacity, reveal duration, glow intensity, ember size, ember frequency and ember opacity. Existing independent tip bends and tip closure remain.
- Added reveal-mask cleanup on normal completion, battle result, animation interruption and scene cleanup. Fire motes emit along the advancing reveal edge and drift backward / upward.
- Kept skill damage, targeting, Mana, cooldown, sword animation timing, skill-frame callbacks and the no-ground-impact ending unchanged.
- Post-commit static checks: runtime plugin JavaScript syntax PASS; browser preview JavaScript syntax PASS; preset JSON parse PASS; preview element references and slider-to-preset export mapping PASS. Actual RPG Maker MZ 1.8.0 visual validation is still required.


## Browser preview preset-loader hardening — 2026-12-23

- The preview first attempts the project-relative `data/CC_BattleVFXPresets.json` path and then falls back to the active branch's `raw.githubusercontent.com` preset URL.
- Added a **Load latest preset from GitHub** action and a direct raw-JSON link for manual recovery.
- Local-file loading now checks the selected content before parsing. HTML pages (including GitHub `blob` pages saved with a `.json` extension) are rejected with an explanation that identifies the HTML-versus-JSON mismatch.
- Handles a UTF-8 BOM before JSON parsing. Invalid preset schema still receives the existing schema validation.
- This changes only the standalone browser preview and its preset-loading guidance; the RPG Maker plugin, preset content, Fire Slash presentation and combat behavior are unchanged.
- Validation: preview script syntax PASS; current preset JSON / schema parsing PASS; HTML-page rejection PASS; UTF-8 BOM parsing PASS; preview DOM-reference check PASS; raw GitHub endpoint confirmed to return JSON. Actual browser-host verification remains pending.


## Preview crescent clipping and compact controls — 2026-12-23

- Corrected the Canvas preview's texture origin to match the runtime PIXI sprite's centered anchor (0.5, 0.5). The former top-left-based drawing origin was inconsistent with the center-based reveal rectangle and particle coordinates, so the visible crescent was partly outside the clip.
- The reveal clip now spans the centered texture bounds from left to right and can uncover the entire crescent.
- Reorganized tuning controls into two side-by-side columns on desktop. Preset selectors, file loading, notes, buttons and JSON output retain full width; narrow screens fall back to one column.
- This is a browser-preview alignment / layout correction only. `CC_BattleVFX.js`, preset values, animation timing and combat behavior are unchanged.
- Validation: preview syntax, parser and UI element checks pass; centered texture / clip coordinate geometry is statically verified. Actual browser render comparison remains pending.


## Shoulder-to-right sword sweep — v0.3.2

- Replaced the vertical crescent with a tapered diagonal sword trail. Its start point is positioned behind the ally's left shoulder; its curved path sweeps down across the ally's front and ends at the right/front side.
- The reveal mask now follows the slash from the ally's rear side toward the front. For an Actor facing left, the texture and reveal direction mirror together so the stroke still advances from rear to front.
- Fire motes emit at the advancing end of the curved stroke and drift back along the swing path.
- Updated the browser preview to use the same 360×280 path, curve controls, centered origin and shoulder-to-right stance. The editor retains width / height, stance, angle, arc, opacity, duration, glow and ember sliders.
- Preset defaults now use `offsetY: -15` and `sweepAngleDeg: 0`; all other Fire Slash gameplay data and frame timing remain unchanged (charge after completed frame 8; slash after completed frame 16 / visible frames 17–26).
- The effect remains attached to the ally and never flies toward the target. No impact burst or ground effect is added.
- Validation: plugin JavaScript syntax PASS; preview JavaScript syntax PASS; preset JSON parse / schema PASS; 360×280 path dimensions and directional rear-to-front mask checks PASS; curved particle-path and editor-to-preset mapping checks PASS; version / installation / playtest docs synchronized. Actual RPG Maker MZ 1.8.0 visual testing remains pending.


## Uploaded Fire Slash spritesheet renderer — v0.4.0

- Added the shared `spriteSheet` component type with an allow-listed `fire_slash` asset mapping to `img/skill-effects/fire_slash.png`.
- The uploaded transparent PNG is 3072×1536, laid out as 6 columns × 3 rows of 512×512 cells (18 frames).
- The engine preloads the Bitmap when the preset library is installed, then creates one native RPG Maker `Sprite` and changes its crop through `setFrame`; the source Bitmap is shared across all skill instances.
- Fire Slash uses all 18 cells in row-major order over 30 scene ticks (0.5 seconds), covering visible skill frames 17–26. Its existing charge still starts after completed callback 8 and stops after completed callback 16; the spritesheet starts after completed callback 16, when visible frame 17 begins.
- The sprite follows the ally's battlefield position and mirrors to match facing. The sheet contains its own slash progression and breakup particles, so no procedural slash mask or second ember emitter is added.
- Added sprite-sheet readiness / error / dimensions to runtime diagnostics. A missing, failed or mismatched asset skips that VFX instance without changing combat execution.
- Updated the browser preview to load and crop the same 6×3 PNG atlas and retained responsive two-column controls. The preview slider set now controls scale, stance offsets, rotation, opacity and duration.
- Fire Slash damage, targeting, buff, Mana, cooldown, actor animation frames, popup layering and the no-ground-impact behavior are unchanged.
- Validation: plugin syntax PASS; preview syntax / DOM references PASS; preset schema PASS; PNG signature / transparency / 3072×1536 dimensions PASS; 18 atlas cells mapped and visited across 30 ticks PASS; eight concurrent VFX instances (the engine sequence cap) share one Bitmap load and keep independent playback counters in the focused source harness; cleanup / diagnostics PASS; documentation synchronization PASS. Actual RPG Maker MZ 1.8.0 visual and simultaneous-effect testing remains pending.


## Fire Slash position / scale test preset — 2026-12-23

- Applied the requested test values to `fiery_slash.components.slash`: asset `fire_slash`, scaleX 0.80, scaleY 0.50, offsetX +100px, offsetY −60px, rotation +15°, opacity 1.0, durationTicks 30.
- Kept the existing frame events: charge starts after completed callback 8; charge stops and the sheet starts after completed callback 16. All 18 atlas cells still play over 30 scene ticks.
- Source harness verified right-facing transform: origin (sourceX + 100, sourceY − 60), scale (+0.80, 0.50), rotation +15°. Left-facing transform mirrors horizontal position and scale and uses −15° rotation.
- Both facing directions visited all 18 cells and cleaned up correctly. The source preset loads one shared Bitmap.
- Fixed the invalid-sheet-dimension diagnostic to reference the configured asset ID safely; bumped the shared renderer to v0.4.1.
- This is a source-level transform / timing test. Final visual size, sword alignment and look in RPG Maker MZ 1.8.0 remain pending user playtest.


## Approved Fire Slash baseline — 2026-12-23

- The user reviewed and approved the Fire Slash spritesheet settings as “perfect”.
- Approved `fiery_slash.components.slash` values: `asset: fire_slash`, `scaleX: 0.80`, `scaleY: 0.50`, `offsetX: 100`, `offsetY: -60`, `sweepAngleDeg: 15`, `opacity: 1.0`, `durationTicks: 30`.
- These values are now the documented baseline; do not alter them unless requested.
- This documentation-only sync does not modify `CC_BattleVFX.js` v0.4.1 or `CC_BattleVFXPresets.json`.
- Focused source harness verified both facing directions, all 18 cells, one shared Bitmap load and cleanup. Broader MZ 1.8.0 regression / Android device stress testing remains a separate validation task.


## v0.5.1 — Reference-matched Sword of Phoenix VFX

- Added five reusable procedural renderers to the shared engine: golden charge orb, expanding starburst, scene dim overlay, broad diagonal flame slash with dark debris, and a brief warm-white impact flash.
- Added component validation and bounded timing / scale / debris controls. All new renderers are data-selected; no Actor ID, Skill ID, class-name condition or actor-specific plugin was added.
- Added the `saren_sword_of_phoenix` preset while preserving the existing `fiery_slash` preset unchanged.
- Aligned events to Saren's existing 30-frame, 20-FPS `skill2` clip: callbacks 3 / 9 / 14 / 16 / 27 for charge / burst / dim / slash / flash, respectively.
- Corrected the charge, slash, dim and flash fade envelopes so their configured fade-out runs during the final configured ticks rather than remaining opaque until sprite removal.
- Procedural textures are generated at runtime; no new image asset is required. The VFX layer remains non-interactive and below damage popups.
- Validation: JavaScript syntax and preset JSON parsing PASS. The mock-scene lifecycle harness created all five Phoenix renderers on their configured callbacks, emitted 23 bounded debris / ember particles, confirmed normalized PIXI alpha values and cleaned the sequence after completion. Actual RPG Maker MZ 1.8.0 visual / Android performance testing remains required.


## v0.6.0 — Corrected Sword of Phoenix composition from supplied keyframes

- Replaced the compact, sword-shaped slash graphic with a screen-scale triangular flame wave: bright lemon-yellow interior, thick orange flame boundary, irregular tongues and a lower-left to upper-right rise.
- Reworked the charge into a compact white-gold orb with short sparks; retained the jagged white-yellow starburst stage.
- Added late black speed lines before the near-white impact flash.
- Repositioned the wave with a top-left source anchor; it now expands continuously from 18% to full scale over its first 18 scene ticks, then holds and fades.
- Expanded the validated vertical offset range to support the tall source-relative wave.
- Increased debris coverage across the diagonal attack; fragments are staggered, larger, use normal blending and fall under gravity. Ember particles remain additive.
- Corrected event callbacks to 3 / 9 / 13 / 15 / 25 / 26, which align to visible frames 4 / 10 / 14 / 16 / 26 / 27. Skill 166 damage / popup stays on visible frame 29 (callback 28).
- Preserved Fire Slash / `fiery_slash` and all Skill 166 gameplay values.
- Source validation: JavaScript syntax and JSON parsing PASS. The mock-scene harness created all six visual components, 24 delayed debris fragments plus eight embers, verified continuous wave growth, normalized alpha and sequence cleanup. Actual RPG Maker MZ 1.8.0 visual / Android performance testing remains required.

## v0.7.0 — Uploaded downward cleave and ground shockwave

- Added the uploaded fire_cleave spritesheet to the shared allow-list at img/skill-effects/fire_cleave.png: 1152×960 pixels, 6×5 cells, 30 frames, 192×192 per cell.
- Generalized the shared spriteSheet component to support source, target and between anchors. Existing Fire Slash remains source-anchored and retains its approved asset, 6×3 atlas, offsets, scale, rotation and 30-tick duration.
- Replaced Sword of Phoenix's selected rising phoenixFlameWave / late phoenixSpeedLines events with a target-anchored fire_cleave animation beginning on visible skill frame 16.
- Added the reusable groundBurst component as a flattened horizontal shockwave, with dust and bounded impact particles, on visible frame 20. The near-white impact flash moved to the same event.
- Preserved the gold orb / starburst / battlefield dim sequence and Skill 166's frame-29 damage / popup, target AoE, formula, Mana and cooldown.
- Source validation: JavaScript syntax, preset JSON parsing / schema, asset path / dimensions, source and target anchor code paths, event ordering and unchanged Fire Slash preset values PASS. Actual MZ 1.8.0 visual placement / timing / facing / performance test remains pending.

## v0.7.1 — Sword of Phoenix cleave visibility tuning

- Added optional generic spriteSheet config properties: boolean flipX and bounded alphaBoost (0.8–1.1). Invalid flipX values are rejected during preset validation.
- Applied flipX=true to Sword of Phoenix's fire_cleave sheet while preserving automatic facing-direction handling.
- Increased cleave scale from 1.8×1.8 to 2.0×2.0 (approximately 11% larger).
- Set alphaBoost to 1.05, lifting peak renderer alpha from 244/255 to 1.0 while retaining the existing entrance / exit fade envelopes.
- Fire Slash and other existing spritesheets remain unchanged by default.
- Source validation: plugin syntax, JSON / schema, flipX type and scale / alpha bounds, initial and per-update horizontal flip, target follow, and peak alpha clamp PASS. Actual MZ 1.8.0 visual check remains pending.


## 2026-12-24 — Sword of Phoenix cleave position follow-up

- Changed only `saren_sword_of_phoenix.components.cleave.offsetX` from −10 px to −35 px. Because the renderer multiplies the offset by Saren's facing direction, this shifts the target-anchored sheet approximately 25 px back toward Saren for either facing direction.
- Kept `offsetY=-35`, target anchoring, 2.0× scale, `flipX=true`, `alphaBoost=1.05`, 60-tick playback, frame-16 start, frame-20 shockwave / warm-white flash and frame-29 damage popup unchanged.
- The ground shockwave remains target-ground anchored; only the cleave atlas moves. Fire Slash and all Skill 166 gameplay values are unchanged.
- No renderer code change was required; `CC_BattleVFX.js` remains v0.7.1. Updated the live editor's fallback slider default to −35 px; it also reads the value from the preset JSON.
- Existing overlays confirmed: black scene dim (`0x000000`, 0.70 opacity) and warm-white screen flash (`0xfff4d8`, 0.92 opacity). These are full-screen PIXI sprites, not native MZ screen-flash / battler-tint calls. The spritesheet itself is not tinted.
- Validation: JSON parse / values, HTML script syntax and editor default / preset-loading paths checked. Final positioning and perceived brightness still require the actual RPG Maker MZ 1.8.0 playtest.


## 2026-12-24 — Sword of Phoenix cleave moved closer and upward

- Updated only `saren_sword_of_phoenix.components.cleave` position from offsetX / offsetY −35 / −35 px to −60 / −55 px.
- The sheet is now a further 25 px toward Saren and 20 px higher than the prior setting. Horizontal movement follows Saren's facing-relative direction.
- Kept the target anchor, separate target-ground shockwave, 2.0× scale, horizontal flip, alpha boost, 60-tick duration, animation events, flash / dim, frame-29 damage and Skill 166 gameplay unchanged.
- Synced the live editor's slider defaults and updated the engine / Saren / playtest / version documentation.
- Source checks: JSON and editor script syntax PASS; actual MZ 1.8.0 visual / left-right facing playtest remains pending.


## v0.8.0 — Shared restrained Slot 3 Ultimate activation cue

- Added a generic `ultimatePulse` source-attached ring renderer.
- Every successful activation in zero-based slot index 2 (Slot 3 / `skill2`) now automatically receives the shared `ultimate_activation` cue, beginning after completed callback frame 1 (visible skill frame 2).
- The shared cue uses a soft pale source ring (0.22 opacity / 22 ticks), a low-opacity black battlefield overlay (0.14 / 48 ticks) and a brief warm-white flash (0.12 / 4 ticks). It is intentionally much less intense than the previous Saren-specific screen overlays.
- The shared cue merges with an Actor's own Slot 3 preset. Existing custom `sceneDim` / `screenFlash` components are not duplicated; the source pulse is still added. Skills without a custom VFX preset receive the shared cue alone.
- Removed the old strong `dim` and `flash` from Saren's custom preset; retained his charge, starburst, cleave and target-ground shockwave. Fire Slash / Slot 1 and Slot 2 are not changed.
- Updated the browser preview and installation / engine / Saren / playtest documentation. No skill data, Actor animation profile, gameplay values or plugin positions changed.
- Source validation: plugin syntax, all preset schemas, shared cue event frame, Slot 3 detection / merge routing and editor syntax PASS. Actual RPG Maker MZ 1.8.0 visual / multi-Actor testing remains pending.
