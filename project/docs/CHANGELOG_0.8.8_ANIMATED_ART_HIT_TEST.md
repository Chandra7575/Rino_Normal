# CC_ActorAnimation.js v0.8.8 — Animated-art pointer bounds

**Engine target:** RPG Maker MZ 1.8.0  
**Compatible core:** `CC_Prototype.js` v0.9.9.36 or later from this branch.

- Adds `CC_ActorAnimation.containsPoint(unit, x, y)` to test the displayed animation sprite bounds.
- The core uses this helper as an additional ally selection / drag hit area.
- The logical battlefield root remains the drag destination and source of combat calculations.
- No changes to actor movement, attack range, targeting, collision, animation clips, or skill logic.
- Saren's profile restores X = -20px / bottom = 90px and attack reference frames 0–3 after the neutral-offset experiment proved unsuitable for the replaced sheet.
