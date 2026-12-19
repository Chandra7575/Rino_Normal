# CC_ActorSkillExecution v0.4.3 — Progression-aware skill config cache

**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0  
**Scope:** Plugin #18 only, plus installation and validation documentation.

## Change

The actor-owned skill config cache previously used only Actor ID, slot index and Skill ID. Once a skill config had been cached, later reads could return its old damage and buff values without allowing the current values from CC_SkillProgression to be recalculated.

Version 0.4.3 resolves the progression-adjusted legacy slot config before selecting a cache entry. The cache signature now includes Actor ID, slot index, Skill ID, current Skill Level and resolved damage. This tracks both direct-damage progression and the ATK passive multiplier; the Skill Level component also tracks literal Concentration buff scaling.

## Skill behavior preserved

- Break Arrow: one valid front-range target; initial 52 damage, 1 Mana, 10-second cooldown.
- Concentration: Reid only; ATK Up +20% and Physical Crit Rate +10 percentage points for 12 seconds; 1 Mana, 8-second cooldown.
- Arrow Rain: every valid enemy in Reid's front strike range, once per target; initial 34 damage per target, 2 Mana, 14-second cooldown.
- Skill slots, queue behavior, manual target lock, FIFO order, targeting geometry, damage pipeline and plugin order #1–#18 are unchanged.
- Native MZ formula / MP / TP fields remain inactive in the custom battle engine.

## Validation status

Static source syntax and focused progression-cache / skill-targeting checks are recorded with this commit. Actual RPG Maker MZ 1.8.0 playtesting remains required.
