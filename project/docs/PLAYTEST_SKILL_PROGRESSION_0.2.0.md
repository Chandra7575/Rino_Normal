# Playtest checklist — Skill and Passive Progression v0.2.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.2.0 and `CC_ProgressionUI.js` v0.1.0  
**Current result:** Source-level tests passed; actual MZ Playtest pending.

## Installation

1. Back up the current MZ project and use a test save slot.
2. Replace `js/plugins/CC_SkillProgression.js` with the v0.2.0 source from this branch.
3. Copy `project/js/plugins/CC_ProgressionUI.js` into your game's `js/plugins/` folder.
4. Keep stable plugins 1–8, Actor Animation 9 and Arrow Projectile 10 exactly where they are.
5. Keep `CC_SkillProgression` as optional plugin **11**.
6. Enable `CC_ProgressionUI` as optional plugin **12**, immediately below `CC_SkillProgression`.
7. Save Plugin Manager settings and launch Playtest.

Do not add a second copy of either plugin. The v0.1.0 point-wallet save fields are migrated in place; do not delete the existing save.

## Opening the progression menu

1. Start a battle with an Actor who has at least one unspent skill point.
2. Tap that Actor's portrait in the bottom party panel to open Character Info.
3. Tap **UPGRADE** in the panel header.
4. Confirm the current class skill list, current skill levels, passive ranks and available point balance are visible.
5. Tap **PROFILE** or press Cancel to return to Character Info. Tap X to close the panel.

The menu is a Character Info subview, not a replacement for the battlefield targeting or dragging UI.

## Required skill tests

- Inspect an Archer. Confirm Volley, Piercing Shot and Arrow Storm are all listed at Skill Lv 1, including when the Actor is only Level 1.
- Inspect a Warrior. Confirm Power Slash is listed at Skill Lv 1.
- Inspect a Mage. Confirm Arcane Nova is listed at Skill Lv 1.
- Inspect a Knight Actor, once the KNIGHT Database Bridge slot is assigned to a real Actor ID. Confirm Guard is listed at Skill Lv 1.
- Upgrade one damage skill once. Confirm it becomes Lv 2, costs exactly 1 point, and its damage increases by 10% of configured base damage.
- Upgrade a damage skill to Lv 5. Confirm it cannot exceed Lv 5 and that it receives +40% configured base damage before ATK passive / temporary ATK modifiers.
- Upgrade Guard once. Confirm the protected row receives 55% damage reduction rather than the base 50%. At Lv 5, verify the intended 70% total Guard reduction.
- Confirm the skill row updates after purchase and that the same Actor retains its skill level after saving / reloading.

## Required passive tests

- Buy one HP rank. Confirm maximum HP increases by 5% and current HP preserves its previous percentage.
- Buy one ATK rank. Confirm basic attack damage and direct-damage skill values increase by 5%.
- Buy one DEF rank. Confirm direct incoming damage is reduced by 3%; timed DEF and Guard still apply.
- Confirm Poison/Burn status ticks retain their existing damage behavior and are not reduced by passive DEF.
- Buy one SPD rank. Confirm the basic-attack interval is shorter by the expected cadence multiplier. Battlefield movement speed should remain unchanged.
- Test each stat at rank 5. Confirm rank 5 is the cap and the UI does not permit a sixth rank.
- Confirm every successful skill/passive purchase costs exactly one point. Confirm no point is spent when the upgrade is already at maximum or the Actor has no available points.

## Save, battle and regression checks

- Save after buying at least one skill level and two different passive ranks. Return to title, reload, and confirm skill levels, passive ranks and remaining points are retained.
- Re-enter battle. Confirm passive stats are applied once, not compounded on every scene update or every new battle.
- Confirm Auto Battle, manual melee targeting, skill targeting, bottom skill buttons, animation playback, damage popups, Rino's frame-20 arrow release and Saren's frame-12 hit timing remain unchanged.
- Confirm closing the UPGRADE view does not accidentally select an ally, drag a character or assign an enemy target.
- Check the menu at 1280×720 and with both animated and non-animated Actor portraits.

## Diagnostic

Use F8 to inspect progression:

```js
CC_SkillProgression.getActorData(1)
```

The returned object includes the Actor role, level, unspent points, earned total, current skill levels and passive ranks.

## Report

Record user-confirmed outcomes in `PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.2.0.md`. Do not mark this stage complete from source-level tests alone.
