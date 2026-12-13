# Changelog 0.9.9.5 — Equipment-Ready Ally Attack Range

Target engine: RPG Maker MZ 1.8.0  
Resolution baseline: 1280×720 (16:9)  
Branch: `feature/free-enemy-movement`

## Character profile

The existing attack-range field now presents:

- **Effective maximum horizontal range** as the main value.
- **Base range** from the character.
- **Gear bonus** from equipment.

Current ranged values remain Archer 4.5 cells and Mage 4 cells. Both begin with a zero gear bonus. Melee units display **MELEE** rather than a cell count for now.

## Shared combat value

The core now stores `baseRangeCells` and `rangeBonusCells` separately. The existing `rangeCells` and pixel-based `range` values are recalculated as the effective range.

Equipment integration API:

```js
scene.setPlayerRangeBonusCells(unit, totalEquipmentBonusCells);
```

Pass the combined equipment bonus for the unit. The setter recalculates the effective values and refreshes the active range preview / profile when needed. Actual attacks, ranged previews, and Auto Battle already consume the shared effective `unit.range` value, so they remain consistent.

## Preserved

- Archer / Mage base horizontal ranges and the 0.8-lane vertical cap.
- Rounded ranged-area corners and matching hit-check / preview geometry.
- Melee reach and alignment.
- Ally collision separation, melee spacing, enemy movement, boss behavior, HUD, animation, and plugin load order.

## Validation

- Both modified JavaScript plugins pass syntax compilation.
- Source inspection confirms the equipment setter updates the effective range used by the existing combat and planning paths.
- Actual RPG Maker MZ 1.8.0 Playtest has **not yet been performed for this change**; verify profile layout and range display in the local project.
