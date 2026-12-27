# Playtest — Shizuru fixed-cell idle renderer test 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Build:** `CC_ActorAnimation.js` v0.9.1.14  
**Status:** In-engine test pending.

## Install

- [ ] Replace only `js/plugins/CC_ActorAnimation.js` with v0.9.1.14.
- [ ] Keep `data/CC_AnimationProfiles.json` unchanged.
- [ ] Keep plugin order and all plugin parameters unchanged.
- [ ] Do not alter `actor_03_idle.png` or any profile pivot / art offset.

## Shizuru idle A/B check

- [ ] Enter a battle with Shizuru stationary and wait through at least three complete idle loops.
- [ ] Watch the torso / waist alignment relative to the battlefield root, not the sword tip or arms.
- [ ] Check whether the left-right body slide is reduced or gone.
- [ ] Confirm Shizuru remains at the same overall size and vertical ground position.
- [ ] Confirm the idle still plays at 10 FPS and loops normally.

## Regression checks

- [ ] Shizuru walk, attack, skills, damage, death, and result clips still use the existing compact/cropped renderer.
- [ ] Shizuru frame-14 normal-attack damage timing remains unchanged.
- [ ] Rino and Saren idle / movement / attack animation are unchanged.
- [ ] Actor movement, facing flip, hit reactions, popups, and battlefield targeting remain unchanged.
- [ ] No console errors or atlas-loading failures.

## Result

- [ ] Fixed-cell idle removes or noticeably reduces the body slide.
- [ ] Fixed-cell idle looks the same as the prior build.
- [ ] Fixed-cell idle makes the slide worse.
- Notes / affected frames:

## Interpretation

- **Slide removed / reduced:** the compact crop or per-frame anchor compensation path is implicated.
- **No visible change:** inspect the original fixed-cell coordinates relative to the profile pivot, then the final Sprite transform.
- **Slide worse:** restore the previous plugin and investigate the fixed pivot / cell anchor convention before further edits.

This checklist is diagnostic only. It does not claim the issue is fixed.
