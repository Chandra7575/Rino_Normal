# Rino (Actor 1) Skill Balance v1

**Date:** 2026-12-22  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** USER-CONFIRMED PASS — actual RPG Maker MZ 1.8.0 playtest completed 2026-12-22

## Scope

This pass changes **Actor 1 / Rino only**:

- Native Actor name in `data/Actors.json`.
- Actor 1's three skill definitions: IDs 161, 162 and 163.
- Their native MZ descriptions in `data/Skills.json`.
- The matching Archer legacy fallback / preview anchors in `CC_Prototype.js`.

No other Actor's skill definitions, IDs, slots, Class, equipment, or progression values are changed. The locked slot order remains Slot 1 Break Arrow, Slot 2 Concentration, Slot 3 Arrow Rain.

## PriConne reference

The original Princess Connect! Re:Dive Rino kit establishes the role relationship used here:

- **Break Arrow:** one-target physical damage, with an ATK coefficient of 1.60.
- **Arrow Rain:** an AoE Union Burst with a total ATK coefficient of 1.62, divided over four hit packets.
- **Concentration:** a self ATK buff for 12 seconds plus a smaller Crit Rate increase lasting approximately 99 seconds.

The Rino skill reference lists the original damage terms as:

`Break Arrow = 20 × (Skill Level + 1) + Physical ATK × 1.60`

`Arrow Rain = 20.4 × (Skill Level + 1) + Physical ATK × 1.62`

Arrow Rain's original four hits divide that total damage; the 1.62 coefficient is not a per-hit multiplier. Concentration's listed Level 301 values are +4,530 ATK for 12 seconds and +45 Physical Crit for 99 seconds. The source notes that the Crit increase is approximately +2.25 percentage points at equal levels.

Reference: [Rino skill data](https://priconne_redive.rwiki.jp/%E3%82%AD%E3%83%A3%E3%83%A9/%E2%98%85%E2%98%85%E2%98%85/%E3%83%AA%E3%83%8E).

## Our custom translation

We retain this project's own formula instead of importing PriConne's flat skill-level term or defense divisor:

`RawDamage = (EffectiveATK × atkMultiplier + flatPower) × SkillLevelFactor`

`SkillLevelFactor = 1 + 0.10 × (SkillLevel − 1)`

`PostDEF = RawDamage × 300 / (300 + EnemyDEF)`

Every direct packet then retains the existing independent 85%–115% variance, x2.00 base Critical multiplier, and Skill Chain multiplier. Skill Levels remain 1–5. Formula damage uses live MZ Actor `param(2)`, including current equipment and active ATK modifiers.

Rino's Level 1 calibration uses **29 live ATK**: Hunter Class level-1 ATK 17 plus Long Bow #38's +12 ATK. It does not use the unequipped Class base of 17.

## Final values

| Slot | Skill ID | Skill | Level 1 effect |
|---:|---:|---|---|
| 1 | 161 | Break Arrow | One enemy; `1.60 × EffectiveATK`; flat power 0; 1 Mana; 10s cooldown |
| 2 | 162 | Concentration | Self: +12% ATK for 12s and +3 percentage points Crit Rate for 99s; 1 Mana; 8s cooldown |
| 3 | 163 | Arrow Rain | Ten arcing projectiles; `0.162 × EffectiveATK` per arrow, for a total coefficient of 1.62 if all ten impacts hit one enemy; 2 Mana; 14s cooldown |

Buff magnitudes continue to scale by +10% relative potency per Skill Level above Level 1. Therefore, Concentration reaches +16.8% ATK and +4.2 percentage points Crit Rate at Skill Level 5. Durations do not scale. `CC_BuffDebuff.js` v0.9.3.2 raises the maximum explicit skill-buff timer from 60s to 120s so the 99s Crit Rate effect is fully applied; the Plugin Manager default duration and existing shorter effects are unchanged.

Auto-use rules and the current target / projectile geometry are unchanged. Concentration remains manual-only. Arrow Rain retains its 10-arrow 3 / 3 / 4 release, 1.0-cell scatter, 26px impact circle and independently resolved per-arrow impacts. A projectile can hit multiple nearby enemy footprints; repeated impacts stack.

## Level 1 damage reference

With Rino at 29 ATK, a Goblin at DEF 20, no buffs, no Skill Chain and no Critical:

- Break Arrow: raw 46.4; DEF-adjusted expected damage **43.5** per hit. Its 85%–115% range is approximately 37–50.
- Arrow Rain: raw 4.698 per arrow; DEF-adjusted expected damage **4.404** per arrow. If all ten impacts connect to the same target, the ten-arrow total is approximately **44.0** before Critical and Skill Chain.

At Skill Level 5, the 1.40 Skill Level factor raises those base expectations to 60.9 for Break Arrow and 61.7 for a ten-arrow full-connect Arrow Rain. Actual Arrow Rain damage per enemy depends on scatter, target footprint and nearby enemies; the full-connect value is a ceiling/reference, not a guarantee.

Concentration's Level 1 combination increases expected damage by approximately 15.1% while both buffs are active, using the current 10% base Crit Rate and x2.00 Critical multiplier. After the 12-second ATK buff expires, the +3 percentage-point Crit Rate buff remains until its 99-second timer expires.

## Validation checklist

- [x] New game: Actor 1 displays as Rino in the party card, info panel and skill queue.
- [x] Break Arrow: one target, frame-15 release, one impact / popup, expected damage near 43.5 against DEF 20 before Critical / Skill Chain.
- [x] Concentration: self-target only; +12% ATK for 12s and +3 percentage points Crit Rate for 99s; no enemy damage; Mana / Slot 2 cooldown commit once.
- [x] Arrow Rain: ten arrows release 3 / 3 / 4; each impact uses its own formula, variance, Critical and Skill Chain context; nearby enemy splash and repeated hits behave as configured.
- [x] Skill Level 1 and 5 values match the +10% per-level damage / buff potency rule.
- [x] Mana costs and cooldowns remain 1/10s, 1/8s and 2/14s.
- [x] Other Actors retain their existing skill IDs, definitions and behavior.
- [x] The 99s Crit Rate buff is not clipped at 60s; it counts down from 99s in battle.

The user confirmed on 2026-12-22 that Rino's name change and all three rebalanced skills work correctly in the actual RPG Maker MZ 1.8.0 project. This confirms the updated skill values, Concentration's separate 12s / 99s buff timers, and the preserved slot / Mana / cooldown / projectile behavior. Rino Actor 1 Skill Balance v1 is now the user-confirmed baseline. Other Actors' skills remain untouched.
