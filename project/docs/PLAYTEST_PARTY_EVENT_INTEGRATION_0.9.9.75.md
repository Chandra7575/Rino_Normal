# Playtest — Native RPG Maker Party Event Integration v0.9.9.75

**Engine:** RPG Maker MZ 1.8.0  
**Status:** Awaiting actual MZ Playtest

## Installation

Replace only plugin **#1 — `CC_Prototype.js`** with v0.9.9.75.

Keep plugins #2–#18, all plugin parameters, the Database Bridge Actor IDs, database records, skill-definition JSON, maps, and plugin order unchanged. Do not add a new plugin.

## Test A — Reid only

1. On a map event, add or retain **Reid / Actor 1** in the party.
2. Add a native event command: **Event Command → Party → Change Party Member → Remove → Priscilla / Actor 2**.
3. Add another native command: **Change Party Member → Remove → Michelle / Actor 4**.
4. Place the existing `StartPrototypeBattle` plugin command after those party changes.
5. Start the event and confirm that only Reid appears in the custom battle.
6. Confirm Reid can be selected, moved, attacked, and use all currently assigned skill slots as expected.
7. Confirm no invisible / extra Knight, Warrior, or Mage prototype unit is present.

Optional F8 console check while the custom scene is active:

```js
SceneManager._scene._players.map(unit => ({
  name: unit.name,
  actorId: unit.databaseActorId,
  archetype: unit.className
}))
```

For the Reid-only setup, the returned array should contain one entry with `actorId: 1`.

## Test B — Add party members back

1. Use **Change Party Member → Add → Actor 2** before starting another prototype battle.
2. Confirm the mapped Actor 2 unit appears with Reid.
3. Add **Actor 4** and confirm all three configured Actors appear.
4. Remove Actor 1, then confirm only the remaining configured party members are deployed.
5. Repeat a normal battle and a boss battle.

## Test C — Unsupported / empty battle party

1. Remove all configured Actors (IDs 1, 2 and 4) while leaving only an Actor not mapped in the Database Bridge.
2. Run `StartPrototypeBattle`.
3. Confirm the battle scene does not open and the map message explains that at least one configured Database Bridge Actor is required.
4. Restore a configured Actor and confirm the battle starts normally.

## Regression checks

- Plugin order remains unchanged; there is no new plugin.
- Database Bridge still binds the selected Actor's name, face, character graphic and Class-derived Combat Archetype.
- Actor Animation, Buff/Debuff indicators, Character Info, skill slots and progression UI only initialize for deployed Actors.
- No orphan animation art, buff indicators, portraits, or invisible units remain for removed Actors.
- Manual targeting, Auto Battle, movement, collision, damage, cooldowns, Mana, popups and battle result behavior remain unchanged.
- The previously confirmed multi-Actor party behavior remains intact when all configured Actors are in the active battle party.

## Result record

Do not mark v0.9.9.75 MZ-confirmed until the user reports the actual RPG Maker MZ 1.8.0 result. Record any F8 output or failing step separately from the source-level 7/7 harness result.
