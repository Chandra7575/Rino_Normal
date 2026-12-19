# Skill and passive progression compatibility fixes — v0.2.1

**Branch:** `feature/rpgmaker-class-role-integration`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** JavaScript syntax and focused isolated checks passed; actual MZ Playtest pending.

## Changes

### 1. Match Database Bridge role fallback

The Database Bridge deliberately keeps the original prototype tactical role if the selected RPG Maker Class has no valid `<CCBattleRole:...>` note tag. Before this fix, the battle unit could still use its fallback battle skill, but the progression plugin returned no class skill list because it only read the Class tag.

v0.2.1 adds an optional fallback-role argument to `CC_SkillProgression.getActorData()` and `upgradeSkill()`. The Character Info progression UI passes the selected battle unit's effective `className`. A valid Class Note role remains authoritative; the fallback is used only when the Class role is missing or unsupported. The progression screen now mirrors the same effective role that Database Bridge uses in battle.

This does **not** create an Actor binding for a prototype-only unit with `databaseActorId = 0`.

### 2. Refresh the cached skill-button configuration after a purchase

The core's skill-button visual signature did not include skill level or scaled damage. Calling `refreshSkillButtons()` after a skill purchase could therefore skip redrawing that Actor's card and leave the long-press preview holding the previous skill config.

After an upgrade, `CC_ProgressionUI.js` now invalidates that Actor's party-card signature before asking the core to refresh skill buttons. The cache is rebuilt and the next skill preview receives the new scaled config.

### 3. Correct DEF passive display

Passive rows now display DEF as a negative damage-taken modifier (for example, `-3%`), while HP / ATK / SPD remain positive modifiers. Rank 0 displays `0%` rather than `-0%`.

## Actor-slot availability diagnosis

The current Database Bridge mapping is:

| Battle slot | Configured Actor ID | Expected result |
|---|---:|---|
| ARCHER / first prototype slot | 1 | Reid; progression available |
| KNIGHT / second prototype slot | 0 | Rook prototype fallback; progression unavailable until a real Actor is assigned |
| MAGE / third prototype slot | 4 | Michelle; progression available |
| WARRIOR / fourth prototype slot | 2 | Priscilla; progression should be available |

Only the KNIGHT slot is intentionally without a progression Actor. If the WARRIOR / Priscilla slot also lacks the UPGRADE screen, check the **saved Plugin Manager parameter** `WarriorActorId`. MZ's saved parameter can override the source default. It should be `2`; `KnightActorId` should remain `0` unless a separate defensive Actor is assigned.

The repository cannot read the user's saved MZ Plugin Manager parameters or the running scene's live unit objects. The exact F8 diagnostic is recorded in [BUG_NOTE_PROGRESSION_ACTOR_AVAILABILITY_0.2.1.md](BUG_NOTE_PROGRESSION_ACTOR_AVAILABILITY_0.2.1.md).

## Validation

Focused isolated tests passed for:
1. A valid Class Note role taking priority over the unit's fallback role.
2. An Actor whose Class has no supported role tag using the same fallback tactical role as Database Bridge.
3. The fallback-role Actor exposing the correct skill and being able to purchase its upgrade.
4. Prototype-only Actor ID 0 remaining unavailable for persistent progression.
5. The Warrior progression menu showing its skill plus all four passive stats.
6. DEF Rank 0 displaying `0%`.
7. Skill purchase invalidating the party-card cached skill configuration.
8. UI purchase upgrading the selected fallback-role skill.
9. RPG Maker's Change Level path awarding one point for each level crossed through the level-up hook.

Both plugins passed JavaScript syntax compilation. The MZ in-editor test is still required, especially for the user's Actor-slot mapping and on-screen pointer behavior.

## Plugin versions

- `CC_SkillProgression.js` v0.2.1
- `CC_ProgressionUI.js` v0.1.1

No stable plugin positions, core battle movement, Actor animation profiles, projectile behavior, damage formulas outside the defined passives, or point costs were intentionally changed.
