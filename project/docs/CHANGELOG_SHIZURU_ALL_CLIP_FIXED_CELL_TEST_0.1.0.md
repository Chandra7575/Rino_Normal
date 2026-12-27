# Changelog — Shizuru all-clip fixed-cell renderer test 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Diagnostic build; in-engine animation checks pending.

## Purpose

The Shizuru idle slide was eliminated by preserving full source cells instead of trimming each frame to its own alpha bounds. This test checks whether the same crop / anchor interaction affects Shizuru's other animation sheets.

## Test build

- Updated `CC_ActorAnimation.js` to v0.9.1.16.
- The fixed-cell path now applies to every sheet resolved through the `shizuru` profile:
  - Idle
  - Walk / Run
  - Basic attack
  - Skill 1
  - Skill 2
  - Skill 3
  - Damage reaction
  - Death
  - Victory / result
- Each source cell is drawn intact, without per-frame alpha trimming or per-frame crop-anchor compensation.
- A single normalized profile pivot is used across the frames in each sheet.
- The wider `actor_03_skill2` cells use their configured 965px source cell width; the fixed-cell anchor uses normalized pivot coordinates so this sheet does not inherit a 540px absolute-X assumption.
- The profile's calibrated display scale, FPS, frame order, facing, frame-14 attack hit timing, and gameplay callbacks are unchanged.
- Rino and Saren continue using the original compact/cropped renderer.

## Important scope

This is a comparison build, not yet a permanent decision to use fixed cells for every Shizuru animation. The confirmed v0.9.1.15 idle fix remains the known-good baseline. After playtesting, keep fixed-cell rendering only for the Shizuru clips that visibly benefit from it.

## Validation

- JavaScript source syntax check passes.
- Source inspection confirms the fixed-cell gate applies only to the `shizuru` profile.
- The 965px Skill 3 sheet uses normalized pivot coordinates.
- RPG Maker MZ in-engine visual checks for non-idle clips are pending.
