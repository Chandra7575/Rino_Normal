# Changelog — Shizuru Sacred Punish orientation correction 0.1.5

**Date:** 2026-12-30  
**Branch:** `feature/shizuru-sacred-punish-ultimate`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Profile value corrected; MZ visual test pending

## Cause

The 0.1.4 profile set `skillSourceFacingBySlot["3"] = "right"`. The user tested that build in RPG Maker MZ and reported that Shizuru's Sacred Punish artwork became flipped. The right-facing override was incorrect for the desired existing sprite appearance.

## Fix

- Changed Shizuru's `skillSourceFacingBySlot["3"]` from `"right"` to **`"left"`**.
- Kept `skillArtOffsetXBySlot["3"] = 300`.
- Kept `CC_ActorAnimation.js` v0.9.1.20 unchanged.
- The selected source-facing setting controls the atlas flip state; the +300px translation remains based on Shizuru's `defaultFacing` (right / enemy-facing). Therefore source orientation and the meaning of forward are handled independently.

## Scope / preserved behavior

Only the Slot 3 profile source-facing value changes. The offset remains scoped to Slot 3's active skill animation and resets automatically when the animation changes state or finishes. Tactical root, movement, collision, targeting, damage popup / VFX anchors, other animations, combat values, Mana and cooldown are unchanged.

## Installation

For a project already on 0.1.4, replace only:

- `data/CC_AnimationProfiles.json` — Slot 3 source-facing `left`, offset +300px.

Keep `CC_ActorAnimation.js` v0.9.1.20. No Plugin Manager order / parameter change or atlas image replacement is required.

## Validation boundary

The JSON source-facing and +300px values are checked. Actual RPG Maker MZ 1.8.0 confirmation that the artwork is no longer flipped and the offset moves toward the enemy side remains pending. See [the 0.1.5 playtest checklist](PLAYTEST_SHIZURU_SACRED_PUNISH_ULTIMATE_0.1.5.md).
