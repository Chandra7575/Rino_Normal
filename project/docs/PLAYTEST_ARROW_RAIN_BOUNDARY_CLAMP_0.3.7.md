# Playtest — Arrow Rain Battlefield Boundary Clamp

**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Status:** Passed in the user's RPG Maker MZ 1.8.0 playtest, per user confirmation on 2026-12-22. Individual checklist boxes are retained as a test record template; item-level results were not separately supplied.

## Installation

Replace only plugin #10:

| Plugin position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.7 |

Keep Skill data, plugins #17 / #18, plugin order #1–#18, and existing Actor skill assignments unchanged.

## Bottom-boundary test

- [ ] Place or allow an enemy to advance to the lowest part of the enemy battlefield.
- [ ] Cast Arrow Rain while the assigned target is close to the bottom board edge.
- [ ] Confirm none of the ten arrow sprites extend into the bottom HUD / outside the enemy battlefield.
- [ ] Confirm arrow tips reach their clamped landing points and do not appear to float below the battlefield.
- [ ] Confirm the orange scatter marker remains clipped to the enemy field.
- [ ] Confirm the 3 / 3 / 4 release timing is unchanged.

## Other boundary tests

- [ ] Test an enemy close to the top battlefield edge.
- [ ] Test an enemy close to the far-left battlefield edge.
- [ ] Test an enemy close to the allied-field split boundary.
- [ ] Move a target toward a boundary while arrows are in flight; confirm landing centres remain inside the safe rectangle.
- [ ] Test Normal, Wide and Boss battlefield layouts, including multi-cell enemies.

## Impact and lifecycle regression

- [ ] Confirm nominal scatter remains 1.0 live cell width and the per-impact radius remains 26px.
- [ ] Confirm only landing points that would leave the battlefield are clamped; points inside the safe rectangle retain their normal scatter positions.
- [ ] Confirm each arrow still resolves its own impact at most once.
- [ ] Confirm damage only occurs when a valid enemy footprint intersects the landing impact circle.
- [ ] Confirm target-loss persistence and later waves still use the final known target position without retargeting.
- [ ] Confirm empty impacts still finish their visual arc.
- [ ] Confirm 1.0-second ground hold, 0.7-second fade and scene cleanup.
- [ ] Confirm Break Arrow and normal Archer arrows remain unchanged.

## Mana test shortcut

During the active prototype battle, add an Event → Script command:

```js
SceneManager._scene.gainMana(8);
```

The pool maximum is 8. Use a smaller number to add fewer Mana points.

## Record

Record the battlefield profile (Normal / Wide / Boss), enemy footprint and row / Y position, any sprite clipping at edges, arrow tip / ground alignment, landing count, damage / popup count and whether any arrow leaves the enemy field.
