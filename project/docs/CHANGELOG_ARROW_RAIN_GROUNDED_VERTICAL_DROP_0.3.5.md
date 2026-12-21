# Arrow Rain Wider Scatter and Vertical Ground Drop — v0.3.5

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Changes from v0.3.4

This adjustment addresses two playtest observations: Arrow Rain's scatter area needed to be slightly wider, and the arrows looked suspended because their previous arc ended at the enemy anchor without a distinct ground-contact descent.

### Scatter radius

- Skill ID 163 / Slot 3 now distributes its ten landing points inside a circular disk with radius **1.0 × the live battlefield cell width**.
- This increases the previous 0.75-cell scatter by one third, while remaining smaller than the original 1.5-cell version.
- Expected marker / scatter radii at 1280×720:
  - Normal: approximately 197px.
  - Wide: approximately 169px.
  - Boss: 148px.
- The separate per-impact collision radius remains **26px**. The larger scatter disk only changes where arrows can land; it does not widen the damage collision circle.

### Curved flight, then vertical ground drop

Each Arrow Rain projectile now has a two-phase trajectory:

1. **Curved flight:** the arrow follows its existing arcing movement from the Archer toward a point above its assigned landing coordinate.
2. **Vertical descent:** horizontal movement stops. The arrow rotates point-down and descends vertically by **56px** to the final ground-contact coordinate.

The final Y position is aligned to the enemy's visible ground line using the existing core method `warriorEnemyVisualBottomOffset()`. When Database Bridge battler artwork is present, the helper uses its rendered bitmap height, scale and anchor. The core's existing footprint-based fallback is used if that artwork is not available.

The vertical descent lasts approximately 0.14–0.30 seconds, depending on the projectile's total flight duration. At the start of that phase, the arrow freezes its exact landing X/Y coordinate. A target that keeps moving cannot bend or drag the arrow sideways while it is dropping. Arrow Rain's minimum flight duration is now 0.45 seconds so the descent remains visible even for close targets.

### Target loss and impact behavior retained

- Target position snapshots now include the visible ground-contact Y coordinate.
- If the assigned target dies, disappears or leaves the battlefield, each released arrow completes its path to the saved ground position. No retargeting is introduced.
- The arrow resolves damage / popup once on ground contact, checking every currently valid enemy whose footprint intersects the unchanged 26px impact circle.
- If no valid enemy intersects the point, the arrow still touches down and completes its visual lifecycle without damage.
- The landed arrow remains visible for 1.0 second, then fades over 0.7 seconds.
- Arrows continue updating during battle result state and are cleaned up at scene termination.

## Preserved behavior

- Ten arrows total; release waves remain 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- Base damage remains 34 per enemy hit by each arrow, before existing critical / Skill Chain modifiers.
- Multiple arrows hitting one enemy still create separate impact damage events / popups.
- Mana 2 and cooldown 14 seconds are committed once for the barrage.
- Captured critical and Skill Chain context is restored for each delayed hit.
- Break Arrow / Skill ID 161 retains its frame-15 straight projectile and existing damage behavior.
- Normal Archer arrows retain their frame-20 homing behavior.
- Schema version 1, Skill IDs, Actor skill slots and plugin order #1–#18 remain unchanged.

## Files changed

| File | Version | Change |
|---|---:|---|
| `project/js/plugins/CC_ArrowProjectile.js` | 0.3.5 | 1.0-cell scatter, visible-ground target snapshots, curved flight / point-down vertical descent and retained impact / fade lifecycle |
| `project/data/CC_BattleSkillDefinitions.json` | schema v1 | Skill 163 `scatterRadiusCells` increased from 0.75 to 1.0 |
| `project/README.md` | — | Updated current Arrow Rain behavior / manifest |
| `project/docs/VERSION.txt` | — | Added v0.3.5 source checkpoint |
| `project/docs/PLAYTEST_ARROW_RAIN_GROUNDED_VERTICAL_DROP_0.3.5.md` | — | Added MZ playtest checklist |

`CC_BattleSkillDefinitions.js` v0.2.3 and `CC_ActorSkillExecution.js` v0.4.6 are unchanged. Replace only plugin #10 and `data/CC_BattleSkillDefinitions.json`.

## Source validation

- **JavaScript syntax:** PASS — `CC_ArrowProjectile.js` v0.3.5 parses successfully.
- **Skill JSON:** PASS — schemaVersion 1 parses; Skill 163 uses `scatterRadiusCells: 1.0` and unchanged `radiusPx: 26`.
- **Focused mock-scene trajectory harness:** PASS — marker radius is 1.0 cell width; ten arrows release 3 / 3 / 4; arrows retain saved ground positions after target loss; the curved phase transitions into a descent with both X and Y locked; horizontal movement stops, final rotation is point-down; landing Y matches the mocked visible ground line; zero-target impacts still land; ten valid impacts produce ten damage events; the 1.0-second hold, 0.7-second fade and scene cleanup pass.
- **Actual RPG Maker MZ 1.8.0 playtest:** **PENDING**.

Previous implementation: [CHANGELOG_ARROW_RAIN_PERSISTENT_IMPACTS_0.3.4.md](CHANGELOG_ARROW_RAIN_PERSISTENT_IMPACTS_0.3.4.md).
