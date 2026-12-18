# Passive-stat system and role-specialization design

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 / 1280×720  
**Decision status:** Approved design direction (2026-12-18)  
**Implementation status:** Implemented in source candidate `CC_SkillProgression.js` v0.3.2, `CC_Critical.js` v0.7.1, `CC_ArrowProjectile.js` v0.1.4, `CC_ProgressionUI.js` v0.2.0 and `CC_ProgressionMenu.js` v0.7.0. JavaScript syntax and focused MZ-shaped harness checks passed; actual RPG Maker MZ 1.8.0 Playtest is pending.

## 1. Design goals

The progression system should distinguish a character's defensive rating from a separate percentage-based damage-reduction layer. It should also support different combat identities without giving every class the same offensive and support upgrades.

The approved structure is:

- **Universal core passives** are available to every supported battle role.
- **Role-specialization passives** are available only to relevant tactical roles.
- The existing Skill Point economy remains unchanged.
- A passive must have a real battle calculation behind it before it is added to the live tree.
- Saved passive ranks must survive the stat-key changes without being reassigned to a different effect.

The class identity source remains the RPG Maker Class Note tag, `<CCBattleRole:ROLE>`, rather than hardcoded Actor IDs. This keeps progression aligned with the same role-resolution path used by Database Bridge.

## 2. Universal core passives

Every supported role receives these five branches. Each rank costs 1 Skill Point; each branch has a maximum of Rank 5.

| Passive | Meaning | Per-rank effect | Rank 5 |
|---|---|---:|---:|
| HP | Maximum health | +1% Max HP | +5% Max HP |
| ATK | Offensive power | +1% basic and direct-skill damage | +5% damage |
| DEF | Defense rating | +1% base DEF stat | +5% base DEF |
| DMG RES | Direct damage mitigation | -1% direct damage received | -5% direct damage |
| SPD | Attack cadence | +1% attack cadence | +5% attack cadence |

### Stat definitions and calculation boundaries

**HP** scales the Actor's base maximum HP. Current HP ratio should be preserved when the battle unit is recalculated.

**ATK** scales the unit's base damage and the ATK contribution used to configure direct-damage skills. It must continue to coexist with temporary ATK buffs and debuffs.

**DEF** increases the character's actual defense rating. It must feed the existing defense calculation; it is not itself a final percentage reduction. Before implementation, trace the exact live damage path and identify the defense property consumed by it. The current progression adapter stores only base Max HP, damage and attack interval, so it needs a deliberate defense-stat integration rather than assuming a field exists.

**DMG RES** is the renamed version of the current passive behavior. It reduces eligible direct incoming HP damage after the target's DEF calculation. The existing boundary is retained initially: Poison and Burn ticks are not reduced by this passive. It is a separate mitigation layer from DEF.

**SPD** changes basic-attack interval / cadence only. It does not increase battlefield movement speed or animation playback speed.

### Mitigation order

Keep the defensive concepts separate and combine independent reduction layers multiplicatively:

1. Resolve the incoming damage using the target's DEF rating.
2. Apply DMG RES as its own multiplier.
3. Apply Guard as its own skill-based reduction multiplier when Guard is active.

Conceptually:

`DamageTaken = DamageBeforeMitigation × DefenseFactor × (1 - DMGRes) × (1 - GuardReduction)`

This prevents multiple percentage reductions from simply adding together and unexpectedly reaching 100%. The implementation must preserve the currently tested Guard values and verify the combined result in battle. Poison / Burn treatment remains unchanged unless a later status-resistance design explicitly changes it.

## 3. Save migration: old DEF rank becomes DMG RES rank

Current saves store passive ranks in `actor._ccSkillProgressionPassiveRanks`. In v0.2.3, the key `def` means **percentage reduction to direct damage**, not a defense-rating increase.

When the new schema is implemented, migrate that legacy key exactly once:

- If `dmgRes` has no saved value and legacy `def` exists, copy the legacy rank into `dmgRes`.
- Initialize the new `def` rank to 0 for that migrated save.
- If `dmgRes` already exists, preserve it; do not overwrite it with legacy data.
- Clamp both values to the valid 0–5 rank range.
- Record a schema/migration version so the operation is idempotent.
- Preserve Skill Point balances, lifetime-earned points, skill levels and all unrelated saved fields.

Do not apply the old `def` rank to both new stats. Do not reset ranks, refund points, charge points, or silently convert the old mitigation rank into DEF rating. Existing users should keep the exact defensive benefit they purchased, now displayed as DMG RES.

## 4. Offensive specialization: WARRIOR, ARCHER and MAGE

