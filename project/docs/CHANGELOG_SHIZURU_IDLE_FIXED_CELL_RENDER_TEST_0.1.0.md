# Changelog — Shizuru fixed-cell idle alignment 0.1.1

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Confirmed in-engine by user.

## Confirmed cause

The same `actor_03_idle.png` sheet played with stable alignment in an external spritesheet-to-animation converter, but slid horizontally in the game's compact-atlas renderer. Source-cell artwork was therefore not modified.

The isolated fixed-cell comparison removed the slide. This confirms the issue was in the interaction between Shizuru's idle sheet and per-frame alpha trimming / crop-anchor compensation, not the authored idle frames.

## Permanent change

- Updated `CC_ActorAnimation.js` to v0.9.1.15.
- Shizuru's idle atlas (`actor_03_idle`) now preserves every original 540×640 source cell intact.
- All idle frames use the same offset derived from Shizuru's declared profile pivot.
- Per-frame alpha cropping and per-frame center/bottom anchor compensation are bypassed for this one profile / clip.
- The existing calibrated display scale is retained.
- Rino, Saren, and Shizuru's run, attack, skill, damage, death and result clips continue to use the existing compact/cropped renderer.
- The implementation uses a narrowly-scoped profile gate; no changes were made to the source PNG or `CC_AnimationProfiles.json`.

## User verification

The user tested the fixed-cell build in RPG Maker MZ and reported: **"wow its perfect now."** The Shizuru idle body slide is therefore confirmed fixed in the user's current playtest environment.

## Regression scope

The patch changes only the Shizuru idle atlas renderer. The existing profile pivot, facing, 10 FPS idle playback, frame-14 normal-attack damage timing, battle logic and other actor animation paths are unchanged.

## Files

- `project/js/plugins/CC_ActorAnimation.js` — v0.9.1.15
- `project/docs/PLAYTEST_SHIZURU_IDLE_FIXED_CELL_RENDER_TEST_0.1.0.md` — updated with confirmed result
