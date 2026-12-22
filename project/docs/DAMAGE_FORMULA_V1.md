# Damage Formula v1 — Unified ATK / DEF Model

**Status:** Approved design baseline; runtime implementation pending  
**Revision:** 2026-12-22  
**Engine target:** RPG Maker MZ 1.8.0  
**Scope:** Direct basic-attack and active-skill damage, including projectile and multi-hit damage events

## 1. Design goals

Rino uses a Princess Connect: Re:Dive-inspired damage structure, adapted to this project's simpler combat model:

- One offensive stat: **ATK**. One mitigation stat: **DEF**.
- No separate MAT/MDF damage track and no native RPG Maker MP/TP damage execution.
- Character level, Class, equipment rank and refinement feed the Actor's ATK / DEF values. The formula does not care which system supplied those values.
- Skill damage has both an ATK-scaling component and optional flat skill power.
- DEF has diminishing returns through a shared denominator.
- Direct damage is dynamic, with a controlled random variance roll for every damage packet.
- All direct-damage paths use one resolver. A plugin wrapper must not apply the same multiplier twice.

This borrows the structure of PriConne's ATK-plus-skill-power damage and DEF-denominator model; it does not copy its separate physical/magic stat split or exact balance values.

## 2. Effective stats

### Effective ATK

The mapped RPG Maker Actor's `param(2)` is the intended base ATK source. It already reflects the Actor's level, Class and equipped database items.

```
ATKPassiveMultiplier = 1 + (0.01 * ATKPassiveRank)

EffectiveATK =
    max(0, BaseATK + FlatATKBonus)
    * ATKPassiveMultiplier
    * ActiveATKModifier
```

- ATK passive remains **+1% per rank**, up to the current five ranks.
- `ActiveATKModifier` applies active ATK UP / ATK DOWN effects once, using their stored buff/debuff rates and existing caps.
- Equipment or other systems must not be added again as a separate bonus if they are already included in `BaseATK`.

### Effective DEF

The mapped target Actor's `param(3)` is the intended base DEF source.

```
EffectiveDEF =
    max(0, BaseDEF after DEF passive and active DEF modifiers)
```

- DEF passive remains **+1% DEF rating per rank**, up to the current five ranks.
- Active DEF effects are resolved once. Do not apply a DEF buff both to the stored stat and again as a damage multiplier.
- For a skill with DEF penetration, calculate the DEF used by that hit as:

```
DEFForHit = EffectiveDEF * (1 - clamp(DEF_Penetration, 0, 1))
```

A penetration value of `0.70` ignores 70% of the target's DEF. The default for ordinary direct damage is `0.00`.

## 3. Raw skill damage

Every direct-damage skill has two tunable values:

- `atkMultiplier`: the portion of Effective ATK used by the skill.
- `flatPower`: the skill's additional flat power before defense.

Skill Levels remain 1–5. The existing progression rule of +10% damage per level above Level 1 is retained.

```
SkillLevelFactor = 1 + (0.10 * (SkillLevel - 1))

RawDamage =
    (EffectiveATK * atkMultiplier + flatPower)
    * SkillLevelFactor
```

For a normal/basic attack, `SkillLevelFactor = 1.00`. The skill's coefficients determine whether it is primarily ATK-scaled, primarily flat, or a mix of both.

New damage skills should normally use a meaningful ATK coefficient. Flat power is appropriate for a fixed component, not as a substitute for the Actor's ATK stat on every skill.

## 4. DEF mitigation and final damage

The shared DEF scale is **300**:

```
DefenseFactor = 300 / (300 + DEFForHit)
```

This is equivalent to `1 / (1 + DEFForHit / 300)`. It preserves the project's existing DEF/300 scale while making its role in the full formula explicit.

Examples:
- DEF 0: 100% of damage remains after DEF.
- DEF 300: 50% remains.
- DEF 683: approximately 30.5% remains.

The full direct-damage calculation is:

```
PreVarianceDamage =
    RawDamage
    * DefenseFactor
    * ElementFactor
    * SkillChainMultiplier
    * OtherDamageMultiplier
    * DamageTakenMultiplier
    * CriticalMultiplier

FinalDamage =
    max(1, floor(PreVarianceDamage * VarianceFactor))
```

If `RawDamage` is zero or negative, the result is zero. Otherwise, apply all multipliers before rounding and round only once at the end.

### Damage modifiers

| Modifier | v1 rule |
|---|---|
| Element weakness | x1.30 |
| Element resistance | x0.80 |
| Neutral matchup | x1.00 |
| Skill Chain | Retain the existing chain multiplier and apply it once |
| DMG RES passive | Reduce direct damage taken by 1 percentage point per rank, after DEF; current maximum rank 5 |
| Guard / protection | Remain a separate incoming-damage modifier and apply once |
| Critical hit | x2.00 base critical multiplier |
| CRIT DAMAGE passive | Retain +0.02x critical multiplier per rank |
| ATK UP / DOWN | Included in Effective ATK; do not multiply again in OtherDamageMultiplier |

The weakness/resistance multipliers are approved factor values, not an elemental matchup chart. Which Attribute is weak or resistant to another remains a separate design decision. Do not infer a matchup from the FIRE/WATER/WIND/LIGHT/DARK color mapping or assume a circular element order.

The critical chance keeps the current baseline of 10%, with the existing +1 percentage point per eligible CRIT RATE passive rank and temporary critical-rate buffs. Critical chance and critical damage are separate rolls/modifiers.

The x2.00 critical multiplier is the v1 target. The current `CC_Critical.js` default is x1.50, so this difference is **not live** until the later runtime migration is implemented and playtested.

