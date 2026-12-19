# Playtest checklist — passive balance v0.2.3

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_SkillProgression.js` v0.2.3  
**Companion UI:** `CC_ProgressionUI.js` v0.1.2; `CC_ProgressionMenu.js` v0.6.0  
**Current result:** Source checks passed. Actual MZ balance Playtest pending.

## Install

1. Replace optional plugin #11 `CC_SkillProgression.js` with v0.2.3.
2. Replace optional plugin #12 `CC_ProgressionUI.js` with v0.1.2.
3. Install optional plugin #13 `CC_ProgressionMenu.js` v0.6.0 after #12.
4. Keep the stable eight-plugin order and optional plugins #9–10 unchanged.
5. Save Plugin Manager settings and launch MZ Playtest.

## Rank-value checks

For each passive, confirm the selected rank's total bonus is exactly its rank number in percent:

| Rank | HP | ATK | DEF | SPD |
|---:|---:|---:|---:|---:|
| 0 | 0% | 0% | 0% | 0% |
| 1 | +1% | +1% | -1% | +1% |
| 2 | +2% | +2% | -2% | +2% |
| 3 | +3% | +3% | -3% | +3% |
| 4 | +4% | +4% | -4% | +4% |
| 5 | +5% | +5% | -5% | +5% |

Confirm every rank still costs exactly 1 Skill Point and the rank cap remains 5. The source harness already verified the API returns these totals for each passive at all six ranks, but actual MZ display and runtime behavior still need this Playtest.

## Battle checks

- **HP:** Compare maximum HP at Rank 0 and Rank 5. Rank 5 should be 5% above the unmodified base value, with current HP ratio preserved when the unit is recalculated.
- **ATK:** Compare normal-attack damage at Rank 0 and Rank 5. Confirm direct-damage skills also receive the passive ATK multiplier.
- **DEF:** Compare ordinary direct HP damage at Rank 0 and Rank 5. Rank 5 should reduce direct incoming damage by 5%. Confirm Poison and Burn ticks are not reduced by this passive.
- **SPD:** Compare normal-attack cadence at Rank 0 and Rank 5. Rank 5 should use `baseInterval / 1.05`; battlefield movement and animation speed must remain unchanged.
- Confirm temporary ATK / SPD buffs and debuffs still stack as before.
- Confirm DEF passive reduction and Guard skill reduction stack, and Guard still reaches 70% at Skill Lv 5.
- Confirm Rino, Saren, Mage and other mapped Actors retain their correct Actor-owned progression.

## Save compatibility

- Load a save that already contains passive ranks and unspent points. Existing values must remain unchanged.
- The new percentage scale must apply to the existing rank; no points should be refunded or charged.
- Save, close and reload. Verify passive ranks and Skill Point balances persist.
- Confirm party-wide Change EXP still grants points to the mapped Database Bridge Actor outside the normal party.

## Result recording

Record only behaviors directly verified in the actual MZ project. Do not mark the balance changes confirmed from source checks alone.
