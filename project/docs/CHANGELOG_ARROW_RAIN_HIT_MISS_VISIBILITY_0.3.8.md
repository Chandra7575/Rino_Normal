# Arrow Rain Hit / Miss Visibility — v0.3.8

**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Branch:** `feature/rpgmaker-class-role-integration`

## Request

After the v0.3.7 boundary-clamp behavior passed the user's MZ playtest, the remaining arrows were still visible after successful hits. That made it difficult to distinguish misses from hits.

## Change

- An Arrow Rain arrow that successfully applies its impact damage to one or more valid enemies is removed immediately after that impact resolves.
- An Arrow Rain arrow that applies damage to no valid enemy remains visible at its final landing point for the existing 1.0-second full-opacity hold, then fades over 0.7 seconds.
- The arrows still resolve their impact once. An arrow that hits multiple enemies is still one projectile and disappears once after all eligible enemies in its impact circle have been processed.
- This makes arrows remaining on the field after touchdown a visual count of missed impacts.

The hit / miss decision uses the existing applied-hit count returned by the unchanged per-impact damage resolver. It does not add another collision test or alter the 26px impact radius.

## Preserved behavior

- Ten arrows release in waves of 3 / 3 / 4 after Slot 3 frames 11 / 12 / 13.
- Scatter remains 1.0 live battlefield cell width; the impact radius remains 26px.
- The continuous natural arc and tangent-aligned rotation are unchanged.
- The 39px battlefield edge clearance and final-known target position behavior are unchanged.
- Target-loss persistence and no-retarget behavior are unchanged.
- Enemy damage, damage popups, critical passives, captured Skill Chain multiplier / step, and per-impact multi-enemy hit handling are unchanged.
- Mana 2 and cooldown 14 seconds are still committed once for the whole skill.
- Break Arrow remains a larger straight projectile released at frame 15; normal Archer arrows retain their frame-20 homing behavior.
- Plugin positions #1–#18, Skill data, plugins #17 / #18, and all Actor skill slots are unchanged.

## Diagnostic correction

The public `window.CC_ArrowProjectile.version` value is now `0.3.8`. It previously reported `0.3.6` despite the source header / install log being v0.3.7.

## Files changed

| File | Change |
|---|---|
| `project/js/plugins/CC_ArrowProjectile.js` | Immediate removal for successful Arrow Rain hits; retain ground hold / fade only for misses; synchronize public diagnostic version |
| `project/README.md` | Document hit / miss visibility and current install status |
| `project/docs/VERSION.txt` | Add v0.3.8 checkpoint and validation record |
| `project/docs/PLAYTEST_ARROW_RAIN_BOUNDARY_CLAMP_0.3.7.md` | Record the user-confirmed v0.3.7 MZ playtest pass |
| `project/docs/CHANGELOG_ARROW_RAIN_BOUNDARY_CLAMP_0.3.7.md` | Record the v0.3.7 MZ playtest pass |
| `project/docs/CHANGELOG_ARROW_RAIN_HIT_MISS_VISIBILITY_0.3.8.md` | Add this changelog |
| `project/docs/PLAYTEST_ARROW_RAIN_HIT_MISS_VISIBILITY_0.3.8.md` | Add the v0.3.8 MZ checklist |

Replace only plugin #10. No skill JSON change is required.

## Validation

- **JavaScript syntax:** PASS.
- **Successful single-enemy impact:** PASS — arrow is removed immediately after damage resolves.
- **Successful multi-enemy impact:** PASS — each eligible enemy receives its own hit / popup and the projectile is removed once after processing the impact.
- **Missed impact:** PASS — projectile remains at landing point for 1.0 second, then fades over 0.7 seconds.
- **One-time resolution:** PASS — no duplicate impact or popup is introduced by the new branch.
- **Non-lingering projectile behavior:** PASS — Break Arrow and normal Archer arrows retain immediate cleanup after impact.
- **Actual RPG Maker MZ 1.8.0 playtest for v0.3.8:** **PASSED — user-confirmed 2026-12-22**.

Previous confirmed checkpoint: [Arrow Rain v0.3.7 boundary clamp](CHANGELOG_ARROW_RAIN_BOUNDARY_CLAMP_0.3.7.md).
