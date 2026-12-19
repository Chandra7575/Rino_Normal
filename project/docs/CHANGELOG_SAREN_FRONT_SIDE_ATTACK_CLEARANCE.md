# Saren front-side melee attack clearance — v0.9.9.55

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.55`  
**Core commit:** `10c62b6c629aad9ae94c6ddce62a8a1233a2343b`  
**Core blob SHA:** `0ab67790287da321353a9f61dd22c818fa2882aa`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; in-editor Playtest still required.

## Reason for the change

After testing v0.9.9.54, the user reported that Saren looked somewhat better but still appeared to line up around the enemy's center before attacking. Source inspection found two independent allowances: `warriorPursuitSideFor()` could preserve the side Saren already occupied (including the rear side), and `playerAttackDistanceToEnemy()` accepted a zero body gap as long as it remained within `player.range`.

## Changes

- For normal (non-boss) enemies, `warriorPursuitSideFor()` now always chooses the base-facing/front side for WARRIOR / Saren. Bosses retain their previous side hysteresis and separate multi-attacker positioning.
- Added `warriorMinimumAttackGapPx()`. It returns `max(18, min(24, cellWidth * 0.18))`, so the minimum body separation is at least 18px and can scale up to 24px on wider layouts.
- Added `warriorCanAttackEnemyFromFront()`. For normal enemies, it rejects an attack if Saren's root is not to the right of the enemy's root, or if `meleeEnemyBodyGap()` is smaller than the minimum threshold.
- `playerAttackDistanceToEnemy()` now applies that gate before the existing pursuit distance and maximum-range checks. Her attack range remains the maximum allowed distance; it no longer permits rear-side attacks or contact / overlap.
- The v0.9.9.54 profile-driven 106px collision half-width, melee enemy footprint matching, normal enemy collision handling, and one-enemy-per-cell behavior remain unchanged. Non-Warrior melee and ranged behavior remain unchanged.

## Boundary limitation

`meleePursuitTargetXForUnit()` still holds Saren at her current X when the legal front-side approach point would fall outside the battlefield's base-side movement boundary. In that constrained case, the new attack gate deliberately prevents a hit while Saren is behind the enemy or has less than the required body gap. It does not force her through the enemy to manufacture an attack position. This boundary case needs specific attention during the next MZ Playtest.

## Validation performed

- The complete modified core passes JavaScript syntax compilation.
- Focused checks extracted the production helpers and verified: normal front-side attack with 26px body gap is allowed when inside 40px range; 17px gap is rejected; overlap is rejected; a rear-side position is rejected; normal-enemy Warrior side selection returns `front`; and boss rear-side hysteresis remains unchanged.
- Synthetic helper test used a 100px enemy width and Saren's active profile-derived 106px collision half-width. The default minimum threshold resolved to 18px.
- No RPG Maker MZ 1.8.0 runtime was available for this source edit. Actual Playtest remains required.

## RPG Maker MZ 1.8.0 Playtest

1. Replace only `CC_Prototype.js` with v0.9.9.55; keep the existing plugin order unchanged.
2. With Auto Battle ON, test normal enemies in all three lanes. Confirm Saren remains on the base-facing side and does not strike from the rear.
3. Repeat with manual focus. Confirm no attack connects while the two body footprints touch or overlap; attacks should resume once the minimum gap is restored and the target is within normal range.
4. Check enemies near the base boundary. If no legal front-side approach fits, confirm Saren does not cross through the enemy or attack from an unsafe position.
5. Test one ranged SCOUT and one boss to verify ranged behavior and boss-side positioning remain unchanged.

## Restore point

The exact previous core is preserved as `project/backups/CC_Prototype_v0.9.9.54.js` (source blob SHA `ebd923f49c460481456250267dc72335d5e775c7`). Older v0.9.9.53 and v0.9.9.52 backups remain available; see `project/backups/README.md`.
