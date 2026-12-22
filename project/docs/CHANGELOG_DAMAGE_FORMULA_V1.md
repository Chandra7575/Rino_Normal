# Damage Formula v1 — Runtime Integration Changelog

**Date:** 2026-12-22  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Six-plugin syntax PASS; exact-source formula helper harness PASS (16/16); schema effect validation PASS (six definitions, zero issues); actual MZ Playtest pending

## Summary

The unified ATK / DEF formula is implemented as a source candidate for allied outgoing direct damage. Formula-mode skills and basic attacks scale from live Actor ATK, mapped Enemy DEF, Skill Level, passive ranks and existing ATK / DEF state effects. Incoming Enemy hits retain their existing raw damage source and Actor DEF / DMG RES / Guard path, with one variance roll added. Each damage packet receives an independent 85%–115% variance roll.

```
RawDamage = (EffectiveATK * atkMultiplier + flatPower)
            * (1 + 0.10 * (SkillLevel - 1))

DamageBeforeVariance = RawDamage
                       * 300 / (300 + DEFForHit)
                       * TargetDEFStateModifier
                       * ElementFactor
                       * OtherDamageMultiplier

VariedDamage = DamageBeforeVariance * random(0.85 ... 1.15)
FinalDamage = floor(VariedDamage * CriticalMultiplier * SkillChainMultiplier)
```

The target DEF state modifier preserves the existing Buff/Debuff semantics and is applied after the base DEF denominator. ElementFactor remains 1.00 until an Attribute matchup chart is approved.

## Files changed

| Plugin/data | Version | Change |
|---|---:|---|
| #3 `CC_SkillChain.js` | 0.5.2 | Applies the chain multiplier and floors once at the final damage sink. |
| #5 `CC_Critical.js` | 0.7.3 | Uses a minimum x2.00 base Critical multiplier; retains +0.02x per eligible passive rank. |
| #8 `CC_BuffDebuff.js` | 0.9.3.1 | Shared ATK/DEF resolver, 85%–115% variance, basic-attack coefficient mapping and deterministic formula preview API. |
| #10 `CC_ArrowProjectile.js` | 0.3.20 | Carries formula context through normal Archer attacks, Break Arrow and each Arrow Rain projectile impact. |
| #17 `CC_BattleSkillDefinitions.js` | 0.2.4 | Validates formula-mode power while retaining flat-mode compatibility. |
| #18 `CC_ActorSkillExecution.js` | 0.4.9 | Executes formula-mode Actor-owned damage and displays formula-aware per-hit previews. |
| `data/CC_BattleSkillDefinitions.json` | schema v1 | Converts Skills 161, 163, 164 and reserved 167 to ATK coefficients. |

Plugin order #1–#18 is unchanged. Existing Actor / Skill IDs, slot assignments, targeting, Mana, cooldowns, effect order, animation timing, projectile assets, saved progression and MZ database records are unchanged.

## Calibrated formula coefficients

| Skill ID | Skill | Level-1 Class ATK | Raw reference | ATK multiplier |
|---:|---|---:|---:|---:|
| 161 | Reid — Break Arrow | 17 | 52 | 3.0588235294 |
| 163 | Reid — Arrow Rain (per arrow) | 17 | 34 | 2.0000000000 |
| 164 | Priscilla — Power Slash | 19 | 52 | 2.7368421053 |
| 167 | Michelle — Arcane Nova (reserved) | 12 | 38 | 3.1666666667 |

These reference values are raw, before DEF, variance, Critical or Skill Chain. Skill 167 remains reserved future Mage content and is not a current MZ playtest target.

## Preserved behavior and boundaries

- ATK passives are applied once. Basic-attack coefficients use the original pre-passive prototype baseline captured by Skill Progression, so the same passive is not counted both in the coefficient and Effective ATK.
- Skill Level continues to add +10% per level above Level 1.
- Enemy database DEF uses `$dataEnemies[databaseEnemyId].params[3]`; penetration is applied to that rating before the denominator.
- Existing DEF UP / DOWN state effects retain their current damage-taken modifier meaning and are applied once after the DEF denominator.
- Critical and Skill Chain continue through their established wrappers; chain performs the final floor after both multipliers.
- Delayed projectile impacts re-establish their captured formula, Critical and Skill Chain context. Every Arrow Rain impact is a separate packet.
- Incoming Enemy hits retain existing Actor DEF / DMG RES and Guard ordering, with one new variance roll before Guard.
- Poison / Burn ticks remain status-specific: no direct-hit formula, Critical or variance; existing Guard mitigation is retained.
- Element matchup factors are not active yet; neutral is 1.00 pending the Attribute chart.
- No changes to saves, MZ database Actor / Class / Enemy / Skill records, plugin order, animations or assets.

## Source validation

- JavaScript syntax parsing: **PASS for all six changed plugins**.
- JSON parse: **PASS; six definitions loaded**.
- Exact-source schema effect validation: **PASS; zero errors and zero warnings across all six skill definitions**.
- Exact-source formula helper harness: **16/16 PASS**, covering variance min / mean / max, Level 1 calibration, Level 5 scaling, DEF 300 / 683, 70% DEF penetration, passive ATK applied once to basic attacks, ATK buff and temporary basic damage boost, DEF UP / DOWN, and deterministic preview without consuming RNG.
- Actual RPG Maker MZ 1.8.0 Playtest: **pending**. Do not treat source/harness checks as in-game acceptance.

See [the MZ playtest checklist](PLAYTEST_DAMAGE_FORMULA_V1.md).
