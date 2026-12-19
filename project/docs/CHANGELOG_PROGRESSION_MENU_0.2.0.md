# Visual skill progression tree — CC_ProgressionMenu v0.2.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_ProgressionMenu.js` v0.2.0  
**Dependencies:** `CC_SkillProgression.js` v0.2.2; `CC_ProgressionUI.js` v0.1.1  
**Status:** JavaScript syntax and isolated node / purchase tests passed; actual MZ visual-tree Playtest pending.

## What changed

The v0.1.0 flat upgrade list has been replaced with a connected node tree while retaining the same Menu → Skills → Progression entry point, Actor selector, point balances, detail panel and purchase API.

The center panel now contains two branch groups:

- **Active Skills:** one horizontal path for each skill belonging to the Actor's tactical role. Each path has nodes for Skill Lv 1–5.
- **Passive Stats:** one horizontal path for HP, ATK, DEF and SPD. Each path has a baseline Rank 0 node followed by Rank 1–5.

A vertical trunk and branch connectors visually group the paths. The Actor selector remains on the left; selected-node details remain on the right. The status header continues to show Actor name, RPG Maker Class, tactical role, level, available skill points and lifetime-earned points.

## Node states

- **Green:** the rank is already unlocked.
- **Gold:** the immediate next rank can be purchased with the available skill points.
- **Muted blue:** the immediate next rank is available in sequence but the Actor does not have enough points.
- **Dark:** a future rank is locked until all earlier ranks on that path are purchased.

Each node displays its rank number. Selecting any node updates the detail panel with the current effect, the selected rank's effect and the relevant purchase / prerequisite status.

A purchase is allowed only when the selected node is exactly one rank above the Actor's current level / rank. Selecting an earlier node or a future locked node cannot spend points. A valid purchase still costs exactly 1 skill point and calls the existing `CC_SkillProgression.upgradeSkill()` or `upgradePassive()` API.

## Navigation

- Left / Right moves horizontally along the current branch.
- Up / Down moves to the nearest rank node on the adjacent branch.
- Mouse / touch selection uses the node hit rectangles.
- Cancel from the tree returns to Actor selection; Cancel again returns to Menu → Skills.
- The normal skill categories remain unchanged.

## Persistence and battle effects

No progression data format or progression-core plugin was changed. Skill levels, passive ranks, lifetime-earned points and available points remain stored by `CC_SkillProgression.js` on `Game_Actor`.

The next custom battle reads these existing Actor values when its battle units are created. The tree menu does not mutate a live battle or apply direct battle-stat changes while the menu is open.

The existing in-battle Character Info → UPGRADE screen is retained for now.

## Source validation

- JavaScript syntax compilation passed.
- Isolated Menu → Skills test confirmed the Progression category still appears beside normal skill types.
- Isolated scene test confirmed the configured Actor list: Reid / ARCHER, Michelle / MAGE, Priscilla / WARRIOR; Rook / KNIGHT / Actor ID 0 remains omitted.
- Priscilla's tree contained 29 nodes: five POWER SLASH levels plus six nodes for each of four passive paths.
- Default selection focused the next skill rank (Lv 2) while Lv 1 appeared unlocked.
- Horizontal navigation moved from skill Lv 2 to Lv 3.
- Buying skill Lv 2 deducted one point and advanced the skill rank.
- A future locked skill rank did not deduct a point.
- Buying HP Passive Rank 1 deducted one point and advanced the passive rank.
- Actual RPG Maker MZ 1.8.0 visual layout, pointer / touch navigation, save / reload and regression testing remain required.

See `PLAYTEST_PROGRESSION_MENU_0.2.0.md`.
