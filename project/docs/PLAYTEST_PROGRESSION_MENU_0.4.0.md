# Playtest checklist — directional progression tree v0.4.0

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.2.2, `CC_ProgressionUI.js` v0.1.1, `CC_ProgressionMenu.js` v0.4.0  
**Current result:** Syntax and 12 isolated UI checks passed; actual MZ Playtest pending.

## Installation

1. Replace `js/plugins/CC_ProgressionMenu.js` with v0.4.0.
2. Keep it enabled as optional plugin **13**, immediately after `CC_ProgressionUI.js`.
3. Keep plugin #11 `CC_SkillProgression.js` v0.2.2 and plugin #12 `CC_ProgressionUI.js` v0.1.1 unchanged.
4. Keep plugin positions 1–12 unchanged.
5. Save Plugin Manager settings and launch Playtest.

## Rank-path appearance

1. Open Menu → Skills → Progression.
2. Test Reid / ARCHER (3 active skill paths + 4 passive paths), Michelle / MAGE and Priscilla / WARRIOR. Rook remains omitted while `KnightActorId = 0`.
3. Confirm every path has a visible left-to-right arrow direction from its first node toward its final rank.
4. Confirm completed connectors are green, the next affordable connector is gold, the next unaffordable connector is muted, and future locked connectors are dark.
5. Confirm all rank / level numbers are centered inside their circular nodes, including passive Rank 0.
6. Confirm skill paths and passive paths use the same full horizontal span.
7. Confirm the selected node has a clear halo and that the halo moves when selection changes.

## Scroll and repaint regression

- Put focus on the tree and roll the mouse wheel down and up. The diagram should stay fixed; arrows and lines must remain visible.
- Try a touchpad scroll gesture. The diagram should stay fixed.
- Try dragging vertically inside the tree window. This should not pan the diagram.
- Press Page Down / Page Up. These keys should not move the tree off its viewport.
- Select nodes before and after these inputs. Tap / click selection must still work.
- Move with Up / Down and Left / Right after attempting to scroll. Branch and rank navigation must remain responsive.
- Confirm no connector disappears, shifts away from a node, or becomes detached after a redraw.
- Confirm all rows and nodes remain visible at 1280×720; no vertical scrollbar should be needed.

## Navigation and selection

- Left / Right moves one rank at a time within the current path.
- Up / Down selects the closest screen-positioned node on the neighboring path.
- Moving selection redraws the halo and updates the bottom description / current and selected effects.
- Mouse / touch selection should select the node whose circle was tapped, not another nearby rank.
- Cancel from the tree returns to Actor selection; Cancel from Actor selection returns to Menu → Skills.

## Purchase confirmation regression

1. Press OK on an eligible next rank. Confirm the modal identifies the selected upgrade and the 1 Skill Point cost.
2. Confirm no point is deducted before choosing Yes.
3. Choose No, then repeat using Cancel / Escape. Both must spend nothing and restore tree focus.
4. Confirm Yes spends exactly one point and advances the selected skill or passive rank.
5. Confirm completed, locked and unaffordable nodes cannot be purchased.
6. Confirm the modal closes after either answer and does not block later tree selection.

## Persistence and normal menu regression

- Save after buying one skill rank and one passive rank; reload and verify their levels / ranks and remaining points persist.
- Confirm the next custom battle uses the updated Actor progression values.
- Confirm normal RPG Maker Skills categories and their skill lists still work.
- Confirm the Progression category remains out of battle and does not add any custom battle HUD buttons.
- Confirm the in-battle Character Info → UPGRADE route is unchanged.

## F8 diagnostic

```js
({
    menu: CC_ProgressionMenu.version,
    progression: CC_SkillProgression.version,
    treeWindowLoaded: typeof Window_CCProgressionTree === "function",
    detailWindowLoaded: typeof Window_CCProgressionDetail === "function",
    confirmWindowLoaded: typeof Window_CCProgressionConfirm === "function",
    treeScrollEnabled: Scene_CCProgression ? "inspect Window_CCProgressionTree.isScrollEnabled()" : "scene unavailable"
});
```

Expected: menu v0.4.0, progression v0.2.2, and the tree window's `isScrollEnabled()` returns `false`.

## Result recording

Record actual editor results in `PLAYTEST_CONFIRMATION_PROGRESSION_MENU_0.4.0.md`. Do not mark the tree confirmed from isolated source checks alone.
