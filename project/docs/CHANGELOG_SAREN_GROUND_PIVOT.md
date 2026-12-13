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


## Superseded by the Rino-reference calibration

The initial (0.5, 0.70) experiment reduced the gap but left Saren visibly high relative to her logical anchor. The follow-up calibration now uses the same 380px source-Y pivot as Rino, normalized to (0.5, 0.59375), while keeping Saren's bottom offset at 0px. Her attack-ground reference list is now [0], so the complete first attack pose alone establishes the attack baseline. See `CHANGELOG_SAREN_RINO_REFERENCE_PIVOT.md`.
