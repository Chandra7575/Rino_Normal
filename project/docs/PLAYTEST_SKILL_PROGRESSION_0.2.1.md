# Playtest checklist — Progression compatibility fixes v0.2.1

**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.2.1 and `CC_ProgressionUI.js` v0.1.1  
**Current result:** Source-level checks passed; actual MZ Playtest pending.

## Installation

1. Replace `js/plugins/CC_SkillProgression.js` with v0.2.1.
2. Replace `js/plugins/CC_ProgressionUI.js` with v0.1.1.
3. Keep the stable plugins 1–8, Actor Animation 9, and Arrow Projectile 10 unchanged.
4. Keep Skill Progression as plugin 11 and Progression UI as plugin 12.
5. Save Plugin Manager settings and launch Playtest.

## Actor-slot verification

The default intended mapping is:
- ARCHER slot → Actor 1 / Reid.
- KNIGHT slot → Actor 0 / Rook fallback (no persistent progression).
- MAGE slot → Actor 4 / Michelle.
- WARRIOR slot → Actor 2 / Priscilla.

Only the unassigned KNIGHT slot should lack Actor-owned progression. In particular, **Priscilla / WARRIOR should have the UPGRADE screen**.

Open F8 while the custom battle is running and paste this complete diagnostic:

```js
(() => {
    const scene = SceneManager._scene;
    const p = PluginManager.parameters("CC_DatabaseBridge") || {};
    console.log("CC_DatabaseBridge saved parameters", {
        WarriorActorId: p.WarriorActorId,
        KnightActorId: p.KnightActorId,
        ArcherActorId: p.ArcherActorId,
        MageActorId: p.MageActorId
    });
    const rows = (scene && scene._players || []).map((unit, index) => {
        const actorId = Number(unit && unit.databaseActorId) || 0;
        const actor = actorId > 0 ? $gameActors.actor(actorId) : null;
        const classData = actor ? $dataClasses[actor._classId] : null;
        const match = (classData && classData.note || "")
            .match(/<CCBattleRole\s*:\s*([A-Z0-9_]+)\s*>/i);
        const data = actorId > 0
            ? CC_SkillProgression.getActorData(actorId, unit.className)
            : null;
        return {
            slot: index + 1,
            unitName: unit && unit.name,
            slotRole: unit && unit.databaseActorSlotRole,
            databaseActorId: actorId,
            actorName: actor ? actor.name() : "NO ACTOR",
            databaseClass: classData ? classData.name : "",
            classRoleTag: match ? match[1].toUpperCase() : "NO TAG",
            battleRole: unit && unit.className,
            skillPoints: data ? data.unspentSkillPoints : "-",
            skills: data ? data.skills.map(skill => skill.name).join(", ") : "UNAVAILABLE"
        };
    });
    console.table(rows);
    return rows;
})();
```

Expected:
- Slot 1 has Actor ID 1 and ARCHER.
- Slot 2 has Actor ID 0 and is intentionally unavailable.
- Slot 3 has Actor ID 4 and MAGE.
- Slot 4 has Actor ID 2 and WARRIOR.

If Slot 4 shows Actor ID 0 or a different Actor ID, open Plugin Manager → CC_DatabaseBridge and set `WarriorActorId = 2`. Keep `KnightActorId = 0` unless you assign a different, real defensive Actor.

If Slot 4 shows Actor ID 2 but `classRoleTag = NO TAG`, check the Notes field of Priscilla's current RPG Maker Class and add `<CCBattleRole:WARRIOR>`. The v0.2.1 fallback should still show the prototype WARRIOR skill in the progression menu even while the note tag is missing, but the Class tag is still needed for correct database-driven role assignment.

## Progression UI tests

- Open Reid, Priscilla and Michelle from their bottom party portraits. Each should show UPGRADE.
- Confirm Rook displays NO ACTOR while `KnightActorId = 0`; this is expected.
- Open each available Actor's UPGRADE view. Confirm the skill roster matches the actual tactical battle role.
- On a Class without a valid role tag, verify the progression skill list follows the unit's effective prototype fallback role.
- Upgrade a skill. Confirm its level and point balance update.
- Long-press the matching bottom skill button and confirm the preview reflects the new skill level / damage, not the old cached value.
- Confirm the DEF passive row shows `-3%` at Rank 1 and `0%` at Rank 0.
- Confirm HP, ATK, DEF, and SPD rank purchases still work as intended.
- Save and reload, then verify that points, skill levels and passive ranks persist.

## Regression tests

- Confirm the four-character bottom party panel still shows the correct order and names.
- Confirm character inspection, UPGRADE / PROFILE navigation, panel close, and Cancel behavior work on all database-bound Actors.
- Confirm clicking inside the upgrade panel never issues battlefield selection, drag, or enemy target commands.
- Confirm combat damage, Mana use, cooldowns, Auto Battle, skill targeting, animations, Saren frame-12 damage, Rino's frame-20 arrow release, status effects, and Character Info remain unchanged except for purchased progression bonuses.

## Report

Record actual user playtest results in `PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.2.1.md`. Do not mark the stage confirmed from source-level checks alone.
