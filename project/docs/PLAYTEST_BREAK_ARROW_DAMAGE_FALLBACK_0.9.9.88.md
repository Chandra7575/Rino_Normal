# Playtest — Break Arrow Damage Fallback v0.9.9.88

**Target:** RPG Maker MZ 1.8.0  
**Plugin:** `CC_Prototype.js v0.9.9.88`  
**Existing plugin order:** unchanged (#1–#18)

## Install

Replace only `project/js/plugins/CC_Prototype.js`. Keep `CC_ActorSkillExecution.js v0.4.2`, `CC_BattleSkillDefinitions.js`, and the local Skill / Actor database unchanged for this test.

## Break Arrow checks

1. Start a Normal or Boss encounter with Reid / Actor 1.
2. Ensure Break Arrow (Skill ID 161, Slot 1) has no cooldown and at least 1 Mana is available.
3. Use Break Arrow on a living enemy already inside Reid's valid front strike range.
4. Confirm the enemy HP decreases and one damage popup appears.
5. Confirm Mana decreases by 1 and Slot 1 cooldown begins at 10 seconds.
6. Repeat via the FIFO queue while Reid is finishing a normal attack; confirm the skill damage occurs once, after the existing animation unlocks.
7. Confirm an invalid / dead / out-of-range manual target still does not take damage.
8. Confirm Concentration (Slot 2) still applies its 12-second self-buff with no damage.
9. Confirm Arrow Rain (Slot 3) still hits each valid enemy in front strike range once.
10. Confirm Break Arrow does not double-hit when the Actor-owned generic executor succeeds.

No actual MZ result is claimed until these checks are run in the user's project.
