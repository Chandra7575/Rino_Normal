# Playtest — Configurable projectile impact-area modes

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Current status:** Source syntax / focused harness passed; actual MZ playtest pending.

## Installation

| Position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.2 |
| #17 | `CC_BattleSkillDefinitions.js` | 0.2.2 |
| #18 | `CC_ActorSkillExecution.js` | 0.4.6 |
| Data | `CC_BattleSkillDefinitions.json` | schemaVersion 1 |

Keep #1–#18 in the existing order. Do not change existing Actor skill IDs or slot assignments.

## Arrow Rain — spreadOnly

- [ ] Confirm Skill ID 163 definition loads with `impactArea.mode = "spreadOnly"`.
- [ ] Confirm 3 / 3 / 4 arrows release after animation frames 11 / 12 / 13.
- [ ] Confirm impact spread matches the footprint-scaled range: max 58×44 px, factors 0.34 / 0.32, minimum 20×16 px.
- [ ] With one enemy, confirm ten arrows land at scattered points around that enemy.
- [ ] Confirm each arrow damages only its assigned enemy, even when another enemy is near the landing point.
- [ ] Confirm each successful impact shows one skill damage popup.
- [ ] Confirm target assignment remains round-robin.
- [ ] Confirm invalid assigned targets disappear without damage or reassignment.
- [ ] Confirm Mana / cooldown, Skill Level, ATK scaling, criticals and Skill Chain behavior remain unchanged.

## damageArea — future projectile skill integration test

Use a temporary test projectile launched through the same `launchArrowProjectile` API with:

```js
impactArea: {
    mode: "damageArea",
    shape: "circle",
    radiusPx: 90,
    targetPolicy: "allValidEnemies"
}
```

- [ ] Place one target at the impact center, one enemy within 90 px, and another outside the radius.
- [ ] Confirm both in-range enemy footprints receive one damage event and one popup.
- [ ] Confirm the outside enemy receives no damage.
- [ ] Repeat with an ellipse (`radiusX` / `radiusY`) and verify horizontal / vertical range differences.
- [ ] Confirm each projectile resolves its own splash damage once, including overlapping projectiles.
- [ ] Confirm only active, living, non-entering enemies are eligible.
- [ ] Confirm a projectile whose original assigned target becomes invalid is discarded; it does not retarget another enemy.
- [ ] Confirm critical / Skill Chain context is applied independently to each affected enemy.

## Regression checks

- [ ] Break Arrow remains straight, frame-15 released and assigned-target-only.
- [ ] Normal Archer arrows remain homing and frame-20 released.
- [ ] Concentration remains a self-buff.
- [ ] Existing direct AoE skills using `targeting.effectTargets.mode: "areaAroundPrimary"` retain their existing range / row-distance filters.
- [ ] Definitions without `impactArea` retain their previous behavior.
- [ ] Invalid impactArea data fails definition readiness rather than silently inventing a radius.
- [ ] Plugin order #1–#18 remains unchanged.

Record visual scatter, hit count, popup count, damage values and any targeting / cooldown regressions.
