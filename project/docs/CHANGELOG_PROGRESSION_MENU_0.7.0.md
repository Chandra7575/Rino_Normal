# Role-gated passive tree and effect details — CC_ProgressionMenu v0.7.0

**Plugin:** `CC_ProgressionMenu.js` v0.7.0  
**Dependencies:** `CC_SkillProgression.js` v0.3.2 or later; `CC_ProgressionUI.js` v0.2.0 or later  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Syntax and focused API checks passed; actual MZ Playtest pending.

- The six-column scrollable tree and five-row details panel are retained.
- The passive tree now follows the Actor's current `CCBattleRole`.
- All roles receive HP, ATK, DEF, DMG RES and SPD.
- WARRIOR / ARCHER / MAGE additionally receive CRIT RATE and CRIT DAMAGE.
- KNIGHT does not display or purchase the offensive critical branches.
- Passive detail rendering is metadata-driven: DEF rating is a positive stat increase; DMG RES is a negative incoming-damage percentage; CRIT RATE uses percentage points; CRIT DAMAGE uses multiplier increments.
- Passive purchases pass the role into the API for validation; a hidden role-specific node cannot be purchased through the menu.
- Existing mouse / touch / keyboard selection, scrolling, next-rank preview, ownership state, confirmation flow and 1-point purchases remain unchanged.

See [PLAYTEST_PROGRESSION_MENU_0.7.0.md](PLAYTEST_PROGRESSION_MENU_0.7.0.md) and [PLAYTEST_SKILL_PROGRESSION_0.3.2.md](PLAYTEST_SKILL_PROGRESSION_0.3.2.md).
