# Playtest checklist — scrollable progression tree v0.5.0

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.2.2, `CC_ProgressionUI.js` v0.1.1, `CC_ProgressionMenu.js` v0.5.0  
**Current result:** User-confirmed working in the actual RPG Maker MZ 1.8.0 project on 2026-12-18. The reported scroll failure and disappearing rank circles/numerals are resolved. See [the actual MZ confirmation record](PLAYTEST_CONFIRMATION_PROGRESSION_MENU_0.5.0.md).

## Installation

1. Replace `js/plugins/CC_ProgressionMenu.js` with v0.5.0.
2. Keep it enabled as optional plugin **13**, immediately after `CC_ProgressionUI.js`.
3. Keep plugin #11 `CC_SkillProgression.js` v0.2.2 and plugin #12 `CC_ProgressionUI.js` v0.1.1 unchanged.
4. Keep plugin positions 1–12 unchanged.
5. Save Plugin Manager settings and launch Playtest.

## Confirm all nodes are visible

1. Open Menu → Skills → Progression.
2. Test Reid / ARCHER. Confirm three active-skill paths and four passive paths are visible through scrolling.
3. Confirm all skill nodes Lv 1–5 and passive nodes Rank 0–5 exist. The unused sixth cell on an active skill row must not display an extra node or steal the next branch's first node.
4. Confirm every visible node has its circle, centered number, state color and selection highlight.
5. Check the top, middle and bottom of the tree. No circle, number, arrowhead or line segment should disappear.
6. Repeat with Michelle / MAGE and Priscilla / WARRIOR. Confirm their 29 logical ranks are present. A scroll bar is only expected when the branch rows exceed that particular window's height.
7. Check the bottom description panel and the Actor / role / point status strip for clipping.

## Scrolling and redraw

- Focus the tree and roll the mouse wheel down, then up. The branch rows, connectors, circles and numbers must move together.
- Try a touchpad scroll gesture.
- On a touch device, drag vertically inside the tree. The tree must follow the drag and remain aligned.
- Confirm MZ's scroll indicators / arrows reflect whether more content exists above or below.
- Scroll to the bottom. Confirm the final passive SPD Rank 5 node is visible and complete.
- Scroll back to the top. Confirm the first active skill nodes and all their connectors are restored.
- Repeat several up / down cycles. No line, arrowhead, circle or numeral should disappear after repaint.
- Confirm there is no horizontal scroll.

## Selection and input

- Click / tap an active skill node before and after scrolling. The selected rank and bottom description must match the node clicked.
- Click / tap a passive node after scrolling. It must select the right passive rank, not a node on another branch.
- Left / Right moves between adjacent ranks on the current branch.
- Up / Down moves to the nearest node on the adjacent branch.
- When keyboard selection moves to a branch outside the viewport, the tree should scroll enough to keep the selected node visible.
- Cancel from the tree returns to Actor selection. Cancel from Actor selection returns to Menu → Skills.
- Confirm the normal skill categories continue to respond as before.

## Purchase confirmation regression

1. Select an eligible skill rank and press OK. Confirm the prompt names the upgrade and displays the one-point cost.
2. Confirm that no point is spent until Yes is selected.
3. Choose No, then repeat using Cancel / Escape. Both must spend nothing and return focus to the tree.
4. Confirm Yes spends exactly one point and advances the skill level.
5. Scroll to the passive branch, select HP Rank 1, then confirm its purchase. It must spend one point and advance the passive rank.
6. Confirm completed, locked and unaffordable nodes still cannot be purchased.
7. Confirm changing the point balance before accepting a prompt is rejected safely.

## Persistence and regression

- Save after a skill and passive purchase; reload and verify ranks and points persist.
- Start a custom battle and confirm the existing progression bonuses apply.
- Confirm the in-battle Character Info → UPGRADE route is unchanged.
- Confirm Progression remains an out-of-battle menu entry and does not add buttons to the custom battle HUD.

## F8 diagnostic

```js
({
    menu: CC_ProgressionMenu.version,
    progression: CC_SkillProgression.version,
    treeWindowLoaded: typeof Window_CCProgressionTree === "function",
    treeColumns: Window_CCProgressionTree.prototype.maxCols(),
    treeRows: Scene_CCProgression ? "select an Actor to inspect row count" : "scene unavailable",
    wheelEnabled: "Window_Scrollable inherited behavior",
    touchScrollEnabled: "Window_Scrollable inherited behavior"
});
```

Expected plugin version: `0.5.0`. With Reid / ARCHER selected, expect seven branch rows. At the tested tree-window dimensions, scrolling should be available.

## Result recording

Record actual MZ results in `PLAYTEST_CONFIRMATION_PROGRESSION_MENU_0.5.0.md`. Do not mark confirmed from source checks alone.


## User-confirmed actual MZ result

On 2026-12-18, the user confirmed that v0.5.0 works in the actual RPG Maker MZ 1.8.0 project. This resolves the reported v0.4.0 defects: the tree can scroll, and rank circles / centered numerals no longer disappear in the expanded tree.

This confirmation records the user's overall success report and the two defects that prompted v0.5.0. It does not claim that every optional item above was individually tested. See [PLAYTEST_CONFIRMATION_PROGRESSION_MENU_0.5.0.md](PLAYTEST_CONFIRMATION_PROGRESSION_MENU_0.5.0.md).
