# Playtest — Reid Slot 1 / Slot 2 reassignment

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Core:** `CC_Prototype.js` v0.9.9.79  
**Status:** Source checks passed; actual MZ Playtest pending

## 1. Local Actor Note assignment

In Database → Actors → Reid / Actor 1 → Note, replace the three active slot tags with:

```text
<CCBattleSkillSlot1:161>
<CCBattleSkillSlot2:162>
<CCBattleSkillSlot3:163>
```

Remove any duplicate / old slot tags. Keep all other Actor metadata unchanged. The repository does not contain the local `Actors.json`; this step must be performed in the RPG Maker editor.

## 2. Expected skill and animation arrangement

| Slot | Skill | Skill ID | Type | Actor sheet |
|---|---|---:|---|---|
| 1 | Break Arrow | 161 | Normal | `skill0` |
| 2 | Concentration | 162 | Normal | `skill1` |
| 3 | Arrow Rain | 163 | Ultimate | `skill2` |

The animation plugin remains slot-indexed. Do not edit `CC_ActorAnimation.js`, `CC_AnimationProfiles.json`, or the skill sheet assets for this reassignment.

## 3. Diagnostics

After database boot, run:

```js
CC_CharacterRegistry.diagnostics()
CC_ActorSkillKit.diagnostics()
CC_BattleSkillDefinitions.diagnostics()
CC_ActorSkillExecution.diagnostics()
```

Confirm:
- Actor 1 / Reid active Skill IDs are exactly `[161, 162, 163]`.
- Three slots resolve; Slot 1 and Slot 2 report Normal, Slot 3 reports Ultimate.
- Six tactical definitions and six legacy mappings remain valid.
- Five configured Actor assignments remain covered.
- No new errors or warnings are introduced by the slot reassignment.

## 4. Manual skill tests

**Slot 1 — Break Arrow**
- Use against one valid enemy in Reid's front strike range.
- Confirm one target receives 52 base Physical damage (before existing modifiers).
- Confirm Mana cost 1 and cooldown 10 seconds.
- Confirm the custom Actor sheet is `skill0`.

**Slot 2 — Concentration**
- Use while Reid is stationary and an enemy is in front range.
- Confirm no enemy HP loss occurs.
- Confirm Reid receives +20% Physical ATK and +10 percentage points Physical Crit Rate for 5 seconds at Skill Level 1.
- Confirm Mana cost 1 and cooldown 8 seconds.
- Confirm buff indicators and refresh behavior.
- Confirm the custom Actor sheet is `skill1`.

**Slot 3 — Arrow Rain**
- Use with at least three enemies in Reid's valid front strike range.
- Confirm every valid enemy is hit once, including while a single target is manually focused.
- Confirm Mana cost 2 and cooldown 14 seconds.
- Confirm the custom Actor sheet is `skill2`.

## 5. Auto Skill tests

- With a low-HP target (52 HP or less) and no group opportunity, confirm Break Arrow is selected from Slot 1 / index 0.
- With a normal-HP target and Concentration buffs missing, confirm Concentration is selected from Slot 2 / index 1.
- With at least three valid front-range enemies and the appropriate Auto Skill strategy condition, confirm Arrow Rain is selected from Slot 3 / index 2.
- Confirm cooldown checks use the same slot index as the skill being activated.
- Confirm Concentration is not repeatedly cast while both buffs are active.
- Confirm Auto Skill no longer attempts to cast Break Arrow from Slot 2 or Concentration from Slot 1.

## 6. Regression

- Confirm Reid's damage, criticals, popups, Mana rewards, progression levels and skill cooldowns remain correct.
- Confirm no Archer skill applies Poison.
- Confirm Priscilla / Actor 2 Fire Slash and Michelle / Actor 4 Arcane Nova are unchanged.
- Confirm empty Actor slots remain empty and Guard / Skill ID 168 remains unassigned.
- Confirm movement, collision, animation locks and battle completion remain unchanged.

Do not mark this candidate MZ-confirmed until the in-editor checks pass.
