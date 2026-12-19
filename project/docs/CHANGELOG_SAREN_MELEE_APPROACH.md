> **Superseded:** This 0.9.9.38 candidate placed Saren on the enemy's rear/player-facing edge because the front/rear requirement was misunderstood. The corrected 0.9.9.39 candidate assigns her to the enemy's front edge. See [CHANGELOG_SAREN_FRONT_APPROACH.md](CHANGELOG_SAREN_FRONT_APPROACH.md).

# Saren / KNIGHT — player-side melee approach correction

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.38`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; in-editor MZ Playtest pending.

## Symptom

Saren could be assigned to the enemy's base-facing/front-edge approach point. Because that point is derived from the enemy's front edge, it advances with the enemy and can make Saren try to overtake the target. The same side-selection behavior existed in regular-enemy and boss pursuit, for both Auto Battle and manual focus.

## Correction

- KNIGHT / Saren now prefers the enemy's rear edge, which is the player-facing side, for regular enemies and bosses.
- The preference applies to automatic pursuit and manual focus.
- Boss side selection no longer changes Saren to the front edge based on whichever clamped point happens to be closest.
- Other melee roles retain side-aware assignment. Regular-enemy assignments now count occupancy per side so a KNIGHT rear-side slot causes other attackers to prefer the less-used front side instead of stacking at the same point.
- Per-side 118px offsets remain for additional attackers.
- Existing boss vertical separation, collision-resolver pursuit offsets, no-space hold fallback, attack range, cadence, damage, skills, and the single-enemy-per-cell rule are unchanged.
- No animation profile, sprite atlas, pivot, art offset, or animation playback value was changed.

## Validation required

In RPG Maker MZ 1.8.0, check:
1. Auto Battle versus a regular enemy that advances toward the base.
2. Manual focus against a regular enemy.
3. Auto Battle versus a moving / advancing boss.
4. Manual boss focus, including when the boss approaches the base-side boundary.
5. Saren together with another melee ally, confirming they remain on separate approach points and do not collide.
6. Saren attack range and cadence while she remains on the rear/player-facing side.

This candidate has not yet been confirmed in the user's in-editor Playtest.
