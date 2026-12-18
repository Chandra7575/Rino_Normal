# Role-aware passive progression — CC_SkillProgression v0.3.2

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_SkillProgression.js` v0.3.2  
**Status:** JavaScript syntax and focused MZ-shaped harness checks passed. Actual RPG Maker MZ 1.8.0 Playtest pending.

## Passive branches

Every supported role receives five universal branches, each with five ranks at 1 Skill Point per rank:

| Passive | Rank effect | Rank 5 |
|---|---|---|
| HP | +1% Max HP | +5% Max HP |
| ATK | +1% basic / direct-skill damage | +5% damage |
| DEF | +1% RPG Maker Actor database DEF rating | +5% DEF rating |
| DMG RES | -1% direct damage received | -5% direct damage |
| SPD | +1% basic-attack cadence | +5% cadence |

WARRIOR, ARCHER and MAGE also receive:
- **CRIT RATE:** +1 percentage point per rank.
- **CRIT DAMAGE:** +0.02x to the critical multiplier per rank.

KNIGHT does not receive these offensive specializations. If an Actor changes to KNIGHT, existing critical ranks remain saved but their effects are inactive; they reactivate if the Actor returns to WARRIOR, ARCHER or MAGE. Access is resolved from the Actor's current `<CCBattleRole:...>` Class Note, with the same tactical-role fallback used by Database Bridge.

## DEF and DMG RES calculation

The battle unit's DEF base is sourced from the mapped RPG Maker Actor's final `param(3)` value (Class / level / equipment calculation). Rank 5 increases that base rating by 5%.

Direct damage now applies:
`DefenseFactor = 1 / (1 + DEF / 300)`

DMG RES is then applied as a separate `(1 - rank × 0.01)` multiplier. Temporary DEF UP / DOWN and Guard continue to resolve as independent mitigation layers. Poison and Burn ticks bypass DEF and DMG RES; Guard retains its previous ability to mitigate those ticks.

HP, ATK, SPD, skill-level damage scaling, Guard skill scaling, party-wide Change EXP behavior and the one-point-per-rank cost remain unchanged.

## One-time save migration

The v0.2.3 saved key `def` represented direct damage reduction. Schema v2 now migrates that value:
- Copy legacy `def` to `dmgRes` only when `dmgRes` is not already present.
- Initialize the new `def` rating rank to 0.
- Preserve an existing `dmgRes` value if the save already has one.
- Preserve points, skill levels, HP / ATK / SPD ranks and all other saved values.
- Store the schema version so the migration does not repeat.

The migration does not refund points or transfer the old rank into both branches.

## Critical integration

The progression API now exposes canonical passive-key normalization for `critRate` and `critDamage`. This fixes mixed-case lookups and keeps API reads / purchases consistent.

The critical plugin can read the mapped Actor's ranks at hit time without changing Plugin Manager order. Critical chance is the configured base plus the rank bonus (clamped 0–100%); the multiplier is the configured base plus 0.02x per rank (capped at x3.50). Delayed Archer arrow impacts retain their originating Actor context through the optional Arrow Projectile add-on v0.1.4.

## Source-level validation

A focused MZ-shaped harness and JavaScript parser checks verified:
- All five updated plugins parse.
- Legacy `def:4` migrates to `dmgRes:4`, with new `def:0`; migration is idempotent.
- Existing `dmgRes` is preserved when migrating a save that already has that key.
- Skill Point balances are unchanged by migration.
- WARRIOR / ARCHER / MAGE expose seven passives; KNIGHT exposes five.
- KNIGHT cannot purchase CRIT RATE; no point is spent.
- CRIT RATE and CRIT DAMAGE passives can be purchased and read despite mixed-case API keys.
- Actor DEF 300 at DEF Rank 1 becomes 303.
- With DEF 303 and DMG RES Rank 4, a 100-point direct hit resolves to approximately 47.7612 before later layers; status damage bypasses these two passive modifiers.
- A WARRIOR at CRIT RATE / CRIT DAMAGE Rank 5 crits a 100-point basic or skill hit for 160 with default settings. A KNIGHT without those ranks does not crit under the same deterministic roll.
- Critical specialization effects turn off when the Actor's tactical role changes to KNIGHT, while saved ranks remain intact.

These are source-harness checks, not a full MZ runtime test. See [PLAYTEST_SKILL_PROGRESSION_0.3.2.md](PLAYTEST_SKILL_PROGRESSION_0.3.2.md).
