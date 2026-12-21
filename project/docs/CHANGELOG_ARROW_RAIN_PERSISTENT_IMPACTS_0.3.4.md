# Arrow Rain Persistent Impacts and Reduced Scatter — v0.3.4

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Behavior change

This update addresses the two Arrow Rain visual issues: the circular scatter was too large, and arrows could disappear when their assigned target became invalid or the battle entered its result state.

### Smaller circular scatter

- Skill ID 163 / Slot 3 now distributes its ten landing points in a circle with a radius of **0.75 × the live battlefield cell width** (half the previous 1.5-cell radius).
- The orange enemy-side scatter marker uses the same reduced radius and continues to follow its assigned enemy while that enemy remains valid.
- The separate **26px impact collision radius is unchanged**. The scatter disk determines where an arrow can land; it does not itself deal damage.
- At 1280×720, expected scatter radii are approximately 148px (Normal), 127px (Wide) and 111px (Boss).

### Persistent flight after target loss

- Each released arrow preserves its assigned target and last-known target position.
- If that target dies, leaves the battlefield or becomes invalid after release, the arrow continues its arc to the last-known target position. It is not cancelled or retargeted.
- Later 3 / 3 / 4 release waves retain the original assignment list and can still launch at saved anchors after a target has become invalid.
- On touchdown, the arrow independently checks all currently valid enemies whose visible footprints intersect its 26px impact circle. Thus, it can still damage another enemy under the impact point even when its original assigned target is gone.
- If no valid enemy intersects the impact point, the arrow still visibly lands and completes its ground lifecycle without damage or a popup.

### Touchdown, hold and fade

- Damage and the ARROW RAIN popup resolve exactly once at touchdown.
- The arrow remains at its final ground position at full opacity for **1.0 second**.
- It then fades smoothly over **0.7 seconds** and is removed.
- The landed arrow no longer has an active damage check; the visual hold / fade cannot cause repeat damage.
- Released arrows continue updating when the battle enters result state. Their display objects are cleaned up when the prototype battle scene terminates.

## Preserved behavior

- Ten arrows in three waves: 3 after Slot 3 frame 11, 3 after frame 12, 4 after frame 13.
- Skill ID 163 base damage remains 34 per successful enemy hit per arrow, before existing critical / Skill Chain modifiers.
- One enemy intersected by multiple impacts still receives one separate damage event and popup per arrow.
- Mana 2 and cooldown 14 seconds are committed once for the barrage.
- Captured critical and Skill Chain context is restored for each delayed impact.
- Break Arrow / Skill ID 161 remains a larger straight projectile released at frame 15.
- Normal Archer attacks remain homing projectiles released at frame 20.
- Actor Skill IDs, slot assignments, schemaVersion 1, and plugin positions #1–#18 are unchanged.

## Files changed

| File | Version | Change |
|---|---:|---|
| `project/js/plugins/CC_ArrowProjectile.js` | 0.3.4 | Persistent Arrow Rain flight / saved target anchors, exact-once touchdown damage, 1.0s ground hold and 0.7s fade, result-state updates, scene-exit cleanup |
| `project/data/CC_BattleSkillDefinitions.json` | schema v1 | Skill 163 `scatterRadiusCells` reduced from 1.5 to 0.75 |
| `project/README.md` | — | Updated behavior, manifest and install notes |
| `project/docs/VERSION.txt` | — | Added v0.3.4 checkpoint record |

`CC_BattleSkillDefinitions.js` v0.2.3 and `CC_ActorSkillExecution.js` v0.4.6 are unchanged. Replace only plugin #10 and `data/CC_BattleSkillDefinitions.json`; keep plugin order #1–#18 unchanged.

## Validation status

- **JavaScript syntax:** PASS — `CC_ArrowProjectile.js` v0.3.4 parses successfully.
- **Skill JSON:** PASS — schemaVersion 1 parses; Skill 163 uses `scatterRadiusCells: 0.75` and the unchanged `radiusPx: 26`.
- **Focused mock-scene harness:** PASS — all 10 arrows release in 3 / 3 / 4 waves after target loss; they finish and land during result state; zero-target impacts cause no damage but still hold / fade; successful impacts produce ten independent damage calls; the 1.0-second full-opacity hold, 0.7-second fade and scene-termination cleanup all pass.
- **Actual RPG Maker MZ 1.8.0 playtest:** **PENDING**.

Previous circular-scatter implementation: [CHANGELOG_ARROW_RAIN_CIRCULAR_SCATTER_0.3.3.md](CHANGELOG_ARROW_RAIN_CIRCULAR_SCATTER_0.3.3.md).
