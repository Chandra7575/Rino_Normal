# Playtest — Shizuru basic-attack artwork advance 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** The user confirmed that 25px is the preferred visual result on 2026-12-27. Manifest validation and renderer-method tests pass. The remaining regression checklist items below are still pending unless marked during playtest.

## Install

- [ ] Replace `data/CC_AnimationProfiles.json` with the updated manifest.
- [ ] No JavaScript plugin replacement is required for this data-only adjustment.
- [ ] Keep existing plugin order and all plugin parameters unchanged.

## Sword contact

- [x] User-confirmed: Shizuru's normal-attack artwork advances 25px toward the assigned enemy.
- [ ] Verify both left-side and right-side target approaches during the regression pass.
- [ ] The sword tip visually reaches / contacts the enemy during the attack pose without the character body appearing to lunge too far.
- [ ] The artwork returns to its normal root position as soon as the attack animation ends or is interrupted.
- [ ] Repeated attacks do not accumulate additional offsets.

## Timing and movement

- [ ] Damage and the damage popup still occur on attack frame 14.
- [ ] Shizuru's logical battlefield root does not move due to the visual attack advance.
- [ ] Pursuit position, assigned target, body collision, strike range and basic-attack cadence are unchanged.
- [ ] No movement occurs during the attack solely because of the visual offset.

## State isolation / regression

- [ ] Idle and run positions are unchanged.
- [ ] Slot 1, Slot 2 and Slot 3 skill animations are unchanged.
- [ ] Damage, death and victory/result animation positions are unchanged.
- [ ] Rino and Saren normal attacks remain unchanged.
- [ ] Left-facing and right-facing enemy approaches both show the sword extending toward the target.
- [ ] No console errors, sprite popping or sudden alignment changes occur.

## Result

- [x] User confirmed the 25px visual advance is satisfactory.
- [ ] Frame-14 damage timing confirmed unchanged.
- [ ] Movement / pursuit and other animation states passed regression.
- [ ] Any further adjustment is documented before changing the offset again.
