# Changelog — CC_Prototype v0.9.9.111

## Reported behavior

When ranged and melee allies were alive, combat appeared to work. When Saren was the only surviving melee ally, she kept advancing toward an enemy but then did not engage / attack it.

## Source finding

v0.9.9.110 restricted ordinary enemy target acquisition to the same nearest lane as the Actor's logical root Y. Saren's animation profile uses a ground pivot with a 30px authored art-bottom offset. Her pursuit target Y is computed from the enemy's visible ground-bottom offset minus Saren's ground-pivot offset. As a result, her logical root may be in a different nearest lane from the enemy root even though the two visible ground contacts are aligned for the intended engagement.

That made the exact enemy she was pursuing fail the new same-lane acquisition test. Because that enemy did not acquire her, it could continue moving instead of becoming the intended stationary engagement anchor.

## Fix

- A regular enemy may acquire Saren across the root-lane offset only when that exact enemy is Saren's active manual target or active Auto Battle pursuit target.
- The exception also requires Saren to remain on the enemy's base-facing / front side.
- Every unrelated regular enemy still uses the v0.9.9.110 same-nearest-lane acquisition rule. This avoids reintroducing adjacent-lane enemies stopping to attack the same Actor.
- Bosses retain cross-lane acquisition.
- Scouts remain subject to same-lane acquisition and use their existing lane-change behavior to reach another lane.
- Attack range, line of fire, target priority, Saren's front-side attack restriction, enemy movement, anchor routing and spawn behavior are otherwise unchanged.

## Validation

- Full plugin JavaScript syntax check: PASS.
- Focused target-acquisition checks: same-lane ally accepted; adjacent-lane unrelated ally rejected; committed Saren manual target accepted; committed Saren Auto target accepted; target behind Saren rejected; unassigned adjacent-lane Saren does not bypass the lane rule; boss cross-lane acquisition preserved.
- Actual RPG Maker MZ 1.8.0 playtest: PENDING.

