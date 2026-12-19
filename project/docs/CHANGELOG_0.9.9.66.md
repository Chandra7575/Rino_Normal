# Saren Knight melee AI parity — v0.9.9.66

**Branch:** `checkpoint/0.9.9.35`  
**Parent checkpoint:** `6119929534cd8529402dd4acb358e5320d157d6f` (v0.9.9.65)  
**Engine target:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Status:** Source candidate; live MZ playtest required.

## User-authorized change

The user reported that Gale's WARRIOR role had better pathfinding, attacks, and evasion than Saren. The requested outcome is to give Saren (KNIGHT role) the same advanced melee navigation and moving basic-attack behavior, while preserving her KNIGHT identity, animation, and defensive Guard skill.

## Root cause

The v0.9.9.65 obstacle-aware pursuit, movement-step collision, moving basic-attack eligibility, and local AoE evasion re-planning were guarded by `className === "WARRIOR"`. Saren's separate KNIGHT slot therefore continued through generic melee formation movement and formation-cell evasion. Her animation profile was also only mapped to WARRIOR, so a separately configured KNIGHT Actor ID could not resolve the Saren profile through the manifest.

## Changes

- Added a shared `usesObstacleAwareMeleePursuit()` predicate for living melee-role units whose class is WARRIOR or KNIGHT.
- Manual and Auto KNIGHT pursuit now use the same locked-target order, obstacle-aware top/bottom bypass waypoints, swept enemy-body movement checks, and target-loss chaining as WARRIOR.
- KNIGHT may start a basic attack during movement only when the locked target is alive, not entering, lane-valid, and already within attack range. Attack animation/action locks, hit-stun, damage-animation, ally-overlap, and attack cadence guards remain active.
- KNIGHT Auto AoE evasion now checks its actual battlefield position and pursuit point, searches reachable safe lanes using the same swept collision check, and retries when a moving enemy blocks the saved dodge route.
- Animated KNIGHT collision width, pursuit anchoring, and ground alignment now use the active Saren profile when configured.
- The WARRIOR-only front-side interception and target rejection rules remain exclusive to WARRIOR. KNIGHT retains its existing front/rear side allocation and its defensive `KNIGHT GUARD` effect. Class identity, stats, role, skill configuration, and roster positions are unchanged.
- The `saren` animation profile can now be mapped to an explicitly configured KNIGHT Actor ID as well as the WARRIOR Actor ID. The KNIGHT mapping is opt-in (`defaultDatabaseId: 0`) and reads `KnightActorId` from CC_DatabaseBridge. If both roles point to the same Actor ID and same profile, the manifest resolver safely coalesces the alias; if they use distinct IDs, each gets its own profile object while sharing the same atlas/display-scale cache key.

## Validation performed

- Source-contract checks passed for shared manual/Auto pursuit, swept collision gating, moving basic attacks, local AoE route recovery, Saren collision/ground alignment, preserved WARRIOR front-side rules, and preserved KNIGHT Guard behavior.
- Animation mapping simulations passed for Gale=WARRIOR Actor 3 + Saren=KNIGHT Actor 2, both roles sharing Actor 2, and an unconfigured KNIGHT role (which does not silently inherit a database Actor ID).
- Both modified JavaScript plugins compiled successfully with the V8 parser without executing plugin code.
- No live RPG Maker MZ runtime or the user's local `Actors.json` / Plugin Manager configuration was available. These checks are source and mapping validation, not an in-game integration test.

## RPG Maker MZ 1.8.0 playtest

1. Install the updated `CC_Prototype.js`, `CC_ActorAnimation.js`, and `data/CC_AnimationProfiles.json`. Keep the existing plugin order; CC_DatabaseBridge must remain before CC_ActorAnimation.
2. In Plugin Manager, set `WarriorActorId` to Gale's actual database Actor ID and `KnightActorId` to Saren's actual database Actor ID. Do not assume the IDs from the branch defaults; use the IDs in the local Actors database. Keep Database Bridge and Actor Animation enabled.
3. Confirm Gale remains WARRIOR and Saren remains KNIGHT, with their existing names and desired Saren animation artwork. Their movement and animation should not be conflated.
4. Auto Battle: place another enemy between Saren and her assigned target. Confirm she bypasses it without freezing, crossing through it, or orbiting her target. Repeat with a moving blocker entering the selected bypass lane.
5. Moving attacks: confirm Saren can basic-attack her locked target during movement only after it is within range and lane-valid; out-of-range targets must not trigger an attack.
6. AoE: trigger a telegraph while Saren is pursuing. Confirm she selects a reachable safe cell using her actual battlefield location, and replans if an enemy blocks the saved dodge route.
7. Boss/manual/regression: test Saren's manual target, target defeat and chain pursuit, boss staged approach, KNIGHT GUARD, and confirm Gale's WARRIOR front-side rules remain unchanged.
8. Check Rino, Mira, enemy collision behavior, damage popups, status indicators, and 1280×720 layout.

## Known limitations

- A KNIGHT role receives Saren animation only when `KnightActorId` is explicitly configured to a valid database Actor ID. With the branch's default value of 0, the optional KNIGHT animation mapping stays disabled.
- KNIGHT shares obstacle-aware melee movement and safe local evasion, but not WARRIOR's front-only attack side policy. This preserves the existing Knight side allocation and Guard skill.
- Live behavior, timing, sprite grounding, and collision feel still require user playtesting in RPG Maker MZ 1.8.0.

## Restore points

- `project/backups/CC_Prototype_v0.9.9.65.js`: exact v0.9.9.65 core source.
- `project/backups/CC_ActorAnimation_v0.9.1.2.js`: exact pre-change animation plugin.
- `project/backups/CC_AnimationProfiles_v0.9.9.65.json`: exact pre-change actor profile manifest.