## 5. Damage variance

Rino retains its existing 15% variance intent, rather than making repeated hits numerically identical.

```
VariancePercent = uniform random integer from 85 through 115
VarianceFactor = VariancePercent / 100
```

This gives a per-hit range of **85%–115%** with an exact 100% arithmetic mean.

Roll variance independently for each damage packet:
- Each normal attack gets its own roll.
- Each hit in a multi-hit skill gets its own roll.
- Each projectile impact gets its own roll.
- When one area hit damages multiple enemies, each target's damage packet gets its own roll.
- Critical chance is also checked independently for each damage packet.

This makes damage less predictable without letting an entire skill activation receive one shared high or low roll. Multi-hit skills naturally average toward their expected total as the number of hits increases.

## 6. Multi-hit and area rules

- The configured `atkMultiplier` and `flatPower` describe the damage of **one hit**.
- If a skill is designed around a fixed total damage budget split across several hits, divide its per-hit coefficients accordingly. Do not accidentally apply the full total multiplier to every hit.
- Each enemy hit by an area skill receives an independent damage packet, including its own critical and variance rolls.
- Arrow Rain keeps its existing per-arrow impact behavior: each arrow that hits an enemy creates a separate damage event. Repeated impacts on the same enemy continue to stack.

## 7. Damage-over-time exceptions

Damage-over-time effects are not silently converted into direct-hit damage.

- **Poison:** retain the current 5% of target maximum HP per tick. It does not roll variance or critical, and it bypasses DEF and DMG RES.
- **Burn:** retain its separately defined ATK-based status behavior, including its current 70% DEF penetration and DMG RES bypass. Its coefficient and tick timing require a separate status-balance pass; do not apply the direct-hit formula to Burn accidentally.
- Other periodic effects must explicitly declare whether they use direct-hit resolution or a status-specific rule.

This separation keeps predictable periodic damage from fluctuating on every timer tick.

## 8. Definition fields and legacy conversion

The future skill-definition contract should expose these concepts:

| Field | Meaning |
|---|---|
| `atkMultiplier` | Effective ATK coefficient for one hit |
| `flatPower` | Additional flat power for one hit |
| `defensePenetration` | Fraction of DEF ignored, 0.00–1.00 |
| `skillLevelScaling` | Uses the shared +10% per level above Level 1 unless a later design explicitly overrides it |

The current Actor-owned definitions use `power.mode: "flat"`. Keep a compatibility adapter during migration. Do not simply map every existing number to flat power and accidentally remove ATK passive / ATK buff behavior. Convert each legacy skill against a documented Actor level, ATK, target DEF and equipment baseline so its initial expected output is preserved before further balance adjustments.

Do not change the current JSON schema or live skill values as part of this design-only document update.

## 9. Current implementation boundary

The active branch currently has several separate damage responsibilities:

- `CC_ActorSkillExecution.js` v0.4.7 reads the current flat damage value from Actor-owned definitions and sends the resolved amount into `Scene_CCPrototype.damageEnemy()`.
- `CC_SkillProgression.js` v0.3.4 applies the existing +10% per skill level rule and ATK / DEF passive ranks.
- `CC_Critical.js` v0.7.2 currently applies a default x1.50 critical multiplier and +0.02x per eligible CRIT DAMAGE rank.
- `CC_Prototype.js` `damageEnemy()` is the HP-application sink; it receives an amount and does not itself calculate the shared ATK-versus-DEF formula.

The implementation step must introduce one authoritative direct-damage resolver and route each relevant source through it exactly once. Critical, Skill Chain, DEF, DMG RES, element and variance must not be applied again by a later wrapper. Mana, cooldown, target selection, projectile timing, popup behavior and existing Actor Skill ID/slot identity must remain intact.

## 10. Migration and acceptance plan

1. Add the shared resolver and connect basic attacks, Actor-owned direct skills, projectile impacts and applicable enemy direct attacks.
2. Add `atkMultiplier`, `flatPower` and `defensePenetration` to the validated skill-definition contract, retaining a tested legacy adapter.
3. Convert existing skills one at a time. Record the reference Actor level, ATK, skill level, target DEF and equipment state used for calibration.
4. Test DEF 0 / 300 / 683, no buff / ATK buff / ATK debuff, neutral / weakness / resistance, critical / non-critical, and the full 85–115 variance range.
5. Test multi-target, multi-hit, projectile impacts, defeated targets, popup values, Mana / cooldown commits, Skill Chain behavior and DoT exclusions.
6. Run source-level tests, then record actual RPG Maker MZ 1.8.0 Playtest results. Windows validation does not replace Android performance testing.

### Worked reference example

Assume Effective ATK = 1,000, `atkMultiplier = 0.50`, `flatPower = 20`, Skill Level 3, target DEF 300, no penetration, neutral element, no chain bonus and no critical hit.

```
SkillLevelFactor = 1.20
RawDamage = (1,000 * 0.50 + 20) * 1.20 = 624
DefenseFactor = 300 / (300 + 300) = 0.50
PreVarianceDamage = 624 * 0.50 = 312

Minimum: floor(312 * 0.85) = 265
Mean:    floor(312 * 1.00) = 312
Maximum: floor(312 * 1.15) = 358
```

The final damage changes from hit to hit, while the expected value remains 312.

## 11. Change boundary for this revision

This revision documents and locks the design baseline only. It does **not** modify plugin JavaScript, tactical JSON, RPG Maker database files, plugin order, saves, skill coefficients, or live critical settings. Current in-game behavior remains on the existing implementation until the runtime migration receives its own source tests and MZ 1.8.0 Playtest.
