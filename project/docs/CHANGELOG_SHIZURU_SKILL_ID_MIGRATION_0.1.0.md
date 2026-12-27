# Changelog — Shizuru Skill ID migration 0.1.0

**Date:** 2026-12-27  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720

## Database migration

- Native Skill 167 is now **Saint Heal**, copied from the previous Skill 169 record and assigned `id: 167`.
- Native Skill 168 (former Guard) and Skill 169 (former Saint Heal) are cleared as `null` array entries. Later Skill IDs remain at their original indexes.
- Shizuru / Actor 3 now owns `<CCBattleSkillSlot1:167>`.
- Michelle / Actor 4's former `<CCBattleSkillSlot1:167>` assignment is removed. Michelle remains reserved future Mage content and has no active skill slot.
- Tactical definition `knightSaintHeal` moves from definition key `169` to key `167`. The former `mageNova` / 167 and `knightGuard` / 168 definitions are deleted. Seven active definitions remain: 161–167.
- The Skill 167 name, description, native scope, `singleAlly` / `lowestHpAlly` targeting, `visualOnly` effect and `shizuru_saint_heal` presentation are retained.

## Runtime and metadata updates

| Plugin | New version | Change |
|---|---:|---|
| `CC_Prototype.js` | 0.9.9.120 | Removes legacy Knight Guard / Mage Arcane Nova class skill fallbacks and their Auto Skill branches; resolves `lowestHpAlly` in current-target previews and keeps single-ally support skills available during ally overlap. |
| `CC_StatusEffects.js` | 0.7.5 | Removes the old Mage Arcane Nova Burn parameter and class wrapper; generic Actor-owned Poison / Burn definitions and status API remain. |
| `CC_BuffDebuff.js` | 0.9.3.6 | Removes the Mage Arcane Nova SPD Down parameters and class wrapper; generic debuff APIs, Warrior compatibility, formula damage, indicators and Guard mitigation remain. |
| `CC_SkillProgression.js` | 0.3.6 | Removes the retired Guard / Arcane Nova active-skill rank entries and progression wrappers; passive progression and shared Guard mitigation remain. |
| `CC_ProgressionMenu.js` | 0.7.3 | Removes obsolete Guard / Arcane Nova skill descriptions. |
| `CC_SkillDatabaseAdapter.js` | 0.1.6 | Maps the seven active skills and resolves `knightSaintHeal` / HEAL on native Skill 167. |

The generic registry, Actor Skill Kit resolver, Battle Skill Definitions loader and Actor Skill Execution plugin remain unchanged; they consume the updated data by Actor assignment and definition ID. Existing generic Guard damage mitigation remains available for the future Protection skill, but no Guard skill record or current Guard skill assignment remains.

## Saint Heal presentation preserved

- Actor animation remains Slot 1 / `actor_03_skill0.png`.
- `CC_BattleVFX.js` remains v0.8.28; `CC_BattleVFXPresets.json` is unchanged.
- The accepted Saint Heal receiver offset, stable target anchor, 84-tick sequence, caster motes and current v0.7.4 brightness values are unchanged.
- The separately requested slight brightness increase is deferred to the next Saint Heal VFX update; this migration does not include it.

## Validation

- JSON parse and database-slot checks: PASS.
- Skill 167 resolves to Saint Heal; 168 / 169 are null; Shizuru owns 167 and Michelle has no assignment: PASS.
- Tactical definition key set is exactly 161–167 (seven definitions): PASS.
- Modified JavaScript plugin syntax checks: PASS.
- Actual RPG Maker MZ 1.8.0 battle, menu, queue and visual regression: **pending**. Use the accompanying playtest checklist before treating the migration as accepted.
