# Role-specific passive display — CC_ProgressionUI v0.2.0

**Plugin:** `CC_ProgressionUI.js` v0.2.0  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Syntax and source-layout checks passed; actual MZ visual Playtest pending.

The in-battle Character Info → UPGRADE screen now reads its passive list directly from the role-filtered progression API:
- Universal: HP, ATK, DEF, DMG RES and SPD.
- WARRIOR / ARCHER / MAGE: CRIT RATE and CRIT DAMAGE.
- KNIGHT: no offensive critical branches.

The compact passive rows use a 20px row height and 21px pitch so the seven-branch damage-role layout remains above the Character Info footer at the 1280×720 baseline.

Displayed values follow their effect type: ordinary percentage values, signed DMG RES, CRIT RATE percentage points, and CRIT DAMAGE multiplier increments. Purchases pass the current tactical role to the API and immediately synchronize the battle unit.

See [PLAYTEST_SKILL_PROGRESSION_0.3.2.md](PLAYTEST_SKILL_PROGRESSION_0.3.2.md).
