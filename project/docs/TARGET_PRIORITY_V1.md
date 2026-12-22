# Target Priority v1 — PriConne-style formation targeting

**Target:** RPG Maker MZ 1.8.0 · 1280×720 · active branch `feature/rpgmaker-class-role-integration`  
**Candidate:** `CC_Prototype.js` v0.9.9.97

## Goal
Translate PriConne's formation-led normal targeting into this continuous 2D battlefield. PriConne's five fixed positions do not map literally to our three columns; v1 applies the same front-to-back principle to the existing formation.

## Allies selecting enemies
1. Apply existing strike range, front-side restrictions, living / active state and entrance checks.
2. A valid manual-focus target remains the exclusive candidate.
3. Otherwise prioritize the enemy with the greatest leading edge toward the allied base.
4. If leading edges are effectively equal (within 0.5px), shortest body distance from the Actor decides.
5. If still tied, preserve stable order in `scene._enemies`.

Large-footprint enemies use their actual leading edge. Balanced Auto Battle melee pursuit uses the same order. Aggressive retains boss / special-threat / execute weighting.

## Enemies selecting allies
| Column | Formation rank |
|---:|---|
| 0 | Front |
| 1 | Middle |
| 2 | Rear |

Normal enemy target acquisition selects the lowest column rank containing an eligible living Actor. Body distance breaks ties within that column; stable party-array order is final. Assigned `player.col` remains authoritative while a melee unit advances outside formation. Malformed / legacy units use a nearest fixed-column fallback.

Boss exception: invasion priority remains higher than formation rank. Within equal invasion tiers, front column then body distance decides.

Current-target hysteresis remains only within the same formation rank and (for bosses) same invasion tier. A backliner cannot be retained when a valid frontliner is available.

## Manual and skill exceptions
- Valid manual focus overrides automatic acquisition.
- Queued skills retain their locked target.
- Enemy-targeted Actor-owned skills use `frontmostValidInActorStrikeRange`.
- Multi-target effects still resolve against every valid enemy in strike range. Arrow Rain's damage set is not reduced; only primary / projectile assignment order changes.
- Self skills remain `source`-targeted.
- Skill-specific HP / ATK selectors, taunt and explicit frontline-bypass attacks are future extensions.

## Unchanged behavior
Strike ranges, damage, DEF, variance, Critical, Skill Chain, Mana, cooldowns, slots, projectile trajectories, AoE geometry, animation timing, movement, collision, Auto Skill conditions, saves, Actor Notes and Plugin Manager order.

## Validation
JavaScript syntax, JSON parsing and focused deterministic priority assertions pass. Actual RPG Maker MZ 1.8.0 playtest is pending; see [the acceptance checklist](PLAYTEST_TARGET_PRIORITY_V1.md).
