# Changelog — Reid Slot 1 / Slot 2 reassignment

**Date:** 2026-12-20  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine:** RPG Maker MZ 1.8.0  
**Core:** `CC_Prototype.js` v0.9.9.79  
**Validation:** Source checks passed; actual MZ Playtest pending

## Assignment change

Reid / Actor 1 now uses:

| Slot | Type | Skill ID | Skill | Actor animation |
|---|---|---:|---|---|
| 1 | Normal | 161 | Break Arrow | `skill0` |
| 2 | Normal | 162 | Concentration | `skill1` |
| 3 | Ultimate | 163 | Arrow Rain | `skill2` |

Required local Actor 1 Note tags:

```text
<CCBattleSkillSlot1:161>
<CCBattleSkillSlot2:162>
<CCBattleSkillSlot3:163>
```

The RPG Maker Actor / Skill database JSON is not tracked in this repository. These tags must be changed in the user's local RPG Maker MZ editor.

## Code changes

- Reordered the core's legacy ARCHER fallback configuration to Break Arrow / Concentration / Arrow Rain.
- Changed Archer Auto Skill so Break Arrow checks Slot 1 (zero-based index 0) and Concentration checks Slot 2 (zero-based index 1). Arrow Rain remains Slot 3 (index 2).
- Preserved all skill definitions, native Skill IDs, Mana, cooldowns, effects, progression keys, target geometry and Auto Skill decision thresholds.
- Preserved the fixed slot animation mapping. No changes to `CC_ActorAnimation.js` or the animation profile JSON.

## Animation behavior

Animation remains attached to the destination slot, not the skill identity. Consequently, Break Arrow now uses `skill0`, Concentration uses `skill1`, and Arrow Rain continues using `skill2`. This preserves the locked universal architecture.

## Compatibility

- Slot 1 and Slot 2 remain Normal Skills; Slot 3 remains the Ultimate.
- No plugin ordering changes.
- Actor-owned skill definitions remain keyed by Skill ID; no tactical JSON migration is required.
- Priscilla / Actor 2 and Michelle / Actor 4 assignments remain unchanged.
- Saved progression continues using legacy battle keys; no skill-level data is renamed or reset.

## Validation

- JavaScript syntax check for `CC_Prototype.js`.
- Extracted Auto Skill regression: Break Arrow selected at index 0, Concentration at index 1, Arrow Rain at index 2.
- Fallback config order validated against the new Actor Note assignment.
- Actual RPG Maker MZ 1.8.0 Playtest remains required.
