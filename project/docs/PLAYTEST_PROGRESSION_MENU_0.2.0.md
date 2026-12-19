# Playtest checklist — visual progression tree v0.2.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.2.2, `CC_ProgressionUI.js` v0.1.1, `CC_ProgressionMenu.js` v0.2.0  
**Current result:** Source syntax and isolated node / purchase tests passed; actual MZ visual-tree Playtest pending.

## Installation

1. Replace `js/plugins/CC_ProgressionMenu.js` with v0.2.0.
2. Keep it enabled as optional plugin **13**.
3. Keep plugin #11 `CC_SkillProgression.js` v0.2.2 and plugin #12 `CC_ProgressionUI.js` v0.1.1 unchanged.
4. Keep plugin positions 1–12 unchanged.
5. Save Plugin Manager settings and run Playtest.

## Open the tree

1. Open the main menu → **Skills** → **Progression**.
2. Select Reid, Michelle or Priscilla.
3. Confirm the center panel shows two connected groups: **ACTIVE SKILLS** and **PASSIVE STATS**.
4. Confirm the Actor selector is left, rank tree is center, and selected-node details are right.

## Visual node states

- Green node = already unlocked.
- Gold node = next rank and currently affordable.
- Muted blue node = next rank, but not enough points.
- Dark node = locked future rank.
- Node numbers show skill level or passive rank.

Expected current tree shapes:
- Reid / ARCHER: 3 skill paths × 5 nodes; 4 passive paths × 6 nodes.
- Michelle / MAGE: 1 skill path × 5 nodes; 4 passive paths × 6 nodes.
- Priscilla / WARRIOR: 1 skill path × 5 nodes; 4 passive paths × 6 nodes.
- Rook / KNIGHT is omitted while `KnightActorId = 0`.

## Purchase and prerequisite behavior

- On a new Skill Lv 1 path, node 1 is green and node 2 is the next rank. Nodes 3–5 are dark.
- On a new Passive Rank 0 path, node 0 is green and node 1 is the next rank. Nodes 2–5 are dark.
- Select a completed node and press OK: no points should be spent.
- Select a future locked node and press OK: no points should be spent; the help message should ask for the previous rank.
- Select the immediate next rank with 0 points: no purchase should occur.
- With at least 1 point, purchase the immediate next rank: exactly 1 point is spent, the new node turns green, and the following node becomes the next rank.
- Confirm the detail pane updates immediately to show the selected node's effect and status.
- Test both a role skill and one passive stat.

## Keyboard and touch navigation

- Left / Right moves to the adjacent rank on the same branch.
- Up / Down moves to the nearest rank position on the branch above / below.
- Touch / mouse can select any visible node directly.
- Cancel from the tree returns to Actor selection.
- Cancel from Actor selection returns to Menu → Skills.
- Re-entering the Progression category preserves the selected Actor if it is a database-bound Actor.

## Layout and regression

- Run at 1280×720.
- Confirm no clipped node rows, rank labels, section headers, legend, Actor names, point totals or detail text.
- Confirm all visible branches fit within the tree window without an unnecessary vertical scrollbar.
- Confirm the normal RPG Maker skill categories and normal skill lists still work.
- Confirm Progression remains an out-of-battle category and does not appear in custom battle skill buttons.
- Save and reload; verify skill points, skill levels and passive ranks persist.
- Start a custom battle and confirm the existing progression bonuses apply to the matching Actors.
- Confirm the old in-battle Character Info → UPGRADE route remains functional while it is retained.

## F8 diagnostic

```js
({
    menu: CC_ProgressionMenu.version,
    progression: CC_SkillProgression.version,
    treeWindowLoaded: typeof Window_CCProgressionTree === "function",
    sceneLoaded: typeof Scene_CCProgression === "function"
});
```

## Report

Record actual MZ visual-tree results in `PLAYTEST_CONFIRMATION_PROGRESSION_MENU_0.2.0.md`. Do not mark the tree confirmed from isolated source tests alone.
