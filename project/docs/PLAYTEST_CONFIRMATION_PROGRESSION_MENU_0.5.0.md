# Playtest confirmation — scrollable progression menu v0.5.0

**Date:** 2026-12-18  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.2.2, `CC_ProgressionUI.js` v0.1.1, `CC_ProgressionMenu.js` v0.5.0  
**Result:** <strong>USER-CONFIRMED WORKING</strong> in the actual RPG Maker MZ project.

## User-reported result

The user tested v0.5.0 in the RPG Maker MZ project and confirmed that it works.

This confirms that the v0.4.0 regressions reported immediately before this build are resolved in the user's project:

- The progression tree can scroll.
- Rank-node circles and their centered numerals no longer disappear as the tree extends beyond the visible window.

## Implementation associated with this confirmation

v0.5.0 changes the tree from one vertical selectable item per rank to a six-column selectable grid. Each skill or passive branch occupies one selectable row. This matches MZ's visible-item drawing model, so all visible rank nodes are included in the normal window draw pass.

The tree uses inherited MZ scrolling. Connectors and nodes repaint together relative to the active scroll position, preserving their alignment while the user moves through the tree. Existing purchase confirmation and point/rank revalidation remain in place.

## Scope notes

The user's confirmation establishes that the v0.5.0 menu works and that the two reported scrolling/rendering defects are fixed in the actual MZ project. The user did not separately report results for every item in the full checklist, such as save/reload persistence, every touch-input path, or all purchase-edge-case combinations. Those remain checklist coverage items rather than individually recorded confirmations.

## Related records

- [v0.5.0 source changelog](CHANGELOG_PROGRESSION_MENU_0.5.0.md)
- [v0.5.0 Playtest checklist](PLAYTEST_PROGRESSION_MENU_0.5.0.md)
