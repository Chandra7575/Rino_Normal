# Playtest checklist — role-gated progression menu v0.7.0

**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.3.2, `CC_ProgressionUI.js` v0.2.0, `CC_ProgressionMenu.js` v0.7.0  
**Current result:** Source syntax and effect metadata checks passed. Actual MZ Playtest pending.

## Role-specific tree

- Reid / ARCHER: seven passive branches (HP, ATK, DEF, DMG RES, SPD, CRIT RATE, CRIT DAMAGE).
- Priscilla / WARRIOR: seven passive branches (same as ARCHER).
- Michelle / MAGE: seven passive branches (same as ARCHER).
- KNIGHT: five universal branches only (HP, ATK, DEF, DMG RES, SPD).
- Change an Actor's current Class Note role and re-open the tree. The branch list must reflect the new tactical role.
- Buy a critical rank, switch to KNIGHT, and confirm the rank remains saved but its effect / branch is inactive. Switch back to an offensive role and confirm the rank returns.

## Effect details

Inspect Rank 0, Rank 1, an intermediate rank, and Rank 5:
- DEF: +1% base DEF rating per rank.
- DMG RES: -1% direct damage received per rank; Poison / Burn are excluded.
- CRIT RATE: +1 percentage point per rank, not a relative percentage increase.
- CRIT DAMAGE: +0.02x multiplier per rank, not +2% relative damage.
- HP / ATK / SPD retain their existing +1% per-rank effects.
- Skill damage and Guard details retain their existing per-level metadata.

## UI and purchase regression

- Mouse click and touch tap any rank circle; the detail panel must refresh immediately.
- Keyboard movement must follow the selected node.
- Scroll to the last passive row and return to the top; selection, circles, connectors and details must stay aligned.
- Check owned, current, ready, unaffordable and locked ranks.
- Confirm exactly 1 Skill Point is spent on the next rank; cancel spends none.
- Attempt to purchase a hidden specialization via normal UI; it must not be offered.
- Check the five-row detail area at 1280×720 for clipped text and footer overlap.
- Confirm the same Actor-owned wallet and saved ranks are visible from the in-battle Character Info UPGRADE screen.

Record actual RPG Maker MZ results after testing. Source checks do not replace an in-editor Playtest.
