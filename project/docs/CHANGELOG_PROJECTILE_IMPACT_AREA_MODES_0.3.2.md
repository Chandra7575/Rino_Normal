# Changelog — Configurable projectile impact-area modes

**Date:** 2026-12-21  
**Engine target:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`

## Goal

Make projectile impact geometry configurable per skill, with two reusable behaviors for current and future projectile skills. Arrow Rain / Skill ID 163 uses the first behavior only.

## Supported impact-area modes

### `spreadOnly`

The projectile landing point is offset around its assigned enemy according to the skill's configured shape / range. The damage event remains locked to the assigned enemy. Other enemies near the scattered landing point are not hit.

Supported fields:
- `shape: "ellipse"`
- `radiusX`, `radiusY`: maximum horizontal / vertical radii in battlefield pixels.
- `scaleWithTargetFootprint`: optional boolean.
- `footprintScaleX`, `footprintScaleY`: scale factors applied to target width / height.
- `minRadiusX`, `minRadiusY`: lower radius limits when footprint scaling is enabled.

### `damageArea`

The projectile lands at its target-centered impact point and deals damage to every active, living, non-entering enemy whose visible footprint intersects the configured area. Each affected enemy receives a separate normal skill damage event and popup.

Supported shapes:
- Circle: `shape: "circle"`, `radiusPx`.
- Ellipse: `shape: "ellipse"`, `radiusX`, `radiusY`.
- Optional `targetPolicy` must be `"allValidEnemies"`.

The modes are mutually exclusive per projectile skill definition. Non-projectile direct AoE skills continue to use `targeting.effectTargets.mode: "areaAroundPrimary"`.

## Arrow Rain configuration

Skill ID 163 now stores this in `data/CC_BattleSkillDefinitions.json`:

```json
"impactArea": {
  "mode": "spreadOnly",
  "shape": "ellipse",
  "radiusX": 58,
  "radiusY": 44,
  "scaleWithTargetFootprint": true,
  "footprintScaleX": 0.34,
  "footprintScaleY": 0.32,
  "minRadiusX": 20,
  "minRadiusY": 16
}
```

This preserves the v0.3.1 spread behavior: radius caps 58×44 px, footprint factors 0.34 / 0.32, and minimum radii 20×16 px. Its ten arrows still release 3 / 3 / 4 and each arrow damages only its assigned round-robin target. It does not gain splash damage.

## Implementation

- `CC_BattleSkillDefinitions.js` v0.2.2 validates the optional top-level `impactArea` object. Schema version remains 1; definitions without this property are unchanged.
- `CC_ActorSkillExecution.js` v0.4.6 passes the skill's data-owned impactArea to the Arrow Rain queue.
- `CC_ArrowProjectile.js` v0.3.2 reads per-projectile impact configuration, computes spread-only landing coordinates from the skill data, or resolves real circle / ellipse damage areas against active enemy footprints. All affected damage still uses the existing Actor critical context, Skill Chain context, skill popup and damage pipeline.
- Break Arrow remains a straight single-target projectile. Normal Archer arrows remain homing.

## Validation

- Syntax parse: **PASS** — CC_BattleSkillDefinitions.js v0.2.2, CC_ActorSkillExecution.js v0.4.6, CC_ArrowProjectile.js v0.3.2.
- Definition validation harness: **PASS** — valid spreadOnly and damageArea configurations accepted; invalid damage radius rejected.
- Projectile harness: **PASS** — custom spread range scatters ten arrows but damages only the assigned enemy; circular impact damages the assigned enemy and nearby enemy but not a distant enemy. Ellipse tests use enemy footprint intersection.
- Actual RPG Maker MZ 1.8.0 playtest: **PENDING**.

## Installation

Replace plugin #10 `CC_ArrowProjectile.js` v0.3.2, plugin #17 `CC_BattleSkillDefinitions.js` v0.2.2, plugin #18 `CC_ActorSkillExecution.js` v0.4.6, and `data/CC_BattleSkillDefinitions.json`. Keep plugin order #1–#18 unchanged.
