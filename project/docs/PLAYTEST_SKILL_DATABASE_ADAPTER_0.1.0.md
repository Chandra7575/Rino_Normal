# Playtest checklist — RPG Maker skill metadata adapter v0.1.0

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_SkillDatabaseAdapter.js` v0.1.0 (optional #14)  
**Dependencies:** Existing plugin positions #1–#13 unchanged  
**Current result:** Source syntax and MZ-shaped adapter harness passed. Actual MZ Playtest pending.

## 1. Add Note tags in Database → Skills

Add exactly one matching tag to the corresponding RPG Maker Skill record. The tag belongs in that record's **Note** field, not its Description field.

| Custom battle skill | Exact Note tag |
|---|---|
| WARRIOR — Power Slash | `<CCBattleSkill:warriorPowerSlash>` |
| KNIGHT — Guard | `<CCBattleSkill:knightGuard>` |
| ARCHER — Volley | `<CCBattleSkill:archerVolley>` |
| ARCHER — Piercing Shot | `<CCBattleSkill:archerPiercingShot>` |
| ARCHER — Arrow Storm | `<CCBattleSkill:archerArrowStorm>` |
| MAGE — Arcane Nova | `<CCBattleSkill:mageNova>` |

Use one database Skill record per key. Do not put two different CC battle-skill tags on the same Skill record. If a corresponding database Skill does not exist yet, leave that mapping absent rather than reusing an unrelated Skill.

Save the database after adding tags.

## 2. Plugin installation

- Copy `CC_SkillDatabaseAdapter.js` into the project's `js/plugins/` folder.
- Enable it as optional plugin #14, immediately after `CC_ProgressionMenu.js` #13.
- Keep stable plugin positions #1–#8 and optional positions #9–#13 unchanged.
- Save Plugin Manager settings and run Playtest.

## 3. Metadata display

For each mapped class skill:

- Confirm the compact party-card slot shows its short label and native database icon.
- Long-press the skill slot and confirm the full native skill name, database icon and database Description appear in the preview.
- Confirm all six custom battle keys resolve to the intended Skill record.
- Confirm an untagged skill still uses its original custom battle name / description and no database icon.

## 4. Battle-rule regression

Confirm database metadata does not replace the tactical rules:

- WARRIOR Power Slash: 1 Mana, 7s cooldown, current custom single-target behavior.
- KNIGHT Guard: 1 Mana, 12s cooldown, current 5s lane Guard behavior.
- ARCHER Volley: 1 Mana, 8s cooldown, 26 base damage.
- ARCHER Piercing Shot: 1 Mana, 10s cooldown, 52 base damage.
- ARCHER Arrow Storm: 2 Mana, 14s cooldown, 34 base damage.
- MAGE Arcane Nova: 1 Mana, 10s cooldown, 38 base damage.

Also verify:

- Skill Point ranks still scale custom skill damage / Guard as before.
- ATK passive scaling still applies.
- Mana and cooldown are spent only on successful activation.
- Targeting, Auto Skill, movement locks, critical hit rules and damage popups remain unchanged.
- Changing an MZ Skill's MP cost, TP cost, damage formula or scope does not change the custom battle behavior.
- Custom battle skill availability is not blocked by `Game_Actor.isLearnedSkill()` in this adapter version.

## 5. Diagnostics

Open the MZ F8 developer console and inspect:

`CC_SkillDatabaseAdapter.diagnostics()`

Expected when all six tags are unique and present:

- `ready: true`
- `mappedKeys` contains all six keys
- `missingKeys` is empty
- `duplicateKeys` is empty
- `invalidSkillIds` is empty

A duplicate key must be rejected and reported rather than silently choosing one record.

## Scope note

This version integrates display metadata only. Native Class / Actor skill learning and learned-state gating are a separate later step, to be designed only after this metadata adapter passes the actual MZ Playtest.

Record actual MZ results after testing. Source-level checks do not replace an in-editor Playtest.
