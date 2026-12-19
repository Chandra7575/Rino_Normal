# Directional rank paths and scroll-safe tree rendering — CC_ProgressionMenu v0.4.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_ProgressionMenu.js` v0.4.0  
**Dependencies:** `CC_SkillProgression.js` v0.2.2; `CC_ProgressionUI.js` v0.1.1  
**Status:** JavaScript syntax and 12 focused source-level UI checks passed; actual MZ visual / input Playtest pending.

## Visual changes

- Replaced plain rank tracks with directional connectors. Every path now has an arrow showing progression from the first rank toward later ranks.
- Connector segments reflect progression state: green for completed steps, gold for the affordable next step, muted blue for the next step when points are insufficient, and dark blue-gray for locked future steps.
- Rank / level numerals use a larger font and a centered draw position within each circular node.
- Skill branches now span the same usable width as passive branches. Previously, five skill nodes stopped at 80% of the path width while six passive nodes reached the far edge.
- Kept the selected-node halo and made it redraw when the selection changes.

## Scroll-line defect

### Cause

The rank tree is a custom `Window_Selectable`, which inherits the MZ scrollable-window lifecycle. In v0.3.0, the connectors were drawn as one-time background artwork by the custom refresh method, while item nodes were handled as selectable content. A scroll / repaint path could therefore refresh the items without rebuilding the custom connector background.

The tree layout already calculates every branch row to fit its visible viewport. Scrolling the tree is not needed and only moves a fixed-position diagram away from its background.

### Fix

- Disabled wheel and touch-drag scrolling for the tree window.
- Set the tree's horizontal and vertical scroll limits to zero.
- Disabled Page Up / Page Down list paging for this diagram; branch navigation continues to use the arrow keys.
- Added a shared full-tree redraw path for both refresh and paint. It clears and rebuilds the connector background and all node circles together.
- The bottom description panel and Actor selector remain separate from the tree scroll behavior. Normal tap / click selection of a node remains supported.

## Additional UI defects corrected during review

1. **Uneven path lengths:** skill nodes previously used a fixed five-step coordinate scale even though skill paths contain five nodes (steps 0–4); passive paths use six nodes (steps 0–5). Each path now maps its first and last node to the same full-width boundaries.
2. **Stale selection halo:** changing selection did not guarantee the custom halo was redrawn. The tree now redraws its diagram after the base selectable selection update.
3. **Vertical branch navigation:** adjacent-branch selection previously compared raw rank indices. Skill and passive paths have different node counts, so raw rank distance did not always match the closest screen position. It now chooses the nearest node by rendered X coordinate.

## Source validation

- JavaScript syntax compilation passed.
- 12 focused isolated checks passed:
  - v0.4.0 registration.
  - All 39 Archer rank nodes remain selectable.
  - Wheel, touch-drag, horizontal and vertical scrolling are disabled.
  - Skill and passive paths reach the same right boundary.
  - The final passive node remains inside the tree window.
  - Directional arrow segments are drawn.
  - A paint call clears and reconstructs the complete tree.
  - The selected-node halo follows selection.
  - The rank numeral draw position is centered in the node.
  - Up / Down adjacent-branch navigation and Left rank navigation remain functional.
  - Page Down cannot move the tree off its viewport.
- The v0.3.0 purchase-confirmation path is unchanged. MZ confirmation behavior still needs the in-editor Playtest.

These checks use a JavaScript RPG Maker-shaped UI stub, not the actual RPG Maker MZ runtime. The actual MZ 1.8.0 visual, input and touch Playtest is still required.

See `PLAYTEST_PROGRESSION_MENU_0.4.0.md`.

