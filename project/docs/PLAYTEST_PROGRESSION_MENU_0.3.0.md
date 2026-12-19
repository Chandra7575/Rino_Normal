# Playtest checklist — expanded progression tree v0.3.0

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.2.2, `CC_ProgressionUI.js` v0.1.1, `CC_ProgressionMenu.js` v0.3.0  
**Current result:** JavaScript syntax and 16 isolated interaction checks passed; actual MZ Playtest pending.

## Installation

1. Replace `js/plugins/CC_ProgressionMenu.js` with v0.3.0.
2. Keep it enabled as optional plugin **13**, immediately after `CC_ProgressionUI.js`.
3. Keep plugin #11 `CC_SkillProgression.js` v0.2.2 and plugin #12 `CC_ProgressionUI.js` v0.1.1 unchanged.
4. Keep plugin positions 1–12 unchanged.
5. Save Plugin Manager settings and launch Playtest.

## Layout

1. Open Menu → Skills → Progression.
2. Confirm the Actor selector remains on the left.
3. Confirm the connected skill / passive tree occupies the wide upper-right area.
4. Confirm the selected-node description and effect summary appear in the panel **below** the tree, not in a right-hand column.
5. Check the one-line Actor / class / role / level / point status strip.
6. Test Reid / ARCHER (3 skill branches + 4 passive branches), Michelle / MAGE, and Priscilla / WARRIOR. Rook remains omitted while `KnightActorId = 0`.
7. Confirm all node circles, rank numerals, connectors, row labels, section headers and legend fit at 1280×720. No tree row should be clipped.

## Node states and selection

- Green = rank already unlocked.
- Gold = next rank and affordable.
- Muted blue = next rank but insufficient points.
- Dark = future rank locked behind earlier ranks.
- The selected node should have a distinct highlight.
- Selecting any node must update the bottom description and current / selected effect summary.
- Left / Right should move along the same branch.
- Up / Down should move to the nearest node on the adjacent branch.
- Mouse / touch should select a node directly.

## Purchase confirmation

1. Select an already-unlocked rank and press OK. It must not open a purchase prompt or spend points.
2. Select a future locked rank and press OK. It must not open a purchase prompt or spend points.
3. Select the immediate next rank with 0 points. It must not open a purchase prompt.
4. Select an affordable immediate next skill rank and press OK. A confirmation window should identify the skill / target rank and show the 1 Skill Point cost. No point should be spent yet.
5. Choose **No**. The window should close, focus should return to the tree, and no point should be spent.
6. Repeat and choose **Yes**. Exactly one point should be spent, the rank should advance, and the tree / bottom detail should refresh.
7. Repeat the process for a passive rank.
8. Press Cancel / Escape while the prompt is open. It should behave like No: close the prompt and spend nothing.
9. Confirm the prompt does not remain visible or block tree input after either answer.

## Keyboard / pointer / focus

- Use arrow keys to traverse the tree, then OK to open the confirmation prompt.
- Check Up / Down branch switching and Left / Right rank switching.
- Confirm that the Yes / No command can be selected with keyboard input.
- Confirm mouse / touch node selection and command selection work.
- Cancel from the tree returns to Actor selection; Cancel from Actor selection returns to Menu → Skills.
- Re-enter Progression and confirm the currently selected mapped Actor is used when available.

## Persistence and regressions

- Save after one skill and one passive upgrade; reload and verify points / ranks persist.
- Start a battle and confirm the existing progression bonuses still apply to the correct Actor.
- Confirm the normal RPG Maker Skills category and skill list remain unchanged.
- Confirm Progression remains an out-of-battle menu route and does not add buttons to the custom battle HUD.
- Confirm the in-battle Character Info → UPGRADE route still works.
- Test once with insufficient points and once with enough points.

## F8 diagnostic

```js
({
    menu: CC_ProgressionMenu.version,
    progression: CC_SkillProgression.version,
    treeWindowLoaded: typeof Window_CCProgressionTree === "function",
    detailWindowLoaded: typeof Window_CCProgressionDetail === "function",
    confirmWindowLoaded: typeof Window_CCProgressionConfirm === "function",
    sceneLoaded: typeof Scene_CCProgression === "function"
});
```

## Result recording

After the actual MZ test, record the exact checks that passed and any defects in `PLAYTEST_CONFIRMATION_PROGRESSION_MENU_0.3.0.md`. Do not mark the candidate MZ-confirmed from source tests alone.
