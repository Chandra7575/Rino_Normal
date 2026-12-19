# Linear passive-stat progression — CC_SkillProgression v0.2.3

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_SkillProgression.js` v0.2.3  
**Dependencies:** Existing core / Database Bridge integration; load before optional plugins #12 and #13  
**Status:** JavaScript syntax and source-level formula checks passed; actual MZ 1.8.0 balance Playtest pending.

## Change

All four passive stats now gain **1 percentage point per rank**. Rank 5 therefore grants 5% total—not the sum of ranks 1 through 5.

| Passive | Old scaling | v0.2.3 per rank | Rank 5 total |
|---|---:|---:|---:|
| HP | +5% Max HP | +1% Max HP | +5% |
| ATK | +5% basic / direct skill damage | +1% | +5% |
| DEF | -3% direct damage taken | -1% | -5% |
| SPD | +5% basic-attack cadence | +1% | +5% |

Rank 0 remains 0%. Ranks 1–5 give 1%, 2%, 3%, 4%, and 5%, respectively. Every passive rank still costs 1 Skill Point. The maximum rank remains 5.

## Runtime formulas

A shared `PASSIVE_STAT_PER_RANK_RATE = 0.01` constant now drives the battle modifiers:

- **HP:** `baseMaxHp × (1 + rank × 0.01)`.
- **ATK:** `baseDamage × (1 + rank × 0.01)`, including the passive ATK multiplier used when building direct-damage skill configurations.
- **DEF:** direct incoming damage is multiplied by `1 - rank × 0.01`. Poison and Burn status ticks remain excluded. Guard reduction still stacks separately.
- **SPD:** basic-attack interval is `baseInterval ÷ (1 + rank × 0.01)`. At Rank 5, attack cadence is 5% faster; movement speed and animation playback speed are unchanged.

The progression API now returns `perRankPercent = 1` for HP / ATK / DEF / SPD and calculates the total from the Actor's existing saved rank. The Character Info → UPGRADE panel reads those values and its footer now displays the 1% per-rank scale.

## Unchanged behavior

- 1 Skill Point is still awarded per new character level.
- Each active skill starts at Lv 1, can reach Lv 5, and costs 1 point per upgrade.
- Direct-damage skills still gain +10% configured base damage per skill level above Lv 1.
- Guard still starts at 50% reduction and gains +5 percentage points per skill level above Lv 1, up to 70% at Lv 5.
- Party-wide Change EXP mirroring from v0.2.2 remains intact.
- Skill-point balances, saved skill levels and saved passive ranks are not reset or migrated. Existing passive ranks simply use the new, lower effective percentages.

## Source validation

- All three updated plugin files compile as JavaScript.
- A runtime-shaped harness checked the progression API's per-rank and total-percent values for all four passives at Rank 0–5.
- Rank 5 battle checks covered +5% HP, +5% basic ATK, +5% direct-skill ATK, +5% faster attack cadence using interval / 1.05, and -5% direct damage taken.
- A status-damage check confirmed the DEF passive does not reduce Poison / Burn-style ticks.
- The in-battle progression panel's passive-scale legend was updated to 1% per rank.
- These are source-harness checks, not an actual RPG Maker MZ runtime test.

These checks do not substitute for an actual MZ Playtest. See [PLAYTEST_SKILL_PROGRESSION_0.2.3.md](PLAYTEST_SKILL_PROGRESSION_0.2.3.md).
