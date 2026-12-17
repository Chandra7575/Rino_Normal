# Local Saren threat evasion — v0.9.9.63

**Branch:** `checkpoint/0.9.9.35`  
**Baseline branch HEAD:** `025378a5e8e8acb2b5361695836dbc94cb52d54d`  
**Core plugin:** `CC_Prototype.js v0.9.9.63`  
**Baseline core blob SHA:** `af237285a40c9cacfa6fd919ae1d800b072876a1`  
**Backup:** `project/backups/CC_Prototype_v0.9.9.62.js`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; RPG Maker MZ runtime playtest required.

## Reported issue

During Auto Battle, Saren could abandon her forward combat position and return to the allied 3×3 formation when an enemy prepared an attack.

The source had two interacting problems:

- Saren's committed `autoTargetRow/Col` represents her reserved formation cell even while her visible combat position is outside that grid.
- `applyAutoTelegraphEvasion()` used that reserved cell as a danger test, then cleared `autoPursuitEnemy` / pursuit coordinates and selected a safe formation cell. The normal Auto movement loop then walked her back to that grid destination.

Telegraph resolution itself uses `playerGridCell()` on the ally's actual current `x/y`, so the old evacuation decision could be based on a different cell from the one that would actually receive the attack.

## Changes

- Saren's threat check now evaluates her actual projected battlefield cell and the projected cell at her shared pursuit target point. It no longer treats the reserved formation cell as her combat destination.
- If a warning threatens her current or intended approach cell, she chooses the nearest reachable safe projected cell across the battlefield's logical rows and columns.
- Candidate X coordinates use the nearest boundary of a projected grid column. This keeps her current forward X whenever a safe lane change is enough, and only shifts X when another projected column is required.
- Local dodge movement uses the existing swept Warrior-vs-enemy collision guard. A blocked route holds the current position rather than crossing an enemy.
- The dodge stores temporary `_ccAutoEvadeX/Y` coordinates and does not clear the assigned enemy, approach side, spacing offset, or legal formation reservation.
- Manual focus orders are also preserved if a manual-focused Saren is under Auto Battle telegraph evasion.
- Saren resumes pursuit as soon as both her actual cell and intended pursuit point are no longer threatened. A warning elsewhere does not keep her paused.
- If no projected cell is safe or no collision-safe path is reachable, Saren holds her current position rather than making an ineffective retreat to the ally grid. The incoming warning still resolves normally in that case.
- Other allies retain their existing grid-based evacuation behavior.
- Auto planner and destination enforcement now preserve Saren's active local evasion/pursuit state. Auto-off, manual focus reassignment and manual drag clear temporary dodge coordinates.

## Validation performed

- Full `CC_Prototype.js` passed JavaScript syntax compilation.
- Extracted production-method harness checks confirmed:
  - A threatened forward-position Saren selects a safe projected lane without changing her forward X.
  - `autoPursuitEnemy`, `autoPursuitSide`, and `autoPursuitOffset` remain unchanged during a dodge.
  - A local dodge advances vertically in small steps, not back to the formation grid.
  - Manual focus target state also remains intact during local evasion.
  - If all routes are blocked, Saren holds her current position and keeps her pursuit target.
- Static checks confirmed the reserved formation cell is no longer used as Saren's combat threat destination, other allies keep the prior grid evacuation path, and Auto movement processes local evasion before boss hold-position handling.

**Test scope:** These are JavaScript syntax and isolated production-method harness checks. They do not reproduce a live RPG Maker MZ enemy telegraph, animated sprite layout, all enemy collision combinations, or actual attack impact timing.

## RPG Maker MZ 1.8.0 playtest

1. Replace only `project/js/plugins/CC_Prototype.js` with v0.9.9.63. Keep plugin order and all animation/database assets unchanged.
2. Start a normal encounter with Auto Battle enabled and let Saren pursue a normal enemy.
3. Trigger an enemy lane warning that includes Saren's current projected cell. Confirm she changes to the nearest safe lane while staying at the forward combat X.
4. Trigger a warning that includes her pursuit destination but not her current cell. Confirm she holds the safe current position rather than advancing into the warned cell.
5. Let the warning resolve. Confirm Saren resumes the same assigned target and front-side approach without returning to the grid.
6. Test a warning that has no safe projected cell, such as a full 3×3 warning. Confirm she holds position instead of making a futile full-grid retreat; damage may still occur because no safe cell exists.
7. Repeat with manual focus on Saren while Auto Battle is enabled. Confirm her manual target remains assigned after a dodge.
8. Test a separate ranged/other ally warning and confirm the other ally's existing grid-based evacuation behavior remains unchanged.
9. Test an enemy body blocking Saren's dodge path. Confirm she does not move through the enemy.
10. Toggle Auto Battle off during a dodge and confirm temporary dodge coordinates are cleared cleanly.

Do not modify `CC_ActorAnimation.js`, `CC_DatabaseBridge.js`, animation profiles, actor assets or plugin load order for this checkpoint.
