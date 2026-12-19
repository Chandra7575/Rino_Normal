# Bug note — Entire Party EXP omitted off-party battle Actors

**Affected plugin:** `CC_SkillProgression.js`  
**Fixed in:** v0.2.2  
**Target:** RPG Maker MZ 1.8.0

## Reproduction evidence

The user's F8 inspection showed:

- RPG Maker `$gameParty.allMembers()`: Reid / Actor 1, Michelle / Actor 4, Kasey / Actor 6, Eliot / Actor 7.
- Custom battle mappings: Reid / Actor 1, Rook / Actor 0, Michelle / Actor 4, Priscilla / Actor 2.
- `includedInParty`: Actor 1 = true, Actor 4 = true, Actor 2 / Priscilla = false.
- Direct Change EXP for Priscilla correctly raised her level and awarded skill points.
- Change EXP → Entire Party changed only the actual RPG Maker party, leaving Priscilla unchanged.

This proved the mapping and level-up award hook were correct. The missing link was party-wide EXP distribution to the custom Actor roster.

## Why it happened

Database Bridge assigns database Actor IDs to custom battlefield units; it does not automatically add those Actors to RPG Maker's `$gameParty`. The native Change EXP → Entire Party event command targets the actual party members. An Actor that exists in `$gameActors` but is not in `$gameParty.allMembers()` is not touched by the native command.

## Resolution

v0.2.2 wraps `Game_Interpreter.command315`. After the native command has processed the party, it mirrors the same EXP delta to the configured Database Bridge Actor IDs not already present in the party. The mapping is read from saved `CC_DatabaseBridge` Plugin Manager parameters, not hardcoded user-specific IDs.

The mirror pass:
- Honors `EnableDatabaseBridge`.
- Uses configured Warrior / Knight / Archer / Mage Actor IDs, with the same source defaults as Database Bridge.
- Deduplicates IDs.
- Ignores ID 0 and invalid Actor IDs.
- Skips party members already processed by MZ.
- Calls each additional Actor's native `changeExp()`, preserving the existing `levelUp()` skill-point award path.

## Regression boundaries

No changes are made to individual-Actor Change EXP, Change Level, battle reward EXP, actor membership, party ordering, or battle unit mapping. No Actor is added to `$gameParty`; the plugin only synchronizes EXP on the Actors already configured for the custom battle roster.

See `CHANGELOG_SKILL_PROGRESSION_0.2.2.md` and `PLAYTEST_SKILL_PROGRESSION_0.2.2.md`.
