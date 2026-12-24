# Playtest — CC_Prototype v0.9.9.110

## 1. Reproduce the reported three-lane cases

Use one melee Actor and three regular enemies placed in the top, middle and bottom enemy lanes. Keep the Actor close enough horizontally that the previous build could acquire it from an adjacent lane.

1. Engage only the top-lane enemy. The top enemy may stop and attack; middle and bottom enemies must continue marching.
2. Reset. Engage only the middle-lane enemy. The middle enemy may stop and attack; top and bottom enemies must continue marching.
3. Reset. Engage only the bottom-lane enemy. The bottom enemy may stop and attack; top and middle enemies must continue marching.

Acceptance: only an enemy in the Actor's current lane can acquire that Actor and become a stationary combat anchor. The pattern must be symmetric for top, middle and bottom.

## 2. Scout / ranged enemy behavior

1. Put a Scout in the middle lane with an Actor in the top lane and no Actor in the middle lane.
2. Confirm the Scout does not stop to shoot diagonally at the top-lane Actor.
3. Confirm the Scout uses its existing lane-change behavior when its lane-change timer permits, enters the Actor's lane, and only then acquires / attacks that Actor.
4. Repeat with the Actor in the bottom lane.

Acceptance: Scouts do not anchor adjacent lanes by cross-lane target acquisition; they still retain their lane-shifting behavior.

## 3. Boss and regression checks

- Confirm a multi-row / area-attack boss can still acquire and threaten Actors across lanes as before.
- Confirm same-lane ordinary enemy attacks, attack intervals and damage remain unchanged.
- Confirm an enemy in an adjacent lane continues advancing around a stationary engaged enemy when their physical ground footprints do not overlap.
- Confirm physical enemy-to-enemy collision and the v0.9.9.109 wait/retry behavior still work when two enemies genuinely share a lane.
- Confirm Archer / Mage enemy attack-path obstruction is unchanged.

Actual RPG Maker MZ 1.8.0 playtest: PENDING.