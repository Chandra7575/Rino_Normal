# Damage Formula v1 — Unified ATK / DEF Model

**Status:** Implemented in source candidate; source validation passed; actual RPG Maker MZ 1.8.0 playtest pending  
**Revision:** 2026-12-22 (M4C9 source integration)  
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
- All allied outgoing direct-damage packets flow through the shared `damageEnemy()` calculation path. Formula-mode Actor skills and basic attacks use Damage Formula v1; legacy non-Actor-owned prototype skills retain a guarded compatibility calculation. Incoming Enemy-to-Actor hits keep their existing raw enemy damage source and Actor DEF / DMG RES / Guard path, with variance added.

This borrows the structure of PriConne's ATK-plus-skill-power damage and DEF-denominator model; it does not copy its separate physical/magic stat split or exact balance values.

## 2. Effective stats

### Effective ATK

The mapped RPG Maker Actor's `param(2)` is the base ATK source. It already includes the Actor's current level, Class curve and equipped database items.

```
ATKPassiveMultiplier = 1 + (0.01 * ATKPassiveRank)

EffectiveATK =
    max(0, $gameActors.actor(databaseActorId).param(2))
    * ATKPassiveMultiplier
    * ActiveATKModifier
```

- ATK passive remains **+1% per rank**, up to the current five ranks, and is applied once.
- `ActiveATKModifier` applies existing ATK UP / ATK DOWN effects once.
- Basic attacks derive an ATK coefficient from their original prototype damage baseline divided by the Class level-1 ATK. The pre-passive base value is used so passive ranks are not counted twice.
- Do not add equipment or another stat contribution again when it is already reflected in MZ `param(2)`.

### Effective enemy DEF

Direct damage to enemies reads the mapped RPG Maker Enemy database entry:

```
BaseEnemyDEF =
    max(0, $dataEnemies[enemy.databaseEnemyId].params[3])

DEFForHit = BaseEnemyDEF * (1 - clamp(DEF_Penetration, 0, 1))
DefenseFactor = 300 / (300 + DEFForHit)
```

If a mapped database record is unavailable, the resolver falls back to the tactical enemy's `def` value, or zero when absent.

### Current mapped Enemy DEF values

| Tactical role | Database Enemy | ID | DEF |
|---|---|---:|---:|
| Regular | Goblin | 1 | 20 |
| Scout | Gnome | 2 | 25 |
| Brute | Crow | 3 | 20 |
| Boss | Hi_monster | 5 | 20 |
| Unmapped | Treant | 4 | 20 |

DEF 20 retains 93.75% of a direct hit after the denominator; DEF 25 retains approximately 92.31%. These are the current database values, not a recommendation to rebalance them. The prototype continues to supply enemy HP, basic ATK damage, speed and attack cadence; only the database DEF value is consumed by the direct-damage formula at this stage.

- Enemy database DEF feeds the denominator. Existing target DEF UP / DEF DOWN stays a separate damage-taken modifier **after** the denominator: `clamp(1 - DEF_UP_rate + DEF_DOWN_rate, 0.1, 3.0)`. This preserves the established meaning of those effects.
- Actor DEF passive applies to incoming damage received by the Actor through the existing Skill Progression wrapper; it is not read as enemy DEF.
- A penetration value of `0.70` ignores 70% of enemy database DEF. Ordinary direct damage uses `0.00`.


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

This is equivalent to `1 / (1 + DEFForHit / 300)` and preserves the project's existing DEF/300 scale.

Examples before the separate target DEF state modifier:
- DEF 0: 100% of damage remains after the denominator.
- DEF 300: 50% remains.
- DEF 683: approximately 30.5% remains.

The resolver applies its factors in this order:

```
PreVarianceDamage =
    RawDamage
    * DefenseFactor
    * TargetDEFStateModifier
    * ElementFactor
    * OtherDamageMultiplier

VariedDamage = PreVarianceDamage * VarianceFactor
FinalDamage = max(1, floor(VariedDamage * CriticalMultiplier * SkillChainMultiplier))
```

Critical is applied by the existing Critical wrapper after the variance roll. Skill Chain is applied by its existing wrapper and performs the final floor once. If `RawDamage` is zero or negative, the result is zero.

### Damage modifiers

| Modifier | v1 rule |
|---|---|
| Element weakness | x1.30 (reserved; not active until matchup chart is approved) |
| Element resistance | x0.80 (reserved; not active until matchup chart is approved) |
| Neutral matchup | x1.00 |
| Skill Chain | Retain the existing chain multiplier and apply it once, after Critical |
| DMG RES passive | Reduce direct damage taken by 1 percentage point per rank, after DEF; current maximum rank 5 |
| Target DEF UP / DOWN | Apply the existing damage-taken modifier once after the DEF denominator |
| Guard / protection | Remain a separate incoming-damage modifier and apply once |
| Critical hit | x2.00 base critical multiplier |
| CRIT DAMAGE passive | Retain +0.02x critical multiplier per rank |
| ATK UP / DOWN | Included in Effective ATK; do not multiply again in OtherDamageMultiplier |

Element matchups are not yet active; the current resolver uses ElementFactor = 1.00. Do not infer a matchup from the FIRE/WATER/WIND/LIGHT/DARK color mapping or assume a circular element order.

The critical chance keeps the current baseline of 10%, with the existing +1 percentage point per eligible CRIT RATE passive rank and temporary critical-rate buffs. Critical chance and critical damage are separate rolls / modifiers.

