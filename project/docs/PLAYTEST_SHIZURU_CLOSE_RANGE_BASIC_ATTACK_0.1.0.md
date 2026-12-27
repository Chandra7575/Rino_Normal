# Playtest — Shizuru / KNIGHT close-range basic attack 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source validation complete; in-engine playtest pending.

## Install

- [ ] Replace `CC_Prototype.js` with v0.9.9.114.
- [ ] Replace `CC_DatabaseBridge.js` with v0.8.19.
- [ ] Replace `Actors.json` so Actor 3 contains `<CCBattleAttackRange:42>`.
- [ ] Confirm the saved Database Bridge parameter still maps `KnightActorId = 3`.

## Strike-distance behavior

- [ ] Shizuru does not inflict basic-attack damage while the measured body gap is greater than 42px.
- [ ] Shizuru attacks once the measured body gap is within 42px.
- [ ] The range overlay reports `HIT GAP 42 PX | ENGAGE 180 PX`.
- [ ] Auto Battle approaches close enough to strike instead of attacking from the old 180px range.
- [ ] Manual target focus also approaches / waits for the 42px body-gap threshold.
- [ ] Free target selection and assigned target selection use the same body-gap calculation.
- [ ] KNIGHT can strike from its legal available side; it does not inherit Saren's WARRIOR-only front-side restriction.
- [ ] Shizuru retains the existing KNIGHT obstacle-aware movement, lane alignment, boss approach and target-retention behavior.

## Note override

- [ ] Changing Actor 3's note to `<CCBattleAttackRange:60>` updates KNIGHT's strike threshold to 60px.
- [ ] WARRIOR / Saren's existing 42px basic strike remains unchanged unless its own Actor note overrides it.
- [ ] ARCHER / MAGE ranged attack distance is unaffected by this note tag.

## Regression

- [ ] Saren still requires front-side positioning and retains its minimum body-gap restriction.
- [ ] Rino and Saren basic attack timing / damage / popup behavior are unchanged.
- [ ] Shizuru's normal attack animation still plays from `actor_03_attack.png`; the wider Slot 3 sheet remains isolated to `actor_03_skill2.png`.
- [ ] Shizuru's idle / run / skill / damage / death / victory animations remain aligned.
- [ ] Saint Heal, Protection and Sacred Punish remain unchanged and are not treated as implemented by this fix.
- [ ] No plugin-order change or duplicate plugin instance.

## Result

- [ ] RPG Maker MZ 1.8.0 playtest completed by user.
- [ ] Any adjustment to the 42px default or note override documented.

