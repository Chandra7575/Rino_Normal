# Playtest — Shizuru basic-attack artwork advance 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** User selected 25px as the preferred visual advance; manifest validation and renderer-method tests pass. Final in-engine confirmation of the 25px setting is pending.

## Install

- [ ] Replace `data/CC_AnimationProfiles.json` with the updated manifest.
- [ ] No JavaScript plugin replacement is required for this data-only adjustment.
- [ ] Keep existing plugin order and all plugin parameters unchanged.

## Sword contact

- [ ] When Shizuru attacks an enemy to her right, her normal-attack artwork advances 25px toward that enemy.
- [ ] When Shizuru attacks an enemy to her left, her normal-attack artwork advances 25px toward that enemy.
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

- [ ] Shizuru right-side enemy attack visually confirmed.
- [ ] Shizuru left-side enemy attack visually confirmed.
- [ ] Frame-14 damage timing confirmed unchanged.
- [ ] Movement / pursuit and other animation states passed regression.
- [ ] Any further adjustment is documented before changing the offset again.
