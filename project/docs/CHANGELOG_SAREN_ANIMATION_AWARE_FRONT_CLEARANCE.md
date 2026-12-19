# Saren animation-aware front clearance — v0.9.9.54

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.54`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; in-editor Playtest still required.

## Findings after the v0.9.9.53 Playtest

The user reported that Saren still visually collided with / overlapped normal enemies and should stop with a clear space in front of the enemy when attacking.

The remaining problem was a mismatch between the animated artwork and the collision dimensions:

- Saren's active profile declares a rendered display width of 172px and a horizontal art offset of -20px.
- The core used a fixed 66px collision half-width for every animated ally. That was smaller than Saren's maximum enemy-facing visual extent: 172 / 2 + 20 = 106px.
- The melee enemy movement solver also used a 0.38 width / 0.36 height fraction for its moving body, while melee body-gap targeting and attack eligibility use the visible 0.44 / 0.40 footprint. The movement barrier could therefore permit the enemy artwork to enter space that the combat distance model considered occupied.

## Changes

- Saren / WARRIOR's collision half-width now reads the active animation profile's `displayWidth` and `artOffsetX`. Her current profile resolves to a conservative 106px half-width instead of 66px.
- Saren's melee pursuit target uses that same 106px collision extent. With the existing 20–34px pursuit margin, she holds farther from the enemy while remaining inside her attack range.
- Saren's footprint is also used by melee enemy body-gap checks, allied collision resolution, and enemy-to-ally movement barriers through the shared collision helper.
- Melee enemy movement now uses the same 0.44 / 0.40 visible-footprint factors as its body-gap contact checks. Ranged SCOUT movement keeps the previous 0.38 / 0.36 envelope and its attack-range geometry.
- Target identity, attack cadence, front/rear side hysteresis, boss AOE patterns, plugin order, and one-enemy-per-cell behavior are unchanged.

## Validation performed

- The complete core plugin passes JavaScript syntax compilation.
- Focused production-helper checks validate Saren's 106px collision extent, the longer pursuit standoff, and matching body-gap calculations.
- Static checks confirm the ranged SCOUT movement factors and the existing unique-cell rules remain present.
- No RPG Maker MZ 1.8.0 runtime is available here. The result must be verified in the user's actual Playtest.

## RPG Maker MZ 1.8.0 Playtest

1. Replace only `CC_Prototype.js` with v0.9.9.54; keep plugin load order unchanged.
2. Test Saren against normal melee enemies in all three lanes with Auto Battle ON.
3. Confirm she stays on the base-facing side, leaves a visible gap, and still performs her normal sword attack at that standoff.
4. Repeat using manual focus and with enemies moving toward her.
5. Check an encounter with a ranged SCOUT and one boss to ensure ranged firing distance and boss AOE behavior are unchanged.
6. Report whether Saren's visible sword/body still overlaps an enemy, or whether the new gap is too large / attacks do not trigger.

## Restore point

The previous `CC_Prototype.js v0.9.9.53` is preserved as `project/backups/CC_Prototype_v0.9.9.53.js`. The v0.9.9.52 restore point remains available as well.
