# Arrow Rain Battlefield Boundary Clamp — v0.3.7

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Problem

In the v0.3.6 MZ playtest, some Arrow Rain impacts appeared outside the lower enemy battlefield area. The orange scatter marker was clipped to the battlefield rectangle, but projectile destinations were not. A full 1.0-cell-radius circle around a target near the bottom edge can place landing points below the board (and points near a side can cross the enemy-field boundary).

## Fix

- Add a shared landing-point clamp using the live `scene._layout` rectangle: `left`, `splitX`, `top`, and `bottom`.
- The arrow sprite is centre-anchored and displayed at 78px long. Landing centres are kept 39px inside each edge so the full arrow graphic stays inside the enemy battlefield even when it points vertically.
- The clamp runs on every Arrow Rain flight update, not just at launch. A target that moves toward / beyond the board edge cannot drag the endpoint outside the visible area.
- The actual endpoint used by the arc and touchdown impact is clamped. Damage still resolves against the unchanged enemy-footprint collision logic.

## Preserved behavior

- Nominal scatter radius remains 1.0 live cell width; Skill 163's orange marker still shows the 1.0-cell disk clipped to the enemy battlefield.
- The separate per-impact collision radius remains 26px.
- The continuous arc and analytic tangent-aligned rotation from v0.3.6 are unchanged.
- Target-loss persistence, final-known enemy position, no-retarget behavior and the later 3 / 3 / 4 waves are unchanged.
- Ten arrows still release after Slot 3 frames 11 / 12 / 13.
- Each impact resolves once; empty impacts still land visually.
- The 1.0-second full-opacity ground hold and 0.7-second fade are unchanged.
- Break Arrow / Skill 161 and normal Archer attacks are unchanged.
- Skill data schema, Mana / cooldown, critical and Skill Chain context, plugin order #1–#18, and plugins #17 / #18 are unchanged.

## Files changed

| File | Version | Change |
|---|---:|---|
| `project/js/plugins/CC_ArrowProjectile.js` | 0.3.7 | Clamp actual Arrow Rain impact centres to enemy battlefield bounds with 39px projectile clearance |
| `project/README.md` | — | Document edge handling and the test-battle mana command |
| `project/docs/VERSION.txt` | — | Add v0.3.7 checkpoint and Mana script call |
| `project/docs/PLAYTEST_ARROW_RAIN_BOUNDARY_CLAMP_0.3.7.md` | — | Add boundary-focused MZ checklist |

Replace only plugin #10. No skill JSON change is required.

## Validation

- **JavaScript syntax:** PASS — plugin parses successfully.
- **Boundary helper:** PASS — bottom, top, left and right out-of-bounds points clamp to the safe board rectangle.
- **Bottom-edge barrage:** PASS — ten arrows released / landed for a target near the lower boundary; every final centre stayed inside the enemy battlefield with the full-sprite clearance.
- **Scatter marker:** PASS — marker radius remains 1.0 cell width (197.333px in the Normal mock layout).
- **Impact behavior:** PASS — no arrow resolved more than one impact; arrows whose landing circles did not intersect enemy footprints correctly dealt no damage.
- **Actual RPG Maker MZ 1.8.0 visual playtest:** **PASSED — user-confirmed 2026-12-22**.

## Mana test command

During an active prototype battle, use an RPG Maker Event → Script command:

```js
SceneManager._scene.gainMana(8);
```

This adds up to 8 Mana, capped at the prototype battle maximum of 8. Use a smaller argument to add a smaller amount.
