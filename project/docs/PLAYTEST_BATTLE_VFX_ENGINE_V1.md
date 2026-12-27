# Shared Battle VFX Engine v1 — RPG Maker MZ 1.8.0 Playtest

**Status:** Fire Slash transform settings approved by the user; broader regression / device checks pending  
**Branch:** feature/rpgmaker-class-role-integration  
**Plugin:** CC_BattleVFX.js v0.8.3 (#20)  
**Preset data:** data/CC_BattleVFXPresets.json
**Source validation:** v0.8.3 JavaScript syntax / structural checks, symmetric smooth dim alpha envelope, preset schema / timing values, texture dependency preloading, speed-line cache path and overdue event dispatch checks PASS. Actual RPG Maker MZ 1.8.0 visual / frame-pacing playtest remains pending.
**User acceptance:** The user approved the exact Fire Slash transform values above as “perfect” on 2026-12-23. Keep them as the baseline. This approval does not mark broader regression or device-concurrency checks complete.

## Install / loader checks

- [ ] Enable CC_BattleVFX.js at #20 immediately after CC_LeaderSkill.js (#19).
- [ ] Copy data/CC_BattleVFXPresets.json into the deployed project's data folder.
- [ ] Copy img/skill-effects/fire_slash.png and img/skill-effects/fire_cleave.png into the deployed project's matching img/skill-effects/ folder.
- [ ] Disable / remove the old CC_SarenFireSlashVFX.js prototype; do not load both.
- [ ] Use CC_ActorAnimation.js v0.9.1.12 and CC_BattleSkillDefinitions.js v0.2.7.
- [ ] Battle starts without preset-load, skill-definition, VFX or PIXI errors.
- [ ] CC_BattleVFX.diagnostics() reports installed: true, presetState: ready, and includes fiery_slash.
- [ ] Diagnostics show spriteSheets[fire_slash] ready=true, error=false, width=3072 and height=1536.
- [ ] Diagnostics show spriteSheets[fire_cleave] ready=true, error=false, width=1152 and height=960.

## Current Fire Slash visual checks — v0.4.1

- [ ] Saren / Skill 164 / Slot 1 starts the charge after completed skill frame 8 and stops it after completed frame 16.
- [ ] The charge remains behind Saren and does not obscure the Actor atlas.
- [ ] The sprite-sheet animation starts after completed callback 16, at the beginning of visible skill frame 17.
- [ ] All 18 cells play in row-major order across 30 scene ticks, covering visible skill frames 17–26 (the ten-frame Fire Slash window).
- [ ] The opening cells begin as the small slash mark, the main arc builds across the middle of the animation, and the closing cells break up into the small remaining flame fragments authored in the sheet.
- [ ] The spritesheet stays attached to Saren's battlefield root, uses the configured stance offset, and mirrors when Saren faces the opposite direction.
- [x] User-approved baseline: scaleX 0.80, scaleY 0.50, offsetX +100px, offsetY −60px, rotation +15°, opacity 100%, duration 30 ticks.
- [ ] The spritesheet is not covered by a procedural crescent, PIXI reveal mask or second fire-mote emitter; its own animation already contains the authored breakup.
- [ ] VFX remain above units but below damage popups and top UI.
- [ ] The sprite and charge are cleaned up after normal completion, interruption, battle result and scene termination.

## Generic / negative checks

- [ ] A successful skill with no presentation.vfxPreset creates no VFX.
- [ ] A skill with an unknown preset ID reports a diagnostic warning and does not interrupt gameplay.
- [ ] A non-self skill with no valid target creates no VFX.
- [ ] The engine does not require Actor ID or Skill ID hardcoding; only the skill data reference selects the preset.
- [ ] Other Actors / skills do not receive Fire Slash visuals unless their definitions reference fiery_slash.
- [ ] Presets can be duplicated / tuned in JSON without adding another plugin.

## Regression checks

- [ ] Saren's existing 30-frame Slot 1 actor animation, facing and ground pivot remain unchanged.
- [ ] Fire Slash damage, target, buff, Mana and cooldown remain unchanged.
- [ ] Rino basic arrows, Break Arrow frame-15 release and Arrow Rain frame 11 / 12 / 13 releases remain unchanged.
- [ ] Normal-attack frame-20 arrow release remains unchanged.
- [ ] Skill queue, Leader Skill HUD, buff indicators, damage popups and battle-result behavior remain unchanged.

Record deployed plugin versions and any visual timing / positioning issue. Source harness PASS is not a substitute for this MZ 1.8.0 playtest.

## Updated visual checks

- [ ] Frame 24 produces a clearly visible half-circle / semicircular flame arc, not a straight slash.
- [ ] Orange outer edge and white-gold inner edge remain distinct.
- [ ] Flame tongues extend outward without looking like separate spikes.
- [ ] Arc is tall enough to read as a half-circle without covering actor / UI.
- [ ] Effect fades cleanly before the next action.


## Standalone browser previewer checks

- [ ] Open `tools/vfx-preview/index.html` through GitHub Pages or a local HTTP server.
- [ ] Confirm the preview first attempts the project-relative preset path and reports a successful load when that file is reachable.
- [ ] When the relative path is unavailable or returns HTML, confirm the loader falls back to the active branch's raw GitHub JSON URL.
- [ ] Use **Load latest preset from GitHub** and confirm it loads the same `fiery_slash` preset.
- [ ] Select the actual local `data/CC_BattleVFXPresets.json` file and confirm its values populate the sliders.
- [ ] Select an HTML page renamed with a `.json` extension; confirm the preview explains that the selected file is HTML and does not report a generic JSON parse failure.
- [ ] Open the **Open raw preset JSON** link and confirm it displays JSON content, not a GitHub `blob` page.
- [ ] Scrub through the complete reveal and confirm the preview shows the entire crescent; no half or side remains permanently clipped after the reveal reaches 100%.
- [ ] Confirm the texture stays centered on the actor-side stance, consistent with the runtime PIXI sprite anchor.
- [ ] Confirm tuning sliders appear in two columns on desktop and switch to one column on narrow screens.
- [ ] Play, pause, replay, step and scrub visible frames 17–26.
- [ ] Adjust slash width, height, stance offsets, angle, opacity, reveal duration, glow and ember settings; confirm the preview updates and the downloaded JSON contains the changed values.
- [ ] Confirm the preview loads the actual PNG from `img/skill-effects/fire_slash.png`, not a procedural recreation.
- [ ] Confirm its 6×3 crop plays frames 1–18 over visible skill frames 17–26 and slider changes export as `spriteSheet` preset values.
- [ ] Confirm the preview remains an approximation and compare the final appearance in RPG Maker MZ 1.8.0.


## v0.4.0 spritesheet integration checks

- [ ] Replace plugin #20 with `CC_BattleVFX.js` v0.4.1, use the matching preset JSON and deploy `img/skill-effects/fire_slash.png`.
- [ ] Confirm the plugin preloads the image before the first Fire Slash and reports its ready state and exact 3072×1536 dimensions.
- [ ] Confirm the 18 512×512 cells use row-major order: six cells per row, three rows total.
- [ ] Confirm the renderer updates the source frame without recreating the Bitmap or texture for each cell.
- [ ] Confirm up to eight simultaneous Fire Slash instances reuse the same preloaded Bitmap while maintaining independent animation frame counters.
- [ ] Confirm missing / failed / wrong-size assets skip only the optional VFX and do not interrupt skill execution.
- [ ] Confirm the Fire Slash begins after completed callback 16 and occupies only the visible skill-frame 17–26 window.
- [ ] Confirm no procedural slash texture, reveal mask or duplicate particles are active for the `spriteSheet` component.

Acceptance status: source and static checks only; actual RPG Maker MZ 1.8.0 visual / simultaneous-effect playtest pending.


## v0.2.2 activation diagnostics

- [ ] Replace plugin #20 with `CC_BattleVFX.js` v0.2.2; keep preset JSON unchanged.
- [ ] In battle, use Fire Slash / Skill 164, then run `CC_BattleVFX.diagnostics(SceneManager._scene)` while the skill animation is active.
- [ ] Confirm `lastActivation.outcome` is `sequence-created`, `lastActivation.presetId` is `fiery_slash`, and `activeSequenceCount` is at least 1 before the animation finishes.
- [ ] After completed animation frame 8, confirm `textureReady: true` and `lastAnimationFrame.state: "skill"` with frame at least 8.
- [ ] Confirm the crescent appears after frame 24 and ground impact after frame 26.
- [ ] After the animation and effect finish, confirm the active sequence count returns to zero.
- [ ] If `lastActivation.outcome` is not `sequence-created`, record the full `lastActivation` object and `lastAnimationFrame` object; do not infer a successful VFX test from preset readiness alone.

**Acceptance status:** source code updated to v0.2.2; actual MZ retest not yet confirmed.


## v0.2.3 definition-presentation fallback

- [ ] Replace plugin #20 with `CC_BattleVFX.js` v0.2.3; keep `CC_BattleVFXPresets.json` unchanged.
- [ ] Use Saren Fire Slash (Skill ID 164 / Slot 1), then run `CC_BattleVFX.diagnostics(SceneManager._scene)`.
- [ ] Confirm `lastActivation.outcome === "sequence-created"`, `presetId === "fiery_slash"`, and `presentationSource === "tactical-definition"` when the slot config has no embedded presentation field.
- [ ] Confirm `targetResolved === true`, `activeSequenceCount >= 1`, and after frame 8 `textureReady === true`.
- [ ] Confirm charge, semicircular slash and ground impact are visible at frames 8 / 24 / 26.
- [ ] Confirm no VFX is shown for skills without a `presentation.vfxPreset` reference.

**Acceptance status:** focused source harness PASS; actual MZ 1.8.0 visual retest pending.


## v0.2.4 directional flame-sweep visual checks

- [ ] Confirm the slash travels horizontally from the Actor's rear side toward the selected target, rather than sweeping from top to bottom.
- [ ] Confirm the slash has a slight downward angle in its travel direction.
- [ ] Confirm the orange flame ribbon, gold / white hot core and short flame tongues remain visually connected during movement.
- [ ] Confirm repeated flame particles emit near the leading edge and trail backward / upward without obscuring the Actor or target.
- [ ] Confirm the slash fades cleanly after its sweep.
- [ ] Confirm charge still begins at completed skill frame 8, slash at frame 24 and ground impact at frame 26.
- [ ] Confirm damage, target, Mana, cooldown, skill animation, damage popups and other Actors' VFX behavior remain unchanged.

**Acceptance status:** JavaScript syntax and preset JSON validation PASS; actual RPG Maker MZ 1.8.0 visual playtest required.


## Fire Slash side-view timing — preset-only correction

- [ ] Keep the existing Saren `actor_02_skill0` clip and confirm the sword forward-cut is visible on frames 16–19, angled slightly downward.
- [ ] Confirm charge begins after completed callback 8 and is fading as visible frame 17 begins.
- [ ] Confirm the fire arc first appears on visible frame 17 (preset event is completed callback 16).
- [ ] Confirm the directional flame ribbon travels from Saren toward the target with a slight downward angle.
- [ ] Confirm the moving fire arc and flame / ember particles remain visible through visible frame 26.
- [ ] Confirm the arc fades at the end of visible frame 26; the existing impact event remains on completed callback 26 and appears as visible frame 27 begins.
- [ ] Confirm sword animation artwork, damage, target, Mana, cooldown, damage popups and other Actor animations remain unchanged.

**Install for this timing correction:** replace only `data/CC_BattleVFXPresets.json`. Keep `CC_BattleVFX.js` v0.2.4 at plugin #20 and `CC_ActorAnimation.js` v0.9.1.12 unchanged.

**Acceptance status:** preset JSON and preview syntax PASS; actual RPG Maker MZ 1.8.0 visual retest required.


## v0.2.5 crescent slash / no-impact checks

- [ ] Confirm the slash resembles the supplied reference: a clean, narrow, pointed crescent rather than a thick flame ribbon.
- [ ] Confirm the crescent travels from Saren toward the target with a slight downward angle.
- [ ] Confirm small orange / gold fire motes appear around the moving crescent and trail behind it during visible frames 17–26.
- [ ] Confirm there are no separate flame tongues, large flame ribbons, ground bursts, explosions or dust puffs.
- [ ] Confirm charge is visible from frame 9 through frame 16 and fades when the slash starts on frame 17.
- [ ] Confirm there is no impact effect after frame 26.
- [ ] Confirm Saren's sword artwork (frames 16–19), skill damage, target, Mana, cooldown, damage popup and other Actor VFX remain unchanged.

**Install:** replace `CC_BattleVFX.js` with v0.2.5 and `data/CC_BattleVFXPresets.json` with the updated preset. Keep plugin #20 and `CC_ActorAnimation.js` v0.9.1.12 unchanged.

**Acceptance status:** JavaScript syntax, preview script syntax and preset JSON validation PASS; actual RPG Maker MZ 1.8.0 visual retest required.


## v0.2.6 PIXI opacity / crescent visual checks

- [ ] Replace plugin #20 with CC_BattleVFX.js v0.2.6; keep CC_ActorAnimation.js v0.9.1.12 and the skill-definition integration unchanged.
- [ ] Confirm the charge visibly fades across its configured 12 scene ticks after completed callback 16; it must not remain fully opaque and then disappear abruptly.
- [ ] Confirm the crescent's pointed tips and stronger curved bow are clearly readable while remaining a narrow slash, not a thick ribbon or semicircle.
- [ ] Confirm the bright outer edge and subtle inner filament remain visible without becoming a solid white band.
- [ ] Confirm the crescent travels toward the selected target with the existing slight downward angle and fades smoothly throughout its 30-tick duration.
- [ ] Confirm fire motes are visible around the crescent, slightly larger than v0.2.5, and drift backward / upward without becoming a second flame ribbon.
- [ ] Confirm charge, slash and particle opacity all fade gradually rather than abruptly disappearing at the end.
- [ ] Confirm no ground-impact flare, explosion, dust puff or secondary impact effect appears after visible frame 26.
- [ ] Confirm sword artwork frames 16–19, skill damage, target, Mana, cooldown, damage popup layering and other Actor VFX remain unchanged.

Install: replace CC_BattleVFX.js with v0.2.6 and keep data/CC_BattleVFXPresets.json in sync with the v0.2.6 preset. Keep plugin #20 and CC_ActorAnimation.js v0.9.1.12 unchanged.

Acceptance status: source / preview syntax, JSON parsing and opacity / timing assertions PASS; actual RPG Maker MZ 1.8.0 visual retest required.


## v0.2.7 near-vertical front slash checks

- [ ] Replace plugin #20 with CC_BattleVFX.js v0.2.7 and keep the matching preset JSON.
- [ ] Confirm the crescent is near-vertical, not horizontal: its pointed ends are above and below its center.
- [ ] Confirm its convex side faces the selected target, reading like a front-facing sword cut.
- [ ] Confirm the near-vertical crescent travels horizontally from Saren toward the selected target without turning into a horizontal streak.
- [ ] Confirm the slight 8-degree tilt from vertical is visible but does not make the slash look diagonal.
- [ ] Confirm fire motes trail the target-facing edge and drift backward / upward.
- [ ] Confirm the charge and slash still fade smoothly with normalized PIXI alpha.
- [ ] Confirm the slash runs on visible frames 17–26 and no ground-impact effect follows.
- [ ] Confirm sword artwork frames 16–19, damage, target, Mana, cooldown, popup layering and other Actor VFX remain unchanged.

Install: replace CC_BattleVFX.js with v0.2.7 and keep data/CC_BattleVFXPresets.json in sync. Keep plugin #20 and CC_ActorAnimation.js v0.9.1.12 unchanged.

Acceptance status: source syntax, preview syntax, preset JSON and orientation assertions PASS; actual RPG Maker MZ 1.8.0 visual retest required.


## v0.2.8 upper / lower tip curvature checks

- [ ] Confirm both pointed ends bend gently inward, with a smooth transition into the crescent body.
- [ ] Confirm the added curvature is visible at the top and bottom without making the middle too wide or ribbon-like.
- [ ] Confirm the near-vertical orientation and target-facing convex side remain correct.
- [ ] Confirm forward travel, the 8-degree lean, fire-mote trail, smooth fades, visible frames 17–26 and no-impact ending remain unchanged.
- [ ] Confirm sword artwork, damage, target, Mana, cooldown, popup layering and other Actor VFX remain unchanged.

Install: replace `CC_BattleVFX.js` with v0.2.8. The preset JSON values and event timing are unchanged; keep the existing `data/CC_BattleVFXPresets.json` file. Keep plugin #20 and CC_ActorAnimation.js v0.9.1.12 unchanged.

Acceptance status: source / preview syntax, Bézier path assertions and preset JSON parsing PASS; actual RPG Maker MZ 1.8.0 visual retest required.


## v0.2.9 visual tip-tuning checks

- [ ] Confirm the default 0.80 upper / 0.80 lower bend is slightly more pronounced than v0.2.8 and remains a narrow crescent.
- [ ] In the browser preview, move the upper and lower bend sliders independently; confirm each visibly changes only its respective tip.
- [ ] Download the tuned preset JSON and use it in MZ; confirm the in-game crescent matches the preview's selected bend values.
- [ ] Confirm the near-vertical orientation, target-facing convex side, horizontal travel, 8-degree lean, fire-mote trail, fade, visible frames 17–26 and no-impact ending remain unchanged.
- [ ] Confirm sword animation, damage, target, Mana, cooldown, popup layering and other Actor VFX remain unchanged.

Install: replace `CC_BattleVFX.js` with v0.2.9 and replace `data/CC_BattleVFXPresets.json` with the matching tuned file. Keep plugin #20 and CC_ActorAnimation.js v0.9.1.12 unchanged.

Acceptance status: plugin / preview syntax and preset / bend mapping assertions PASS; actual RPG Maker MZ 1.8.0 visual retest required.


## v0.3.0 closer tip-spacing checks

- [ ] Confirm the upper and lower pointed ends sit noticeably closer together than in v0.2.9, forming a more closed crescent.
- [ ] Confirm both endpoints move inward symmetrically when the tip-spacing closure slider increases.
- [ ] Confirm upper and lower bend sliders still control their respective curves independently.
- [ ] Confirm no overlap, pinching or blunt tips at the default 0.45 closure.
- [ ] Confirm vertical orientation, forward travel, 8-degree lean, fire-mote trail, fade, visible frames 17–26 and no-impact ending remain unchanged.
- [ ] Confirm sword animation, damage, targeting, Mana, cooldown, popup layering and other Actor VFX remain unchanged.

Install: replace `CC_BattleVFX.js` with v0.3.0 and replace `data/CC_BattleVFXPresets.json` with the matching version. The browser editor now offers a tip-spacing closure slider and exports that setting in the tuned preset. Keep plugin #20 and CC_ActorAnimation.js v0.9.1.12 unchanged.

Acceptance status: plugin / preview syntax, preset JSON and parameter-mapping assertions PASS; actual RPG Maker MZ 1.8.0 visual retest required.


## Local JSON loading check — preview maintenance

- [ ] Open the preview and verify the automatic fetch status when served from the game root.
- [ ] When automatic fetch fails, choose the actual `E:\RPG MZ\Chain Chronicle\data\CC_BattleVFXPresets.json` file in the file picker.
- [ ] Confirm the editor loads the preset and displays the current bend / closure values from that file.
- [ ] Change a slider and download the tuned JSON; confirm the downloaded file is valid JSON and contains the chosen values.


## v0.3.1 actor-anchored slash / left-to-right reveal checks

- [ ] Confirm the crescent stays beside the ally and follows the ally's battlefield position; it must not move toward the enemy.
- [ ] Confirm the crescent is placed on the ally's sword-side stance using the horizontal / vertical offset sliders.
- [ ] Confirm the crescent reveals progressively from screen-left to screen-right, then fades without flying away.
- [ ] Confirm changing the target distance does not change the crescent's location, width or reveal path.
- [ ] Tune horizontal offset, vertical offset, width, height, angle, opacity, reveal duration, glow, ember size, ember frequency and ember opacity; confirm the downloaded JSON contains every selected value.
- [ ] Confirm upper bend, lower bend and tip closure still update the crescent independently.
- [ ] Confirm fire motes spawn along the reveal edge, drift backward / upward and clean up after their lifetime.
- [ ] Confirm the moving edge remains at the leading end of the diagonal stroke and the ember trail follows the curved path without forming a detached line.
- [ ] Confirm mask and particle cleanup after normal skill completion, interrupted skill, battle victory / defeat and scene termination.
- [ ] Confirm sword animation frames 16–19 remain aligned with the crescent reveal on visible frames 17–26.
- [ ] Confirm damage, target selection, Mana, cooldown, damage popup layering and other Actor VFX remain unchanged.

Install: replace `CC_BattleVFX.js` with v0.3.1 and replace `data/CC_BattleVFXPresets.json` with the matching actor-anchored preset. Keep plugin #20, CC_ActorAnimation.js v0.9.1.12 and plugin positions #1–#19 unchanged.

Acceptance status: source implementation updated; actual RPG Maker MZ 1.8.0 visual playtest pending.


## v0.5.1 — Sword of Phoenix reference sequence

**Status:** Source candidate; mock-scene lifecycle harness PASS; actual RPG Maker MZ 1.8.0 visual playtest pending.

- [ ] Deploy `CC_BattleVFX.js` v0.5.1 at optional plugin #20 and the matching `data/CC_BattleVFXPresets.json`.
- [ ] Confirm the existing `fiery_slash` preset and Fire Slash Skill 164 look / timing are unchanged.
- [ ] On Saren / Actor 2 / Slot 3, confirm the small golden orb appears beside Saren after completed skill frame 3.
- [ ] Confirm the golden orb expands into a bright star-like burst after completed frame 9, then fades without a lingering orb.
- [ ] Confirm the battlefield darkens once after completed frame 14; the overlay must not dim HUD text / damage popups outside the VFX layer or capture pointer input.
- [ ] Confirm a broad diagonal flame wedge appears after completed frame 16, rises from lower-left toward upper-right, and uses a bright gold-white cutting core with orange flame edges.
- [ ] Confirm dark rock fragments travel outward along the attack and fall naturally; ember particles remain subordinate to the main slash.
- [ ] Confirm one brief warm-white impact flash begins after completed frame 27; no repeated flashing / strobing occurs.
- [ ] Confirm the overlay and slash fade smoothly and all VFX are removed after the skill / scene finishes.
- [ ] Confirm effects mirror toward the target when Saren faces left, while source offsets remain anchored to Saren.
- [ ] Confirm the damage popup appears on visible animation frame 29 and is layered above VFX.
- [ ] Confirm Skill 166's 125px circle, missing-HP coefficient, 2 Mana and 22-second cooldown are unchanged.
- [ ] Interrupt the clip, trigger victory / defeat, and terminate the scene; confirm visual and overlay sprites clean up.
- [ ] Test at 1280×720 on Windows and check allocation / frame pacing on Android.
- [ ] Regression-test Fire Slash, Elegant Air, Rino skills, damage popups and other Actor animations.

**Source boundary:** plugin syntax and preset JSON parsing were checked. Do not mark these visual checks complete until they are performed in RPG Maker MZ 1.8.0.


## v0.6.0 — Corrected Sword of Phoenix reference sequence

**Status:** Source syntax / mock-scene lifecycle harness PASS; actual RPG Maker MZ 1.8.0 visual playtest pending.

- [ ] Deploy `CC_BattleVFX.js` v0.6.0 at optional plugin #20 and the matching `data/CC_BattleVFXPresets.json`.
- [ ] Confirm the existing Fire Slash / Skill 164 spritesheet and its visible-frame-17–26 timing are unchanged.
- [ ] Confirm the gold charge is a compact orb with short sparks, not a large orbit ring; it appears on visible frame 4.
- [ ] Confirm the white-yellow jagged starburst appears on visible frame 10 and fades quickly.
- [ ] Confirm the battlefield darkens from visible frame 14 while UI / damage popups remain readable above the VFX layer.
- [ ] Confirm the main effect begins on visible frame 16 beside Saren and grows into a large, filled triangular wave rising toward the upper-right. It should fill much of the right side of the screen, not read as a small slash crescent or a thin beam.
- [ ] Confirm the flame body has a bright lemon-yellow interior and thick orange edges / tongues.
- [ ] Confirm dark rock fragments are distributed along the wave, emerge in a staggered stream, move outward / upward and then fall; confirm they are not additively washed out.
- [ ] Confirm black directional speed lines appear on visible frame 26.
- [ ] Confirm a brief near-white impact flash appears on visible frame 27; it must not strobe.
- [ ] Confirm the damage popup remains on visible frame 29 and appears above the VFX.
- [ ] Confirm the wave grows continuously from its initial size without a full-size flash or snap, then holds and fades.
- [ ] Confirm the left-facing wave mirrors toward the target and begins beside Saren.
- [ ] Confirm all sprites / overlays / particles clear after completion, interruption, victory / defeat and scene termination.
- [ ] Retest at 1280×720 on Windows; check allocation / frame pacing on Android.

**Source boundary:** the mock harness verifies event dispatch, scale growth, particle staggering, opacity range and cleanup. It does not render pixels. Do not mark visual acceptance complete until inspected in RPG Maker MZ 1.8.0.

## v0.7.0 — Uploaded cleave and target-ground shockwave

**Status:** Source validation PASS; actual RPG Maker MZ 1.8.0 visual playtest pending.

- [ ] Deploy CC_BattleVFX.js v0.7.0 at optional plugin #20 and the matching data/CC_BattleVFXPresets.json.
- [ ] Copy img/skill-effects/fire_cleave.png into the deployed project's img/skill-effects/ folder.
- [ ] Confirm diagnostics report fire_cleave ready, 1152×960, with 30 frames and no load / dimension error.
- [ ] Confirm Fire Slash / Skill 164 still uses fire_slash, source anchor and the approved 18-frame transform / timing unchanged.
- [ ] Confirm Sword of Phoenix still shows the compact orb on visible frame 4, starburst on 10 and battlefield dim from 14.
- [ ] Confirm the fire_cleave animation starts on visible skill2 frame 16, plays all 30 cells in row-major order and follows the selected target.
- [ ] Confirm the cleave's early cells read as a descending fiery sword cut, not an upward-travelling wave; later cells show the ground contact / fiery follow-through.
- [ ] Confirm the sheet mirrors correctly when Saren faces left and stays positioned at the target ground contact.
- [ ] Confirm the flattened horizontal shockwave begins on visible frame 20, expands mainly left/right, and does not look like a tall circular explosion.
- [ ] Confirm dust and impact particles remain subordinate to the shockwave and clean up with the effect.
- [ ] Confirm the near-white flash coincides with the shockwave on frame 20 and does not strobe.
- [ ] Confirm the Skill 166 damage / popup remains on visible frame 29 above the VFX layer; its 125 px AoE, damage formula, 2 Mana and 22-second cooldown are unchanged.
- [ ] Confirm old phoenixFlameWave and phoenixSpeedLines are not spawned by saren_sword_of_phoenix.
- [ ] Test normal completion, interruption, victory / defeat and scene termination cleanup.
- [ ] Retest at 1280×720 on Windows; check Android frame pacing / memory behavior.

Source boundary: source checks confirm registry metadata, atlas dimensions, frame progression mapping, target-anchor follow logic and configured event order. They do not render pixels. Do not mark visual acceptance complete until tested in RPG Maker MZ 1.8.0.

## v0.7.1 — Cleave orientation / size / opacity

- [ ] Confirm the cleave is horizontally flipped relative to the v0.7.0 version.
- [ ] Confirm the 2.0×2.0 cleave appears approximately 11% larger without clipping the target, actor or battlefield edge.
- [ ] Confirm the cleave is more opaque at its peak, while still fading in and out smoothly.
- [ ] Confirm left-facing and right-facing Saren both show the intended downward strike orientation; the explicit flip must not cancel the automatic facing behavior unexpectedly.
- [ ] Confirm Fire Slash / Skill 164 remains visually unchanged.
- [ ] Confirm the target-anchored cleave and frame-20 shockwave remain aligned after the scale / flip change.

Source boundary: flip, scale and alpha calculations pass source checks; final orientation / composition needs MZ 1.8.0 visual inspection.


## v0.8.0 — Shared Slot 3 Ultimate activation cue

- [ ] Deploy `CC_BattleVFX.js` v0.8.0 and the matching `CC_BattleVFXPresets.json`.
- [ ] Confirm Rino / Actor 1 / Arrow Rain / Skill 163 receives the shared cue on visible `skill2` frame 2 despite its shorter animation.
- [ ] Confirm Saren / Actor 2 / Sword of Phoenix / Skill 166 receives the same cue on visible `skill2` frame 2.
- [ ] Confirm only a successful Slot 3 activation receives this cue; Slots 1 and 2 remain unchanged.
- [ ] Confirm the pale source ring is centered around the casting Actor and follows that Actor rather than the enemy target.
- [ ] Confirm the dim remains low-contrast (0.14 opacity), the warm-white flash is brief (0.12 opacity / 4 ticks), and the local ring is subtle (0.22 opacity).
- [ ] Confirm the shared cue is visible enough to identify the activating Actor without obscuring the battlefield, HUD or damage popups.
- [ ] Confirm Saren retains the orb, starburst, downward cleave, target-ground shockwave and frame-29 damage popup without duplicated dim / flash overlays.
- [ ] Confirm Arrow Rain's 3 / 3 / 4 projectile release timing, trajectories, impact / popup behavior, Mana and cooldown remain unchanged.
- [ ] Confirm a future custom Slot 3 preset can retain its own dim / flash without the shared merge adding duplicate overlay components.
- [ ] Confirm Fire Slash / Slot 1 and all Slot 2 actions still render exactly as before.
- [ ] Confirm cleanup on animation completion, interruption, battle result and scene termination; test simultaneous Ultimate activations from separate Actors.
- [ ] Regress at 1280×720 and check Android frame pacing.

Source boundary: plugin syntax, preset schema, Slot 3 routing, custom-preset merge and browser preview syntax are checked. Actual RPG Maker MZ 1.8.0 visual / concurrency testing remains pending.


## v0.8.1 — eased tint and activation performance checks

- [ ] Deploy CC_BattleVFX.js v0.8.1 and the matching CC_BattleVFXPresets.json.
- [ ] Confirm the shared battlefield dim remains subtle at 0.14 opacity and fades in smoothly over 12 ticks (about 0.20 seconds), holds for 12 ticks, then fades out smoothly over 60 ticks (about 1.00 second); total sceneDim duration is 84 ticks.
- [ ] Confirm the dim reaches zero before it is removed; no final-frame pop or sudden tint change.
- [ ] Confirm the source pulse uses eased fade-in / fade-out, and the 0.12-opacity warm-white flash remains brief and does not strobe.
- [ ] Confirm the existing preset textures are prepared after preset loading and no large unused Phoenix flame-wave texture is created for the current preset set.
- [ ] After preset loading, confirm CC_BattleVFX.diagnostics().textureReady is true and issueCount is zero; a false value must be accompanied by a texture-preload issue.
- [ ] Confirm repeated Saren Skill 166 casts do not redraw procedural charge / burst / shockwave textures or rebuild the speed-line texture.
- [ ] Test the first Skill 166 cast after boot separately from the second and third casts. Record whether any hitch occurs during animation-sheet load / compaction, shared activation cue, cleave playback, or frame-29 damage / popup.
- [ ] Confirm the Actor 2 skill2 compact atlas is reused after its first successful load; changing animation quality / restarting the game may legitimately create a new cache generation.
- [ ] Confirm the 30-frame fire_cleave atlas still starts on visible frame 16, follows the live target, remains mirrored / 2× size and finishes after its 60-tick playback.
- [ ] Confirm the frame-20 shockwave and frame-29 Skill 166 damage / popup remain aligned; damage, target area, Mana and cooldown are unchanged.
- [ ] Simulate or observe a delayed completed-frame callback and confirm every overdue VFX event is dispatched once, in order, rather than skipped.
- [ ] Confirm no VFX sprites / particles remain after completion, interruption, victory / defeat or scene termination.
- [ ] Repeat the test with several enemies inside the 125 px AoE; confirm one damage popup per affected target and no duplicate hit.
- [ ] Measure frame pacing at 1280×720 on Windows and on the intended Android device, both on first use and repeated casts.

**Acceptance boundary:** source checks are not an actual RPG Maker MZ 1.8.0 visual or performance test. Keep these MZ checks pending until run in the deployed project.


## Shared Slot 3 tint fade-out visual-comfort follow-up — preset-only

- [ ] Replace only `data/CC_BattleVFXPresets.json`; keep `CC_BattleVFX.js` v0.8.1 unchanged.
- [ ] Confirm `ultimate_activation.components.dim` uses opacity 0.14, fadeInTicks 12, durationTicks 84 and fadeOutTicks 60.
- [ ] Confirm the tint reaches full subtle opacity, holds for approximately 0.20 seconds, then clears to normal brightness gradually over approximately 1.00 second.
- [ ] Repeat Slot 3 activations and confirm the fade-out does not feel like a sudden brightness increase or produce discomfort.
- [ ] Confirm source pulse, 4-tick warm-white flash, Saren's cleave / shockwave frames, damage frame 29, target area, Mana and cooldown are unchanged.


## v0.8.2 — constant-rate low-intensity tint comfort checks

- [ ] Deploy `CC_BattleVFX.js` v0.8.2 at plugin #20 and copy the matching `data/CC_BattleVFXPresets.json` into the deployed game's `data` folder.
- [ ] Confirm the loaded preset through the console: `CC_BattleVFX.getPreset('ultimate_activation').components.dim` should report opacity 0.08, fadeInTicks 18, durationTicks 156 and fadeOutTicks 120.
- [ ] Confirm the tint peak is visibly weaker than v0.8.1 (0.08 instead of 0.14); it must not cause a harsh darkening or brightening sensation.
- [ ] Confirm fade-in takes 18 ticks (0.30 seconds), followed by an 18-tick (0.30-second) hold.
- [ ] Confirm fade-out is a steady linear decrease over 120 ticks (2.00 seconds), not a slow-start / fast-middle / slow-end smoothstep transition.
- [ ] Confirm the overlay alpha reaches exactly zero on the final fade-out update and is removed without a visible pop.
- [ ] Confirm the shared cue has no full-screen white flash; only the caster-attached source pulse and low-contrast battlefield dim remain.
- [ ] Repeat Saren's Sword of Phoenix and Rino's Arrow Rain several times; confirm the shared cue does not flash, snap or cause discomfort.
- [ ] Confirm Saren's custom orb / starburst / cleave / shockwave, frame-29 damage popup, targeting, AoE, Mana and cooldown are unchanged.
- [ ] Confirm the VFX layer is cleaned up after normal completion, interruption, victory / defeat and scene termination.

**Acceptance boundary:** source validation is not a display-level visual test. Leave these checks pending until reviewed in RPG Maker MZ 1.8.0 at the target 1280×720 resolution.


## v0.8.2 preset follow-up — remove quick white flicker

- [ ] Confirm `ultimate_activation.events` contains only `dim` and `sourcePulse`; it must not contain a `flash` event.
- [ ] Confirm `ultimate_activation.components` has no `flash` / `screenFlash` component.
- [ ] Confirm both Saren's Sword of Phoenix and Rino's Arrow Rain activate without a full-screen white flicker.
- [ ] Confirm the caster-attached pulse remains visible and the 0.08-opacity battlefield dim still fades out linearly over 120 ticks.
- [ ] Confirm no other skill's authored local impact effects or skill animation frames have changed.

**Acceptance boundary:** source data confirms the shared screen flash is removed. Verify the absence of flicker in RPG Maker MZ 1.8.0 before marking the visual issue complete.


## v0.8.3 — symmetric smooth dim / restore checks

- [ ] Deploy `CC_BattleVFX.js` v0.8.3 at plugin #20. Keep the current `CC_BattleVFXPresets.json` (no preset change is required).
- [ ] Confirm the battlefield smoothly darkens over 18 ticks, holds for 18 ticks, then smoothly returns to normal brightness over 120 ticks.
- [ ] Confirm both dimming and restoration use a smoothstep curve, with no linear fade segment and no abrupt midpoint change.
- [ ] Confirm peak tint opacity remains 0.08 and the shared cue still has no full-screen white flash.
- [ ] Confirm the caster-attached source pulse remains and is the only other shared activation cue.
- [ ] Confirm Saren's custom orb / starburst / cleave / shockwave, frame-29 damage popup, targeting, AoE, Mana and cooldown are unchanged.

**Acceptance boundary:** source-level easing checks do not establish visual comfort. Confirm the transition in RPG Maker MZ 1.8.0 at 1280×720.


## v0.8.3 preset follow-up — restore visible tint

- [ ] Copy the latest `data/CC_BattleVFXPresets.json` into the deployed project's `data` folder. The plugin remains v0.8.3.
- [ ] Confirm `CC_BattleVFX.getPreset('ultimate_activation').components.dim` reports opacity 0.14, fadeInTicks 12, durationTicks 84 and fadeOutTicks 60.
- [ ] Confirm the battlefield tint is clearly visible but restrained; the full-screen white flash must remain absent.
- [ ] Confirm both fade-in and fade-out use smoothstep easing, with a 12-tick fade-in, 12-tick hold and 60-tick fade-out.
- [ ] Confirm normal brightness returns smoothly, without a quick flash or sudden brightness jump.
- [ ] Confirm the caster-attached pulse remains and Saren / Rino skill effects and combat results are unchanged.

**Acceptance boundary:** JSON values and source easing are checked; confirm final visibility and visual comfort in RPG Maker MZ 1.8.0 at 1280×720.


## v0.8.3 preset follow-up — slightly darker tint

- [ ] Copy the latest `data/CC_BattleVFXPresets.json`; no JS plugin replacement is required.
- [ ] Confirm `CC_BattleVFX.getPreset('ultimate_activation').components.dim` reports opacity 0.16, fadeInTicks 12, durationTicks 84 and fadeOutTicks 60.
- [ ] Confirm the tint is slightly darker than the 0.14 version but remains comfortable; both smooth fade directions and the 12-tick hold remain unchanged.
- [ ] Confirm the shared cue still has no full-screen white flash.
- [ ] Confirm Saren and Rino skill effects and combat behavior are unchanged.


## v0.8.3 preset follow-up — tint opacity 0.20

- [ ] Copy the latest `data/CC_BattleVFXPresets.json`; no JS plugin replacement is required.
- [ ] Confirm `CC_BattleVFX.getPreset('ultimate_activation').components.dim` reports opacity 0.20, fadeInTicks 12, durationTicks 84 and fadeOutTicks 60.
- [ ] Confirm the tint has the requested stronger intensity while retaining smooth fade-in / fade-out; confirm no full-screen white flash.
- [ ] Confirm Saren and Rino skill effects and combat behavior are unchanged.


## v0.8.3 preset follow-up — tint opacity 0.30

- [ ] Copy the latest `data/CC_BattleVFXPresets.json` into the deployed project's `data` folder; no JavaScript plugin replacement is required.
- [ ] Confirm `CC_BattleVFX.getPreset('ultimate_activation').components.dim` reports opacity 0.30, fadeInTicks 12, durationTicks 84 and fadeOutTicks 60.
- [ ] Confirm the stronger tint remains comfortable and readable, with symmetric smooth fade-in / fade-out and no full-screen white flash.
- [ ] Confirm the caster-attached source pulse remains and Saren / Rino skill effects, damage, targeting, AoE, Mana and cooldown are unchanged.

**Acceptance boundary:** preset values are source-checked; assess actual visibility, comfort and frame pacing in RPG Maker MZ 1.8.0 at 1280×720.


## v0.8.3 preset follow-up — tint opacity 0.40

- [ ] Copy the latest `data/CC_BattleVFXPresets.json` into the deployed project's `data` folder; no JavaScript plugin replacement is required.
- [ ] Confirm `CC_BattleVFX.getPreset('ultimate_activation').components.dim` reports opacity 0.40, fadeInTicks 12, durationTicks 84 and fadeOutTicks 60.
- [ ] Confirm the stronger tint remains comfortable and readable, with symmetric smooth fade-in / fade-out and no full-screen white flash.
- [ ] Confirm the caster-attached source pulse remains and Saren / Rino skill effects, damage, targeting, AoE, Mana and cooldown are unchanged.

**Acceptance boundary:** preset values are source-checked; assess actual visibility, comfort and frame pacing in RPG Maker MZ 1.8.0 at 1280×720.


## v0.8.19 — Shizuru Saint Heal target visual

**Status:** Source syntax / preset parsing / target-anchor harness PASS. MZ visual test pending; Saint Heal definition and Actor 3 Slot 1 assignment are still unconfigured.

- [ ] Deploy `CC_BattleVFX.js` v0.8.19 at optional plugin #20 and the matching `CC_BattleVFXPresets.json`.
- [ ] Confirm the preset library loads seven presets with zero issues.
- [ ] Once Saint Heal is assigned, link `presentation.vfxPreset: "shizuru_saint_heal"` and trigger it from Shizuru's Slot 1 / `skill0`.
- [ ] Confirm the event starts after completed frame 10 and appears around the selected ally, not the caster.
- [ ] Confirm the soft green-white glow, three rising wisps and small motes remain centered on the target's live animation ground point.
- [ ] Confirm the effect fades cleanly with no floor ring, screen dim, white flash or persistent aura.
- [ ] Regression-test the red Concentration spiral, Fire Slash, Sword of Phoenix, Break Arrow, Arrow Rain and normal arrows.

**Acceptance boundary:** do not mark the skill visual accepted until the preset is attached to the live skill definition and inspected in RPG Maker MZ 1.8.0 at 1280×720.


## v0.8.20 — Shizuru Saint Heal caster casting particles

**Status:** JavaScript syntax and preset event / component checks PASS. Actual RPG Maker MZ 1.8.0 visual testing remains pending; Saint Heal is not yet attached to a playable Skill ID / Actor 3 Slot 1.

- [ ] Deploy `CC_BattleVFX.js` v0.8.20 at optional plugin #20 and the matching `CC_BattleVFXPresets.json`.
- [ ] Confirm the preset library still loads seven presets with zero issues.
- [ ] Once Saint Heal is assigned, confirm target healing glow / wisps begin after completed `skill0` frame 10 on the selected ally.
- [ ] Confirm small pale-green / white particles begin around Shizuru after completed frame 11, remain restrained and do not obscure the caster artwork.
- [ ] Confirm new motes stop emitting after completed frame 25; already emitted motes drift upward briefly and fade cleanly.
- [ ] Interrupt the cast before frame 25 and confirm future motes stop while existing motes and the emitter handle clean up automatically.
- [ ] Confirm no persistent aura, screen dim, screen flash or floor ring appears.
- [ ] Regression-test Rino crimson Concentration wisps, Fire Slash, Sword of Phoenix, Break Arrow and all existing VFX presets.
- [ ] Check frame pacing and allocations at 1280×720 on Windows and the intended Android device.

**Acceptance boundary:** the completed-frame event schedule is source-checked. Do not mark visual acceptance complete until the preset is connected to a playable Saint Heal and inspected in RPG Maker MZ 1.8.0.
