# Playtest checklist — Skill Progression v0.1.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Plugin:** `CC_SkillProgression.js` v0.1.0  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Current result:** User-confirmed working in the actual RPG Maker MZ 1.8.0 project on 2026-12-18.

## Installation

1. Back up the current MZ project and use a test save slot.
2. Copy `project/js/plugins/CC_SkillProgression.js` into the game's `js/plugins/` folder.
3. Keep the stable eight-plugin order unchanged.
4. Keep `CC_ActorAnimation.js` and `CC_ArrowProjectile.js` in their existing order.
5. Enable `CC_SkillProgression` as optional plugin **11**, immediately after `CC_ArrowProjectile`.
6. Save Plugin Manager settings and launch Playtest.

No existing plugin needs to be replaced for this stage.

## Diagnostic checks

Open the in-game developer console (F8) and inspect an Actor:

```js
CC_SkillProgression.getActorData(1)
```

Expected fields include `level`, `unspentSkillPoints`, `totalSkillPointsEarned`, `highestLevelAwarded`, and `pointsPerLevel: 1`.

For a new Level 1 Actor, the expected initial values are 0 unspent points and 0 total points earned.

## Required tests

- Raise an Actor from Level 1 to Level 2. Confirm exactly 1 point is awarded.
- Raise the same Actor by three additional levels in one operation. Confirm the Actor gains exactly 3 more points.
- Spend 1 point through the diagnostic API `CC_SkillProgression.spend(1, 1)`. Confirm the unspent balance decreases by one while lifetime earned remains unchanged.
- Attempt to spend more points than the Actor owns. Confirm the call returns `false` and the balance is unchanged.
- Save, return to title, reload the test save, and confirm the unspent and lifetime totals are preserved.
- Lower the Actor's level and raise it back to a previously reached level. Confirm no duplicate points are awarded.
- Confirm the bottom party panel / Character Info Level still displays the Actor's current RPG Maker level.
- Confirm normal combat, skill buttons, Auto Battle, animation playback, and damage popups are unchanged.

## Save-migration behavior

When this plugin is first enabled on an existing save, each Actor starts with 0 points and records its current level as the baseline. Only future newly reached levels generate points. This avoids an unexpected automatic grant to existing saves.

## Report

The user installed the plugin, ran the progression verification steps, and confirmed that it worked correctly in the actual RPG Maker MZ 1.8.0 project. See [PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.1.0.md](PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.1.0.md) for the confirmation record. A detailed console snapshot was not supplied.
