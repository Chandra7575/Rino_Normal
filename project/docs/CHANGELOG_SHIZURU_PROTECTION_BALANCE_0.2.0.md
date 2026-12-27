# Shizuru Protection — Balance Rebalance 0.2.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Source-updated candidate; in-game capacity, progression UI and combat-balance retest pending

## Balance change

Protection / Skill 168 increases its Level 1 barrier from **2% to 8% of Shizuru's Max HP**. The existing skill progression remains **+10% relative barrier potency per level**.

| Skill level | Barrier as % of Shizuru MHP |
|---|---:|
| 1 | 8.00% |
| 2 | 8.80% |
| 3 | 9.60% |
| 4 | 10.40% |
| 5 | 11.20% |

The executor continues to floor the calculated capacity to whole barrier HP:

`floor(Shizuru MHP × basePercent / 100 × (1 + (Skill Level − 1) × 0.10))`

At the default tactical Shizuru MHP of 130, the resulting capacities are 10 / 11 / 12 / 13 / 14 HP for Skill Levels 1–5. The final value always follows Shizuru's actual current tactical Max HP, including any applicable HP progression.

## Unchanged mechanics

- Mana cost: 1.
- Slot 2 cooldown: 12 seconds.
- Barrier duration: 12 seconds.
- Range: 150 tactical pixels.
- Each living deployed ally in range receives an independent barrier, including Shizuru.
- Only physical direct damage consumes the barrier; Magic, Poison and Burn bypass it.
- Reapplication replaces / refreshes the barrier; barriers do not stack.
- Auto Skill remains disabled.

## Files changed

- `data/CC_BattleSkillDefinitions.json`: Skill 168 `basePercent` changes from 2 to 8; `skillLevelBonusPercent` stays 10.
- `data/Skills.json`: native Skill 168 description now states the 8% Level 1 capacity.
- `js/plugins/CC_ProgressionMenu.js` v0.7.5: updates the skill description, level-by-level percentage preview and base-rank label to 8%.
- `README.md` and `docs/INSTALL.md`: current balance and plug-in version references updated.

The generic execution formula, barrier damage handling, barrier duration / expiry, target range, VFX preset and `CC_BattleVFX.js` are unchanged. Character Info's progression row continues to show the relative level bonus; the Menu > Skills progression tree shows the absolute 8.00–11.20% capacity.

## Validation boundary

Source-level checks must confirm the JSON values, all five progression percentages, the plug-in version and matching player-facing descriptions. The prior MZ smoke test was performed before this rebalance. Actual RPG Maker MZ 1.8.0 confirmation of the new capacity and progression display is not yet recorded.

See [the 0.2.0 playtest checklist](PLAYTEST_SHIZURU_PROTECTION_BALANCE_0.2.0.md).