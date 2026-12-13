# Saren ground pivot aligned to Rino reference

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js` v0.9.9.37  
**Animation add-on:** `CC_ActorAnimation.js` v0.8.9  
**Engine target:** RPG Maker MZ 1.8.0  
**Change type:** profile data and documentation only; no plugin code changed.

## Reason for the adjustment

The user confirmed that selection and dragging now work, but Saren remained visibly above her ground anchor after the initial pivot adjustment. The initial pivot at normalized Y = 0.70 / source Y = 448px was still too low in the source cell.

Rino's established profile uses a source-Y pivot of 380px, normalized to 0.59375. Inspection of Saren's idle sheet and first attack pose shows the visible foot / ground-shadow baseline in approximately the same source-Y area.

## New Saren profile

- Ground pivot: **(0.5, 0.59375)**, or **(270, 380px)** in the 540×640 source cell. This matches Rino's source-Y pivot.
- Art offset: **X = -20px / bottom = 0px**. Saren keeps her own horizontal and vertical art offsets; Rino's separate 35px bottom adjustment is not copied.
- Attack-ground references: **[0]**. The complete first attack pose is the sole reference; the previous four-frame median [0, 1, 2, 3] is removed.
- Rino's profile, all plugin versions, visible-art hit testing, core drag logic and logical battlefield coordinates remain unchanged.

## Expected result

The corrected source pivot should bring Saren's visible feet / attack ground line closer to the same battlefield root reference used by Rino. Using only attack frame 0 avoids averaging the ground baseline across early attack motion frames.

## Validation

The manifest structure and exact target values were checked after editing. Actual idle, run, attack and skill alignment still requires in-editor confirmation in RPG Maker MZ 1.8.0.


## Follow-up vertical nudge

After the Rino-reference pivot and first-attack-frame calibration, the user reported that Saren looked better but still needed to sit slightly lower. Her profile's `artOffset.bottom` is now **10px** instead of 0px. This moves only the rendered art down by 10 screen pixels; the ground pivot (0.5, 0.59375), logical battlefield coordinates, Rino profile, and `attackGroundReferenceFrames: [0]` remain unchanged.


## Follow-up vertical adjustment

The user requested a further downward adjustment after the 10px calibration. Saren's profile `artOffset.bottom` is now **25px** (previously 10px). This moves only the rendered artwork 15 additional screen pixels downward. The Rino-reference ground pivot (0.5, 0.59375), horizontal offset (-20px), attack-ground reference [0], logical battlefield root, and selection / drag code remain unchanged.


## Follow-up vertical adjustment — 30px

The user requested a further 5px downward adjustment after the 25px calibration. Saren's profile `artOffset.bottom` is now **30px**. The shared Rino-reference ground pivot (0.5, 0.59375), horizontal offset (-20px), attack-ground reference [0], Rino profile, logical battlefield root and selection / drag code remain unchanged.


## Shared grounding refactor — CC_ActorAnimation v0.9.0

Saren's attack-specific reference list has been removed. Manifest schema v2 replaces preserveFrameBottomAnchor and attackGroundReferenceFrames with grounding.defaultMode and optional grounding.states overrides. Saren's attack inherits idleReference like her other non-idle states. Her pivot and visual offset remain (0.5, 0.59375) and (-20px, 30px). Rino uses perFrame for all states. See CHANGELOG_0.9.0_GROUNDING_CONFIG.md.
