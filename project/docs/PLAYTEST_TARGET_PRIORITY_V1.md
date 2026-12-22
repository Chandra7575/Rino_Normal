# Target Priority v1 — RPG Maker MZ 1.8.0 playtest checklist

**Candidate:** core v0.9.9.97 · definitions v0.2.5 · executor v0.5.0  
**Status:** USER-CONFIRMED MZ 1.8.0 PLAYTEST PASS — 2026-12-23

## Install
- [ ] Replace plugins #1, #17 and #18 plus `data/CC_BattleSkillDefinitions.json`.
- [ ] Preserve plugin order #1–#18 and all Plugin Manager parameters.

## Ally target selection
- [ ] Rino chooses the enemy furthest toward the base inside strike range, even if another is closer.
- [ ] Near-equal enemy forward positions use distance as tie-break.
- [ ] Exact ties preserve stable enemy-array order without rapid switching.
- [ ] Defeating the frontmost enemy selects the next frontmost eligible enemy.
- [ ] Valid manual focus overrides automatic selection.
- [ ] Queued skill retains its first locked target if manual focus changes while waiting.
- [ ] Out-of-range, defeated, entering and inactive enemies are excluded.

## Skills and AoE
- [ ] Break Arrow (161) auto-selects frontmost valid enemy.
- [ ] Power Slash (164) uses frontmost target within existing strike / front-side rules.
- [ ] Arrow Rain (163) starts assignment with frontmost enemy but still affects every valid enemy in range.
- [ ] Reserved Mage definition (167) validates; live Mage test deferred while no Mage Actor is playable.
- [ ] Concentration (162) remains self-targeted.
- [ ] Damage, popups, Critical, Skill Chain, Mana and cooldowns are unchanged.

## Enemy target selection
- [ ] Front-column ally is selected over a closer rear-column ally.
- [ ] Within one formation column, closest body is selected.
- [ ] With no front ally, middle is selected; with no middle, rear is selected.
- [ ] A melee unit's assigned formation column remains its rank while physically pursuing.
- [ ] Defeating the target selects the next highest-priority living ally.
- [ ] Boss invasion priority remains above formation rank; column / distance decides within an invasion tier.
- [ ] Hysteresis does not retain a rear-column target when a front-column ally is eligible.
- [ ] Area / lane telegraphs, movement and damage still use the selected or snapshotted target.

## Regression
- [ ] Balanced Auto melee pursues the same frontmost enemy it attacks.
- [ ] Aggressive Auto retains boss / special-threat / execute preferences.
- [ ] Manual movement, drag, formation reservations and Auto override still work.
- [ ] Target markers / HUD, Auto Skill, queue, Arrow Rain, Break Arrow and boss HUD remain correct.
- [ ] New game and existing save load; no Actor Note / save migration is required.

**MZ build:** __________  **Date:** __________  **Outcome:** __________  
**User confirmation:** PASS — user reported on 2026-12-23 that Target Priority v1 was tested in the project and works properly. Individual scenario checkboxes remain unchecked because separate results were not reported.
