# Changelog — Actor Skill Slot Identity Guard v0.9.9.90

**Date:** 2026-12-20  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Core:** `CC_Prototype.js v0.9.9.90`  
**Engine target:** RPG Maker MZ 1.8.0  
**Scope:** Reid / Actor 1 skill activation safety

## Problem addressed

The prior Concentration guard was gated by `unit.className === "ARCHER"`. That made the safety check depend on the tactical Class resolver even though Actor-owned skills are independent of Combat Archetype. Also, an Actor-owned executor result of `null` (unsupported effect shape) could fall through into the legacy class-based skill branch.

A runtime slot/config mismatch could therefore send an unintended skill through the wrong legacy effect and cooldown path.

## Changes

1. **Actor slot identity validation**
   - Before resource use, activation reads the configured Actor's slot assignments from `CC_CharacterRegistry`.
   - The Skill ID resolved for the requested zero-based slot must equal the Actor's assigned Skill ID; an empty Actor slot cannot inherit a Class fallback.
   - A config with a conflicting `slotIndex` is rejected.
   - Mismatch emits an in-game message and console diagnostic with Actor ID, requested slot, expected Skill ID and received Skill ID.
   - Rejection occurs before Mana, cooldown, target effects or damage.

2. **Concentration identity and execution**
   - Concentration is identified by Skill ID 162, native name, legacy key, or its exact two-buff signature, without requiring a particular Combat Archetype.
   - It is valid only in Slot 2 (zero-based index 1), with Skill ID 162, self-targeting, Actor-owned execution, and exactly two source-targeted buffs: `atk_up` and `crit_rate_up`.
   - Any mismatch or unsuccessful executor result returns before the legacy damage branch.

3. **Actor-owned fail-closed dispatch**
   - Unsupported / unhandled Actor-owned skill definitions no longer fall through into class-based damage handlers.
   - The explicitly validated Break Arrow definition (Skill ID 161, Slot 1, `archerArrowStorm`, `singleEnemy`) retains its existing one-target core fallback.
   - Non-Actor-owned self-target skills without a compatible executor are blocked rather than treated as offensive skills.

## Preserved

- Three fixed slots and slot-to-animation mapping: Slot 1 `skill0`, Slot 2 `skill1`, Slot 3 `skill2`.
- Actor-owned skill assignments and RPG Maker Class-driven combat archetypes.
- FIFO queue, post-attack execution priority, target locking and retry behavior.
- Break Arrow damage pipeline, Arrow Rain area targeting, criticals, Skill Chain, popups and defeat handling.
- Plugin load order #1–#18.

## Validation status

- Static source inspection: completed.
- JavaScript V8 parse check: passed.
- Automated / focused execution harness: pending.
- Actual RPG Maker MZ 1.8.0 playtest: pending.

No in-engine success is claimed until the playtest checklist is completed.
