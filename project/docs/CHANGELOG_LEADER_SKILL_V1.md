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


## 2026-12-23 — Persistent battle HUD v0.1.1

- Bump `CC_LeaderSkill.js` to v0.1.1 and update its public API version.
- Add a compact persistent indicator beside the top boss HUD showing the leader's RPG Maker face portrait, leader name, Leader Skill name and party effect.
- Use a first-letter fallback while the face is unavailable or not configured.
- Keep the existing 1.8-second battle-start status message.
- Preserve Leader Skill activation, party damage modifiers, targeting, skills, party cards and plugin order.
- Record native Party / formation menu display as future work, not part of this change.

Validation: JavaScript syntax PASS; Leader Skill definitions JSON parse PASS; focused exact-source HUD / effect harness PASS (32/32). The underlying Leader Skill effects were user-confirmed in MZ 1.8.0 on 2026-12-23. The new persistent HUD needs its own MZ 1.8.0 playtest.


## 2026-12-23 — Integrated top HUD v0.1.2

- Bump `CC_LeaderSkill.js` to v0.1.2 and update its public API version.
- Remove the separate 320×50 floating battlefield badge from v0.1.1 after the user reported that its location was poor.
- Move the persistent Leader Skill display into the right side of the existing 54px top HUD, below the temporary status message.
- Keep the leader face portrait (18×18px), leader name, skill name and party effect on the second HUD row.
- Update core `CC_Prototype.js` to v0.9.9.98 to draw the optional row from `_ccLeaderSkillActive`, including cached face loading.
- Preserve boss HP display, battlefield area, FPS badge, bottom party cards, three active skill buttons, Leader Skill effect values, targeting and plugin order.
- Keep Party / formation menu presentation as future UI work.

Validation: core and Leader Skill plugin syntax PASS; extracted top-HUD method harness PASS (8/8). The previous Leader Skill effects remain user-confirmed in MZ 1.8.0; revised top-HUD placement needs its own MZ 1.8.0 playtest.


## 2026-12-23 — Integrated top HUD v0.1.2 MZ playtest accepted

- User confirmed that the revised integrated Leader Skill row looks good in the actual RPG Maker MZ 1.8.0 project.
- Accept the v0.1.2 location: the persistent Leader Skill portrait, leader name, skill name and party effect remain in the second row of the existing top HUD beneath temporary status text.
- The floating v0.1.1 badge remains removed; no new battlefield sprite is introduced.
- No plugin code, effect values, plugin order, battle layout or skill behavior changed for this playtest confirmation.
- The Party / formation menu display remains future UI work.
