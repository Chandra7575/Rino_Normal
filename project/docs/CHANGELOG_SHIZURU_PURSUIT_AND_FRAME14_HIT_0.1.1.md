# Changelog — Shizuru / KNIGHT pursuit stop distance and frame-14 hit 0.1.1

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Confirmed cause

- Runtime diagnostics found Shizuru stationary at `(417, 390)`, with the assigned Goblin 46px away and the KNIGHT strike limit set to 42px.
- The calculated pursuit target and waypoint were both `(417, 390)`; the movement segment was clear and there was no path blocker.
- Source inspection found that the generic KNIGHT approach point used a 20–34px spacing from the enemy's 50%-width visual edge, while attack eligibility measured the narrower 44%-width enemy body collider plus the Actor collision footprint.
- As a result, the solver could consider its approach point reached while the measured body gap was still outside the attack threshold. No animation or damage callback could run because the basic attack was not eligible.

## Changes

- Updated `CC_Prototype.js` to v0.9.9.115.
- Added a KNIGHT-only pursuit-point correction that calculates the projected two-dimensional body gap using the same enemy and Actor collision dimensions used by basic-attack eligibility.
- When the projected gap is outside the strike limit, the approach point moves closer while preserving the assigned side. It targets a 2px safety margin inside the configured strike range; with Shizuru's 42px default, the stopping target is 40px.
- The helper also respects the existing melee vertical-reach gate. It does not change WARRIOR / Saren pursuit, front-side checks, or minimum-gap behavior.
- KNIGHT retains its 180px engagement / pursuit radius and its 42px basic-attack eligibility threshold. Obstacle-aware route planning remains in place.
- Updated Shizuru's `shizuru` profile in `CC_AnimationProfiles.json` with `attackHitFrame: 14`. The existing animation plugin applies the real basic-attack damage on the update that displays the 14th attack frame, so the damage popup is timed to that frame.
- Rino and Saren profile timing remains unchanged; Saren retains its existing frame-12 hit.

## Validation

- Full `CC_Prototype.js` source compiles successfully.
- `CC_AnimationProfiles.json` parses successfully and Shizuru resolves `attackHitFrame: 14`.
- Focused helper test reproduces the reported body gap: 46px at x=417 is corrected to 40px at x=411.
- The same helper test confirms that already-in-range target points are not moved and WARRIOR target points are unchanged.
- RPG Maker MZ 1.8.0 in-engine verification remains pending. Source checks do not establish a playtest pass.

## Files

- `project/js/plugins/CC_Prototype.js` — v0.9.9.115
- `project/data/CC_AnimationProfiles.json` — Shizuru frame-14 hit timing
- `project/docs/PLAYTEST_SHIZURU_PURSUIT_AND_FRAME14_HIT_0.1.1.md` — in-engine checklist
