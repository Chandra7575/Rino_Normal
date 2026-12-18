# Playtest checklist — role-aware passive progression v0.3.2

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_Critical.js` v0.7.1, `CC_ArrowProjectile.js` v0.1.4 (if installed), `CC_SkillProgression.js` v0.3.2, `CC_ProgressionUI.js` v0.2.0, `CC_ProgressionMenu.js` v0.7.0  
**Current result:** JavaScript syntax and focused source harness passed. Actual MZ Playtest pending.

## Install

1. Back up the current project and a save containing nonzero passive ranks.
2. Replace stable plugin #5 `CC_Critical.js` with v0.7.1.
3. Replace optional plugin #10 `CC_ArrowProjectile.js` with v0.1.4 when using Rino's projectile add-on.
4. Replace optional plugin #11 `CC_SkillProgression.js` with v0.3.2.
5. Replace optional plugin #12 `CC_ProgressionUI.js` with v0.2.0.
6. Replace optional plugin #13 `CC_ProgressionMenu.js` with v0.7.0.
7. Preserve the existing Plugin Manager order. The critical plugin remains #5; progression remains #11–13.

## Save migration

Use a copy of a save that has a nonzero old DEF passive rank:
- Verify its old `def` rank is moved to DMG RES.
- Verify the new DEF rank starts at 0.
- Verify Skill Points, HP / ATK / SPD ranks, skill levels and EXP remain unchanged.
- Test a save where `dmgRes` already exists; migration must preserve that value rather than overwrite it.
- Save, close and reload. Verify the migration is not repeated and the ranks remain stable.

Do not use a brand-new save as the only migration test.

## Passive values and battle calculations

- Confirm all passive ranks cost 1 Skill Point and remain capped at Rank 5.
- HP Rank 5: +5% Max HP. Current HP ratio must be preserved during recalculation.
- ATK Rank 5: +5% basic and direct active-skill damage. ATK UP / DOWN must continue to stack.
- DEF Rank 5: +5% actual RPG Maker Actor `param(3)` DEF rating. Confirm equipment / level / Class values are included in the base value.
- DMG RES Rank 5: -5% direct incoming damage after DEF.
- SPD Rank 5: +5% basic-attack cadence; movement speed and animation playback remain unchanged.
- Compare DEF Rank 0 / 5 with DMG RES Rank 0 / 5 independently and together.
- Test DEF UP / DOWN and Guard with DEF and DMG RES active. Guard must still reach its configured 70% at Skill Lv 5.
- Confirm Poison and Burn ticks bypass DEF and DMG RES. Confirm Guard still mitigates status ticks as before.

## Critical specializations

With default Plugin Manager values (10% chance / x1.50 multiplier):
- CRIT RATE Rank 0 = 10%; Rank 5 = 15%.
- CRIT DAMAGE Rank 0 = x1.50; Rank 5 = x1.60.
- Repeat with non-default Critical Chance and Critical Multiplier parameters. Passive bonuses must be additive to those parameters.
- Test WARRIOR basic attacks and Power Slash; ARCHER basic arrow impacts and all offensive skills; MAGE Arcane Nova.
- For an AoE skill, verify each target has an independent critical roll.
- Verify Guard, enemy attacks, Poison and Burn do not become critical.
- Verify critical popup value reflects actual HP lost after the existing target HP cap and Skill Chain multiplier.
- With the optional Archer projectile add-on enabled, verify the critical roll is applied at arrow impact and uses Rino's passive ranks.

## Role access and role changes

- WARRIOR / ARCHER / MAGE: show HP, ATK, DEF, DMG RES, SPD, CRIT RATE and CRIT DAMAGE.
- KNIGHT: show only HP, ATK, DEF, DMG RES and SPD.
- Attempt to purchase CRIT RATE as KNIGHT. It must be rejected without spending points.
- Buy critical ranks as an eligible role, change the Actor's RPG Maker Class to a KNIGHT-tagged Class, and verify the critical ranks remain saved but no longer affect hits or appear in the tree.
- Change back to an eligible tactical role. Verify the saved ranks become active again.
- Verify role assignment follows `<CCBattleRole:...>`, not Actor ID or Class display name.

## UI regression

- Test Character Info → UPGRADE with Reid / ARCHER, Priscilla / WARRIOR and Michelle / MAGE.
- Test Menu → Skills → Progression for mouse, touch, keyboard navigation, scrolling, detail refresh, purchase confirmation and point revalidation.
- Confirm DEF is described as a rating, DMG RES as damage mitigation, CRIT RATE as percentage points, and CRIT DAMAGE as multiplier increments.
- Check the full 1280×720 layout for clipped passive names, rank labels, values, buttons, detail text or footer overlap.
- Recheck old active skill levels, passive ranks, wallet balance and party-wide Change EXP behavior.

## Result recording

Record only behavior directly verified in RPG Maker MZ 1.8.0. Source checks alone do not count as an MZ Playtest.
