# Bug note — Progression availability by Actor slot (v0.2.1)

## Reported behavior

The user reports that the new progression screen appears to work for only the first and third battle-party Actors.

This is **not** the intended general rule. Every battle unit with a valid RPG Maker database Actor ID should have its own saved point balance, skill levels, passive ranks, and progression menu.

## Expected mapping in this project

The prototype battle party is created in this order: SERA / ARCHER, ROOK / KNIGHT, MIRA / MAGE, FINN / WARRIOR. Database Bridge maps those original prototype slots to configured RPG Maker Actor IDs:

| Slot | Prototype role | Default Actor ID | Actor in current class-role setup | Progression |
|---|---|---:|---|---|
| 1 | ARCHER | 1 | Reid | Yes |
| 2 | KNIGHT | 0 | Rook fallback | No; intentionally unassigned |
| 3 | MAGE | 4 | Michelle | Yes |
| 4 | WARRIOR | 2 | Priscilla | Yes |

The expected saved Plugin Manager values are `ArcherActorId = 1`, `MageActorId = 4`, `WarriorActorId = 2`, and `KnightActorId = 0`.

The repository's source defaults do not override Plugin Manager values saved in an existing RPG Maker project. Thus the WARRIOR slot must be checked in the running project, not inferred from the source default.

## Confirmed source fixes in v0.2.1

1. A unit with a valid Actor ID but a missing/unsupported Class role note previously kept its prototype battle role in Database Bridge while the progression layer returned no role and therefore no class skills. The UI now supplies the unit's effective battle role as a fallback. A valid Class Note remains authoritative.
2. The core party-card refresh signature does not include skill level or scaled skill damage. A skill upgrade could leave the cached skill-button config stale for long-press previews. The UI now invalidates the selected Actor's card before refreshing.
3. DEF passive values now display a negative damage-taken modifier, with Rank 0 displayed as 0%.

## What remains to verify

The live MZ project is not included in this repository snapshot. The saved Plugin Manager parameter values and live battle-unit `databaseActorId` fields cannot be inspected from GitHub source. Use the F8 diagnostic in [PLAYTEST_SKILL_PROGRESSION_0.2.1.md](PLAYTEST_SKILL_PROGRESSION_0.2.1.md).

Interpretation:
- If Slot 4's `databaseActorId` is 0 or not 2, correct `WarriorActorId` in Plugin Manager.
- If Slot 4's ID is 2 but its class role tag is missing, add `<CCBattleRole:WARRIOR>` to Priscilla's current Class Notes. v0.2.1 still exposes the effective battle fallback role in the progression screen.
- If Slot 4 has Actor ID 2, role WARRIOR and the expected skills but the UPGRADE button or purchase still fails, capture the diagnostic table and the F8 console errors.

The KNIGHT / Rook slot at Actor ID 0 is intentionally unavailable until a distinct RPG Maker Actor is assigned to it. Do not assign Priscilla / Actor 2 to both WARRIOR and KNIGHT.
