# Playtest — Chain Chronicle-style enemy lane advancement v0.9.9.106

**Plugin:** `CC_Prototype.js` v0.9.9.106  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Actual MZ status:** Pending.

## Installation

Replace only plugin #1, `CC_Prototype.js`, with v0.9.9.106. Keep plugin positions #2–#20, Plugin Manager parameters, database records, save data and assets unchanged.

## March-lane behavior

- [ ] Start an encounter with one enemy and several Actors positioned in different rows.
- [ ] Move Actors between rows while the enemy is outside attack range. Confirm the enemy does not follow any Actor vertically.
- [ ] Confirm the enemy continues advancing toward the base along its assigned marching lane.
- [ ] Confirm the enemy does not switch targets or change direction merely because another Actor becomes closer.
- [ ] Confirm a valid Actor entering attack range is acquired and attacked.
- [ ] Move the target out of attack range. Confirm the enemy releases the target and resumes forward movement toward its marching lane.
- [ ] Confirm target priority / hysteresis remains stable when multiple Actors are simultaneously attackable.

## Actor movement collision removal

- [ ] Place a non-target Actor directly in an enemy's forward path. Confirm the enemy does not choose an upper/lower bypass or stop because of that Actor.
- [ ] Confirm the enemy does not become trapped between multiple allied Actors.
- [ ] Confirm Actors still receive enemy attacks through the existing attack and telegraph systems.
- [ ] Confirm ranged enemies do not treat allied Actors as movement obstacles.

## Enemy crowd routing

- [ ] Two same-lane enemies approach each other. Confirm stable enemy-only bypass and forward progress.
- [ ] Test three- and four-enemy clusters. Confirm passing lanes do not alternate every frame.
- [ ] Confirm each enemy returns toward its own marching lane after clearing the blocker.
- [ ] Confirm enemies do not move backward while bypassing or returning to lane.
- [ ] Test a large boss footprint obstructing regular enemies.
- [ ] Confirm enemies can still reach the base and trigger normal base-breach behavior if not intercepted.

## Combat and ranged regressions

- [ ] Melee enemies only acquire Actors while inside valid attack range.
- [ ] Ranged enemies only acquire Actors while in valid ranged reach with a clear shot.
- [ ] An intervening living enemy blocks ranged line of fire.
- [ ] A defeated blocker no longer blocks the shot.
- [ ] Ranged enemies continue advancing when every in-range shot is screened.
- [ ] Attack cadence, telegraphs, damage, status effects and victory / defeat behavior remain unchanged.

## Lane-change and spawn regressions

- [ ] Existing explicitly configured lane-change behavior still completes.
- [ ] After a configured lane change, the new lane becomes the enemy's marching lane.
- [ ] Same-lane spawn queue still waits for the preceding enemy to open space.
- [ ] Test a later wave and boss spawn.

## Performance checks

- [ ] Confirm removal of Actor frame-position / ground-offset snapshots causes no regression in enemy sprite footing or collision.
- [ ] Compare encounter frame rate / frame-time stability against v0.9.9.105 using the same enemy count and setup.
- [ ] Stress-test the largest practical mixed melee / ranged wave and a multi-cell boss.
- [ ] Watch for recurring frame-time spikes during crowd contact and route recovery.
- [ ] Confirm no console errors or repeated allocation / garbage-collection stalls are introduced.

## Completion record

- MZ version:
- Test date:
- Enemy count / encounter:
- Result:
- Frame-rate / frame-time observation:
- Notes:

Do not mark this checklist complete from source inspection alone. Confirm actual behavior in RPG Maker MZ 1.8.0.
