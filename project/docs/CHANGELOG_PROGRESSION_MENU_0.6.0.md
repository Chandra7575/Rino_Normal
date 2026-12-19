# Live upgrade details and passive-rank preview — CC_ProgressionMenu v0.6.0

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugin:** `CC_ProgressionMenu.js` v0.6.0  
**Dependencies:** `CC_SkillProgression.js` v0.2.3; `CC_ProgressionUI.js` v0.1.2  
**Status:** JavaScript syntax and focused source checks passed; actual MZ 1.8.0 Playtest pending.

## 1. Clicking a node refreshes its details

The tree's `select(index)` path now explicitly calls `updateHelp()` after selection and painting. Mouse clicks, touch taps and keyboard navigation therefore send the selected node to the detail panel through the same update path.

The bottom panel now shows:

- **Owned effect:** what the Actor currently has at its saved level / rank.
- **Selected effect:** the exact effect represented by the circle currently selected.
- **Gain:** the improvement represented by that selected rank compared with the previous rank.
- **Next rank:** the effect of the following level / rank, or MAX RANK.
- **Cost and status:** whether the node is already owned, currently owned, ready to learn, unaffordable or locked behind an earlier rank.

Examples:
- HP Passive Rank 3: owned Rank 2 = +2% Max HP; selected Rank 3 = +3%; gain = +1% Max HP; next = Rank 4 / +4%.
- ATK Passive Rank 3: +3% basic / skill damage; gain = +1%.
- DEF Passive Rank 3: -3% direct damage taken; gain = -1 percentage point. Poison / Burn ticks remain excluded.
- SPD Passive Rank 3: +3% basic-attack cadence; gain = +1%.
- Damage Skill Lv 3: +20% configured base skill damage; gain = +10% over Lv 2.
- Guard Lv 3: 60% Guard reduction; gain = +5 percentage points over Lv 2.

The menu reads passive `perRankPercent` from `CC_SkillProgression` rather than maintaining a second passive percentage table. Skill level and Guard values are passed in the progression data as effect metadata.

## 2. Detail-panel layout

The bottom detail window now reserves five text rows for the title, wrapped description, owned / selected effects, and gain / next / cost / status summary. Text sizes are reduced for the final two information rows to avoid clipping at the 1280×720 layout.

The scrollable six-column tree, connector painting, node hit testing, purchase confirmation, rank validation and one-point purchase cost are retained from v0.5.0.

## Source validation

- JavaScript syntax compilation passed for all three updated plugins.
- A runtime-shaped harness verified every passive API value at ranks 0–5 and Rank 5 HP / ATK / DEF / SPD battle modifiers, including direct-skill ATK scaling and status-effect DEF exclusion.
- The exact detail renderer was exercised with example HP Rank 3, DEF Rank 3, damage Skill Lv 3 and Guard Lv 3 entries; expected owned / selected effect, gain, next rank, cost and status text was produced.
- Source inspection confirms the tree selection hook explicitly refreshes help / detail after selection.
- Actual MZ click / touch / keyboard layout verification remains pending.

See [PLAYTEST_PROGRESSION_MENU_0.6.0.md](PLAYTEST_PROGRESSION_MENU_0.6.0.md).
