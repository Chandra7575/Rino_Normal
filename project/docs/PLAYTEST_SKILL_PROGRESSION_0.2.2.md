# Playtest checklist — Custom-battle party EXP integration v0.2.2

**Branch:** `feature/rpgmaker-class-role-integration`  
**Target:** RPG Maker MZ 1.8.0 / 1280×720  
**Plugins:** `CC_SkillProgression.js` v0.2.2 and `CC_ProgressionUI.js` v0.1.1  
**Current result:** Main party-wide EXP scenario user-confirmed working in actual RPG Maker MZ 1.8.0 on 2026-12-18. Additional regression checks remain available below.

## User-confirmed result — 2026-12-18

<badge>PASS — actual RPG Maker MZ 1.8.0</badge>

The user confirmed that **Change EXP → Fixed → Entire Party → Increase** now works after installing v0.2.2. The custom battle Actor Priscilla / Actor 2 receives EXP through the party-wide event command even though she is not a member of `$gameParty`.

The main issue is confirmed fixed. This confirmation does not claim that every optional regression case below (variable target, EXP decrease, duplicate mapping, and save/load) has also been separately tested.

## Installation

1. Replace `js/plugins/CC_SkillProgression.js` with v0.2.2.
2. Keep `CC_ProgressionUI.js` at v0.1.1 (no UI update is required).
3. Keep Skill Progression as optional plugin 11 and Progression UI as optional plugin 12.
4. Keep the stable plugins 1–8 and optional plugins 9–10 unchanged.
5. Save Plugin Manager settings and launch Playtest.

## Expected Actor setup

Current Database Bridge parameters:

- `WarriorActorId = 2` — Priscilla.
- `KnightActorId = 0` — Rook unassigned.
- `ArcherActorId = 1` — Reid.
- `MageActorId = 4` — Michelle.

The user's normal RPG Maker party currently includes Actors 1, 4, 6 and 7. The custom battle roster additionally maps Actor 2, which is not in that party. The new adapter should give Actor 2 the party-wide EXP delta without changing the existing party's rewards.

## Main test: Change EXP → Entire Party

Create or use an event with:

- Event Command: **Change EXP**.
- Actor: **Fixed → Entire Party**.
- Operation: **Increase**.
- Operand: **Constant → 200**.
- Show Level Up: test both OFF and ON if practical.

Before the command, record current EXP / level for Actors 1, 2, 4, 6 and 7. Run the event once.

Expected:
- Actor 1 / Reid receives +200 EXP exactly once.
- Actor 4 / Michelle receives +200 EXP exactly once.
- Actor 2 / Priscilla also receives +200 EXP, despite not being in `$gameParty`.
- Actor 6 / Kasey and Actor 7 / Eliot receive the normal party-wide +200 EXP.
- No Actor receives +400 EXP.
- If Priscilla crosses levels, her skill-point wallet gains one point per newly reached level.
- If `KnightActorId = 0`, no Actor is created or awarded EXP for Rook.

Repeat with a different EXP amount to verify that the command operand is used rather than a hardcoded value.

## Additional regression tests

- **Variable target:** Set an event variable to Actor ID 0, use Change EXP → Variable, and confirm it is treated as Entire Party.
- **Single Actor:** Use Change EXP → Fixed → Priscilla. Only Priscilla should receive the EXP; no other custom Actor should be mirrored.
- **Already-in-party Actor:** Actor 1 and Actor 4 must still receive the delta once only, because they are already included in the original party command.
- **Duplicate mapping:** Temporarily assign the same valid Actor ID to two Database Bridge roles and confirm that Actor receives the mirrored delta only once.
- **EXP decrease:** Use Change EXP → Entire Party → Decrease and confirm the same negative delta is applied to mapped off-party Actors.
- **Level-up points:** Give Priscilla enough EXP to cross two levels in a single command. Confirm two points are added and the lifetime / highest-awarded-level fields update correctly.
- **Save / load:** Save after the EXP and point changes, reload, and confirm EXP, level and progression balances persist.

## F8 verification

Run after the event command:

```js
(() => {
    const ids = [1, 2, 4, 6, 7];
    console.table(ids.map(id => {
        const actor = $gameActors.actor(id);
        return {
            actorId: id,
            name: actor ? actor.name() : "NOT FOUND",
            level: actor ? actor.level : 0,
            exp: actor ? actor.currentExp() : 0,
            skillPoints: actor && typeof actor.ccSkillPoints === "function"
                ? actor.ccSkillPoints()
                : (actor ? actor._ccSkillProgressionPoints : "-"),
            lifetimeEarned: actor ? actor._ccSkillProgressionLifetimeEarned : "-"
        };
    }));
})();
```

Compare each Actor's EXP against the values recorded immediately before the event.

## Scope boundary

This adapter extends the **Change EXP → Entire Party** event command only. It does not change Change Level → Entire Party or normal battle-reward EXP. Those paths should be evaluated separately if the project later adopts them for the custom roster.

Record actual user results in `PLAYTEST_CONFIRMATION_SKILL_PROGRESSION_0.2.2.md`. Do not mark this stage confirmed from source-level tests alone.
