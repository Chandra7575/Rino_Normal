# Changelog — Break Arrow Charged Precision Presentation

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Presentation plugin:** `CC_BattleVFX.js` v0.8.11  
**Projectile plugin:** `CC_ArrowProjectile.js` v0.3.21 (Break Arrow trail only)  
**Skill:** Actor 1 / Skill ID 161 / Slot 1 — Break Arrow  
**Status:** v0.8.11 red body-aura correction user-confirmed in RPG Maker MZ 1.8.0; broader visual / combat regression checks remain pending.

## Request

Give Rino's Break Arrow a clear charge-up presentation without changing any other skill or combat behavior.

## Visual sequence

- After skill animation frame 5 completes, a clearly visible cyan / white precision-energy effect appears near the drawn arrow.
- From frames 5–14, the glow gradually intensifies while small cool-toned particles spiral inward toward the charge point.
- After frame 14 completes, the charge effect fades.
- After frame 15 completes, a larger, brighter cyan-white ring / release burst appears around the bow area.
- No screen dim, full-screen flash, target explosion or extra damage event is added.

## Implementation

- Added the reusable `precisionGather` and `precisionBurst` presentation components to `CC_BattleVFX.js` v0.8.4.
- Added the isolated `break_arrow_charged_precision` preset in `CC_BattleVFXPresets.json`.
- Attached that preset only to Skill ID 161 in `CC_BattleSkillDefinitions.json`.
- Kept the skill's existing action cue, damage definition, targeting, Mana cost, cooldown, progression behavior and skill-slot identity unchanged.
- Kept `CC_ActorAnimation.js`, `CC_AnimationProfiles.json`, the Rino skill atlas, `CC_ArrowProjectile.js` and `CC_Prototype.js` unchanged.
- Keep positions #1–#19 unchanged and ensure optional plugin #20 `CC_BattleVFX.js` is enabled immediately after `CC_LeaderSkill.js` (#19). No new image assets are required.

## Visibility refinement (2026-12-26)

- Increased the charge texture scale from 0.66× to 1.25× and particle scale from 0.14× to 0.22×.
- Increased the release ring from 0.74× / 0.60× to 1.35× / 1.05× and opacity from 0.74 to 0.90.
- Kept the charge and release offsets, frame 5 / 14 / 15 event timing, fade durations, component types and cyan-white palette unchanged.
- This is a preset-only visibility adjustment; no plugin JavaScript, actor animation atlas, projectile or gameplay behavior changed.

## Visibility and red trail refinement (2026-12-26)

- Reduced the charge texture scale from 1.25× to 0.95× and particle scale from 0.22× to 0.17×.
- Reduced the release ring from 1.35× / 1.05× to 0.98× / 0.78× and opacity from 0.90 to 0.84.
- Added a short red energy trail behind the moving Break Arrow projectile. The trail is drawn behind the arrow, tapers / fades over about 0.18 seconds, and continues with the existing straight flight if the original target dies.
- The trail is enabled only for Actor 1 / Skill 161 / Slot 1. Normal Archer attacks and Arrow Rain do not receive it.
- Preserved frame 5 / 14 / 15 VFX events, effect offsets, projectile release timing, 1.30× arrow scale, straight trajectory, target-death continuation, impact / damage / popup / critical / Skill Chain, Mana and cooldown behavior.
- `CC_ArrowProjectile.js` is updated to v0.3.21; `CC_BattleVFX.js` remains v0.8.4. No new image assets or plugin positions are required.

## Preserved Break Arrow behavior

- Projectile still launches after the completed 15th frame of Slot 1's skill clip.
- Existing 1.30x projectile scale, straight-line trajectory and conditional target-death continuation remain unchanged.
- Existing hit detection, damage / popup / critical / Skill Chain context, resource spending and cooldown timing remain unchanged.
- Concentration (Skill 162), Arrow Rain (Skill 163), normal Archer arrows and Saren VFX are not assigned the new preset.

## Source checks

- JavaScript syntax compilation: **PASS**.
- Preset and skill-definition JSON parsing: **PASS**.
- Preset event order validation: **PASS** — frame 5 start, frame 14 stop, frame 15 release.
- Skill binding check: **PASS** — Skill 161 references the new preset; Skills 162 and 163 do not.
- Actual RPG Maker MZ 1.8.0 visual / regression playtest of the resized effects and red projectile trail: **PENDING**.

