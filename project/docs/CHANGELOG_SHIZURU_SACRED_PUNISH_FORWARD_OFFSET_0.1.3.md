# Changelog — Shizuru Sacred Punish forward offset 0.1.3

**Date:** 2026-12-30  
**Branch:** `feature/shizuru-sacred-punish-ultimate`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Source configuration updated; MZ visual test pending

## Change

- Increased `profiles.shizuru.skillArtOffsetXBySlot["3"]` from +100px to **+300px forward** in `CC_AnimationProfiles.json`.
- Updated `CC_ActorAnimation.js` from v0.9.1.18 to **v0.9.1.19**.
- Raised profile validation for slot-specific art offsets from ±120px to **±400px**, so a later +400px test is supported.

## Scope and automatic reset

The correction is resolved only while Shizuru's animation state is `skill` and the active one-based skill slot is 3. When Sacred Punish completes or the actor transitions to idle, walk, damage, death, or another state, the slot-specific correction resolves to zero automatically. The existing base profile position is restored; no persistent displacement is stored.

Only rendered Shizuru Slot 3 artwork moves. The logical battlefield root, formation position, movement, collision, target selection, damage popup anchors, VFX anchors, other skills, other Actors, skill timing, damage, Mana and cooldown are unchanged.

## Installation

For an existing 0.1.2 installation, replace only these two files:

1. `js/plugins/CC_ActorAnimation.js` — v0.9.1.19.
2. `data/CC_AnimationProfiles.json` — Shizuru Slot 3 offset +300px.

Keep Plugin Manager order and parameters unchanged. No animation atlas or image asset replacement is required.

## Validation boundary

The JSON value and plugin validation limit are source-checked. Actual RPG Maker MZ 1.8.0 positioning, animation-end / interruption reset, facing direction and non-Slot-3 regression remain pending. See [the 0.1.3 playtest checklist](PLAYTEST_SHIZURU_SACRED_PUNISH_ULTIMATE_0.1.3.md).
