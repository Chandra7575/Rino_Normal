# Changelog — CC_Prototype v0.9.9.110

## Reported behavior

When a melee Actor engaged an enemy in one lane, enemies in adjacent lanes also stopped advancing:

- Actor engages top-lane enemy: middle-lane enemy stops; bottom continues.
- Actor engages middle-lane enemy: top and bottom enemies stop.
- Actor engages bottom-lane enemy: middle-lane enemy stops; top continues.

## Root cause

The movement code was not necessarily blocking those adjacent enemies. `selectEnemyTargetPlayer` allowed every ordinary enemy to evaluate every living Actor. Melee target range used the gap between the enemy and Actor body footprints, which subtracts both body half-heights. At the current 720p layout, an Actor in an adjacent lane can therefore fall inside an ordinary melee enemy's configured attack range. The adjacent enemy independently acquires that Actor, sets `holdingAttackPosition`, and correctly stops moving to attack.

This accounts for the exact top / middle / bottom pattern: the immediately adjacent lane is close enough to acquire the same Actor, while the far lane is not.

## Fix

- Ordinary melee enemies may acquire an Actor only when both occupy the same nearest battlefield lane.
- Regular ranged Scouts use the same lane eligibility rule. Their existing lane-change AI is responsible for entering another lane before acquiring a target there.
- Bosses retain cross-lane target acquisition because their larger footprints and area-attack patterns are designed to threaten multiple allied rows.
- Attack range, target priority within the eligible lane, line-of-fire checks, enemy marching, stationary engagement anchors, crowd bypass and spawn rules remain unchanged.

## Validation

- Full plugin JavaScript syntax check: PASS.
- Focused target-acquisition tests: same-lane top and bottom accepted; adjacent top-to-middle, middle-to-top and middle-to-bottom rejected; boss cross-lane targeting preserved; inactive enemy rejected.
- Actual RPG Maker MZ 1.8.0 playtest: PENDING.

