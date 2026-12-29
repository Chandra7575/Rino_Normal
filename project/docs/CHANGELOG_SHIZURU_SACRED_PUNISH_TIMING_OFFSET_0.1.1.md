# Changelog — Shizuru Sacred Punish timing and forward-offset test 0.1.1

**Date:** 2026-12-30  
**Branch:** `feature/shizuru-sacred-punish-ultimate`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Source checks pending final audit; actual MZ visual playtest pending

## User-provided animation breakdown

| Visible Slot 3 frame | Expected event |
|---:|---|
| 8 | Damage popup / hit result |
| 18 | Personal shield VFX appears |

The ordered gameplay action group (damage followed by Shizuru's self-barrier) is now queued immediately before visible frame 8. The target-grounded gold impact burst uses completed-frame callback 7, so it appears as visible frame 8. The persistent personal shell event uses callback 17, so it appears as visible frame 18; it uses the exact barrier object captured when the frame-8 gameplay effect applies.

## Forward offset test

- `CC_AnimationProfiles.json` adds `profiles.shizuru.skillArtOffsetXBySlot["3"] = 24`.
- `CC_ActorAnimation.js` v0.9.1.18 parses this optional one-based slot mapping and applies the X correction along the current artwork-facing direction.
- The 24px offset is active only while Shizuru's Slot 3 animation is displayed. Idle, run, basic attack, Saint Heal, Protection, damage, death and result clips retain their normal positioning.
- Only the rendered actor artwork moves. The tactical root, party card, movement, collision, targeting, damage popup anchor, projectiles and VFX anchors remain unchanged.

## Files updated

- `CC_ActorAnimation.js` v0.9.1.18 — optional `skillArtOffsetXBySlot` support.
- `CC_AnimationProfiles.json` — Shizuru Slot 3 offset +24px.
- `CC_BattleSkillDefinitions.json` — Skill 169 `executionTiming.frame` 10 → 8.
- `CC_BattleVFXPresets.json` — cast motes stop / target impact use callback 7 (visible frame 8); personal shell uses callback 17 (visible frame 18).
- `INSTALL.md`, `README.md`, `VERSION.txt` and Sacred Punish design / playtest documents updated.

## Preserved behavior

- Sacred Punish remains Skill 169 / Shizuru Slot 3, costs 2 Mana and has a 20-second cooldown.
- Single-target policy, 2.20× Effective ATK damage, Skill Level scaling, self-only 12% Max HP physical barrier, 10-second duration and replacement semantics are unchanged.
- Saint Heal, Protection, all other actor animation profiles / offsets, plugin positions and atlas assets are unchanged.

## Validation boundary

V8 syntax compilation and JSON / cross-file checks are required for this source update. RPG Maker MZ 1.8.0 visual confirmation remains pending for the frame-8 popup / impact, frame-18 shell appearance, forward position and regression cases. Source checks are not an MZ playtest.
