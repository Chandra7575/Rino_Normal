# Role-aware critical passives — CC_Critical v0.7.1

**Plugin:** `CC_Critical.js` v0.7.1  
**Target:** RPG Maker MZ 1.8.0  
**Status:** Syntax and critical-hit harness checks passed; actual MZ Playtest pending.

- Critical Chance and Critical Multiplier Plugin Manager parameters remain the base values (defaults 10% and x1.50).
- The hit-time attacker context now supplies the mapped Database Actor ID and current tactical role to `CC_SkillProgression`.
- WARRIOR / ARCHER / MAGE receive +1 percentage point CRIT RATE and +0.02x CRIT DAMAGE per purchased rank.
- Chance is clamped to 0–100%; passive-adjusted multiplier is capped at x3.50.
- Passive ranks are read at hit time, so current role changes are respected. A saved specialization rank does not affect a KNIGHT; the saved rank remains available if the Actor later returns to an eligible role.
- Critical eligibility is unchanged: allied normal attacks and offensive skills can crit; each AoE target rolls independently; Guard, enemy damage, Poison and Burn status ticks do not crit.
- Skill Chain stacking and critical popup context are retained.
- Plugin order is unchanged. This plugin remains stable plugin #5 and reads the progression API dynamically after optional plugin #11 has loaded.
- The focused harness verified a Rank 5 WARRIOR hit with a deterministic 15% roll uses x1.60 damage; a KNIGHT without active critical specialization did not crit under the same roll.
