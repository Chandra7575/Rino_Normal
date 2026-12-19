# Fixed progression-tree header and scrolling — CC_ProgressionMenu v0.7.1

**Plugin:** `CC_ProgressionMenu.js` v0.7.1  
**Dependencies:** `CC_SkillProgression.js` v0.3.2 or later; `CC_ProgressionUI.js` v0.2.0 or later  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** User-confirmed in RPG Maker MZ 1.8.0 on 2026-12-18. The fixed legend, row spacing, scrolling and node selection work as intended.

## Changes

- Moved the ACTIVE SKILLS title and four-colour node-state legend into a dedicated fixed header sprite. The header no longer scrolls with the progression branches.
- Kept the legend aligned to the right side of the tree and added width-aware scaling for narrower layouts.
- Reserved a 40px header strip and moved the first node row down so its background, connector and rank circles do not overwrite the title or legend.
- Kept the header visually above the scrolling contents and below the window's scroll arrows.
- Prevented clicks / taps inside the header strip from being interpreted as node selections.
- Corrected the `Window_Base.drawText` call shape used for branch labels and the PASSIVE STATS heading. The previous calls supplied an extra numeric argument where MZ expects the alignment string.
- Updated `maxPageRows()` and `overallHeight()` together with the row offset. This retains the bottom margin and ensures the last branch can be scrolled fully into view.

## Preserved behavior

- Six-column node layout, skill and passive branch order, rank circles, connector colours and node-state meanings.
- Role-specific passive filtering and progression API validation.
- Mouse, touch, keyboard selection, scrolling, detail-panel refresh, purchase confirmation and Skill Point spending.
- Plugin position #13 and dependencies. Plugin Manager order does not change.

## MZ 1.8.0 confirmation — 2026-12-18

- The user reports that v0.7.1 works as intended in the actual RPG Maker MZ 1.8.0 project.
- Confirmed scope: fixed four-colour legend, header / first-row separation, scrolling to the final passive row, and mouse / touch / keyboard node selection.
- The confirmation covers this menu layout fix; it does not independently certify unrelated progression combat effects or other optional plugins.

## Source-level validation

- JavaScript syntax compilation passed.
- Fixed-header source checks passed: the legend is no longer painted into the scrolling tree bitmap; header text uses the Bitmap text API; header hit-testing is excluded.
- A geometry simulation covered 48 combinations of tree viewport heights and branch counts. The last row remained inside the viewport at maximum scroll in all tested combinations.
- The layout behavior above has since been confirmed in the user's actual RPG Maker MZ 1.8.0 project.

See [PLAYTEST_PROGRESSION_MENU_0.7.1.md](PLAYTEST_PROGRESSION_MENU_0.7.1.md) for the in-editor checklist.
