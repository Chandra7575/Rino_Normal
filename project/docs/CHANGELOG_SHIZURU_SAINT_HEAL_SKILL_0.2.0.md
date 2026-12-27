# Changelog — Shizuru Saint Heal automatic lowest-HP targeting and VFX 0.2.0

**Historical revision:** superseded by [Saint Heal 0.3.0](CHANGELOG_SHIZURU_SAINT_HEAL_SKILL_0.3.0.md), which restores HP-percentage selection and replaces the recipient / caster motion.

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Automatic recipient selection

- Updated native Skill 169 `Saint Heal` description to specify automatic selection of the living ally with the lowest current HP value.
- Changed Skill 169's tactical primary-target mode from `selectedAlly` to `lowestHpAlly`.
- The candidate set is the deployed living party and includes Shizuru herself. Defeated, entering or invalid-HP units are ignored.
- The comparison is by current `hp` value, not HP percentage. Equal current-HP values retain deployed-party order.
- Upgraded `CC_Prototype.js` to v0.9.9.118. The skill queue no longer enters manual ally-pick mode for this definition; it selects the lowest-HP ally automatically and re-evaluates the recipient while the command waits to activate.
- Upgraded `CC_BattleSkillDefinitions.js` to v0.3.1 to validate `lowestHpAlly` for `singleAlly` definitions.
- Upgraded `CC_ActorSkillExecution.js` to v0.5.7 to accept the validated automatic ally-target mode and execute its existing visual-only preview action.
- Other skills using `selectedAlly` retain their manual selection behavior.

## VFX revision

- Upgraded `CC_BattleVFX.js` to v0.8.21 and revised the `shizuru_saint_heal` preset in `CC_BattleVFXPresets.json`.
- Recipient effect: removed the three twisting ribbons and replaced them with one centered, tapered pale-green / white vertical bloom, a soft glow and 16 larger rising spark motes. It stays anchored to the selected recipient's live animation ground point.
- Caster effect: increased Shizuru's mote scale from 0.14 to 0.42, opacity from 0.78 to 0.98, shortened emission interval from 5 to 3 ticks and extended mote life from 24 to 28 ticks.
- Event timings remain unchanged: recipient bloom after completed `skill0` frame 10; caster motes emit from frame 11 through frame 25, then stop and fade naturally.
- No new sprite-sheet assets, broad screen flash, permanent aura or floor ring were added.

## Gameplay boundary

Saint Heal remains a **visual-only preview**, not a completed heal. The preview continues to use 0 Mana and 0 cooldown only to make presentation testing repeatable. It does not restore HP. No healing amount or other balance value was invented.

## Source validation

- All four modified JavaScript plugins compile.
- `Skills.json`, `Actors.json`, `CC_BattleSkillDefinitions.json` and `CC_BattleVFXPresets.json` parse.
- Skill 169 passes the active skill-definition validator with zero issues.
- Actor Skill Kit / definition cross-validation passes: 9 / 9 legacy mappings and 1 / 1 configured Saint Heal assignment.
- Focused queue harness selects the lowest current HP value, ignores defeated / entering allies, reselects if another ally becomes more injured while queued and reaches READY without a manual target click.
- Focused recipient-VFX harness creates one glow, one vertical beam and 16 rising motes; no old twisting wisp entries are created.
- All seven VFX presets pass the component / event schema validator.
- Actual RPG Maker MZ 1.8.0 battle click, targeting and visual acceptance remains pending.
