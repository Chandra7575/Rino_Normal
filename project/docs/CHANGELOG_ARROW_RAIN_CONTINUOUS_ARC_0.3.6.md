# Arrow Rain Continuous Natural Arc — v0.3.6

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Change from v0.3.5

The v0.3.5 curved-flight / vertical-drop transition looked unnatural in the user's MZ playtest. This version removes that separate drop phase and restores a single continuous arc all the way to the visible ground line.

### Continuous flight path

- Each arrow follows one curved trajectory from its bow release point to the assigned scatter point on the enemy's visible ground line.
- The path uses a smooth sinusoidal ballistic arc:
  - Horizontal position advances continuously from launch to the current landing X.
  - Vertical position interpolates to the ground endpoint and subtracts a smooth sine-shaped arc lift.
  - Arc height uses a 0.22 distance ratio, capped at 175px, with the existing per-arrow variation.
- The arrow sprite's rotation is calculated from the analytic tangent of that same curve. It gradually turns downward as the arrow descends and reaches the ground. It no longer pauses, locks its horizontal position, or snaps into a separate vertical-drop animation.
- Minimum Arrow Rain flight duration returns to 0.30 seconds; maximum remains 1.10 seconds.

### Moving targets and target loss

- While the assigned target is valid, the arc endpoint follows its latest X position and rendered ground-contact Y.
- The rendered ground line uses `warriorEnemyVisualBottomOffset()`, including Database Bridge battler bitmap height, scale and anchor, with the core fallback when the visible battler artwork is unavailable.
- If a target becomes invalid, the projectile uses the target object's final finite world coordinates plus the last known ground-line offset.
- This also covers the edge case where the target moves and is removed between two projectile updates: an already-launched arrow must not retain the older pre-move point merely because it did not get another update while the target was alive.
- Later 3 / 3 / 4 release waves use those final known coordinates / ground offsets too. No retargeting is introduced.

### Preserved behavior

- Arrow Rain scatter remains **1.0 × live battlefield cell width**; the 26px per-impact collision radius is unchanged.
- Ten arrows release 3 / 3 / 4 after Slot 3 animation frames 11 / 12 / 13.
- Each arrow applies damage and its ARROW RAIN popup exactly once on ground contact, checking all valid enemy footprints against its individual 26px impact circle.
- An empty impact still completes its visual arc and landing lifecycle without damage or popup.
- Each landed arrow stays visible for 1.0 second, then fades over 0.7 seconds.
- Released projectiles continue updating during result state and are cleaned up when the battle scene terminates.
- Break Arrow / Skill ID 161 remains a larger straight projectile released at frame 15.
- Normal Archer arrows retain their frame-20 homing behavior.
- Mana / cooldown, critical context, Skill Chain context, Actor skill slots, schemaVersion 1 and plugin order #1–#18 are unchanged.

## Files changed

| File | Version | Change |
|---|---:|---|
| `project/js/plugins/CC_ArrowProjectile.js` | 0.3.6 | One continuous natural arc to the ground line, analytic tangent rotation, moving-target / final-known-position handling |
| `project/README.md` | — | Updated current Arrow Rain behavior and manifest |
| `project/docs/VERSION.txt` | — | Added v0.3.6 checkpoint |
| `project/docs/PLAYTEST_ARROW_RAIN_CONTINUOUS_ARC_0.3.6.md` | — | Added MZ playtest checklist |

Skill data is unchanged from v0.3.5. Replace only plugin #10.

## Validation

- **JavaScript syntax:** PASS — `CC_ArrowProjectile.js` v0.3.6 parses successfully.
- **Skill JSON:** PASS — schemaVersion 1 parses; Skill 163 remains at `scatterRadiusCells: 1.0` and `radiusPx: 26`.
- **Continuous trajectory harness:** PASS — the arrow rises, then descends to the ground endpoint along one uninterrupted curve; its rotation follows the curve's analytic tangent without a sudden direction snap.
- **Moving target:** PASS — a valid target moving during flight updates the endpoint; the projectile finishes at the latest rendered ground line.
- **Target-loss regression:** PASS — a target moved and became invalid immediately after first-wave release, before an intervening projectile update; all launched arrows and later 3 / 3 / 4 waves used the target's final known coordinates / ground offset.
- **Impact / lifecycle regression:** PASS — ten distinct hit events for ten successful impacts; empty impacts still land without damage; result-state update, 1.0-second hold, 0.7-second fade and scene cleanup pass.
- **Actual RPG Maker MZ 1.8.0 playtest:** **PENDING**.

Previous iteration: [CHANGELOG_ARROW_RAIN_GROUNDED_VERTICAL_DROP_0.3.5.md](CHANGELOG_ARROW_RAIN_GROUNDED_VERTICAL_DROP_0.3.5.md).
