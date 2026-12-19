# Custom-battle party EXP integration — v0.2.2

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Plugin:** `CC_SkillProgression.js` v0.2.2  
**Companion UI:** `CC_ProgressionUI.js` v0.1.1 (unchanged)  
**Status:** User-confirmed working in the actual RPG Maker MZ 1.8.0 Playtest on 2026-12-18. The main Change EXP → Entire Party scenario passed.

## Root cause

The custom battle roster is not the same list as RPG Maker's actual party. The Database Bridge can bind Reid / Actor 1, Priscilla / Actor 2, and Michelle / Actor 4 to custom battle slots without adding those Actors to `$gameParty`.

RPG Maker MZ's **Change EXP → Entire Party** event command processes the Actors returned by the actual party list. In the user's project, Actor 1 and Actor 4 were party members, but Priscilla / Actor 2 was not. As a result, the vanilla command awarded EXP to Reid and Michelle but left Priscilla at Level 1 / 0 EXP. The existing `Game_Actor.levelUp()` hook was working correctly; it simply was never reached for Priscilla by that command.

## Fix in v0.2.2

`CC_SkillProgression.js` now wraps RPG Maker MZ's `Game_Interpreter.command315` (Change EXP):

1. It detects the Entire Party target (fixed Actor ID 0, or a variable that resolves to Actor ID 0).
2. It calculates the same EXP delta from the command's operation / operand settings.
3. It runs the original MZ command unchanged, so actual party members receive EXP normally.
4. It reads the current `CC_DatabaseBridge` saved Plugin Manager parameters and collects the configured Warrior, Knight, Archer, and Mage Actor IDs.
5. It skips every Actor already present in `$gameParty.allMembers()`, deduplicates repeated configured IDs, and skips ID 0 / invalid / unavailable Actors.
6. It applies the same EXP delta to each remaining mapped Actor using `Game_Actor.changeExp()`.

Because the existing point-award hook is on `Game_Actor.levelUp()`, a mapped Actor who crosses one or more levels through the mirrored EXP change receives one point for every newly reached level. The existing lifetime / highest-level tracking prevents duplicate awards.

## Scope and compatibility

- Only **Change EXP → Entire Party** is extended.
- Individual-Actor Change EXP commands are unchanged.
- The normal RPG Maker party EXP path is still executed first.
- Party members are not given EXP twice.
- The Database Bridge `EnableDatabaseBridge` setting and saved Actor ID parameters are respected.
- Unassigned Actor ID 0 (Rook / KNIGHT in the current setup) is ignored.
- Duplicate Actor IDs assigned to multiple role slots are processed once.
- Positive and negative EXP deltas are mirrored.
- **Change Level → Entire Party** is not modified.
- Normal battle-reward EXP distribution (`BattleManager.gainExp`) is not modified by this event-command adapter.
- `CC_ProgressionUI.js` remains v0.1.1; no UI changes are required.

## Validation performed

Source-level checks cover:
1. Fixed Entire Party selection.
2. Variable-based selection resolving to Actor ID 0.
3. Individual Actor selection not triggering mirroring.
4. Actual party Actors being excluded from the mirror pass.
5. Configured Actor IDs being deduplicated.
6. Unassigned ID 0 and invalid IDs being ignored.
7. A mapped off-party Actor receiving the exact same positive EXP delta.
8. Negative EXP deltas being mirrored.
9. A multi-level EXP gain awarding one skill point per level crossed through the existing `levelUp` hook.
10. Existing party Actors receiving the original command's EXP exactly once.

The actual RPG Maker MZ 1.8.0 in-editor Playtest remains required. Use `PLAYTEST_SKILL_PROGRESSION_0.2.2.md` and record the result separately after testing.


## Actual RPG Maker MZ 1.8.0 Playtest confirmation — 2026-12-18

The user installed `CC_SkillProgression.js` v0.2.2 and confirmed that **Change EXP → Entire Party** now works with the custom battle roster. Priscilla / Actor 2 receives party-wide EXP even though she is not included in the normal RPG Maker party.

This confirms the problem addressed by v0.2.2: the off-party Database Bridge Actor now receives the same party-wide event EXP path, and its normal level-up hook can award skill points when a level is crossed.

The user's confirmation covers the main party-wide EXP use case. The additional regression cases in the playtest checklist (variable-based target, EXP decrease, duplicate mapping, and save/load) remain optional follow-up checks and are not claimed as individually user-tested.
