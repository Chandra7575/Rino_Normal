# Changelog — Shizuru / Actor 3 animation integration 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Integrated

- Added Shizuru / Actor 3 as the KNIGHT database actor; Actor 3 uses Class ID 4 (Knight).
- Set the Database Bridge source default `KnightActorId` to 3; existing saved Plugin Manager values still need manual verification.
- Added the `shizuru` animation profile and KNIGHT → Actor 3 mapping to `CC_AnimationProfiles.json`.
- Mapped idle, run, normal attack, skill slots 1–3, damage, death and result to the nine `actor_03_*.png` sheets.
- Added per-sheet source cell-width support to `CC_ActorAnimation.js` v0.9.1.13. Standard profiles still default to 540×640.
- Declared `actor_03_skill2` as 965px wide per source cell, matching its 5790×3200 six-column / five-row atlas. The other eight Shizuru sheets use 540×640 cells.
- Preserved all original PNG files without editing, resizing or cropping them.
- Left Actor 3's existing `faceName` and `characterName` database graphics unchanged because no face portrait or MZ character-sheet graphic was included in the battle animation upload.
- Added Shizuru asset notes, updated install instructions, animation standard, project roster and version history.

## Not changed

- Shizuru's three skill definitions, Mana costs, cooldowns, healing, barrier behavior and damage scaling.
- Existing Rino / Saren profiles, pivots, hit timing, assets, VFX and battle behavior.
- Plugin load order.

## Source validation

- All nine Actor 3 PNGs are present in the branch.
- Eight PNGs are 3240×3200; `actor_03_skill2.png` is 5790×3200.
- Every image matches six columns × five rows; Shizuru Slot 3 cell width calculates to 5790 ÷ 6 = 965px.
- Profile sheet-width override is limited to the declared `actor_03_skill2` sheet.
- Actor 3 maps to KNIGHT in the animation manifest and to Class ID 4 in the RPG Maker Actor database.
- JSON parsing / structural checks and JavaScript syntax parsing pass. Actual RPG Maker MZ visual playtest remains pending.