## Installation

Update these three files on the active branch, then enable `CC_BattleVFX.js` in RPG Maker's Plugin Manager at position #20:

1. `project/js/plugins/CC_BattleVFX.js`
2. `project/data/CC_BattleVFXPresets.json`
3. `project/data/CC_BattleSkillDefinitions.json`

Keep the existing plugin order and all other files unchanged.

## Source links

- [CC_BattleVFX.js](https://github.com/Chandra7575/Rino_Normal/blob/feature/rpgmaker-class-role-integration/project/js/plugins/CC_BattleVFX.js)
- [CC_BattleVFXPresets.json](https://github.com/Chandra7575/Rino_Normal/blob/feature/rpgmaker-class-role-integration/project/data/CC_BattleVFXPresets.json)
- [CC_BattleSkillDefinitions.json](https://github.com/Chandra7575/Rino_Normal/blob/feature/rpgmaker-class-role-integration/project/data/CC_BattleSkillDefinitions.json)


## Charge size and position refinement (2026-12-26)

- Enlarged the charge-only glow from 0.95× to 1.15× and its inward particles from 0.17× to 0.20×.
- Moved the charge effect 24 px lower by changing its source-relative `offsetY` from −78 px to −54 px.
- The release ring keeps its existing size, opacity and position; its `offsetY` remains −78 px.
- The red projectile trail (CC_ArrowProjectile.js v0.3.21), frame 5 / 14 / 15 event timing, projectile release and all combat behavior are unchanged.
- This is a preset-only adjustment; no JavaScript plugin or plugin position changed.


## Charge size / vertical alignment — 2.0× (2026-12-26)

- Set the Break Arrow charge glow scale to **2.0×**.
- Set the inward particle scale to **0.5×**.
- Set the charge-only vertical offset to **0 px** (`offsetY: 0`); horizontal offset remains +28 px.
- The release ring remains at its previous position, scale and opacity. The red projectile trail and all projectile / combat behavior are unchanged.


## Grounded charge aura refinement — v0.8.5 (2026-12-26)

- Added a dedicated cyan-white elliptical ground ring beneath Rino during Break Arrow's charge.
- The ring follows the active Actor Animation profile's ground pivot / art-bottom offset and frame-specific vertical correction, rather than using a fixed screen Y coordinate.
- Added a few fine upward motes to visually connect the ground ring to the bow-side charge glow.
- Kept the main charge glow at **2.0×**, its original inward particles at **0.5×**, charge offset at **0 px Y / +28 px X**, and the release ring unchanged.
- Ground ring tuning: scale **1.0×**, opacity **0.58**, X/Y offset **0 px**; ground-link motes use **0.14×** scale.
- Updated only the shared VFX renderer and the isolated Break Arrow preset data. The feature remains assigned only to Actor 1 / Skill 161 / Slot 1.
- No actor atlas/profile, projectile behavior, damage, targeting, Mana, cooldown, animation frame timing or other skill preset changed. No new image files or plugin positions are required.
- Source syntax / preset JSON checks pass. Actual MZ 1.8.0 ground-contact alignment, visual layering and multi-skill regression playtest remain pending.


## Ground anchor correction — v0.8.6 (2026-12-26)

- Corrected the grounded aura position to use the live `CC_ActorAnimation` art sprite's `x` / `y` coordinates.
- The animated art sprite uses a bottom-center anchor (`0.5, 1.0`), so its live `y` coordinate is the actual rendered ground-contact line. The previous v0.8.5 implementation reconstructed the position from the actor card and profile offset, which omitted the compact-atlas crop alignment and could leave the ring floating.
- The ground ring now follows the exact visible actor-art bottom anchor during movement and animation-frame changes.
- Ground ring appearance, charge glow / particles, release ring, event timing, red projectile trail and gameplay behavior are unchanged.
- Source syntax and anchor-contract checks pass; actual RPG Maker MZ 1.8.0 visual confirmation remains pending.


## Persistent ground-aura diagnostics — v0.8.7 (2026-12-26)

- Added `lastGroundAura` to `CC_BattleVFX.diagnostics()` so its latest runtime state remains available after the short charge sequence ends.
- The snapshot reports whether the ring was created, became visible, faded or was removed; actor root and live animated-art bottom coordinates; ground-ring coordinates, alpha, scale, texture dimensions and parent attachment; and VFX-layer visibility / placement.
- This is diagnostic-only. No charge / ring geometry, colors, opacity, event timing, projectile, other skills or combat behavior changed.
- JavaScript syntax validation passes. Use the diagnostics after a Break Arrow cast to determine whether the sprite was created and attached correctly before making further visual changes.


## Ground aura visibility refinement — v0.8.8 (2026-12-26)

- Enlarged the dedicated floor-ring texture from 176×58 to 208×74 and strengthened its cyan-white pool, outer ring, inner guide and four contact points.
- Increased ground-ring scale from 1.0× to 1.15× and opacity from 0.58 to 0.95. The ring remains centered on the live actor-art bottom anchor (`groundOffsetY: 0`).
- Corrected the persistent diagnostic snapshot to record the ground sprite alpha **after** assignment, retain its observed peak alpha, and report sprite visibility / renderability plus popup-host visibility and transform.
- Kept the bow-side glow at 2.0×, existing inward particles at 0.5×, ground-link motes at 0.14×, release ring, animation event frames, red projectile trail and all gameplay unchanged.
- Updated only `CC_BattleVFX.js` and the Break Arrow VFX preset. The renderer preset is still exclusive to Actor 1 / Skill 161 / Slot 1.
- JavaScript syntax and preset JSON checks pass; actual MZ 1.8.0 visual confirmation remains pending.


## Ground aura color change — red (v0.8.9, 2026-12-26)

- Changed the Break Arrow ground-contact aura from cyan / blue to crimson red with a warm-white center highlight.
- Changed only the small motes rising from the ground ring to use a matching red spark texture.
- The bow-side charge glow / inward bow particles and separate release ring retain their existing cyan-white palette. The moving projectile's existing red trail is unchanged.
- Ground ring geometry, 1.15× scale, 0.95 opacity, exact actor-art bottom anchor, offsets, event timing and all combat behavior remain unchanged.
- The red ground aura remains limited to the `break_arrow_charged_precision` preset. JavaScript syntax check passes; actual MZ 1.8.0 color / layering retest remains pending.


## Body particle color refinement — red (v0.8.10, 2026-12-26)

- Changed the small inward / orbiting particles around Rino during Break Arrow's charge from cyan-blue to crimson red with warm-white cores.
- This changes the shared `precisionSpark` texture, which is used by the `precisionGather` component; the current preset set assigns that component only to `break_arrow_charged_precision`.
- The ground ring and ground-origin motes remain red. The bow-side glow and separate release ring remain cyan-white. The moving arrow's red trail is unchanged.
- Particle movement, scale, emission timing, charge duration, ground-ring alignment and all combat behavior remain unchanged.
- JavaScript syntax check passes; actual RPG Maker MZ 1.8.0 color / visual retest remains pending.


## Body aura color correction — red (v0.8.11, 2026-12-26)

- Identified the remaining cyan / green-looking element as the larger `precisionCharge` body-aura texture, separate from the smaller `precisionSpark` particles changed in v0.8.10.
- Recolored the full body aura / ribbon to saturated crimson red with warm-white highlights. The red ground ring, red orbiting particles and red ground-origin motes remain unchanged.
- Kept the separate `precisionBurst` release-ring texture cyan-white, as requested. The moving projectile's red trail is unchanged.
- Preserved all texture dimensions, particle movement / size, aura scale, ground positioning, opacity, event timing and combat behavior.
- The active preset set uses `precisionGather` only in `break_arrow_charged_precision`; the recolor does not change other skills.
- JavaScript syntax check passes; actual RPG Maker MZ 1.8.0 visual confirmation remains pending.


## In-engine color confirmation — v0.8.11 (2026-12-26)

- User confirmed that the v0.8.11 recolor fixes the remaining greenish appearance: the larger body-attached Break Arrow charge aura / ribbon now reads as red in RPG Maker MZ 1.8.0.
- This confirms the targeted body-aura color correction only. It does not mark the remaining positioning, timing, cleanup, projectile, skill-isolation or combat-regression checklist items as complete.
- No further plugin or preset change was needed for this confirmation. The v0.8.11 source and preset remain the current implementation.
