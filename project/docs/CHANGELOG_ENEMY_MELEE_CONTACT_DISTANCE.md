# Normal-enemy contact distance — keep enemies from overrunning melee pursuers

**Branch:** `checkpoint/0.9.9.35`  
**Core plugin:** `CC_Prototype.js v0.9.9.42`  
**Engine target:** RPG Maker MZ 1.8.0  
**Status:** Source candidate committed; in-editor MZ Playtest pending.

## Root cause

The normal-enemy movement target for a front-side melee pursuer was based on the enemy's front edge, but normal enemy acquisition / attack range still used center-to-center distance for 1x1 enemies. As a result, an advancing enemy could continue moving through the melee ally's visual collision footprint before it entered its attack range.

The previous 0.9.9.41 correction addressed ally-versus-ally collision offsets; it did not change enemy-versus-ally contact distance. That was the wrong collision path for this reported symptom.

## Correction

- For an active normal-enemy pursuit target, melee attack range is measured between visible enemy and ally body footprints.
- Normal enemies use the same body-to-body metric when ranking and pursuing an assigned melee target, then stop and attack when within their configured attack range.
- Normal-enemy melee approach X positions now include the attacker's collision half-width, keeping the actor's visible footprint clear of the enemy's visible footprint.
- The metric applies only while a melee unit is actively assigned to that normal enemy by manual focus or Auto Battle. Other target distance behavior is unchanged.
- Boss approach geometry and boss attack-contact calculations are unchanged.
- Existing collision-resolver offsets, Saren's front-side targeting, nearest-enemy follow-up after manual target defeat, attack cadence, skills, hit-stun / action locks, plugin order, animation assets, and single-enemy-per-cell behavior remain.

## RPG Maker MZ 1.8.0 Playtest checklist

1. Auto Battle with Saren engaging a normal enemy from the front/base-facing side.
2. Manual focus with Saren engaging a normal enemy from the front/base-facing side.
3. Verify the enemy stops before its sprite overlaps or passes Saren, then attacks from range.
4. Verify Saren still reaches attack range and deals normal damage without getting stuck outside range.
5. Test against a normal enemy in each lane and while the enemy is advancing.
6. Test Saren together with another melee ally; confirm ally collision spacing still works.
7. Re-test a boss encounter to confirm boss approach / anti-bump behavior is unchanged.
8. Defeat the focused normal enemy and confirm Saren's nearest-enemy follow-up remains active.

Source syntax and targeted checks are run before commit. The user's in-editor RPG Maker MZ 1.8.0 playtest is required before confirming the behavior.
