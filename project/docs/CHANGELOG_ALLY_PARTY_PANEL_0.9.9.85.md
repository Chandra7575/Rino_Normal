# Five-position bottom Ally Party panel — CC_Prototype.js v0.9.9.85

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720 (16:9)  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Status:** Source syntax and focused geometry / source checks passed; actual MZ Playtest pending.

## Change

- Reduce the bottom Ally Party panel from six fixed card positions to five.
- Recalculate card width from the actual position count and four inter-card gaps. At 1280px, each card becomes approximately 247px wide rather than approximately 205px wide.
- Keep three skill buttons per card. Five cards therefore retain fifteen clickable skill-button positions.
- Leave unused cards visible as placeholders, preserving the five-position layout even when fewer than five Actors are deployed.
- Update the panel caption to `5 POSITIONS · 3 SKILL SLOTS PER ALLY`.

## Explicitly unchanged

- This is a bottom-panel layout change only. It does not impose a new `$gameParty.maxBattleMembers()` limit or truncate `battleMembers()`.
- The tactical allied deployment grid remains 3 columns × 3 rows.
- Existing deployed Actors, their database assignments and their skill slots are unchanged.
- The universal three-slot architecture (Slot 1 / `skill0`, Slot 2 / `skill1`, Slot 3 / `skill2`) remains locked.
- The six-entry FIFO skill command queue remains six; it is independent of the number of visible party cards.
- HUD, battlefield cell layout, selection / dragging, combat, animation, damage, targeting and plugin order #1–#18 are unchanged.

## Source checks

- JavaScript syntax parse passed.
- Geometry checks confirm exactly five card starts, no overlap, a right margin within the panel, wider cards at 1280px, and fifteen skill-button slots.
- Source checks confirm that the panel caption, card loop and width calculation all use the same five-card constant; no party deployment or battle-member truncation was introduced.
- Actual in-editor rendering and pointer regression still require the user's MZ 1.8.0 Playtest.
