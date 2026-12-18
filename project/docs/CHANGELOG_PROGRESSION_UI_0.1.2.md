# Passive-scale display alignment — CC_ProgressionUI v0.1.2

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_ProgressionUI.js` v0.1.2  
**Dependency:** `CC_SkillProgression.js` v0.2.3  
**Status:** JavaScript syntax compilation passed; actual MZ visual Playtest pending.

## Changes

- Requires the shared progression API v0.2.3 or later.
- Updates the Character Info → UPGRADE footer to show HP +1%, ATK +1%, DEF -1%, and SPD +1% per rank.
- The stat rows continue to read current rank and total bonus from `CC_SkillProgression.getActorData()`, so the displayed values follow the Actor's saved ranks.
- Purchase behavior, point spending, stat synchronization, skill preview cache invalidation and panel navigation are unchanged.

See [the passive balance changelog](CHANGELOG_SKILL_PROGRESSION_0.2.3.md) and [its MZ Playtest checklist](PLAYTEST_SKILL_PROGRESSION_0.2.3.md).
