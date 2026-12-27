# Changelog — Shizuru fixed-cell idle renderer test 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Diagnostic build; in-engine comparison pending.

## Purpose

Compare the current compact/cropped atlas renderer against a fixed-cell path for Shizuru's idle animation. The user reports that the same source sheet remains aligned when played through an online spritesheet-to-animation tool, so the source PNG is not being edited for this test.

## Change

- Updated `CC_ActorAnimation.js` to v0.9.1.14.
- Only the `shizuru` profile's idle sheet (`actor_03_idle`) bypasses per-frame alpha trimming.
- Each original 540×640 cell is copied intact into the runtime atlas at the same calibrated display scale.
- Every idle frame receives the same center/bottom offset derived from Shizuru's declared profile pivot.
- All other actors and all other animation states continue using the existing compact/cropped atlas renderer.
- No changes to `CC_AnimationProfiles.json`, source PNGs, combat logic, damage timing, facing, or animation FPS.

## What the comparison tells us

- If the left/right body slide is reduced or disappears, the problem is in the compact crop / per-frame anchor-compensation path or its interaction with Shizuru's atlas.
- If the slide remains, the visible motion is already present in the original cell coordinates relative to the declared pivot, or is caused by a later display stage. We should then inspect the source-cell registration and renderer transform separately.
- This is a diagnostic build, not yet a general renderer replacement. Do not apply it to Rino, Saren, or Shizuru's other clips without a separate test.

## Validation

- Source patch is limited to the Shizuru idle atlas path.
- In-engine RPG Maker MZ 1.8.0 visual comparison is pending.
- Do not mark the alignment issue fixed until the idle loop is visually checked.
