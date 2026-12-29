# Changelog — Shizuru Sacred Punish forward-direction correction 0.1.4

**Date:** 2026-12-30  
**Branch:** `feature/shizuru-sacred-punish-ultimate`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Source configuration updated; MZ visual test pending

## Cause

The Slot 3 atlas `actor_03_skill2.png` is authored facing right, while Shizuru's general profile uses `sourceFacing: "left"` for her other attack / skill sheets. The previous renderer inherited the profile-wide source direction for Slot 3 and mirrored the sheet as if it were left-facing. That reversed the visible pose and made the +300px offset appear to move backward.

## Fix

- Added validated optional `skillSourceFacingBySlot` profile overrides in `CC_ActorAnimation.js`.
- Shizuru's `CC_AnimationProfiles.json` now declares `skillSourceFacingBySlot["3"] = "right"`.
- Updated `CC_ActorAnimation.js` to **v0.9.1.20**.
- Slot-specific atlas source orientation now decides whether that sheet is mirrored.
- Skill art offset direction now follows the Actor profile's `defaultFacing` (combat-forward direction), independently of the atlas's source orientation.
- Preserved the existing **+300px** Slot 3 offset and ±400px validated range.

## Scope / preserved behavior

Only Shizuru's Slot 3 source orientation and visual offset direction change. Slot 1 / Slot 2, normal attack, idle, walk, damage, death, other Actors, animation timing, logical battlefield root, movement, collision, targeting, popup / VFX anchors, damage, Mana and cooldown remain unchanged.

The +300px visual offset applies only while Slot 3's skill animation is active. It resolves to zero when the animation changes state or ends, restoring the normal profile position.

## Installation

For a project already on 0.1.3, replace only:

1. `js/plugins/CC_ActorAnimation.js` — v0.9.1.20.
2. `data/CC_AnimationProfiles.json` — includes Slot 3 source-facing `right` and offset +300px.

Keep Plugin Manager order and parameters unchanged. No atlas image replacement is required.

## Validation boundary

The atlas orientation, per-slot facing rule, +300px offset and profile schema were source-checked. Actual RPG Maker MZ 1.8.0 confirmation that Shizuru faces the enemy side, moves forward, resets after the skill, and leaves other animations unchanged remains pending. See [the 0.1.4 playtest checklist](PLAYTEST_SHIZURU_SACRED_PUNISH_ULTIMATE_0.1.4.md).
