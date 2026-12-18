# Playtest confirmation — Skill progression party-wide EXP v0.2.2

**Date:** 2026-12-18  
**Engine:** RPG Maker MZ 1.8.0  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Plugin:** `CC_SkillProgression.js` v0.2.2  
**Companion UI:** `CC_ProgressionUI.js` v0.1.1 (unchanged)  
**Result:** <badge>PASS — user-confirmed</badge>

## Confirmed scenario

The user installed `CC_SkillProgression.js` v0.2.2 and confirmed that the RPG Maker event command **Change EXP → Fixed → Entire Party → Increase** now works with the custom battle roster.

The important case is Priscilla / Database Actor 2:
- Priscilla is assigned to the custom WARRIOR battle slot through Database Bridge.
- Priscilla is not a member of the normal RPG Maker `$gameParty`.
- The party-wide Change EXP event now reaches Priscilla as well as the normal party.

## Root cause addressed

The vanilla party-wide Change EXP command only processes the actual RPG Maker party. The custom battle roster may reference Database Actors that are not in that party. v0.2.2 mirrors the event's EXP delta to configured Database Bridge Actors missing from the party, while excluding party members that MZ has already processed.

## Scope of this confirmation

The user confirmed the main party-wide EXP use case in the actual MZ 1.8.0 project. Source-level tests also covered variable-based Entire Party selection, single-Actor command isolation, party-member exclusion, duplicate configured IDs, disabled Database Bridge, negative EXP and multi-level skill-point awards.

The following additional in-editor regression checks remain available in `PLAYTEST_SKILL_PROGRESSION_0.2.2.md` and are not individually claimed as user-confirmed here:
- Variable-based Entire Party target.
- EXP decrease.
- Deliberate duplicate Actor-ID mapping.
- Save / load after mirrored EXP and skill-point gains.

## Final status

The v0.2.2 party-wide Change EXP integration is confirmed working in the user's RPG Maker MZ 1.8.0 project. No further code change was needed after the user's successful test.
