# Playtest checklist — Menu > Skills progression v0.1.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.2.2, `CC_ProgressionUI.js` v0.1.1, `CC_ProgressionMenu.js` v0.1.0  
**Current result:** Source syntax and isolated UI / purchase tests passed; actual MZ Playtest pending.

## Installation

1. Copy `project/js/plugins/CC_ProgressionMenu.js` into the game's `js/plugins/` folder.
2. In Plugin Manager, add and enable `CC_ProgressionMenu` as optional plugin **13**.
3. Keep `CC_SkillProgression.js` v0.2.2 as plugin 11.
4. Keep `CC_ProgressionUI.js` v0.1.1 as plugin 12.
5. Do not change plugin positions 1–12.
6. Save Plugin Manager settings and run Playtest.

## Main flow

1. Open the normal RPG Maker main menu.
2. Open **Skills**.
3. Confirm the extra **Progression** category appears beside the Actor's normal skill types.
4. Open Progression.
5. Confirm the Actor-selection list appears on the left.
6. Select an Actor and press OK.
7. Confirm the current skills and four passive ranks appear in the middle list.
8. Select an upgrade and confirm its current effect, next effect and cost appear in the details panel.
9. Press OK with at least 1 point available.
10. Confirm the point balance decreases by exactly 1 and the selected skill level / passive rank increases by 1.
11. Press Cancel to return to Actor selection; choose another Actor.
12. Press Cancel again and confirm return to Menu → Skills. Open a normal skill type and confirm it still functions.

## Expected Actor list

With the current Database Bridge mapping:

| Display order | Actor | Role | Expected |
|---:|---|---|---|
| 1 | Reid | ARCHER | Visible |
| 2 | Rook | KNIGHT | Omitted while Actor ID = 0 |
| 3 | Michelle | MAGE | Visible |
| 4 | Priscilla | WARRIOR | Visible |

The displayed list omits the unassigned Rook slot, so the actual visible order should be Reid, Michelle, Priscilla.

## Actor / role and progression checks

- Reid shows VOLLEY, PIERCING SHOT, ARROW STORM and HP / ATK / DEF / SPD.
- Michelle shows ARCANE NOVA and all four passives.
- Priscilla shows POWER SLASH and all four passives.
- The displayed RPG Maker Class name and tactical role match Database Bridge.
- If a Class Note role tag is absent, the plugin uses the mapped battle-slot role as fallback.
- The available point count and lifetime-earned count match the values shown by `CC_SkillProgression.getActorData(actorId, fallbackRole)`.

## Purchase checks

- Purchase Priscilla's POWER SLASH once. Expected: Lv 1 → Lv 2; available points -1.
- Purchase one passive rank. Expected: rank +1; available points -1.
- Confirm current-effect and next-upgrade text refresh immediately.
- With 0 points, pressing OK must not change any upgrade and must display an insufficient-points message.
- At maximum skill level / passive rank, pressing OK must not spend points.
- Save, return to the title screen, reload, and confirm the point balance, skill levels and passive ranks persist.
- Start a custom battle and confirm the upgraded values are applied to the appropriate battle Actor.

## Normal Skills / regression checks

- Existing normal RPG Maker skill types remain visible.
- Selecting a normal skill type still displays its original skill list.
- The Progression category does not appear in the battle skill command window.
- Opening and closing Progression does not cause a blank normal skill list or an undefined skill-type error.
- Keyboard OK / Cancel / cursor navigation works.
- Touch selection works on all three columns at 1280×720.
- Help, status, upgrade list and detail text are not clipped or overlapping.
- Progression menu continues to list database-bound Actors even when an Actor is not a member of the normal `$gameParty`.

## F8 diagnostic

Run after loading the menu plugin:

```js
({
    progression: CC_SkillProgression.version,
    menu: CC_ProgressionMenu.version,
    sceneAvailable: typeof Scene_CCProgression === "function",
    actors: [1, 4, 2].map(id => {
        const actor = $gameActors.actor(id);
        const cls = actor ? $dataClasses[actor._classId] : null;
        const match = cls && (cls.note || "").match(/<CCBattleRole\s*:\s*([A-Z0-9_]+)\s*>/i);
        const role = match ? match[1].toUpperCase() : "";
        const data = actor ? CC_SkillProgression.getActorData(id, role) : null;
        return {
            id,
            name: actor ? actor.name() : "NOT FOUND",
            role: data ? data.role : "UNAVAILABLE",
            points: data ? data.unspentSkillPoints : "-"
        };
    })
});
```

## Report

Record successful actual MZ results in `PLAYTEST_CONFIRMATION_PROGRESSION_MENU_0.1.0.md`. Do not mark the stage confirmed from source-level tests alone.
