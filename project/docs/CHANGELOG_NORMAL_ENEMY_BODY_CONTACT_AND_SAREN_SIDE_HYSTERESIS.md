# Melee enemy body contact and Saren side hysteresis — v0.9.9.53

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.53`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; user in-editor Playtest pending.

## Findings from the v0.9.9.52 Playtest

The user reported that Saren's boss engagement was slightly better, but normal enemies still overlapped her and passed through her.

Two related inconsistencies remained:

1. Normal enemies generally used center-based distance for target selection and attack eligibility. Only a normal enemy paired with an assigned melee pursuer used body-to-body distance. A normal enemy could therefore consider an ally in range even though the visible bodies were already overlapping.
2. The movement collision solver excluded the selected ally from its obstacle list. The swept path check therefore protected bystanders but did not protect the ally the enemy was actively approaching.
3. Saren's front/rear choice changed as soon as the enemy center crossed her center. It could switch while their collision footprints were still touching.

## Changes

- Added a shared `meleeEnemyBodyGap()` measurement using the enemy's visible footprint and the ally's collision footprint.
- Every non-ranged enemy uses that body gap for target ranking, movement stopping distance, and attack eligibility. This includes ordinary melee enemies and bosses.
- Ranged enemies keep their previous center/edge distance model and ranged attack geometry.
- The selected ally remains in the swept movement-obstacle list for melee enemies. A melee enemy cannot move through the ally it is approaching. Ranged enemies continue to exclude their firing target so their standoff behavior is preserved.
- Saren retains her current approach side while the target is within the combined horizontal collision clearance. The side changes only after the target has fully cleared her footprint.
- The existing Saren attack target lock, Auto Battle interception behavior, manual focus behavior, melee hit-stun resistance, and one-enemy-per-cell rule remain.
- Boss attack patterns, telegraphs, target-cell resolution, and footprint data remain unchanged; only melee contact distance is now consistent with body geometry.

## Validation performed

- Full `CC_Prototype.js` source compiles with JavaScript syntax validation.
- Production helper tests cover:
  - Body-gap measurement and attack-range boundaries.
  - Shared target-ranking / movement / attack distance for non-ranged enemies.
  - Unchanged ranged enemy distance and attack checks.
  - Boss melee body-gap calculation.
  - Front/rear hysteresis while footprints are touching and after they clear.
  - Selected melee target included as an obstacle, with ranged target exclusion retained.
- The v0.9.9.52 plugin was preserved before editing at `project/backups/CC_Prototype_v0.9.9.52.js`. See `project/backups/README.md`.
- These are source-level JavaScript checks, not an RPG Maker MZ battle-runtime test. User Playtest is still required.

## RPG Maker MZ 1.8.0 Playtest checklist

1. Start a fresh normal-enemy battle with Auto Battle enabled. Test Saren against a normal enemy in each lane.
2. Confirm the enemy stops at body-to-body attack range, without sprite overlap or passing through Saren.
3. Repeat with manual focus on a normal enemy.
4. Test when Saren starts on the front side and when she starts on the rear side; verify she does not switch sides while the enemy is still touching her.
5. Test normal melee enemies against Rook and other allies to ensure their contact distance is consistent.
6. Verify ranged SCOUTs still stop at their established firing distance and keep their old vertical firing limit.
7. Re-test a boss fight: confirm its AOE patterns, telegraphs, and target-cell behavior remain intact.
8. Confirm Saren still attacks the assigned target, retains her basic attack cadence, and follows up to another enemy after a manually focused target is defeated.

## Restore point

To return to the immediately previous core, copy `project/backups/CC_Prototype_v0.9.9.52.js` over `project/js/plugins/CC_Prototype.js`. The backup is the previous plugin source only, not a complete RPG Maker project backup.
