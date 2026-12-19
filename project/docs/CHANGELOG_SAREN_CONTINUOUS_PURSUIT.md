# Saren / KNIGHT — continuous manual-target pursuit

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.40`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; in-editor MZ Playtest pending.

## Behavior

When Saren's manually focused enemy is defeated or breaches, she no longer automatically travels all the way back to her original ally-grid cell when another enemy is available.

Instead:
- The defeated focus order is cleared.
- Saren checks active, alive, non-entering enemies and sorts them by battlefield distance from her current position.
- She attempts to focus the nearest candidate using the existing manual-target assignment path.
- This reuses the normal front-edge target point and the existing spacing / boss collision checks.
- If a boss approach cannot be safely assigned, Saren tries the next-nearest candidate.
- If no valid candidate can be assigned, she returns to her original formation cell as before.
- Explicitly clearing a focus order still returns Saren to formation. Other melee classes retain their existing return behavior.

This chaining also applies when Auto Battle is enabled while Saren has a manual focus order. Ordinary Auto Battle pursuit (without a manual focus order) continues to use the existing formation planner.

## Scope and safeguards

- Applies only to KNIGHT / Saren (Actor 2).
- Applies when the manually focused target is killed or breaches.
- Does not automatically switch target while the current target remains alive.
- Does not override manual focus cancellation or manual drag / reposition.
- Keeps the enemy front-edge approach, boss vertical separation and anti-bump logic, action / damage movement locks, attack range and cadence, skills, and single-enemy-per-cell rule unchanged.
- Does not change animation assets, actor pivot, frame mapping, or plugin load order.

## RPG Maker MZ 1.8.0 Playtest checklist

1. With Auto Battle OFF, manually focus a regular enemy, defeat it, and verify Saren heads directly toward the nearest remaining enemy rather than returning to the ally grid.
2. Repeat when the next-nearest enemy is in another lane.
3. Repeat against a boss, confirming front-edge approach and no melee ally overlap.
4. Repeat when the focused enemy breaches; Saren should continue toward another valid enemy.
5. With no other active enemies, confirm Saren returns to her original formation cell.
6. Explicitly clear Saren's focus while the target is alive; confirm she still returns to formation and does not auto-chain.
7. Repeat with Auto Battle ON and a manually focused target.

Source syntax and targeted code-path checks passed. The user's in-editor RPG Maker MZ 1.8.0 runtime validation is pending.
