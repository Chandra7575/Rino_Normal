# M4C8 Changelog — Actor-Owned Ordered Status and Debuff Execution

> **Historical branch snapshot:** this changelog documents the earlier Arcane Nova / Skill 167 implementation. The 2026-12-27 migration removed that record and moved Saint Heal to Skill 167; Skill 168 / Guard and Skill 169 are empty. Historical harness results below do not describe the current data set.

**Date:** 2026-12-22  
**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** Source syntax PASS; exact-source executor harnesses PASS (17 main assertions + 7 additional edge assertions + 1 effect-order assertion); exact-source wrapper harness PASS (6 assertions); actual MZ Playtest pending

## Scope

M4C8 extends the generic Actor-owned definition executor from direct damage and timed buffs to ordered status and debuff effects. The status / debuff schema pilot is Arcane Nova / Skill ID 167, but the current playable roster has no Mage Actor. Actor 4 / Michelle and Skill 167 remain reserved branch data and are not a current MZ test target. Power Slash / Skill ID 164 is the current playable parameter-backed buff example.

Only three runtime plugins changed:

| Position | File | Version | Change |
|---:|---|---:|---|
| #6 | `CC_StatusEffects.js` | v0.7.4 | Bypasses the legacy Mage Nova Burn wrapper for configured Actor-owned skills; only definition-authored effects execute. |
| #8 | `CC_BuffDebuff.js` | v0.9.2.2 | Bypasses legacy Warrior / Mage class-based buff and debuff wrappers for configured Actor-owned skills. |
| #18 | `CC_ActorSkillExecution.js` | v0.4.7 | Adds ordered status / debuff execution, Plugin Manager parameter resolution and per-effect enable switches; parameter-backed buffs are now supported. |

Plugin order #1–#18, all Skill IDs, Actor slot mappings, definition JSON, native database records, save data, projectile assets and projectile plugins remain unchanged.

## Reserved future definition — Arcane Nova / Skill ID 167

The reserved definition is supported by the generic executor in its authored order, and is covered by exact-source harnesses only until a Mage Actor is available in the playable roster:

1. Direct damage: 38 base power against the main `areaAroundPrimary` target set (125 px).
2. Burn: independent per-target chance using `CC_StatusEffects.MageBurnChance`; only enemies inside its separate 125 px / maximum one-row status area are eligible. Duration, tick interval and max-HP damage rate are read from the existing Burn Plugin Manager parameters.
3. SPD DOWN: independent per-target chance using `CC_BuffDebuff.MageSkillSlowChance`; it uses the same 125 px / one-row secondary area and existing percent / duration parameters.

The default JSON values remain unchanged (25% chance, four-second duration, one-second Burn interval, 4% max HP per Burn tick, 20% SPD DOWN). Runtime Plugin Manager values take precedence. Burn's percent-to-fraction transform is applied only to a value actually read from its percentage parameter; the JSON fallback remains a fraction.

The secondary effects use the existing `applyStatusEffect()` and `applyBuffDebuff()` APIs. Each valid enemy receives its own chance roll. A chance miss does not cancel the direct damage, refund Mana or prevent the cooldown. Disabled status / debuff switches suppress only their corresponding secondary effects. A secondary status area with no valid targets does not suppress the primary skill damage.

The legacy wrappers retain their prior behavior for non-Actor-owned prototype skills. For every configured Actor-owned definition, the wrappers stand down entirely. The generic executor can apply only effects explicitly authored in that skill's definition, so an Actor-owned Mage / Warrior skill cannot accidentally inherit a class effect that its definition does not request.

## Power Slash / Skill ID 164

Power Slash remains ordered damage followed by a source-target ATK UP buff. The executor now resolves its existing `WarriorSkillAtkUpPercent`, `WarriorSkillBuffDuration` and `EnableWarriorSkillBuff` references at activation. The old Warrior-Class wrapper is bypassed for configured Actor-owned definitions. The wrapper remains available to non-Actor-owned prototype units.

The generic effect path continues to use the existing damage pipeline for direct damage. Critical, Skill Chain, popup, HP-delta, defeat, Mana-on-kill and battle-result integration remain in their existing layers. Mana is committed once and the activated slot cooldown is set once. Break Arrow / Arrow Rain projectile queue handling and Concentration remain supported.

## Deferred scope

Protection / Guard effects are intentionally unsupported by this slice and continue through their established legacy path. Guard chain classification and the per-Actor Auto Skill condition evaluator remain later M4 work. M5 remains the only milestone authorized to migrate saved progression ownership. No save migration is included.

## Source validation

- JavaScript syntax parse: PASS for all three changed plugins.
- Tactical definition JSON parse: PASS; Skills 164 and 167 remain unchanged.
- Exact-source executor harnesses: **25 executor assertions PASS** (17 main + 7 edge + 1 authored-order assertion). The edge harness verifies different per-target Burn / SPD DOWN outcomes and that an empty one-row secondary area does not suppress the main damage area. A separate exact-source order check confirms damage → Burn → SPD DOWN execution.
- Exact-source legacy-wrapper harness: **6 / 6 assertions PASS**, confirming Actor-owned skills bypass class effects while non-Actor-owned prototype units retain them.
- Total focused executor / edge / wrapper assertions: **31 PASS**.
- Harness coverage: Arcane Nova ordered damage / Burn / SPD DOWN; full damage-area vs narrower status-area targeting; max-row exclusion; Plugin Manager override values; Burn percentage-to-fraction conversion; per-target chance miss behavior; Mana / cooldown accounting; status / debuff enable switches; parameter-backed Power Slash buff; and Guard fallback remaining deferred.
- Structural checks confirm both class-based secondary-effect wrappers stand down for all configured Actor-owned skills, preserve non-Actor-owned compatibility, and retain both existing projectile queue hooks.
- Actual RPG Maker MZ 1.8.0 Playtest: **pending**. The current playtest checklist should validate Power Slash and existing-Actor regressions only; Arcane Nova / Burn / SPD DOWN must remain marked deferred until a Mage Actor is actually introduced into the playable roster.

See [the M4C8 MZ Playtest checklist](PLAYTEST_M4C8_ACTOR_OWNED_STATUS_DEBUFF_EXECUTION.md).
