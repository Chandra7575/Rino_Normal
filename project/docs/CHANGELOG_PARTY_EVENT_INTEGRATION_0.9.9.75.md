# Native RPG Maker Party Event Integration — CC_Prototype.js v0.9.9.75

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source syntax and focused harness passed; actual MZ Playtest pending

## Purpose

The custom `Scene_CCPrototype` previously created all four prototype slots regardless of the active RPG Maker party. This made the editor's native **Change Party Member** event command ineffective for this battle scene.

Version 0.9.9.75 makes the native RPG Maker battle party the source of active prototype deployment when the Database Bridge is enabled.

## Implementation

- Read `$gameParty.battleMembers()` and collect each active `Game_Actor.actorId()`.
- Match those IDs against `CC_DatabaseBridge.actorIds` (the configured WARRIOR / KNIGHT / ARCHER / MAGE slot mapping).
- Filter the original four slot templates **before** unit sprites are created. Only selected Actors are passed to Database Bridge binding, buff/debuff initialization, animation creation, skill-kit resolution and later battle updates.
- Actors in the reserve party or not mapped by Database Bridge do not create custom battle units.
- The `StartPrototypeBattle` plugin command now refuses to start when no configured Database Bridge Actor is present in the active MZ battle party. It writes a message to the map event message window and a console warning.
- If the Database Bridge or standard MZ party API is unavailable, the old four-slot prototype behavior remains the compatibility fallback.
- No changes to plugin order, database records, actor mappings, skill definitions, save schema, targeting, movement, or combat math.

## Event-editor workflow

Use the native RPG Maker MZ event command:

**Event Command → Party → Change Party Member**

For a Reid-only test:
1. Keep **Reid / Actor ID 1** in the party.
2. Remove **Priscilla / Actor ID 2**.
3. Remove **Michelle / Actor ID 4**.
4. Run the existing `StartPrototypeBattle` plugin command afterwards.

To restore the other configured Actors, use **Change Party Member → Add** for Actor 2 and/or Actor 4 before starting the next battle. No custom party plugin command is required.

Only Actors mapped in the Database Bridge can be deployed by this custom battle engine. In the current branch mapping, the supported IDs are WARRIOR = 2, ARCHER = 1, MAGE = 4; KNIGHT = 0 is intentionally unassigned.

## Source validation

- JavaScript syntax compilation: PASS.
- Focused extracted-helper harness: **7/7 assertions passed**.
- Reid-only party `[1]`: deploys exactly one configured unit and battle start is allowed.
- Party `[1, 2, 4]`: deploys exactly three configured units.
- Party `[2]`: deploys exactly Priscilla's configured unit.
- Party `[3]` or an empty battle party: no configured member; battle start is rejected.
- Missing Bridge / party API: legacy four-slot fallback retained.

These are source-level checks, not an RPG Maker MZ Playtest. See [PLAYTEST_PARTY_EVENT_INTEGRATION_0.9.9.75.md](PLAYTEST_PARTY_EVENT_INTEGRATION_0.9.9.75.md).
