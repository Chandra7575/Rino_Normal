# 0.9.9.31 — Boss melee collision-safe pursuit

**Branch:** `feature/animation-standard-v1`  
**Core plugin:** `CC_Prototype.js` v0.9.9.29  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Syntax and targeted collision tests passed; in-editor runtime validation is pending.

## Problem inspected

In boss encounters, a melee ally could be assigned an approach point near the boss while a ranged ally already occupied or reserved that physical space. The ally collision resolver then separated the overlapping units. Because melee attacks require the ally to remain within a narrow vertical alignment band, collision correction could push the melee actor away from a valid attack position and make it appear idle or unable to connect.

The previous boss-only approach assignment relied mainly on fixed 118px spacing and a front/rear switch when front positions collapsed. It did not fully account for the actual collision dimensions used by animated and standard allies.

## Changes

- Added shared `playerCollisionHalfWidth()` and `playerCollisionHalfHeight()` helpers. The collision resolver and boss approach planner now use the same dimensions.
- Boss melee planning checks both current and planned positions of other allies, including ranged firing destinations, manual/fixed allies, existing pursuit assignments and earlier boss-melee assignments.
- The planner evaluates front and rear approaches with offsets derived from the actual allied collision widths and the unit's melee reach.
- The planner evaluates every boss-occupied allied lane that passes the same vertical-reach test used by melee attack resolution. This allows safe alternate-lane approaches to multi-row bosses.
- A candidate approach must be both collision-free and within the attacker's actual melee range.
- When no safe approach exists, the planner clears that pursuit assignment and leaves the ally on its legal formation reservation rather than repeatedly moving it into an occupied position.

## Preserved behavior

- Single enemy per cell remains unchanged. No multiple-enemies-per-cell behavior was reintroduced.
- Enemy footprint collision, movement, boss lane changes and AoE telegraphs are unchanged.
- Ally formation reservations and the existing Auto Battle planning flow remain in place.
- The 0.9.9.30 movement/action synchronization behavior remains in place.
- Attack intervals, damage calculations, targeting rules, skill costs and cooldowns are unchanged.
- `CC_ActorAnimation.js`, `CC_AnimationProfiles.json`, animation atlases, `CC_ArrowProjectile.js`, and plugin load order are unchanged.
- Rino's attack-frame-20 projectile release callback is unchanged.

## Validation

1. Whole `CC_Prototype.js` source passed JavaScript syntax parsing.
2. Targeted logic test: 2x1 boss with SERA/Archer at the same row as the boss; ROOK and FINN receive distinct, collision-free rear approach points.
3. Targeted logic test: 2x2 boss with an alternate attackable lane; ROOK and FINN receive non-overlapping approach points on separate lanes.
4. Both targeted cases verified that melee approach points remain within melee range and do not overlap the ranged allies' reserved positions.
5. These are isolated logic tests, not a substitute for in-editor runtime testing. The user should verify the candidate in RPG Maker MZ 1.8.0 with Auto Battle enabled, including boss lane changes and AoE telegraphs.

**Version status:** 0.9.9.30 remains the latest user-confirmed checkpoint. Candidate 0.9.9.31 is awaiting the user's in-editor test.
