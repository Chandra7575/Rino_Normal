# Out-of-battle progression category in Menu > Skills — v0.1.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_ProgressionMenu.js` v0.1.0  
**Dependencies:** `CC_SkillProgression.js` v0.2.2; `CC_ProgressionUI.js` v0.1.1  
**Status:** Syntax and isolated menu / purchase tests passed; actual MZ Playtest pending.

## Goal

Skill and passive purchases are now available outside combat through the normal **Menu → Skills** scene. This avoids requiring the player to open Character Info and upgrade during a battle.

## Integration

The plugin adds a `Progression` category to the existing `Window_SkillType` command list. Selecting it opens a dedicated progression screen; normal RPG Maker skill categories and skill usage are not replaced.

The progression screen has three panels:
- **Actor list:** distinct valid Actor IDs configured in Database Bridge, ordered by the custom battle slots (ARCHER, KNIGHT, MAGE, WARRIOR). Unassigned ID 0 is omitted.
- **Upgrade list:** the selected Actor's role skills and HP / ATK / DEF / SPD passive ranks.
- **Details:** selected upgrade's current rank/effect, next rank/effect, cost, and upgrade availability.

The header/status window displays the Actor's RPG Maker Class, tactical role, character level, available points and lifetime-earned points.

## Role handling

The selected Actor's valid `<CCBattleRole:...>` Class Note tag is authoritative. If the Class has no supported tag, the plugin supplies the same fallback slot role used by Database Bridge and by the v0.2.1 progression compatibility path.

The list is built from the saved `CC_DatabaseBridge` Plugin Manager parameters. It does not add Actors to `$gameParty` or change party order.

## Purchase behavior

- Skill purchase calls `CC_SkillProgression.upgradeSkill()`.
- Passive purchase calls `CC_SkillProgression.upgradePassive()`.
- The existing Actor-owned point balance, skill levels and passive ranks remain the source of truth.
- Each purchase still costs 1 skill point.
- A successful purchase refreshes the status, upgrade row and detail panel immediately.
- Custom battle stat values are applied when the custom battle scene next creates its units; the out-of-battle menu does not modify a running battle unit.
- No changes are made to the EXP bridge in v0.2.2.

The existing in-battle Character Info → UPGRADE screen is retained as a fallback. This stage adds the convenient out-of-battle path without removing the existing one before playtest.

## Installation

Install as optional plugin **13**, after:
11. `CC_SkillProgression.js` v0.2.2
12. `CC_ProgressionUI.js` v0.1.1
13. `CC_ProgressionMenu.js` v0.1.0

Keep plugin positions 1–12 unchanged. See `PLAYTEST_PROGRESSION_MENU_0.1.0.md`.

## Validation performed

- JavaScript syntax compilation passed.
- Isolated RPG Maker-style menu test confirmed the Progression category is appended beside a normal skill type.
- The category handler opened the dedicated progression scene.
- The Actor selector listed Reid / ARCHER, Michelle / MAGE and Priscilla / WARRIOR for the current configured IDs; Rook / KNIGHT with ID 0 was omitted.
- Selecting Priscilla loaded Power Slash and her passive list.
- Buying Power Slash reduced Priscilla's available points by one and increased its rank from Lv 1 to Lv 2.
- A guard in the skill-type update path prevents the custom Progression symbol from passing an undefined skill type to the normal skill list.

Actual RPG Maker MZ 1.8.0 testing remains required, particularly window layout / touch behavior, returning to the Skills category after cancel, and save/reload persistence.
