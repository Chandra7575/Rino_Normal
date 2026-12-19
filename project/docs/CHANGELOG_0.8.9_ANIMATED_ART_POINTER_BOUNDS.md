# CC_ActorAnimation.js v0.8.9 — Robust animated-art pointer bounds

**Engine target:** RPG Maker MZ 1.8.0  
**Compatible core:** `CC_Prototype.js` v0.9.9.37 or later from this branch.

- Keeps the public `CC_ActorAnimation.containsPoint(unit, x, y)` API.
- Checks the current rendered sprite bounds in world space.
- Falls back to the sprite's local bounds after converting the pointer into local coordinates.
- Uses the sprite's displayed rectangle as a final fallback for early-frame or lightweight PIXI bounds cases.
- Adds a small six-pixel hit tolerance around the visible art.
- No changes to Saren's animation clips, artwork, display scale, attack timing, battle coordinates or combat calculations.
