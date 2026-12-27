# Changelog — Shizuru / KNIGHT close-range basic attack 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720

## Fix

- Shizuru / KNIGHT now has `basicAttackRange: 42`, matching Saren / WARRIOR's close basic-strike limit.
- KNIGHT keeps `range: 180` as its engagement / pursuit planning radius. This value is no longer used as the strike threshold.
- KNIGHT attack eligibility now measures body-to-body gap consistently for free target selection, manual focus and Auto pursuit.
- WARRIOR's existing front-side requirement and minimum body-gap guard remain intact; those restrictions are not applied to KNIGHT.
- The range overlay now labels `HIT GAP` and `ENGAGE` separately for both melee roles.
- `CC_DatabaseBridge.js` v0.8.19 applies `<CCBattleAttackRange:...>` Actor-note overrides to WARRIOR and KNIGHT. Ranged roles ignore this melee-only override.
- Actor 3's database Note is set to `<CCBattleAttackRange:42>` as an explicit per-character default.

## Audit findings

- The 965px source cell override applies only to `actor_03_skill2.png`; Shizuru's normal attack sheet remains a standard 540×640-per-cell atlas. It was not the cause of the excessive attack reach.
- Shizuru's animation profile still maps all nine action states to the expected `actor_03_*.png` assets; its normalized ground pivot and default display scale are unchanged.
- KNIGHT remains the database Class role resolved for Actor 3 / Class ID 4.
- Actor 3's face portrait and small database character-sheet graphic remain the existing `Actor1` placeholders; this is separate from battle sprite animation and has not been changed.
- No skill IDs, Saint Heal / Protection / Sacred Punish effect logic, cooldowns, Mana costs or healing / barrier balance were changed.

## Source validation

- JavaScript syntax passes for `CC_Prototype.js` v0.9.9.114 and `CC_DatabaseBridge.js` v0.8.19.
- Actor 3 database JSON parses and retains Actor ID 3 / Class ID 4.
- Focused exact-source tests pass for default / overridden KNIGHT strike range, unchanged WARRIOR and ranged strike values, consistent assigned / unassigned KNIGHT body-gap measurement, preserved WARRIOR front-side denial, and Actor-note range overrides.
- RPG Maker MZ 1.8.0 in-engine playtest remains pending; source tests do not establish visual or runtime acceptance.