The runtime candidate uses a minimum base Critical multiplier of **x2.00** in `CC_Critical.js` v0.7.3. Existing Plugin Manager values below x2.00 are clamped upward. Eligible CRIT DAMAGE passive ranks still add +0.02x each. MZ playtesting remains pending.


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

## 8. Definition fields and current conversion

The schema-v1 loader now accepts both `power.mode: "flat"` (legacy compatibility) and `power.mode: "formula"`. Formula-mode fields are `atkMultiplier`, `flatPower`, optional `defensePenetration`, optional `referenceDamage`, and optional `skillLevelScaling`.

Current direct-damage definitions have been converted:

| Skill ID | Skill | Calibration ATK | Raw reference | ATK multiplier |
|---:|---|---:|---:|---:|
| 161 | Rino — Break Arrow | 29 (Actor 1 live) | 46.4 | 1.6000000000 |
| 163 | Rino — Arrow Rain (per arrow) | 29 (Actor 1 live) | 4.698 | 0.1620000000 |
| 164 | Saren — legacy Power Slash placeholder (Fire Slash AoE conversion pending) | 19 | 52 | 2.7368421053 |
| 167 | Michelle — Arcane Nova (reserved Mage) | 12 | 38 | 3.1666666667 |

Rino's rows use Actor 1's live Level 1 ATK of 29 after Long Bow #38 is equipped (Hunter Class 17 + Bow 12). Arrow Rain's 0.162 coefficient is per arrow, for 1.62 total across all ten projectiles if all ten hit the same target. Actor 2's row records the previous single-target Power Slash placeholder only; it is not the proposed Fire Slash AoE balance. Saren Skill Balance v1 will replace this calibration. Michelle retains her existing Class level-1 calibration anchor. All raw references are before enemy DEF, variance, Critical and Skill Chain. `referenceDamage` is a calibration / compatibility anchor; the live formula uses the coefficient and current Actor ATK. See [Rino Skill Balance v1](RINO_SKILL_BALANCE_V1.md) for the complete tuning and MZ playtest checklist.


## 9. Current implementation

- `CC_BuffDebuff.js` v0.9.3.2 owns the shared formula helper, reads live MZ Actor ATK and mapped Enemy DEF, applies ATK / DEF state modifiers once, and rolls 85%–115% variance per direct packet. It also exposes a deterministic average-damage preview and supports explicit skill-buff durations up to 120 seconds; the Plugin Manager default and existing shorter effects are unchanged.
- `CC_ActorSkillExecution.js` v0.4.9 passes formula contexts to immediate Actor-owned skill hits and previews expected per-hit damage. Skill Level remains 1–5 with +10% per level above 1.
- `CC_ArrowProjectile.js` v0.3.20 carries formula context across delayed Break Arrow and Arrow Rain queues; each arrow uses its own variance and Critical roll at impact. Normal Archer projectiles also retain their basic-attack formula context.
- `CC_Critical.js` v0.7.3 applies x2.00 base Critical and the existing +0.02x per eligible passive rank. `CC_SkillChain.js` v0.5.2 applies its skill multiplier and performs the final floor after Critical.
- `CC_BattleSkillDefinitions.js` v0.2.4 validates formula-mode power while retaining flat-mode compatibility. Skills 161, 163, 164 and reserved 167 now use formula-mode coefficients.
- Enemy-to-Actor hits retain the existing progression DEF / DMG RES calculation and Guard ordering; Buff/Debuff applies the DEF state modifier and variance once before core Guard. Poison / Burn remain outside direct formula, Critical and variance; Guard continues to mitigate them as before.

The implementation preserves Mana, cooldown, target selection, projectile timing, popup behavior, Actor Skill ID / slot identity, Skill Chain context and status effect ordering. It does not add element multipliers until the Attribute matchup chart is approved. Actual RPG Maker MZ 1.8.0 Playtest is **pending**.


## 10. Migration and acceptance plan

1. Implemented: shared resolver, Actor basic attacks, Actor-owned direct skills, Break Arrow and Arrow Rain delayed impacts.
2. Implemented: formula-mode validation with flat-mode compatibility; converted current damage skills 161, 163, 164 and reserved 167.
3. Implemented: coefficients calibrated to current Actor / Class level-1 ATK; basic coefficients derive from the original pre-passive prototype baseline.
4. Source-validated: DEF 0 / 300 / 683, 70% penetration, passive ATK applied once, ATK buffs, DEF state modifiers, skill-level scaling, variance boundaries and deterministic preview.
5. Pending MZ: multi-target / multi-hit / projectile hits, defeated attacker during delayed impacts, popup values, Mana / cooldown, Skill Chain, Critical, DoT exclusions and incoming Guard / DEF regression.
6. Actual RPG Maker MZ 1.8.0 Playtest remains required; Windows validation does not replace Android performance testing.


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

## 11. Change boundary for the formula implementation

The Damage Formula v1 runtime integration changed six plugins and `data/CC_BattleSkillDefinitions.json`. It did not change the native MZ Actors, Classes, Enemies or Skills records at that time. This subsequent database integration pass changes `data/Actors.json` only to correct three class-incompatible starting equipment assignments; see [MZ Database Integration](MZ_DATABASE_INTEGRATION.md). No plugin JavaScript, enemy HP / ATK tuning, tactical skill definitions, Plugin Manager order, saved data or planned six-slot equipment progression is changed by that follow-up. Actual RPG Maker MZ 1.8.0 acceptance remains pending.
