# RPG Maker skill metadata adapter — CC_SkillDatabaseAdapter v0.1.0

**Plugin:** `CC_SkillDatabaseAdapter.js` v0.1.0  
**Dependencies:** `CC_Prototype.js`, `CC_SkillProgression.js` v0.3.2 or later  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** JavaScript syntax and focused MZ-shaped harness checks passed; actual in-editor MZ Playtest pending.

## Purpose

Connect the six existing custom battle-skill keys to native RPG Maker MZ Database → Skills records without replacing the tactical battle implementation.

Each database Skill is mapped by one Note tag:

- `<CCBattleSkill:warriorPowerSlash>`
- `<CCBattleSkill:knightGuard>`
- `<CCBattleSkill:archerVolley>`
- `<CCBattleSkill:archerPiercingShot>`
- `<CCBattleSkill:archerArrowStorm>`
- `<CCBattleSkill:mageNova>`

A tag key must resolve to exactly one database Skill. Duplicate mappings are rejected; an untagged / ambiguous key falls back to the existing custom battle metadata.

## Data read from $dataSkills

Only the following native database properties are read:

- Skill ID
- Name
- Icon Index
- Description

The adapter exposes the native full name and description in the long-press preview, draws the database icon in the preview and compact battle skill slot, and uses short slot labels to preserve the existing 1280×720 party-card geometry.

## Deliberately unchanged

The battle plugin remains authoritative for:

- Mana cost and cooldown.
- Target type, valid targets and target selection.
- Effect key, damage, radius and duration.
- Auto Skill behavior and custom skill availability.
- Skill rank scaling, ATK passive scaling, critical eligibility and damage resolution.

Native MZ MP / TP costs, damage formulas, scopes, effects, occasion restrictions, weapon requirements and learned-skill state are not imported or enforced by v0.1.0. Existing custom class skills remain available under the current battle rules.

## Implementation

- Added as optional plugin #14; plugin positions #1–#13 remain unchanged.
- The adapter runs after the existing skill-progression wrapper, so database metadata is added to the already-scaled skill config without replacing its tactical values.
- Database lookup is lazy; `$dataSkills` is read when battle skill configs are requested, after MZ has loaded database files.
- The plugin does not modify `$dataSkills`, Actors, Classes, saves or learned-skill lists.
- Public diagnostics are available through `CC_SkillDatabaseAdapter.diagnostics()`.

## Source-level validation

- JavaScript syntax compilation passed.
- A MZ-shaped harness mapped all six keys and verified that names, descriptions, IDs and icon indexes were read while custom costs, cooldowns, damage values, target types and effect keys remained unchanged.
- UI hooks were exercised for compact button icons and long-press preview icons / names.
- Duplicate skill-key tags and multiple distinct tags on a single Skill record were rejected.
- Lazy lookup after database load and the minimum SkillProgression dependency guard passed.
- The repository does not contain the project's `Skills.json`; actual database Note tags and visual rendering must be tested in the user's MZ project.

See [PLAYTEST_SKILL_DATABASE_ADAPTER_0.1.0.md](PLAYTEST_SKILL_DATABASE_ADAPTER_0.1.0.md).
