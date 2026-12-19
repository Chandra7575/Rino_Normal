# 0.9.9.37 — Reliable animated ally selection and ground-anchored drag

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js` v0.9.9.37  
**Animation add-on:** `CC_ActorAnimation.js` v0.8.9  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source update committed; MZ regression test pending.

## Reported behavior

The previous animated-art hitbox patch did not make Saren's selection and dragging reliable. When a drag did register, releasing after grabbing the upper part of her sprite could incorrectly resolve to the top formation row.

## Corrections

- Calculate the ally hit before enemy inspection when no ally is currently selected. A visible animated ally overlapping an enemy's larger inspection hitbox can now still be selected directly.
- Preserve the existing enemy-first behavior when an ally is already selected, so tapping an enemy continues to issue a melee focus order.
- Keep the original logical-root hitbox.
- Calculate drag preview and release cells from the unit's moving logical battlefield root after applying the pointer-to-root drag offset. The pointer's initial grab height no longer affects row selection.
- Keep pointer-to-root offsets while dragging, so grabbing the upper body or lower body does not cause the sprite to jump.

## Preserved behavior

- Saren placement remains X = -20px / bottom = 90px, with attack reference frames 0–3.
- Her ground pivot and logical battlefield coordinates remain unchanged.
- Melee range, targeting, collision, formation occupancy and boss anti-bump behavior are unchanged.
- Rino, skill behavior, damage, death and projectile handling are unchanged.

## Validation status

Source-level checks confirm the selection priority and drag-cell calculations use the intended branches. Actual mouse and touch selection / drag tests in RPG Maker MZ 1.8.0 are still required.
