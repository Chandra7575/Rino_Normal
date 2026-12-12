# Optional Actor Animation Add-on — v0.1.0

**Target:** RPG Maker MZ 1.8.0  
**Prototype compatibility:** CC_Prototype 0.9.6.5 / CC_DatabaseBridge 0.8.8  
**Display baseline:** 1280×720

## Added

- Added optional `CC_ActorAnimation.js` for RPG Maker Actor ID 1.
- Extracted the six uploaded animation ZIPs into 72 individual transparent PNG files (12 frames per set) under `project/img/actor-animations/`.
- Added idle, movement, normal-attack, skill, damage, and death states.
- Added horizontal flipping by default so the actor faces right, toward the enemy side.
- Kept animation drawing inside the existing Actor card artwork well. The unit card remains the tactical movement/targeting anchor, and the existing HP/status text, enemy graphics, damage popups, buff/debuff indicators, and stable plugin order are not intentionally changed.
- Added cleanup for the two overlay sprites when the battle scene terminates.

## Frame-set mapping

| State | Image basename | Frames |
|---|---|---:|
| Idle | `101161_101161_0_97` | 12 |
| Walk / movement | `101161_101161_0_66` | 12 |
| Normal attack | `101161_101161_0_125` | 12 |
| Skill | `101161_101161_1_291` | 12 |
| Taking damage | `101161_101161_0_41` | 12 |
| Death / downed | `101161_101161_0_116` | 12 |

All extracted images are 540×640 PNG frames. Files use the original names from each archive.

## Installation

Copy the add-on into `js/plugins/`, copy the contents of `project/img/actor-animations/` into `img/actor-animations/`, then enable `CC_ActorAnimation` after the existing eight stable plugins.

Parameters:
- Enabled: true
- Actor ID: 1
- Flip Horizontally: true

## Validation status

The source archives and extracted PNG files were inspected. The JavaScript source was prepared against the MZ 1.8.0 APIs already used by this prototype. This repository does not contain the complete game project or a runnable MZ test runtime, so in-engine playtesting is still required before treating this add-on as runtime-verified.
