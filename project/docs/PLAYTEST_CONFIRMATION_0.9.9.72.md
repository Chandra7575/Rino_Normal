# Playtest confirmation — CC_Prototype.js v0.9.9.72

**Date:** 2026-12-18  
**Branch:** `checkpoint/0.9.9.35`  
**Code commit:** `83831f436899a47f0b8699e35be6978da71cf023`  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Result:** User-confirmed fix.

## Reported issue

Saren / WARRIOR attacked correctly with manual targeting and attacked bosses under Auto Battle, but did not attack normal enemies under Auto Battle.

## Diagnosis

The runtime F8 diagnostic showed Saren had a Goblin target, was on the front side, was stationary and within the 42px strike range. The immediate attack blocker was an overlapping living ally.

A second diagnostic identified Gale / KNIGHT as the overlap. Saren and Gale were both pursuit anchors for the same Goblin, and neither was action-locked. The collision solver skipped separating the pair, while the normal basic-attack overlap guard prevented Saren from attacking.

## Fix

v0.9.9.72 makes only a pursuing WARRIOR a pursuit collision anchor. A non-action-locked KNIGHT can be displaced by the existing collision solver, and the resulting correction is retained in its pursuit offset. A small additional separation margin avoids floating-point boundary overlap. The attack-overlap guard and genuine action locks remain unchanged.

## Source validation

- JavaScript syntax validation passed.
- The actual extracted collision method passed with the reported Saren / Gale geometry in both player-array iteration orders.
- Gale's pursuit offset persisted after separation.
- An action-locked Gale was not displaced.
- Exact v0.9.9.71 core backup was included with the code commit.

## User playtest confirmation

After installing v0.9.9.72, the user reported: **“hey that fixed it!”**

This confirms the reported Saren Auto Battle normal-enemy attack issue is resolved in the user's actual RPG Maker MZ 1.8.0 project. It does not claim that every unrelated class, skill, encounter type, or edge case has undergone a complete regression pass.

## Files

- Core source: `project/js/plugins/CC_Prototype.js`
- Changelog: `project/docs/CHANGELOG_0.9.9.72.md`
- Investigation record: `project/docs/BUG_NOTE_SAREN_AUTO_NORMAL_ENEMY_ATTACK.md`
- Exact pre-fix backup: `project/backups/CC_Prototype_v0.9.9.71.js`
