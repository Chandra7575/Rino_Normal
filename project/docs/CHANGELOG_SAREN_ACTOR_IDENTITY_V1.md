# Saren / Actor 2 — identity and strategic role v1

**Date:** 2026-12-23  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0

## Changes

- Rename native Actor 2 from **Priscilla** to **Saren**.
- Keep Actor ID 2, Class ID 1, Swordsman database Class, WARRIOR combat archetype, face metadata, character sprite mapping, equipment and existing animation profile unchanged.
- Add the Actor Note tag `<CCBattleStrategicRole:BOOSTER>`.
- Keep Skill Slot 1 / ID 164 as the legacy placeholder while Saren Skill Balance v1 is designed.
- Leave Skill Slots 2 and 3 unassigned until the Elegant Air / Sword of Phoenix definitions are ready.
- Keep the Actor 2 Leader Skill keyed to Actor ID 2; its displayed leader name follows the renamed native Actor record.

## Scope boundary

This is an identity / metadata update only. It does not yet change Skill ID 164's single-target Power Slash behavior, add Skill IDs 165 / 166 to the Actor's slots, implement Mana recovery, add missing-HP damage scaling, or change any damage / cooldown / Mana values.

## Validation notes

- Actor database JSON parses.
- Actor ID 2 still references Class ID 1 / WARRIOR.
- Strategic role metadata is BOOSTER.
- Existing Actor 2 equipment and skill-slot-1 mapping are preserved.
- Full Saren skill implementation and RPG Maker MZ 1.8.0 playtest are pending.
