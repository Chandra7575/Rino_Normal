# Leader Skill v1 — changelog

## 2026-12-23 — Source candidate

- Add optional plugin #19 `CC_LeaderSkill.js` v0.1.0.
- Add `data/CC_LeaderSkillDefinitions.json` schema v1, keyed by RPG Maker Actor ID.
- The first member of `$gameParty.battleMembers()` is the only leader. Only that member's skill may activate; no fallback to a later party member.
- Rino / Actor 1 receives Sharpshooter's Resolve: all deployed allies deal +5% damage.
- Priscilla / Actor 2 receives Vanguard's Resolve: all deployed allies take 5% less damage.
- Attack bonus covers allied normal attacks and active skills, including formula contexts and delayed projectiles.
- Damage reduction covers incoming damage routed through the custom battle's `damagePlayer()` method.
- Adds a battle-start status message announcing the active leader and effect.
- Leaves plugins #1–#18, their order, Actor Notes, database records, three active skill slots, battle-start passive assignments, progression, saves, Mana, cooldowns, skill data and assets unchanged.

Validation: plugin syntax PASS; definition JSON parse PASS; exact-source harness PASS (16/16). Actual RPG Maker MZ 1.8.0 playtest: PENDING.
