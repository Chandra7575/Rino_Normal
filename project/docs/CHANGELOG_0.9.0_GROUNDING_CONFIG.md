# CC_ActorAnimation v0.9.0 — Shared grounding profiles and pivot guides

Branch: checkpoint/0.9.9.35
Core plugin: CC_Prototype.js v0.9.9.37 (unchanged)
Animation add-on: CC_ActorAnimation.js v0.9.0
Profile manifest: CC_AnimationProfiles.json schema v2
Engine target: RPG Maker MZ 1.8.0
Status: User-confirmed working in an actual RPG Maker MZ 1.8.0 Playtest (2026-12-14).

## Goals
- One generic renderer for every actor; no actor-specific JavaScript alignment branches.
- Replace preserveFrameBottomAnchor and attack-specific references with shared per-state grounding.
- Neutral defaults for art offsets.
- Optional pivot guides without moving logical battlefield roots.
- Remove Saren's attack-specific reference.

## Manifest schema v2
Profiles use grounding.defaultMode plus optional grounding.states overrides. Modes: perFrame (preserve authored frame placement relative to fixed pivot) and idleReference (reuse the first visible idle-frame crop reference for compatibility). States: idle, walk, attack, skill, damage, death, result. A state without an override inherits defaultMode.

## Current actor profiles
| Actor | Pivot | Art offset (X, bottom) | Grounding |
|---|---|---|---|
| Rino / ARCHER | shadow (0.5, 0.59375) | (0px, 35px) | perFrame for all states |
| Saren / KNIGHT | ground (0.5, 0.59375) | (-20px, 30px) | idleReference by default; idle uses perFrame |

Saren no longer has attackGroundReferenceFrames. Her attack inherits idleReference. Playback remains all 30 frames at 30 FPS. Omitted art offsets default to neutral (0, 0); actor-specific corrections remain profile data.

## Ground Pivot Guides
The MZ Options screen adds Ground Pivot Guides (default OFF). Cyan marks the logical battlefield root; amber marks the profile pivot after visual offsets and frame corrections. Markers follow actors, respect animated-art layer order and are destroyed at scene termination. The setting is saved in normal MZ configuration. Guides do not modify movement, range, collision, targeting, selection or drag.

## Preserved behavior
- CC_Prototype.js v0.9.9.37 is unchanged.
- Rino projectile timing and combat calculations are unchanged.
- Existing atlases and independent display-scale baselines are unchanged.
- Robust animated-art pointer bounds remain supported.
- Plugin load order is unchanged.

## Validation
Source checks cover plugin syntax, manifest schema v2, valid modes/states, neutral defaults, Rino's unchanged profile, Saren's removal of attack-reference configuration and default-OFF guide configuration.

## Playtest result — 2026-12-14

The user confirmed that `CC_ActorAnimation.js` v0.9.0 and `CC_AnimationProfiles.json` schema v2 work in the actual RPG Maker MZ 1.8.0 project. The grounding refactor and Ground Pivot Guides are therefore promoted from source-checked to playtest-confirmed. This record does not claim that the future generic enemy adapter or its acceptance tests are complete.
