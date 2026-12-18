# Playtest checklist — live progression-node details v0.6.0

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.2.3, `CC_ProgressionUI.js` v0.1.2, `CC_ProgressionMenu.js` v0.6.0  
**Current result:** Source checks passed. Actual MZ Playtest pending.

## Node selection and detail refresh

1. Open Menu → Skills → Progression and choose Reid / ARCHER.
2. Click / tap an active skill circle. Confirm the bottom panel immediately changes to that skill and exact selected level.
3. Click / tap another rank in the same branch. Confirm title, owned value, selected value, gain, next rank and status all update.
4. Click / tap a passive circle. Confirm the panel switches to the selected stat and rank.
5. Repeat after scrolling to the bottom and return to the top. No stale detail from the previously selected node may remain.
6. Repeat with Michelle / MAGE and Priscilla / WARRIOR.
7. Move with Left / Right / Up / Down. The detail panel must follow keyboard selection exactly as it follows pointer selection.
8. Select already-owned, current, next-available, unaffordable and future locked nodes. Confirm each status and cost is accurate.

## Effect-preview examples

- HP Rank 3: Owned Rank 2 = +2% Max HP; Selected Rank 3 = +3%; Gain = +1%; Next Rank 4 = +4%.
- ATK Rank 3: +3% basic / direct-skill damage; Gain = +1%.
- DEF Rank 3: -3% direct damage taken; Gain = -1 percentage point. Status-effect ticks remain excluded.
- SPD Rank 3: +3% basic-attack cadence; Gain = +1%. Movement speed is unchanged.
- Direct-damage Skill Lv 3: +20% configured base skill damage, with +10% gained at that level.
- Guard Lv 3: 60% Guard reduction, with +5 percentage points gained at that level.

## Purchase flow

1. Select the immediate next rank and press OK.
2. Confirm the purchase prompt names the correct skill / stat and rank.
3. Cancel / choose No. No points or ranks should change.
4. Confirm a purchase. Exactly 1 Skill Point is spent and the detail panel refreshes to the new owned rank.
5. Confirm locked nodes remain unavailable until earlier ranks are learned.
6. Confirm unaffordable nodes show the required point and cannot be purchased.

## Layout regression

- Verify the five-row bottom panel does not clip title, description, current / selected effect, gain, next rank, cost or status at 1280×720.
- Confirm the bottom panel does not overlap the scrollable tree or Actor selector.
- Confirm node selection, cursor highlight, connector drawing and wheel / touch scrolling remain aligned.
- Confirm the existing in-battle Character Info → UPGRADE view and normal Menu → Skills categories still open.

## Related passive-balance test

Run [PLAYTEST_SKILL_PROGRESSION_0.2.3.md](PLAYTEST_SKILL_PROGRESSION_0.2.3.md) for full battle-stat verification.

## Result recording

Record actual RPG Maker MZ observations after testing. Source-level checks alone do not count as an MZ Playtest.
