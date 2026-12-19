# Native RPG Maker Skill Presentation — M4C4 pilot

**Candidate versions:** `CC_Prototype.js v0.9.9.76`, `CC_ActorSkillExecution.js v0.3.1`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Syntax and focused source harness pass; actual MZ Playtest pending

## Purpose

Use the native RPG Maker Skill record as the displayed and presentation identity for an Actor-owned battle skill. The existing slot system already resolves Skill IDs, but the previous compact button label replaced the database name with a legacy label such as `VOLLEY`, and the Actor animation add-on only played its slot-specific character atlas clip.

## Changes

### `CC_ActorSkillExecution.js v0.3.1` — optional plugin #18

- Reads the native `$dataSkills[skillId]` fields `name`, `description`, `iconIndex`, and `animationId`.
- Uses the actual database name for both `name` and `shortName`, so the compact slot button now fits / truncates the real skill name instead of replacing it with `VOLLEY`.
- Keeps the native description in the existing long-press / hold preview.
- Exposes `databaseAnimationId` in the resolved Actor-owned slot configuration.
- After the existing `activateSkill()` chain reports success, plays the Skill record's native RPG Maker animation on the affected target sprite set.
- Supports MZ Effekseer animations through `Sprite_Animation` and legacy cell-based animations through `Sprite_AnimationMV`.
- For AoE skills, the native animation targets the exact unit set returned by the existing `skillEffectTargets()` geometry. Concentration therefore applies its database animation to all enemies hit by the current activation (one focused enemy when manual-focus restriction applies).
- Captures target Sprite references before the existing effect executor runs, so lethal hits do not lose their animation targets when an enemy unit is removed.
- Removes completed native animation Sprites during scene updates and cleans remaining instances on scene termination.
- Leaves the existing Actor-specific skill atlas animation intact. The Actor clip and native database animation can play together: the Actor performs the skill while the database animation appears on the affected target(s).
- Does not invoke native `Game_Action` execution and does not import MZ skill formulas, scopes, costs, effects, occasions, or learned-skill restrictions.

### `CC_Prototype.js v0.9.9.76` — core plugin #1

- Retains v0.9.9.75 native party selection through `$gameParty.battleMembers()`.
- Archer activation feedback now uses the resolved native skill name (for example, the Skill ID 162 database name) instead of hardcoded `VOLLEY`, `PIERCING SHOT`, or `ARROW STORM` headings.

## Concentration / Skill ID 162 behavior intentionally unchanged

This pilot changes skill presentation, not its tactical definition:

- Targeting: all valid enemies in Reid's strike range; a valid manual focus restricts the volley to the focused target.
- Damage: current definition base 26 per affected enemy, subject to existing progression / damage pipeline behavior.
- Mana: 1.
- Cooldown: 8 seconds.
- Poison: existing per-target chance/status wrapper remains unchanged.
- Existing target highlight, skill lock, hit damage, status application, popup, enemy defeat, Mana-on-kill and battle result behavior are not redesigned.

## Required local database setup

The source repository does not contain the user's full local RPG Maker database. The runtime reads the actual record at `$dataSkills[162]`.

In **Database → Skills → Skill ID 162 (Concentration)**:
1. Enter the desired official skill **Name**.
2. Enter the desired skill **Description**.
3. Select the desired **Animation** from the native RPG Maker animation dropdown. If Animation is set to **None**, `animationId` is zero and no native target animation will play; Reid's existing Actor skill atlas clip will still play.
4. Keep the Skill ID at 162 and retain its existing `<CCBattleSkill:archerVolley>` Note tag. Do not change the Actor 1 slot assignment or the custom skill-definition JSON for this presentation test.

The same native presentation fields are resolved for other Actor-owned Skills as well. This slice does not change the custom battle effect definitions.

## Source validation

- `CC_Prototype.js v0.9.9.76`: JavaScript syntax compilation PASS.
- `CC_ActorSkillExecution.js v0.3.1`: JavaScript syntax compilation PASS.
- Focused mock-host harness: **20/20 assertions passed**.
- Covered: native name / shortName / description / icon / animation ID; modern Effekseer renderer selection; legacy MV renderer selection; correct multi-target AoE Sprite set; animation layer placement; existing Actor skill activation / clip preservation; completed animation cleanup; scene termination cleanup; no native animation after a failed activation; and diagnostics.
- This is a source-level harness, not an actual RPG Maker MZ Playtest. Complete the checklist in [PLAYTEST_NATIVE_SKILL_PRESENTATION_0.3.1.md](PLAYTEST_NATIVE_SKILL_PRESENTATION_0.3.1.md) before accepting the pilot.
