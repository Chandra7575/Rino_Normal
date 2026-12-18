# Playtest checklist — progression menu v0.7.1

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.3.2, `CC_ProgressionUI.js` v0.2.0, `CC_ProgressionMenu.js` v0.7.1  
**Current result:** The user confirmed in RPG Maker MZ 1.8.0 on 2026-12-18 that the v0.7.1 header / legend layout, scrolling and node input behavior work as intended. The remaining role / purchase regression items below are retained as a broader checklist.

## Header and four-colour legend

- Open Menu → Skills → Progression and enter the tree.
- [x] Confirm the fixed header stays at the top of the tree window.
- [x] Confirm the four markers and labels are legible: green = UNLOCKED, gold = NEXT, blue-grey = NEED POINTS, dark = LOCKED.
- [x] Confirm the legend remains visible and stationary while scrolling the skill and passive branches.
- [x] Confirm the first skill row does not overlap the header, title or legend.
- Confirm the PASSIVE STATS heading remains between the skill and passive branch groups and scrolls with that section.
- Tap / click the header area. It must not select a rank node or purchase anything.

## Scrolling, selection and bounds

- [x] Scroll from the first skill row to the last passive row using the mouse wheel.
- [x] Repeat using touch drag.
- [x] Confirm the final row background, connector and every rank circle can be brought fully into view at maximum scroll.
- [x] Select the first and last nodes by mouse / touch; the detail panel must display the matching rank.
- Return to the top. Confirm the header remains fixed and the first row remains aligned below it.
- [x] Use keyboard Up / Down between branches and Left / Right between ranks. Confirm the selected node and detail panel stay synchronized.
- Check node selection after switching between Reid / ARCHER, Priscilla / WARRIOR and Michelle / MAGE; also inspect the KNIGHT tree when an Actor is assigned.

## Progression and purchase regression

- Confirm the role-eligible branches remain unchanged: seven passives for WARRIOR / ARCHER / MAGE; five universal passives for KNIGHT.
- Inspect owned, current, ready, unaffordable and locked ranks.
- Confirm exactly 1 Skill Point is spent on a valid next rank; cancel spends none.
- Confirm the role-hidden critical specializations cannot be purchased through the menu.
- Check the five-row detail panel for clipped text and footer overlap.
- Confirm the same Actor-owned wallet and saved ranks remain visible from Character Info → UPGRADE in battle.

**User-confirmed result (2026-12-18):** The v0.7.1 tree header / four-colour legend, top-row spacing, final-row scrolling and mouse / touch / keyboard node selection behave as intended in the user's RPG Maker MZ 1.8.0 project.

The remaining role / purchase regression items are not individually marked as part of this confirmation. Source-level checks do not replace an in-editor Playtest for other progression add-ons.
