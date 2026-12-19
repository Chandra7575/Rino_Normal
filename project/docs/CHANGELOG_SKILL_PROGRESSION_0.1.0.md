# Skill progression foundation — v0.1.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** User-confirmed working in the actual RPG Maker MZ 1.8.0 project on 2026-12-18.

## Agreed progression rule

Each Actor earns **1 skill point for every new level reached**.

- A new Actor at Level 1 starts with 0 points.
- Reaching Level 2 awards 1 point; reaching Level 3 awards another point.
- A multi-level EXP gain awards one point for each level crossed.
- The Actor's highest previously reached level is remembered. Losing levels and regaining an already-reached level does not award duplicate points.
- Existing saves are initialized at the Actor's current level with 0 unspent points. The plugin does not retroactively grant points; future level-ups award points normally.

## Implementation

Added `project/js/plugins/CC_SkillProgression.js` v0.1.0 as an optional plugin after `CC_ArrowProjectile.js`.

The plugin wraps RPG Maker MZ's `Game_Actor.setup` and `Game_Actor.levelUp` methods. It stores these enumerable fields directly on each Game_Actor instance so normal MZ save serialization retains them:

- `_ccSkillProgressionPoints`: current unspent balance.
- `_ccSkillProgressionLifetimeEarned`: total points earned before spending.
- `_ccSkillProgressionHighestLevel`: highest level that has generated points.

It also exposes `ccSkillPoints()`, `ccSkillPointsEarned()`, and `ccSpendSkillPoints(amount)` on Game_Actor, plus the read/spend helper `CC_SkillProgression` for diagnostics and future UI integration.

After the Database Bridge has bound Actors to battle units, the new plugin copies the Actor's current level and point totals to the unit. The existing Character Info Level label can therefore show the real RPG Maker Actor level.

## Scope deliberately unchanged

This is the progression wallet foundation only. It does not yet add the skill upgrade screen, passive-stat purchase options, skill definitions for empty slots, stat bonus calculations, or point spending UI. No combat damage formula, cooldown, skill effect, class role, animation, or stable plugin order was changed.

The existing configured battle skills remain available without a character-level unlock requirement. The future skill roster will follow the agreed design: skills are available from Level 1, and points improve chosen skills or passive stats.

## Validation

Isolated tests passed for:
1. Level 1 starts at zero points.
2. Level 1 → 2 awards exactly one point.
3. Three additional level-ups award three additional points.
4. Valid point spending succeeds and reduces only the unspent balance.
5. Overspending, zero, and fractional costs are rejected.
6. Losing and regaining a previously reached level does not duplicate an award.
7. Existing Actor data initializes without retroactive points, then awards the next level-up.
8. Battle units receive the linked Actor's level, unspent points, and lifetime earned total.
9. A level-up at the configured maximum level awards nothing.

These isolated tests do not replace the in-editor RPG Maker MZ 1.8.0 playtest. See [PLAYTEST_SKILL_PROGRESSION_0.1.0.md](PLAYTEST_SKILL_PROGRESSION_0.1.0.md).


## Actual RPG Maker MZ playtest confirmation — 2026-12-18

The user installed v0.1.0 in the actual RPG Maker MZ 1.8.0 project, ran the provided progression verification steps, and confirmed that it **worked correctly**. The in-editor progression foundation is therefore user-confirmed. A full F8 diagnostic object and individual numeric snapshots were not pasted into the conversation; see [the playtest confirmation record](PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.1.0.md).
