# Leader Skill v1 — RPG Maker MZ 1.8.0 playtest checklist

**Candidate:** `CC_LeaderSkill.js` v0.1.0 · `CC_LeaderSkillDefinitions.json` schema v1  
**Status:** SOURCE-CHECKED — MZ PLAYTEST PENDING

## Install
- [ ] Enable optional plugin #19 `CC_LeaderSkill.js` immediately after #18 `CC_ActorSkillExecution.js`.
- [ ] Copy `data/CC_LeaderSkillDefinitions.json` into the project's `data/` directory.
- [ ] Preserve plugin order #1–#18 and all existing Plugin Manager parameters.

## Leader selection
- [ ] Put Rino first in the native RPG Maker battle party. Confirm Sharpshooter's Resolve activates.
- [ ] Change party order so Priscilla is first. Confirm Vanguard's Resolve activates instead.
- [ ] Put an Actor without a Leader Skill first and Rino second. Confirm no Leader Skill activates; there is no fallback.
- [ ] Put an unmapped / undeployed Actor first. Confirm no other deployed Actor's Leader Skill activates.
- [ ] Confirm exactly one Leader Skill is active in any battle.
- [ ] Confirm the battle-start status message names the leader and effect.

## Rino — Sharpshooter's Resolve
- [ ] Confirm all deployed allies' basic attacks deal approximately 5% more damage, allowing for normal variance.
- [ ] Confirm Rino's Break Arrow (161) receives the bonus.
- [ ] Confirm Arrow Rain (163) applies the bonus to each projectile impact without changing projectile count or timing.
- [ ] Confirm Priscilla's Power Slash (164) also receives the party bonus.
- [ ] Confirm the bonus stacks with Concentration, Critical and Skill Chain through the existing calculation order.

## Priscilla — Vanguard's Resolve
- [ ] Confirm incoming damage to Rino is approximately 5% lower, allowing for normal variance.
- [ ] Confirm incoming damage to Priscilla and every other deployed ally is reduced by the same amount.
- [ ] Confirm Guard and existing DEF effects still function and combine with the leader effect.
- [ ] Confirm enemy damage and enemy target priority are unchanged.

## Regression
- [ ] Confirm leader changes require only native Party Order; no extra selection UI is needed.
- [ ] Confirm the three active skill slots and battle-start passive assignment remain unchanged.
- [ ] Confirm no Mana, cooldown, progression, save data or database Actor Note changes are introduced.
- [ ] Confirm battle startup and missing-definition fallback work normally.

## Result
- MZ build: ____________________
- Test date: ____________________
- Outcome / issues: ____________________
- User confirmation: **PENDING**
