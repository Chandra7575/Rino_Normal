# Saren ground-pivot calibration

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js` v0.9.9.37  
**Animation add-on:** `CC_ActorAnimation.js` v0.8.9  
**Engine target:** RPG Maker MZ 1.8.0  
**Change type:** profile data only; no plugin code changed.

## Reported behavior

Selection and dragging now work, but Saren's logical ground anchor sits noticeably below the visible animated character.

## Profile adjustment

- Set Saren's ground pivot to normalized source-cell coordinate **(0.5, 0.70)**, approximately **(270, 448px)** in each 540×640 frame.
- Change Saren's art offset from **X = -20px / bottom = 90px** to **X = -20px / bottom = 0px**.
- Keep `attackGroundReferenceFrames` at **[0, 1, 2, 3]**.
- Leave Rino's profile, the shared default offsets, plugin versions, visible-art hit testing, core drag logic and logical battlefield coordinates unchanged.

The new pivot is placed near the visible-foot line instead of the very bottom of the transparent source cell. This should bring the displayed feet onto the existing battlefield root without moving the root itself.

## Validation

The manifest structure and target profile values were checked after editing. The user's next RPG Maker MZ 1.8.0 playtest should verify idle / run foot alignment and confirm that attack / skill actions remain grounded. Actual in-editor alignment is not yet confirmed.
