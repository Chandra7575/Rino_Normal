# Shizuru Protection Skill 168 — MZ Playtest Checklist 0.1.0

**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** BASIC SMOKE TEST PASS — FULL CHECKLIST PENDING USER VALIDATION

## Installation and data

- [ ] Replace the nine updated plugins described in `INSTALL.md`.
- [ ] Replace `data/Actors.json`, `data/Skills.json`, and `data/CC_BattleSkillDefinitions.json`.
- [ ] Restart MZ and verify Shizuru Slot 1 = 167 / Saint Heal and Slot 2 = 168 / Protection.
- [ ] Verify the loader reports eight definitions / active mappings (161–168), with no duplicate keys or cross-validation issues.
- [ ] Verify Skill 169 remains empty and later IDs did not shift.
- [ ] Verify Protection appears in Shizuru's Character Info and Menu > Skills progression views.

## Skill activation

- [ ] Protection consumes exactly 1 Mana and starts a 12-second Slot 2 cooldown.
- [ ] Protection uses Shizuru's `skill1` Actor animation.
- [ ] Living allies within 150 tactical pixels receive an individual barrier, including Shizuru herself.
- [ ] Allies outside the range, defeated allies and entering allies receive no barrier.
- [ ] Level 1 capacity equals 2% of Shizuru Max HP.
- [ ] Skill Levels 2–5 scale capacity to 2.2%, 2.4%, 2.6% and 2.8%.
- [ ] Reapplication refreshes / replaces rather than stacking remaining barrier capacity.

## Damage and lifecycle

- [ ] Physical direct damage consumes barrier capacity before reducing HP.
- [ ] A hit larger than remaining capacity depletes the barrier and only excess damage reaches HP.
- [ ] Magical damage bypasses the barrier without consuming capacity.
- [ ] Poison / Burn ticks bypass the barrier without consuming capacity.
- [ ] Unused barriers expire after 12 seconds.
- [ ] The barrier status marker clears on depletion or expiration.
- [ ] Barriers remain attached to the correct Actor during movement and lane changes.
- [ ] HP bars / popups show actual HP loss, not absorbed damage.

## Regression

- [ ] Saint Heal continues to select the living ally with the lowest HP percentage.
- [ ] Saint Heal no longer causes class-derived Guard activation.
- [ ] Shizuru's 42px normal attack range, pursuit and frame-14 hit timing remain unchanged.
- [ ] Saren / Warrior chain behavior and Rino / Archer damage chains remain unchanged.
- [ ] Mana, cooldowns, status effects, Auto Battle and victory handling remain unchanged.
- [ ] Auto Skill does not activate Protection; per-Actor Auto Skill is outside this update.

## Results

- [x] Basic activation smoke test: the user reported no runtime errors in RPG Maker MZ 1.8.0 on 2026-12-27.
- [ ] Complete range / barrier / damage-type / duration / progression checklist.
- RPG Maker MZ build / project revision:
- Test date:
- Tester notes:
- Result: PENDING
