# Playtest — Actor Skill Kit Resolver v0.1.0

**Plugin:** `CC_ActorSkillKit.js` v0.1.0, optional plugin #16  
**Dependencies:** `CC_SkillDatabaseAdapter.js` #14 and `CC_CharacterRegistry.js` #15  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Status:** User supplied the six local legacy Skill ID mappings on 2026-12-19; exact Actor Note assignments are prepared below. Actual MZ 1.8.0 resolver Playtest is pending.

## 1. Installation

1. Back up the local RPG Maker MZ project.
2. Copy `project/js/plugins/CC_ActorSkillKit.js` into the game's `js/plugins/` folder.
3. Enable it as optional plugin #16, immediately after `CC_CharacterRegistry.js` #15.
4. Keep plugin positions #1–#15 unchanged.
5. Do not modify Class Notes, skill definitions, progression, or battle settings.
6. Save Plugin Manager settings and launch Playtest.

No Actor Note slot assignment is required just to test plugin loading. The resolver is read-only and does not change the current class-based combat skills.

## 2. Initial F8 checks

After the title screen/database load, run:

```js
CC_ActorSkillKit.isReady()
CC_ActorSkillKit.diagnostics()
CC_ActorSkillKit.getActorKit(1)
CC_ActorSkillKit.getActorKit(2)
CC_ActorSkillKit.getActorKit(4)
CC_ActorSkillKit.getConfiguredKits()
CC_ActorSkillKit.getLegacySkillMappings()
```

Expected:
- `isReady()` is `true`.
- Diagnostics report `ready: true`, `actorCount: 8`, and an empty `buildError`.
- Existing Actor kits retain three fixed positions.
- Before the new Actor Note tags are assigned, all three active slots are `null`; this is expected.
- No battle-start, registry, adapter, or plugin-order error appears.
- The legacy mapping list contains the six local mappings recorded in Section 3. Confirm the returned values match before editing Actor Notes.

If a legacy mapping is missing, inspect:

```js
CC_SkillDatabaseAdapter.diagnostics()
```

Resolve missing or duplicate `<CCBattleSkill:...>` tags in the local Skills database before attempting the mapping-dependent migration.

## 3. Assign the existing individual kits

The user supplied this local mapping from `CC_ActorSkillKit.getLegacySkillMappings()` on 2026-12-19:

| Skill ID | Legacy key | Skill |
|---:|---|---|
| 164 | `warriorPowerSlash` | Power Slash |
| 168 | `knightGuard` | Guard |
| 162 | `archerVolley` | Volley |
| 163 | `archerPiercingShot` | Piercing Shot |
| 161 | `archerArrowStorm` | Arrow Storm |
| 167 | `mageNova` | Arcane Nova |

Add these exact Note tags to the RPG Maker Actor records:

**Reid / Actor 1 — ARCHER**
```text
<CCBattleSkillSlot1:162>
<CCBattleSkillSlot2:163>
<CCBattleSkillSlot3:161>
```

**Priscilla / Actor 2 — WARRIOR**
```text
<CCBattleSkillSlot1:164>
```

**Michelle / Actor 4 — MAGE**
```text
<CCBattleSkillSlot1:167>
```

Leave all unlisted slots empty. Skill ID 168 (`knightGuard`) remains unassigned: the KNIGHT prototype currently has no configured database Actor. Do not assign Guard to another Actor just to fill a slot.

Do not add `CCBattleBattlePassive`; no Actor-owned battle-start passive has been approved for execution yet.

Save the database and restart Playtest. The registry caches metadata after database loading.

## 4. Verify the resolved kits

Run:

```js
[1, 2, 4].map(id => {
  const kit = CC_ActorSkillKit.getActorKit(id);
  return {
    actorId: id,
    name: kit && kit.name,
    archetype: kit && kit.combatArchetype,
    slots: kit && kit.activeSlots.map(slot => slot && ({
      slot: slot.slot,
      skillId: slot.skillId,
      name: slot.name,
      legacyBattleKey: slot.legacyBattleKey,
      executionStatus: slot.executionStatus
    })),
    battlePassive: kit && kit.battlePassive
  };
})
```

Expected:
- Reid: `archerVolley`, `archerPiercingShot`, `archerArrowStorm` in Slots 1–3.
- Priscilla: `warriorPowerSlash` in Slot 1; Slots 2–3 are `null`.
- Michelle: `mageNova` in Slot 1; Slots 2–3 are `null`.
- Each occupied slot has the local database Skill ID, name, icon / description identity, and the matching legacy key.
- `executionStatus` remains `"not-connected-m4"`.
- `battlePassive` remains `null` for all three Actors.

Also run:

```js
CC_ActorSkillKit.diagnostics()
CC_CharacterRegistry.diagnostics()
```

Expected: no invalid or missing Skill ID errors for the assigned slots; no duplicate active Skill ID within the same Actor. Different Actors may intentionally share a Skill ID.

## 5. Protected battle regression

Start the existing prototype battle and verify:
- Reid remains ARCHER, Priscilla remains WARRIOR and Michelle remains MAGE.
- The unassigned Knight prototype still uses KNIGHT fallback.
- The three existing combat skill kits and button labels still behave exactly as before.
- Mana, cooldowns, targeting, Auto Battle, damage, criticals, chains, popups, statuses, animation profiles and progression remain unchanged.
- No new errors appear during battle updates.

**Important:** M3 resolves Actor-owned Skill identity only. The current combat buttons still use the old class-based config. Do not expect changing an Actor Note slot to alter executed skills yet; that is M4 and requires its own playtest.

## Result to report

Please provide:
- Whether the game boots with plugin #16 enabled.
- `CC_ActorSkillKit.diagnostics()`.
- `CC_ActorSkillKit.getLegacySkillMappings()`.
- The resolved slot output for Actors 1, 2 and 4 after Note tags are assigned.
- Any F8 errors or battle regressions.

Do not mark M3 complete until all three individual kits resolve from the local database and the actual MZ 1.8.0 checks pass.
