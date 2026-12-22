# Leader Skill v1 — RPG Maker MZ 1.8.0 playtest checklist

**Candidate:** `CC_Prototype.js` v0.9.9.98 + `CC_LeaderSkill.js` v0.1.2 · definitions JSON schema v1  
**Status:** LEADER EFFECTS AND REVISED TOP-HUD LOCATION USER-CONFIRMED MZ PASS (2026-12-23)

## Install
- [ ] Replace plugin #1 `CC_Prototype.js` with v0.9.9.98.
- [ ] Replace optional plugin #19 `CC_LeaderSkill.js` with v0.1.2 immediately after #18 `CC_ActorSkillExecution.js`.
- [ ] Keep `data/CC_LeaderSkillDefinitions.json` unchanged (schema v1).
- [ ] Preserve plugin order #1–#18 and all existing Plugin Manager parameters.

## Leader selection
- [ ] Put Rino first in the native RPG Maker battle party. Confirm Sharpshooter's Resolve activates.
- [ ] Change party order so Priscilla is first. Confirm Vanguard's Resolve activates instead.
- [ ] Put an Actor without a Leader Skill first and Rino second. Confirm no Leader Skill activates; there is no fallback.
- [ ] Put an unmapped / undeployed Actor first. Confirm no other deployed Actor's Leader Skill activates.
- [ ] Confirm exactly one Leader Skill is active in any battle.
- [ ] Confirm the battle-start status message names the leader and effect.
- [ ] Confirm the persistent Leader Skill row remains visible in the existing top HUD throughout battle.

## Integrated top HUD — v0.1.2
- [ ] The Leader Skill row appears in the existing top HUD, directly below temporary status text.
- [ ] The temporary battle status remains readable in the first row.
- [ ] The leader face portrait renders at the left of the second row; the first-letter fallback appears if the face is unavailable.
- [ ] Leader name, Leader Skill name and party effect are readable at 1280×720.
- [ ] The row stays visible while temporary status and wave messages change.
- [ ] The row does not cover the battlefield, boss HP bar, FPS badge or bottom party cards.
- [ ] No Leader Skill row appears when no Leader Skill is active.
- [ ] The old floating badge is no longer created.
- [ ] All three active skill buttons remain unchanged.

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

## Confirmed v0.1.0 effect playtest

On 2026-12-23, the user reported no issues during the actual RPG Maker MZ 1.8.0 Leader Skill effect playtest. This confirms the underlying party leader selection / effect behavior. Individual scenario boxes above remain unchecked because separate results were not provided. The v0.1.1 floating-badge location was reported by the user as a poor placement and is replaced by the integrated top-HUD row in v0.1.2. On 2026-12-23, the user confirmed that the revised v0.1.2 integrated top-HUD placement looks good in actual RPG Maker MZ 1.8.0. This completes acceptance of the revised HUD location. Individual scenario boxes remain unchecked where the user did not report each scenario separately.

## Result
- MZ build: **1.8.0**
- Test date: **2026-12-23**
- Outcome / issues: **Revised v0.1.2 integrated top-HUD placement looks good; no issues reported.**
- User confirmation: **CONFIRMED**
