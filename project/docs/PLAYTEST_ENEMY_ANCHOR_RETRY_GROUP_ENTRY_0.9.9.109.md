# Playtest — CC_Prototype v0.9.9.109

## A. Engaged-anchor bypass reliability

1. Place a melee enemy in a lane where it can engage Saren or another Actor.
2. Keep at least two additional enemies behind the engaged enemy in the same marching lane.
3. Confirm the engaged enemy remains stationary while the followers attempt to pass.
4. Confirm each follower uses the side it started on; no follower should cross through the engaged enemy's footing to reach the opposite side.
5. If several followers need the same side, confirm the ones without an available slot wait without pushing into the anchor.
6. When the first follower clears the anchor, confirm a waiting follower retries and begins moving around it.
7. Confirm each follower continues forward after clearing the anchor and returns toward its own marching lane.
8. Repeat with the anchor near the top, center and bottom of the battlefield, and with followers starting above, below and nearly centered.
9. Repeat with two engaged anchors, a pending telegraph, a large enemy, and at least three followers.

Acceptance:
- No permanent follower stall caused by assigning a route across the anchor centerline.
- A full passing side causes a temporary queue, not a frozen invalid route.
- A follower proceeds after a same-side slot opens.
- Engaged enemies remain stationary and cannot be pushed aside.
- No backward movement or body overlap.

## B. Group entry appearance

1. Start several standard encounters using the default 9-enemy setup.
2. Observe groups with 2, 3 and 4 scheduled members.
3. Confirm the first three members enter in their three assigned formation lanes, with slight vertical variation rather than rigid row-center placement.
4. Confirm the fourth member, when present, queues behind the first member in the repeated lane.
5. Confirm distinct lanes do not accidentally queue because their random Y positions overlapped.
6. Confirm group sizes still vary from 2–4 and staggered groups retain their small intra-group delay.
7. Confirm wave spacing and spawn-warning indicators remain unchanged.

Acceptance:
- Three-member groups visibly enter as three lanes rather than collapsing into accidental pairs.
- Four-member groups preserve the expected three-lane entrance with one same-lane queued member.
- Two-member groups remain valid and are not artificially expanded.

## C. Regression and performance

- Archer / Mage basic attack row restriction remains unchanged.
- Ranged and melee enemy line-of-fire obstruction remains unchanged.
- Auto Battle firing-cell selection remains unchanged.
- Explicit skill targeting and AoE behavior remain unchanged.
- Spawn queue remains single-file for same-lane overlap.
- Compare frame time / FPS in the same encounter setup against v0.9.9.108, especially with 12–18 enemies and multiple followers waiting on an anchor.

Record whether any enemy still stops, how many followers are in the group, the anchor's lane/position, and whether the follower started above or below it.

Actual MZ playtest status: PENDING.
