# Playtest confirmation — RPG Maker Class roles and Actor-ID animation profiles

**Date:** 2026-12-18  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Scope:** Stage 1 and Stage 2 of RPG Maker Class integration  
**Result:** User-confirmed in the actual MZ Playtest

## Stage 1 — Class-driven tactical roles

The Database Bridge now reads the selected Actor's `classId`, resolves `$dataClasses[classId]`, and reads the `<CCBattleRole:...>` note tag from the Class Notes.

The user configured the existing database Classes as follows:

- Hunter (Class ID 7): `<CCBattleRole:ARCHER>`
- Swordsman (Class ID 1): `<CCBattleRole:WARRIOR>`
- Sorcerer (Class ID 2): `<CCBattleRole:MAGE>`

The actual Playtest diagnostic confirmed:

- Actor 1 / Reid / Hunter (Class ID 7) resolved to ARCHER.
- Actor 2 / Priscilla / Swordsman (Class ID 1) resolved to WARRIOR.
- Actor 4 / Michelle / Sorcerer (Class ID 2) resolved to MAGE.
- The unassigned prototype Rook retained the fallback KNIGHT role.

The user also confirmed that the resulting combat behavior worked as intended: Reid's Archer attacks and skills, Priscilla's Warrior melee and Power Slash, and Michelle's Mage behavior.

## Stage 2 — Actor-ID-owned animation profiles

The animation resolver now prefers the database Actor ID before considering the tactical-role fallback.

The user temporarily changed Actor 1 / Reid from Hunter to Swordsman. The F8 diagnostic returned:

| Unit | Actor ID | Tactical role | Animation profile | Supported |
|---|---:|---|---|---|
| Reid | 1 | WARRIOR | rino | true |
| Rook | — | KNIGHT | none | false |
| Michelle | 4 | MAGE | none | false |
| Priscilla | 2 | WARRIOR | saren | true |

This confirms that Actor 1 retains the Rino animation profile while its RPG Maker Class changes its tactical role to WARRIOR. Actor 2 continues to use Saren's animation profile. Unmapped Actor IDs do not inherit another Actor's profile.


## Stage 3 — RPG Maker Class display in Character Info

Character Info v0.4.27 now displays the database RPG Maker Class name in the showcase badge while retaining the tactical role and melee / ranged behavior as secondary text. Role-based badge colors and skill selection remain unchanged. The Class ID, Class name and resolved role are included in the panel refresh signature.

The user confirmed the updated Character Info panel worked as intended in the actual RPG Maker MZ 1.8.0 Playtest at the project's 1280×720 baseline.

Example display format:

- Reid: Hunter · ARCHER · RANGED / BACKLINE
- Priscilla: Swordsman · WARRIOR · MELEE / FRONTLINE
- Michelle: Sorcerer · MAGE · RANGED / BACKLINE

## Implemented files

- `project/js/plugins/CC_DatabaseBridge.js` — v0.8.16; resolves tactical roles from Actor Class Notes.
- `project/js/plugins/CC_ActorAnimation.js` — v0.9.1.8; resolves animation profiles by database Actor ID first.
- `project/data/CC_AnimationProfiles.json` — unchanged; schema v2 and existing Rino / Saren profile values are retained.
- `project/js/plugins/CC_Prototype.js` — unchanged; current core combat behavior is retained.
- `project/js/plugins/CC_CharacterInfo.js` — v0.4.27; displays actual RPG Maker Class name and tactical role separately.

## Source-level validation

- All three modified plugins passed JavaScript syntax compilation.
- Class-role note parsing passed tests for all four supported roles, case-insensitive values, whitespace, missing tags and unsupported tags.
- Role assignment tests confirmed valid role override, safe fallback and repeat-binding fallback.
- Animation resolver tests confirmed Actor-ID ownership through tactical-role changes, no profile inheritance for unmapped Actors, and legacy role fallback for prototype-only units.
- Character Info source checks confirmed the database Class name is displayed, tactical-role text remains visible, role colors are retained, and Class identity participates in refresh detection.

These source-level checks supplement, but do not replace, the user-confirmed RPG Maker MZ 1.8.0 Playtest above.

## Compatibility boundaries

- Stable plugin load order is unchanged.
- Existing Actor ID Plugin Manager parameters remain the prototype-slot Actor selectors.
- Existing combat tuning and Actor Note overrides are retained.
- Rino / Saren atlases, pivots, offsets, facing, skills and Saren's frame-12 normal-attack hit / popup timing are unchanged.
- Original branch `checkpoint/0.9.9.35` and its backup files remain untouched.
