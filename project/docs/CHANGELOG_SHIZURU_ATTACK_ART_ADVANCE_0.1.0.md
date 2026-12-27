# Changelog — Shizuru basic-attack artwork advance 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Profile:** Shizuru / Actor 3 / KNIGHT  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Report

The user noticed that Shizuru's sword tip did not visually reach the enemy during her normal attack animation.

## Change

- Set `profiles.shizuru.attackAdvanceX` in `data/CC_AnimationProfiles.json` to **25 px**. The first source candidate used 18px; after evaluating the adjustment, the user selected 25px as the preferred reach.
- Reused the renderer's existing profile-level attack-art advance, already used by Saren.
- The renderer applies this offset only while Shizuru's animation state is `attack`.
- The advance follows the actual target side: +25 px when the enemy is to Shizuru's right, −25 px when the enemy is to her left.
- The battlefield root, movement / pursuit coordinates, body collision, target position, strike range, damage amount, attack cadence and hit timing are unchanged.
- Shizuru's existing `attackHitFrame: 14` remains unchanged. Her sword artwork advances visually; the frame-14 damage / popup event is not moved.
- Shizuru's idle, run, skill, damage, death and result states receive no attack advance. Rino and Saren profile values are unchanged.

## Validation

- `CC_AnimationProfiles.json` parses successfully.
- The configured value is within the renderer's validated 0–80px range.
- The complete `CC_ActorAnimation.js` source's actual `syncAnimationPosition()` method was exercised with test units / targets on both sides:
  - enemy to the right: artwork shifts +25px;
  - enemy to the left: artwork shifts −25px;
  - idle state: artwork shift remains 0px;
  - horizontal artwork mirroring remains enabled.
- Shizuru's attack hit frame remains 14.
- RPG Maker MZ 1.8.0 visual confirmation is pending; source-level checks do not establish an in-game pass.

## Files

- `project/data/CC_AnimationProfiles.json` — Shizuru `attackAdvanceX: 18`
- `project/docs/ANIMATION_STANDARD_V1.md` — documents the attack-art advance contract
- `project/docs/PLAYTEST_SHIZURU_ATTACK_ART_ADVANCE_0.1.0.md` — visual / regression checklist
