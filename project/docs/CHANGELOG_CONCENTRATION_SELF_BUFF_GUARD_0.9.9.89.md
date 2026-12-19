# Changelog — Concentration Self-Buff Guard v0.9.9.89

**Branch:** `feature/rpgmaker-class-role-integration`  
**Core plugin:** `CC_Prototype.js`  
**Skill:** Concentration (Skill ID 162; legacy key `archerVolley`)  
**Target:** RPG Maker MZ 1.8.0

## Safety correction

- Concentration is recognized by Skill ID 162, normalized native skill name, legacy key, or Archer self-target configuration.
- Before execution, its definition must be self-targeted, Actor-owned, and contain exactly two source-targeted buffs: `atk_up` and `crit_rate_up`.
- A valid definition executes only through `executeActorOwnedSkillDefinition`; successful execution returns immediately.
- Missing / malformed / mismatched data or a failed buff handler shows a diagnostic and returns false before Mana spend, cooldown start, or any enemy damage branch.
- This prevents an Actor Note / Skills database / tactical-definition mismatch from treating Concentration as an offensive Archer skill.

## Preserved

- Break Arrow's validated single-enemy damage fallback.
- Arrow Rain's all-valid-front-strike-range behavior.
- FIFO queue, six-command capacity, click-to-remove and post-attack queue priority.
- Skill-slot contract and plugin order.

## Validation

- JavaScript syntax: pending final run.
- Concentration valid self-buff, wrong-target, wrong-ID definition, missing-handler, and failed-handler tests: pending final run.
- Break Arrow one-hit / no-double-hit regression: pending final run.
- Arrow Rain / Concentration MZ 1.8.0 playtest: pending.
