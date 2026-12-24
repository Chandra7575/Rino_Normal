# Playtest — CC_Prototype v0.9.9.111

## 1. Saren as the only surviving melee ally

1. Start with Saren and at least one ranged ally. Defeat or remove all other melee allies, leaving Saren as the only surviving melee unit.
2. Let Auto Battle assign Saren a regular enemy in the same marching lane.
3. Confirm Saren advances to the enemy's front side and reaches her intended ground-aligned approach point.
4. Confirm that exact enemy stops to attack Saren instead of continuing past her.
5. Confirm Saren's basic attacks damage that exact target and do not require another melee ally to remain alive.
6. Repeat with Saren pursuing an enemy whose logical root is near a nearest-lane boundary, so her ground-pivot root and the enemy root can classify into different nearest lanes.
7. Repeat once with a manual focus order and once with Auto Battle pursuit.

Acceptance:
- The exact regular enemy Saren pursues can acquire her and enter combat even when their root positions fall on opposite sides of a nearest-lane boundary.
- Saren remains on the enemy's front side and successfully performs basic attacks.
- Unrelated enemies in adjacent lanes continue advancing and do not acquire Saren through this exception.

## 2. Preserve v0.9.9.110 lane protection

1. Engage a top-lane enemy with Saren. Confirm unrelated middle- and bottom-lane enemies continue advancing.
2. Repeat with a middle-lane engagement. Confirm unrelated top- and bottom-lane enemies continue advancing.
3. Repeat with a bottom-lane engagement. Confirm unrelated top- and middle-lane enemies continue advancing.
4. Confirm only Saren's exact committed target receives the target-acquisition exception.

## 3. Additional regression checks

- Confirm manual focus still attacks the selected target only.
- Confirm Auto Battle retains Saren's assigned pursuit target identity while it remains valid.
- Confirm ordinary same-lane enemy acquisition and attack cadence are unchanged.
- Confirm Scouts still change lanes before acquiring a target in a different lane.
- Confirm bosses can still acquire Actors across lanes.
- Confirm v0.9.9.109 anchor wait/retry and formation-lane group entry still work.
- Confirm no adjacent-lane follower becomes a stationary anchor merely because Saren is nearby.

Actual RPG Maker MZ 1.8.0 playtest: PENDING.