# Skill and passive progression interface — v0.2.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution target:** 1280×720  
**Status:** JavaScript syntax and isolated progression/UI integration tests passed; actual MZ Playtest pending.

## Agreed progression rule retained

Each Actor earns **1 skill point for every new level reached**. The v0.1.0 wallet and existing save fields are retained. Current skill points, lifetime points earned, and highest awarded level are not reset by this update.

## Skill availability and levels

All current class skills are available from character Level 1 at Skill Level 1. They are never locked behind character-level requirements.

| Tactical role | Current custom battle skills |
|---|---|
| WARRIOR | Power Slash |
| KNIGHT | Guard |
| ARCHER | Volley, Piercing Shot, Arrow Storm |
| MAGE | Arcane Nova |

Each skill can be upgraded from **Skill Lv 1 to Lv 5**. Each upgrade costs **1 skill point**.

- Direct-damage skills gain +10% of their configured base damage for each skill level above 1. Skill Lv 5 is +40% before the Actor's ATK passive and existing battle modifiers.
- Guard starts at 50% damage reduction. Each skill level above 1 adds 5 percentage points, reaching 70% reduction at Skill Lv 5.
- Skill level records are keyed by the custom battle skill effect identifier and stored per RPG Maker Actor. Progress is retained if the Actor changes class and later returns to a prior role.

The current roster is the existing custom battle skill set. This update does not yet map arbitrary RPG Maker `$dataSkills` IDs, database icons, or class-learning entries to the custom battle effects; that database adapter remains a separate integration task.

## Passive stat allocation

There are four passive stats. Each rank costs **1 skill point** and each stat has a maximum rank of 5.

| Passive | Effect per rank | Maximum at Rank 5 |
|---|---:|---:|
| HP | +5% maximum HP | +25% maximum HP |
| ATK | +5% basic attack and direct skill damage | +25% damage |
| DEF | -3% direct incoming damage | -15% direct damage taken |
| SPD | +5% basic-attack cadence | +25% attack cadence |

SPD changes the allied basic-attack interval; it does not change battlefield movement speed in this version. Passive DEF affects direct incoming damage and stacks with Guard and timed DEF buffs. Existing status damage behavior is retained: Poison/Burn ticks bypass passive DEF just as they bypass the existing direct DEF modifier.

HP upgrades increase maximum HP and preserve the Actor's current HP percentage. ATK and SPD update the buff/debuff base values, so existing timed ATK/SPD modifiers continue to layer on top of the permanent passive ranks.

No respec/refund feature is included in v0.2.0.

## UI and installation

- Updated `project/js/plugins/CC_SkillProgression.js` to v0.2.0. It retains the v0.1.0 point wallet and adds persistent skill levels, passive ranks, combat stat application and upgrade APIs.
- Added `project/js/plugins/CC_ProgressionUI.js` v0.1.0 as optional plugin 12.
- The new menu is opened from the existing flow: tap an ally portrait in the bottom party panel, then tap **UPGRADE** in the Character Info header.
- The panel lists the Actor's current-role skills and all four passive stats. **PROFILE** or Cancel returns to the existing profile. The top-right X closes the Character Info panel.
- Successful purchases spend one point, update the Actor save data, and synchronize the current battle unit immediately.
- Stable plugins 1–8, Actor Animation plugin 9, Arrow Projectile plugin 10, the core battle plugin and animation profile/atlas assets are unchanged.

## Source-level validation

Seventeen isolated integration checks passed, covering:

1. All three Archer skills start at Lv 1.
2. One point is earned per level above Level 1.
3. All four passive stats start at rank 0.
4. Rank-zero passives preserve existing battle values.
5. Skill Lv 1 preserves the current base damage.
6. A skill upgrade spends one point and reaches Lv 2.
7. Skill rank and ATK passive scale direct skill damage.
8. HP rank increases maximum/current HP while preserving full-health ratio.
9. ATK rank increases basic attack damage.
10. DEF rank reduces direct incoming damage.
11. Mage Arcane Nova is available at Level 1.
12. Mage skill rank scales Arcane Nova damage.
13. Knight Guard rank is copied to protected allies.
14. Guard Lv 2 produces 55% reduction.
15. SPD rank shortens the basic-attack interval.
16. Character Info's UPGRADE button opens the progression menu and lays out all seven Archer rows.
17. Clicking a skill row in the UI spends a point and upgrades that skill.

Both modified JavaScript files also passed syntax compilation. These isolated tests do not replace the actual RPG Maker MZ 1.8.0 Playtest. See [PLAYTEST_SKILL_PROGRESSION_0.2.0.md](PLAYTEST_SKILL_PROGRESSION_0.2.0.md).

## Compatibility and safety boundaries

- Existing v0.1.0 skill-point balances are preserved. The plugin does not grant retroactive level-up points on existing saves.
- All currently defined skills initialize at Lv 1 and all passive ranks initialize at 0 if the new fields are absent.
- No changes were made to the core combat formulas, critical system, Skill Chain system, damage popup system, status-effect definitions, target selection, Auto Battle planning, Actor Animation profiles, or projectile release timing.
- KNIGHT progression requires a real RPG Maker Actor ID assigned to the KNIGHT Database Bridge slot. The current KNIGHT slot is unassigned (ID 0), so the prototype-only Rook fallback does not yet have a persistent Actor progression wallet.