These three damage-oriented tactical roles receive two additional branches. The bonuses are additive to the values configured in `CC_Critical`; they do not replace Plugin Manager settings.

| Passive | Per-rank effect | Rank 5 result with default settings |
|---|---:|---:|
| CRIT RATE | +1 percentage point | 10% base becomes 15% |
| CRIT DAMAGE | +2 percentage points to the critical multiplier | x1.50 becomes x1.60 |

**CRIT RATE** adds percentage points to the configured critical chance. With the default 10% parameter, Rank 5 gives 15%. Apply a safe 0–100% clamp.

**CRIT DAMAGE** adds 0.02 to the critical multiplier per rank. With the default x1.50 parameter, Rank 5 gives x1.60. This is a multiplier-point increase, not a relative 2% increase to the current multiplier.

The current critical eligibility rules remain in force unless separately approved: allied normal attacks and offensive skill hits can crit; each AoE target rolls independently; Guard, enemy attacks and Poison / Burn status ticks do not crit. Critical damage continues to stack with the active Skill Chain multiplier.

Implementation note: `CC_Critical.js` currently loads as stable plugin #5, while `CC_SkillProgression.js` loads later as optional plugin #11. The critical hook must therefore look up progression bonuses at hit time (or use another explicitly validated integration) rather than assuming the progression API exists when `CC_Critical` initializes. Do not change the stable plugin order casually.

## 5. Support specialization: future MEDIC role

A future MEDIC role should receive healing-focused progression only when an actual healing action and runtime healing calculation exist.

**HEAL POWER** is the approved first support passive:

- +1% outgoing healing per rank.
- Maximum +5% outgoing healing at Rank 5.
- It increases healing delivered to a target; it does not restore the healer's own HP automatically.

Keep these concepts distinct:

- **HEAL POWER:** increases the amount an Actor restores to allies.
- **HP REGEN:** restores the affected Actor's HP over time or at a defined interval.
- **HEAL RECEIVED:** increases healing received by the affected Actor.

Only HEAL POWER is selected for the initial future Medic branch. HP REGEN and HEAL RECEIVED remain separate future options. Do not add an inert healing node before a working heal calculation and MEDIC role exist in the battle integration.

## 6. Role access

| Tactical role | Universal core | Specialization in this design |
|---|---|---|
| WARRIOR | HP, ATK, DEF, DMG RES, SPD | CRIT RATE, CRIT DAMAGE |
| ARCHER | HP, ATK, DEF, DMG RES, SPD | CRIT RATE, CRIT DAMAGE |
| MAGE | HP, ATK, DEF, DMG RES, SPD | CRIT RATE, CRIT DAMAGE |
| KNIGHT | HP, ATK, DEF, DMG RES, SPD | Existing Guard skill branch; dedicated defensive passives deferred |
| MEDIC (future) | HP, ATK, DEF, DMG RES, SPD | HEAL POWER when healing is implemented |

Specialization access must follow the resolved `CCBattleRole` on the Actor's current RPG Maker Class, using the existing role-resolution and fallback rules. It must not be hardcoded to Reid, Saren, Michelle or another individual Actor ID.

The KNIGHT role does not receive the offensive critical branches in this design. Its existing Guard skill remains the defensive specialization for now. A separate Knight passive branch (for example Guard efficiency or Status Resistance) can be evaluated later without changing the universal core.

## 7. Skill Point economy

The current economy is retained:

- 1 Skill Point is awarded for each new character level reached.
- A passive rank costs 1 Skill Point.
- Every passive branch has five ranks.
- No new currency, automatic free ranks, refund or respec feature is introduced by this design.

Adding specialization branches creates a choice about where to invest; it does not increase the amount of Skill Points earned. Existing costs and skill upgrade rules remain unchanged.

## 8. Future variation candidates — not part of the first implementation

These can add depth later, but each needs a distinct calculation and balance test before becoming a live passive:

| Candidate | Possible purpose | Important boundary |
|---|---|---|
| ARMOR PENETRATION | Ignore part of the target's DEF rating | Must not silently bypass DMG RES or Guard |
| SKILL HASTE | Reduce active-skill cooldowns | Must not reduce mana cost or basic-attack interval |
| STATUS RESISTANCE | Reduce status application chance or duration | Define separately whether it affects chance, duration, or both |
| LIFESTEAL | Restore HP from eligible damage dealt | Control AoE scaling, overkill, multi-hit and status-tick abuse |

These are a backlog, not approved live nodes. Do not add all of them at once; add one mechanic at a time with an observable purpose and capped effect.

