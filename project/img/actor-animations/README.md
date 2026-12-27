# Actor animation atlases

**Playtest status:** Rino / Saren animation integration and the v0.9.1.1 atlas cache-stutter fix are user-confirmed in RPG Maker MZ 1.8.0. Shizuru / Actor 3 profile integration is source-checked; her new per-sheet atlas-width renderer and animation visuals still require MZ 1.8.0 playtest. Broader quality-preset / device stress testing remains future work.

The optional CC_ActorAnimation.js v0.9.1.13 add-on uses manifest schema v2 and one shared, data-driven renderer with optional profile-level per-sheet cell widths. No actor-specific JavaScript alignment branches are required. New profiles inherit neutral art-offset defaults X = 0px / bottom = 0px; per-character corrections belong in data/CC_AnimationProfiles.json.

- Rino / Actor 1 / ARCHER: shadow pivot (0.5, 0.59375), offset (0, 35), perFrame grounding for every state.
- Saren / Actor 2 / WARRIOR: ground pivot (0.5, 0.59375) / source-cell (270, 380), offset (-20, 30), perFrame grounding for all states.
- Shizuru / Actor 3 / KNIGHT: ground pivot (0.5, 0.59375), initial offset (0, 0), perFrame grounding for every state. `actor_03_skill2.png` declares 965px cells; other sheets use 540px cells. No attack-specific reference frames.

Each profile uses grounding.defaultMode and optional grounding.states overrides. Valid modes are perFrame and idleReference. perFrame preserves authored movement relative to the fixed pivot. idleReference uses the first visible idle frame's crop reference for states needing compatibility normalization. Explicit frameArtOffsetYByState data remains available for intentional per-frame corrections.

Enable CC_ActorAnimation.js as optional plugin 9 after CC_BuffDebuff.js. Keep CC_ArrowProjectile.js as plugin 10 after the animation add-on. The normal MZ Options screen provides Animation Quality and Ground Pivot Guides. Ground Pivot Guides defaults OFF; cyan marks the logical battlefield root and amber marks the profile pivot after visual offsets.

Copy actor_01/, actor_02/ and actor_03/ into img/actor-animations/. Rino and Saren use nine 3240×3200 atlases arranged as 6×5 cells of 540×640 pixels. Shizuru uses eight 3240×3200 atlases with 540×640 cells; `actor_03_skill2.png` is 5790×3200 with 965×640 cells. `sheetCellWidths` in the profile manifest declares this one wider sheet. Each actor has an independent display-scale baseline shared across its action sheets.
