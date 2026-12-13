# 0.9.9.34 — Separate boss melee approach paths

**Branch:** `feature/animation-standard-v1`  
**Core plugin:** `CC_Prototype.js` v0.9.9.34  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** JavaScript syntax and isolated planner checks passed; in-editor MZ playtest pending.

## Root cause

The boss planner checked the final approach points for overlap, but allowed melee allies already on the player side of the boss to choose a rear-side approach. Both melee allies start on the same side and commonly share the same attack lane. The rear-side ally therefore had to travel through the boss's footprint and across the other melee ally's approach path.

The collision resolver could push them apart for a frame, but Auto Battle continued pulling both back toward the same lane. The final destinations could be distinct while the travel paths still crossed and caused the allies to collide / bunch up.

## Correction

- Each melee ally now chooses the boss approach side closest to its **current** position. Allies on the player/base side use the front approach; an ally that is already behind the boss uses the rear approach.
- The planner no longer sends an ally across the boss merely to use an otherwise available rear-side point.
- Manual focus orders against a boss now use the same side-aware rule and reassign all focused melee allies together in travel order; regular-enemy manual focus behavior remains unchanged.
- Before accepting a new manual boss focus, the engine checks all focused allies' actual clamped approach points. If those points overlap, it rejects the new assignment and preserves the existing orders instead of knowingly sending both allies into the same position.
- Within each approach side, allies are planned in travel order: front-side attackers from rightmost to leftmost; rear-side attackers from leftmost to rightmost.
- This keeps the starting order and assigned approach order consistent, preventing two melee allies on the same lane from swapping paths while converging on the boss.
- The existing collision-footprint checks against fixed allies and earlier approach assignments remain active.
- If a collision-free point on the ally's current side is unavailable, the existing safe fallback is retained; the planner does not force the ally through another unit to reach a rear point.

## Preserved behavior

- The 0.9.9.33 full damage-reaction movement lock is unchanged.
- Existing boss approach range checks and multi-row lane checks remain.
- Boss footprints, enemy movement, target selection, attack cadence, damage, skills, projectiles and plugin order are unchanged.
- The one-enemy-per-cell rule remains unchanged.
- `CC_ActorAnimation.js`, animation profiles and atlases remain untouched.

## Validation

1. Full core source passed JavaScript syntax parsing.
2. Isolated planner tests verify front-side attackers are ordered by descending starting X, rear-side attackers by ascending starting X, and each attacker only receives candidates on its current/nearest boss side.
3. Existing endpoint collision checks remain in the candidate selection loop.
4. These checks do not substitute for a live MZ test. Verify the boss encounter with Rook and Finn both approaching from the right: one should not pass through the other or end up stacked in the same cell. Also test the boss when it has advanced close to the base and test a multi-row boss footprint.

**Version status:** 0.9.9.30 remains the latest user-confirmed checkpoint. Candidate 0.9.9.34 is pending in-editor validation.
