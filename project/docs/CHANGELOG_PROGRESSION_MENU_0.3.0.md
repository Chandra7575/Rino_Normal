# Expanded progression tree and purchase confirmation — CC_ProgressionMenu v0.3.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_ProgressionMenu.js` v0.3.0  
**Dependencies:** `CC_SkillProgression.js` v0.2.2; `CC_ProgressionUI.js` v0.1.1  
**Status:** JavaScript syntax and isolated interaction tests passed; actual MZ visual / input Playtest pending.

## What changed

### Expanded tree layout

The right-side detail column has been removed. The Actor selector remains on the left, while the tree now uses the full remaining width. The selected node's description and effect summary are shown in a wide panel below the tree.

The top status strip is now one line, leaving more vertical room for the tree. Rank nodes are spaced dynamically across the available tree width, rather than being clustered toward the left. Row tracks, progress fills, branch hubs, section labels, a compact legend, and a selected-node halo make the paths easier to scan.

Vertical row positions and the passive-section heading are calculated from the tree window's actual content height and the number of branches, so both one-skill and three-skill roles keep all passive and active rows inside the available area. Archer's three skill paths and the four passive paths use the same node layout rules.

### Purchase confirmation

Pressing OK on an eligible next-rank node no longer purchases immediately. It opens a modal confirmation window displaying the selected upgrade and the 1 Skill Point cost.

- **Yes** calls the existing progression upgrade API.
- **No**, or Cancel / Escape, closes the prompt and returns focus to the tree without spending points.
- Completed nodes, locked future nodes and unaffordable next ranks are still rejected before the prompt opens.
- On confirmation, the plugin reads the Actor's progression data again and rechecks the current rank, maximum rank and available point balance before calling the upgrade API. This prevents a stale confirmation from spending a point after the selected upgrade is no longer valid.

The purchase still uses `CC_SkillProgression.upgradeSkill()` or `upgradePassive()`; no progression storage format or core plugin was changed.

## Bug review and fix

The first expanded-layout build created the tree window before the bottom detail window. The tree's initial selection immediately called its detail-update callback, which could access the not-yet-created detail window. The creation order was corrected: the detail window is created before the tree, so the initial selection callback has a valid target.

No other reproducible logic defect was found in the isolated v0.3.0 interaction checks. RPG Maker MZ rendering, actual keyboard / pointer event dispatch and device-specific layout still need editor Playtest validation.

## Source validation

- JavaScript syntax compilation passed.
- The menu integration check confirmed the normal Skills categories remain and the Progression category is still registered.
- Isolated scene checks confirmed that the selected mapped Actor is retained, the detail panel sits below the tree, and the tree receives the expanded width.
- Priscilla / WARRIOR's test tree contained 29 nodes.
- At the 1280×720 test layout, the tree window was 1016×364 and the bottom detail window was 1016×168; the final passive node remained inside the tree width and the compact rows fit vertically.
- Confirming a skill upgrade advanced its level and spent exactly one point.
- Declining a skill purchase spent nothing and returned focus to the tree.
- Confirming a passive upgrade advanced its rank and spent exactly one point.
- A locked future rank did not open the confirmation prompt.
- A simulated point-balance change while the prompt was open was detected during confirmation; no purchase occurred.
- Left / Right navigation moved between ranks on the same branch.
- A total of 16 isolated checks passed. These used an RPG Maker-shaped JavaScript UI stub, not the RPG Maker MZ editor or runtime.

## Playtest still required

Run the checklist in `PLAYTEST_PROGRESSION_MENU_0.3.0.md` in RPG Maker MZ 1.8.0. In particular, confirm the actual MZ confirmation window's focus, Yes / No / Escape handling, pointer interaction, tree text rendering, save / reload persistence and normal Skills regression.

The in-battle Character Info → UPGRADE screen remains available and unchanged.