## 9. Implementation sequence and source implementation record

1. Audit the actual v0.9.9.72 battle damage path and identify where the live DEF rating is stored and read. Do not infer a runtime field from the old design formula.
2. Add a versioned save migration that transfers legacy `def` ranks to `dmgRes` and initializes the new `def` rank to zero.
3. Extend `CC_SkillProgression` definitions and battle-unit base-stat capture to include real DEF, DMG RES, CRIT RATE and CRIT DAMAGE data.
4. Connect the new DEF rating to the existing defense calculation and preserve temporary DEF buffs / debuffs.
5. Integrate critical bonuses into `CC_Critical` through a runtime-safe progression API lookup, retaining plugin order and existing critical eligibility rules.
6. Make the progression menu show only the specializations allowed by the Actor's resolved tactical role. Keep node descriptions, selected-rank details and next-rank previews driven by progression API metadata.
7. Add the future MEDIC / HEAL POWER branch only alongside a working heal action.
8. Run source-level formula, save-migration and UI tests, then the RPG Maker MZ 1.8.0 Playtest at 1280×720.

## 10. Required regression tests

- Load an old save with a nonzero legacy `def` rank. Confirm the same rank and effect now appear under DMG RES, while new DEF is rank 0.
- Load a save that already contains `dmgRes`; confirm migration does not overwrite it.
- Save, close and reload after migration. Confirm the migration is not repeated and points / ranks do not change.
- Check DEF Rank 0 and Rank 5 against the actual battle damage calculation.
- Check DMG RES Rank 0 and Rank 5 against direct incoming damage; confirm Poison / Burn remain outside it.
- Test DEF, DMG RES and Guard together to confirm the intended multiplicative mitigation layers.
- Check ATK buffs / debuffs still stack with ATK rank and DEF buffs / debuffs still stack with DEF rank.
- Check CRIT RATE and CRIT DAMAGE at Rank 0–5 with default parameters and with non-default Plugin Manager parameters.
- Confirm basic attacks and offensive skills can crit, each AoE target rolls independently, and excluded damage types remain excluded.
- Confirm WARRIOR / ARCHER / MAGE see offensive branches; KNIGHT does not; all supported roles retain the universal branches.
- Confirm Actor class changes update specialization access by tactical role without moving or losing Actor-owned ranks.
- Confirm every rank still costs 1 Skill Point, all rank caps remain 5, and the existing Skill Point wallet / skill branches continue to work.
- Confirm 1280×720 tree scrolling, pointer / touch selection, keyboard selection and effect descriptions remain correct.

## 11. Current source implementation baseline

The approved design is now implemented in source on `feature/rpgmaker-class-role-integration`. The RPG Maker MZ 1.8.0 runtime Playtest remains pending.

- `CC_SkillProgression.js` v0.3.2 implements universal HP / ATK / DEF / DMG RES / SPD passives, role-specific critical passives, key normalization, and the one-time v2 legacy DEF→DMG RES migration.
- `CC_Critical.js` v0.7.1 reads the attacking Actor's critical passive ranks at hit time and respects the Actor's current tactical role.
- `CC_ArrowProjectile.js` v0.1.4 carries the originating Archer through projectile impact.
- `CC_ProgressionUI.js` v0.2.0 and `CC_ProgressionMenu.js` v0.7.1 display only role-eligible branches and correctly format percentages, percentage points and critical multiplier increments. The progression-menu fixed header, four-colour legend, scroll bounds and node input were separately confirmed in MZ 1.8.0 on 2026-12-18.
- DEF reads the mapped Actor's final RPG Maker `param(3)` value and applies the diminishing-return factor `1 / (1 + DEF / 300)`; DMG RES applies separately to direct damage. Poison / Burn bypass both passives. Guard remains separate.
- Critical specializations are active only for WARRIOR / ARCHER / MAGE. Their ranks remain saved, but their effects are inactive while an Actor is KNIGHT / another ineligible role.
- No MEDIC or HEAL POWER node is implemented because a working healing action does not yet exist.
- Source syntax and focused harness checks are recorded in [CHANGELOG_SKILL_PROGRESSION_0.3.2.md](CHANGELOG_SKILL_PROGRESSION_0.3.2.md). Actual passive-effect validation is listed in [PLAYTEST_SKILL_PROGRESSION_0.3.2.md](PLAYTEST_SKILL_PROGRESSION_0.3.2.md); the menu layout / interaction checklist is [PLAYTEST_PROGRESSION_MENU_0.7.1.md](PLAYTEST_PROGRESSION_MENU_0.7.1.md).
