# Playtest — Universal Skill Slot Lock and Reid Skill Kit

**Candidate:** Core v0.9.9.78 / Actor Skill Execution v0.4.1  
**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Original source checks passed; the 12-second Concentration retune also passes 13/13 focused source-path checks; actual in-editor MZ Playtest pending

## 1. Local database migration

The repository does not contain the local MZ Actor / Skills database files. Apply these changes in the game project before testing.

### Actor 1 — Reid

In Database → Actors → Reid → Note, replace the active slot assignments with:

```text
<CCBattleSkillSlot1:161>
<CCBattleSkillSlot2:162>
<CCBattleSkillSlot3:163>
```

Remove conflicting duplicate slot tags. Preserve other Actor Note metadata.

### Database → Skills

Preserve the Skill IDs and the matching legacy Note tags. Update names and descriptions:

| ID | Name | Description |
|---:|---|---|
| 162 | Concentration | Medium Buff to own Physical Attack and Physical Crit Rate |
| 161 | Break Arrow | Inflicts Medium Physical Damage to one Enemy in Front |
| 163 | Arrow Rain | Inflicts Medium Physical Damage to All Enemies in Front Range |

Set the native MZ Animation field for each skill if a target animation is wanted. That database animation is separate from the custom Actor sheet selection. The Actor sheet remains slot-based: Break Arrow `skill0`, Concentration `skill1`, Arrow Rain `skill2`. The sheet mapping itself is unchanged; the two skills now occupy the opposite slots.

## 2. Install

Replace the ten changed plugins at their existing positions. Copy the tactical JSON into `data/CC_BattleSkillDefinitions.json`. Do not reorder the plugins or alter unrelated plugin parameters.

| Plugin slot | File | Candidate version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | 0.9.9.79 |
| #5 | `CC_Critical.js` | 0.7.2 |
| #6 | `CC_StatusEffects.js` | 0.7.3 |
| #8 | `CC_BuffDebuff.js` | 0.9.2.0 |
| #11 | `CC_SkillProgression.js` | 0.3.4 |
| #12 | `CC_ProgressionUI.js` | 0.2.1 |
| #13 | `CC_ProgressionMenu.js` | 0.7.2 |
| #14 | `CC_SkillDatabaseAdapter.js` | 0.1.2 |
| #17 | `CC_BattleSkillDefinitions.js` | 0.2.1 |
| #18 | `CC_ActorSkillExecution.js` | 0.4.1 |

Keep all other plugin positions exactly as they are.

## Source-level checks already completed

- All ten changed JavaScript files pass syntax parsing.
- Tactical JSON parses with the six expected Skill IDs.
- Focused generic executor harness passes 12/12 checks for Concentration, Break Arrow, Arrow Rain, resource accounting, invalid targets, unavailable buffs, unsupported status fallback, and definition effect ordering.
- Existing Actor Animation code maps slot index directly to `skillSheets[slotIndex]`; no animation plugin source change was needed.
- The legacy Archer fallback now fails closed if Concentration lacks a supported Actor-owned definition, rather than spending Mana on a zero-damage self-hit.

## 3. Diagnostics

Run in the MZ F8 console after database boot:

```js
CC_CharacterRegistry.isReady()
CC_ActorSkillKit.isReady()
CC_ActorSkillKit.diagnostics()
CC_BattleSkillDefinitions.isReady()
CC_BattleSkillDefinitions.diagnostics()
CC_ActorSkillExecution.version
CC_ActorSkillExecution.isReady()
CC_ActorSkillExecution.diagnostics()
CC_ActorSkillExecution.getActorSlotConfig(1, 0)
CC_ActorSkillExecution.getActorSlotConfig(1, 1)
CC_ActorSkillExecution.getActorSlotConfig(1, 2)
CC_BuffDebuff.types
CC_Critical.version
CC_StatusEffects.version
```

Expected Actor 1 IDs: `161 / 162 / 163`. The three slots must resolve in this exact order with no errors. Existing configured slots for Priscilla and Michelle remain unchanged.

## 4. Manual skill checks

### Concentration — Slot 2 / `skill1`

- Use Concentration while Reid is stationary and enemies are in front range.
- Confirm the effect is applied to Reid, not enemies.
- Confirm no direct enemy HP loss occurs.
- Confirm ATK UP and CRIT UP indicators appear on Reid.
- Confirm initial level-1 values are +20% Physical ATK and +10 percentage points Physical Crit Rate for 12 seconds.
- Confirm subsequent direct Physical damage is increased while ATK UP is active.
- Confirm critical rolls include the temporary +10 percentage-point contribution; do not rely on a small number of hits to statistically prove chance.
- Confirm reactivation refreshes the effects without stacking multiple copies.
- Confirm there is no Poison application.
- Confirm the custom animation sheet is `skill1`; native MZ target animation, if assigned, targets Reid himself.

### Break Arrow — Slot 1 / `skill0`

- Use Break Arrow with exactly one valid enemy in front strike range.
- Confirm only that enemy is damaged.
- Confirm the enemy damage follows the Physical direct-damage pipeline (Critical / popup / kill Mana behavior).
- Confirm one Mana is spent and the slot cooldown is 10 seconds.
- Confirm the custom animation sheet is `skill0`.
- Confirm an invalid/out-of-range target does not spend Mana or start cooldown.

### Arrow Rain — Slot 3 / `skill2`

- Place at least three enemies in Reid's valid front strike range.
- Use Arrow Rain and confirm every valid enemy in range is hit once.
- Repeat with a manual focus order active; confirm the full front-range group is still hit.
- Confirm enemies outside front strike range are not hit.
- Confirm 2 Mana is spent and the slot cooldown is 14 seconds.
- Confirm the custom animation sheet is `skill2` and the native MZ animation targets the full resolved hit set if assigned.
- Confirm its total output rises with the number of targets.

## 5. Progression and Auto Skill

- Upgrade Concentration from Level 1 through higher Skill Levels. Confirm both buff magnitudes rise by +10% relative potency per level and the 12-second duration stays unchanged.
- On activation, confirm both self-buff indicators start at approximately 12.0s, count down together, remain active beyond the former 5-second cutoff, and expire at 12 seconds.
- Confirm Break Arrow and Arrow Rain retain the established direct-damage progression.
- Enable Auto Skill. Confirm Arrow Rain is reserved for groups / boss opportunities; Break Arrow uses Slot 1 / index 0 for executions / aggressive boss focus; Concentration uses Slot 2 / index 1 when either buff expires.
- Confirm Concentration does not waste Mana every Auto Skill tick while both buffs are active.
- Confirm Auto Skill does not try to cast Break Arrow from Slot 2 or Concentration from Slot 1.

## 6. Regression

- Confirm no Archer skill applies Poison.
- Confirm Mage Nova retains its Burn and SPD Down behavior.
- Confirm Warrior Power Slash damage and ATK buff remain unchanged.
- Confirm Knight Guard mitigation and Skill Chain behavior remain unchanged.
- Confirm Critical base chance, passive Crit Rate / Crit Damage, Skill Chain and damage popups still work.
- Confirm party Add / Remove commands still control the spawned roster.
- Confirm existing movement, collision, target pursuit, enemy occupancy, and animated action locks still work.
- Confirm empty Actor slots remain empty and no Class skill is inherited into an Actor-owned empty slot.

## Acceptance

Do not mark this candidate MZ-confirmed until the user reports the actual in-editor results. Source syntax and JSON validation alone are not runtime acceptance.
