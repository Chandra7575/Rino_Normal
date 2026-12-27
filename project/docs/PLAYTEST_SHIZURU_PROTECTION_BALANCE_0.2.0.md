# Shizuru Protection — Balance Rebalance 0.2.0 Playtest Checklist

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source update pending in-game validation

## Installation

- [ ] Replace `data/CC_BattleSkillDefinitions.json`.
- [ ] Replace `data/Skills.json`.
- [ ] Replace optional plugin #13 `CC_ProgressionMenu.js` with v0.7.5.
- [ ] Keep plugin #13 after `CC_SkillProgression.js` and `CC_ProgressionUI.js`; all other plugin positions remain unchanged.
- [ ] Restart MZ and verify the current project files are loaded.

## Capacity and progression

- [ ] Skill 168's native description says 8% at Level 1 and +10% relative potency per level.
- [ ] Menu > Skills > Progression shows the correct absolute capacity percentages: 8.00%, 8.80%, 9.60%, 10.40% and 11.20%.
- [ ] Level 1 barrier uses 8% of Shizuru's actual tactical Max HP.
- [ ] Skill Levels 2–5 apply +10% relative growth per level, not +10 percentage points.
- [ ] With Shizuru at the default tactical MHP of 130, verify the floored capacities are 10 / 11 / 12 / 13 / 14 HP.
- [ ] If Shizuru's Max HP changes through progression, verify the barrier scales from the updated Max HP.

## Combat checks

- [ ] Protection still costs exactly 1 Mana and starts a 12-second Slot 2 cooldown.
- [ ] Each living deployed ally within 150 tactical pixels receives a barrier, including Shizuru.
- [ ] Allies outside range, defeated allies and entering allies do not receive a barrier.
- [ ] A regular 9-damage physical hit consumes 9 barrier HP; at Level 1 / 130 MHP, 1 HP remains.
- [ ] A following physical hit consumes the remaining capacity before excess damage reaches HP.
- [ ] A 14-damage Brute hit fully consumes the Level 5 / 130 MHP barrier.
- [ ] Stronger boss physical hits can break the barrier; Protection does not erase boss threat.
- [ ] Magical damage bypasses the barrier without consuming capacity.
- [ ] Poison / Burn ticks bypass the barrier without consuming capacity.
- [ ] Partial barrier absorption keeps its Protection shell visible while the exact barrier remains active.
- [ ] Full depletion starts the existing short shell fade; natural expiry at 12 seconds also removes it.
- [ ] Reapplication replaces the current barrier instead of stacking capacity or duration.
- [ ] Reapplying Protection during the previous duration does not leave the old shell bound to the refreshed barrier.

## Regression

- [ ] Saint Heal targeting and gameplay remain unchanged.
- [ ] Protection VFX still appears for the exact recipients and persists while their barriers remain active.
- [ ] Auto Skill remains disabled for Protection.
- [ ] Rino, Saren and unrelated skills are unchanged.
- [ ] No plugin errors, missing data or progression-menu warnings appear.

## Results

- Project revision:
- Test date:
- Shizuru actual tactical MHP:
- Skill Level tested:
- Observed barrier capacity:
- Regular enemy test:
- Brute test:
- Boss test:
- Progression menu: PENDING
- VFX persistence: PENDING
- Overall result: PENDING

**Balance note:** This is an initial conservative rebalance, not a final balance lock. Review team-wide absorption and near-continuous 12-second duration / 12-second cooldown uptime before increasing the base percentage further.