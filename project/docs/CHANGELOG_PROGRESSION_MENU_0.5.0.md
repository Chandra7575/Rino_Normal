# Scrollable progression tree and complete node rendering — CC_ProgressionMenu v0.5.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_ProgressionMenu.js` v0.5.0  
**Dependencies:** `CC_SkillProgression.js` v0.2.2; `CC_ProgressionUI.js` v0.1.1  
**Status:** JavaScript syntax and 22 focused MZ-shaped interaction / rendering checks passed; actual MZ Playtest pending.

## Reported defects addressed

### 1. The tree could not scroll

v0.4.0 explicitly disabled `isScrollEnabled()`, wheel scrolling, touch scrolling and Page Up / Page Down. This stopped the diagram from moving at all, even when its branches exceeded the viewport.

v0.5.0 removes those overrides and returns scrolling to the normal RPG Maker MZ `Window_Scrollable` / `Window_Selectable` behavior. The tree now defines its content height from its branch count, so MZ can calculate a real vertical scroll range. Wheel and touch-drag input are inherited rather than replaced by custom scroll code. Keyboard selection still calls the normal ensure-visible path.

A role tree only scrolls when its content is taller than the available tree window. A five-branch Mage / Warrior tree can fit at some layouts and therefore may have no scroll range; the seven-branch Archer tree requires scrolling in the tested viewport.

### 2. Some rank circles and numbers were missing

The previous tree represented each rank as an independent vertical selectable item. However, MZ's `Window_Selectable.drawAllItems()` paints only the visible item range returned by `maxVisibleItems()`. Increasing `maxPageRows()` alone does not make that range include every rank when the selectable list still has one column.

v0.5.0 changes the selectable structure to a **six-column grid**:

- One selectable grid row represents one skill or passive branch.
- Columns 1–5 hold Skill Lv 1–5 for active skills.
- Columns 1–6 hold Passive Rank 0–5 for passive branches.
- The unused sixth cell in each five-node skill branch is padded with a null entry. It is not selectable and does not shift the following branch.

This gives MZ the correct visible-row / visible-column count. Node circles and rank numerals are now drawn by the same visible-cell loop used by the selectable window.

### 3. Connectors and nodes must scroll together

Branch rows, arrow connectors, node circles and numbers use the same 60px branch-row coordinate system. The paint method clears and reconstructs both the background connector layer and visible node layer together. Scroll-base changes therefore redraw the current viewport instead of leaving lines behind or moving the nodes independently.

Node hit rectangles use the same scrolled row coordinates as the drawing method. The existing Left / Right / Up / Down behavior remains branch-aware and vertical navigation compares actual screen X coordinates when skill and passive paths have different node counts.

## Rendering and interaction validation

A JavaScript RPG Maker-shaped MZ window harness passed 16 focused tree checks:

- The Archer tree uses 7 branch rows and 42 selectable grid cells for 39 real rank nodes.
- All 39 Archer rank numbers and circles are drawn initially.
- The three Archer skill rows correctly pad only their sixth cell.
- The tested Archer tree window has a 100px scroll range.
- At the lower scroll position, all 34 nodes in the visible six branch rows are drawn again with their rank numbers and circles.
- Hit testing a scrolled node resolves to the correct rank index.
- Selecting a scrolled node keeps the correct entry; Up / Down moves between adjacent branches.
- Returning to the top redraws every Archer rank.
- Mage and Warrior trees retain all 29 logical rank nodes; five branch rows do not scroll unnecessarily in the tested window size.

A separate confirmation-flow harness passed 6 checks:

- Skill upgrade opens the confirmation before spending.
- Confirming the skill purchase spends exactly one point.
- The padded grid index for HP Passive Rank 1 resolves correctly.
- Passive upgrade opens confirmation.
- Canceling the passive purchase spends nothing.
- A stale confirmation is rejected if the point balance changes before acceptance.

JavaScript syntax compilation passed. These are source-level checks using MZ-shaped window lifecycle behavior. They are not a substitute for the actual RPG Maker MZ 1.8.0 editor / runtime Playtest.

## Actual MZ Playtest still required

Use `PLAYTEST_PROGRESSION_MENU_0.5.0.md` to verify real mouse-wheel, touch-drag, trackpad, cursor, scroll-arrow, node selection and rendering behavior in the project's actual MZ installation. Record the result in `PLAYTEST_CONFIRMATION_PROGRESSION_MENU_0.5.0.md`.
