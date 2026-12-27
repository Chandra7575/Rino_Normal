# Changelog — Shizuru Saint Heal ATK-scaled recovery 0.8.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Skill:** Saint Heal / native Skill 167 / Shizuru Actor 3 Slot 1

## PriConne reference and project scaling

The original Princess Connect! Re:Dive Shizuru uses Saint Heal on the ally with the lowest HP. The translated source formula is `7.5 × (Skill Level + 1) + Physical ATK × 1.0`; the normal action pattern places Saint Heal after repeated basic attacks and Protection activations. Reference: [Shizuru — performance, skills and action pattern](https://www.namu.moe/w/%EC%8B%9C%EC%A6%88%EB%A3%A8(%ED%94%84%EB%A6%B0%EC%84%B8%EC%8A%A4%20%EC%BB%A4%EB%84%A5%ED%8A%B8!%20Re:Dive)/%EC%84%B1%EB%8A%A5%20%EB%B0%8F%20%EC%BA%90%EB%A6%AD%ED%84%B0%20%EC%8A%A4%ED%86%A0%EB%A6%AC); [English skill summary](https://priconne.arcticpasserine.com/characters/shizuru/).

Our compact tactical numbers are much smaller than PriConne's late-game stat scale. Carrying the original flat term literally would make it disproportionately large. This implementation preserves the dominant 1.0× Physical ATK coefficient and uses the existing project-wide +10% relative Skill Level scaling. Current Shizuru has 23 level-1 Effective ATK (Knight base 18 + Cestus +5) and 130 tactical Max HP.

## Balance

| Setting | Value |
|---|---:|
| Mana cost | **1** |
| Slot 1 cooldown | **10 seconds** |
| Target | Living deployed ally with lowest HP percentage |
| Skill Level 1 healing | **100% Effective ATK** |
| Skill Level growth | **+10% relative potency per level** |
| Skill Level 5 healing | **140% Effective ATK** |
| Auto Skill | Disabled |

Heal formula:

`floor(Effective ATK × [1 + 0.10 × (Skill Level − 1)])`

| Skill Level | ATK multiplier | Heal at Effective ATK 23 |
|---:|---:|---:|
| 1 | 100% | 23 HP |
| 2 | 110% | 25 HP |
| 3 | 120% | 27 HP |
| 4 | 130% | 29 HP |
| 5 | 140% | 32 HP |

The 1-Mana cost and 10-second real-time cooldown are adaptations to our custom tactical battle economy; PriConne's action pattern does not provide real-time cooldown seconds.

## Runtime implementation

- Replaced Skill 167's `visualOnly` placeholder with a validated ordered `heal` effect.
- `CC_BattleSkillDefinitions.js` v0.3.3 validates the bounded ATK-scaled healing schema.
- `CC_BuffDebuff.js` v0.9.3.8 exposes the shared Effective ATK resolver used by existing damage formulas. It includes live Actor ATK, equipment, passive ATK ranks and active ATK buffs.
- `CC_ActorSkillExecution.js` v0.5.9 calculates and preflights the heal before Mana is spent. A full-HP recipient is rejected before resource commit.
- `CC_Prototype.js` v0.9.9.122 adds `healPlayer()`; recovery is capped at Max HP, defeated / entering allies are rejected, and the Actor display is refreshed.
- `CC_DamagePopup.js` v0.7.4 adds a restrained green HEAL popup for the actual HP restored.
- Healing does not use enemy DEF, damage variance, Critical or Skill Chain. It cannot revive or overheal.
- Lowest-HP-percentage targeting, party-order tie-breaking, queued-target re-evaluation and the existing Saint Heal VFX are unchanged.

## Files changed

- `project/js/plugins/CC_Prototype.js`
- `project/js/plugins/CC_DamagePopup.js`
- `project/js/plugins/CC_BuffDebuff.js`
- `project/js/plugins/CC_BattleSkillDefinitions.js`
- `project/js/plugins/CC_ActorSkillExecution.js`
- `project/data/CC_BattleSkillDefinitions.json`
- `project/data/Skills.json`
- `project/docs/CHARACTER_SYSTEM_LONG_TERM_ROADMAP.md`
- `project/docs/BATTLE_SKILL_DEFINITION_SCHEMA_V1.md`
- `project/README.md`
- `project/docs/INSTALL.md`
- `project/docs/VERSION.txt`
- `project/docs/CHANGELOG_SHIZURU_SAINT_HEAL_SKILL_0.8.0.md`
- `project/docs/PLAYTEST_SHIZURU_SAINT_HEAL_SKILL_0.8.0.md`

## Validation boundary

Plugin syntax, the Skill 167 definition, JSON parsing, level 1–5 recovery values, Max-HP cap, full-HP rejection and no-revive rules are source-checked. Actual RPG Maker MZ 1.8.0 gameplay confirmation remains pending.
