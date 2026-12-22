# Playtest — Break Arrow target-death fallback retarget

**Plugin:** `CC_ArrowProjectile.js` v0.3.17  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Source checks:** JavaScript syntax PASS; 12 exact-source helper assertions and 5 release / continuation branch assertions PASS.  
**Actual MZ status:** Pending.

## Installation

Replace only optional plugin #10:

| Position | File | Version |
|---:|---|---:|
| #10 | `CC_ArrowProjectile.js` | 0.3.17 |

Keep the existing arrow asset `img/projectiles/arrow_steel_blue.png`. Preserve plugin positions #1–#18. Do not replace or edit any other plugin, database record, Skill definition, Actor profile, or asset.

## Target dies during Reid's skill animation, before frame 15

- [ ] Start Break Arrow on a low-HP enemy and have another ally defeat that enemy before Reid completes frame 15.
- [ ] Confirm Break Arrow still releases at frame 15 instead of silently dropping the pending shot.
- [ ] With another valid enemy inside Reid's strike range, confirm the arrow reacquires the nearest valid enemy and flies toward it.
- [ ] With no replacement enemy currently in Reid's strike range but another living enemy elsewhere, confirm the arrow still launches toward the defeated target's last position and then uses the in-flight fallback.
- [ ] Confirm Mana is spent once and Slot 1 cooldown is committed once; no duplicate shot or duplicate charge occurs.

## Target dies after the arrow is released

- [ ] Launch Break Arrow at a low-HP enemy and have another ally defeat it while the projectile is in flight.
- [ ] With another enemy physically on the original straight line, confirm the arrow continues on that line and hits the first enemy intersected.
- [ ] Put a living enemy off the original line and another enemy farther ahead. Confirm the off-path enemy is ignored during the original straight continuation.
- [ ] With no enemy intersecting the original ray, confirm the arrow reaches the original target's last launch-time position and then redirects toward the nearest valid enemy ahead.
- [ ] Confirm the redirected arrow remains straight toward its fallback target, with no continuous homing or repeated steering.
- [ ] Confirm only one fallback redirect is allowed if the fallback target also dies.
- [ ] Confirm that when no living enemies remain, the arrow continues through the existing cleanup path and does not remain off-screen.

## Original-target and combat regression

- [ ] When the original target survives, confirm the arrow still hits it once and does not pierce or redirect.
- [ ] Confirm the original line's first physical collision still takes priority over the fallback retarget.
- [ ] Confirm the normal skill popup appears on the enemy actually hit, with correct progression-resolved damage.
- [ ] Confirm Critical and captured Skill Chain multiplier / step behavior remain intact.
- [ ] Confirm Mana and cooldown are each committed only once, including when fallback targeting is used.
- [ ] Confirm normal Archer arrows, Arrow Rain, Concentration, interrupted skill clips, and scene-termination cleanup are unchanged.
- [ ] Confirm no console errors, stuck projectiles, visual snapping, or unexpected skill animation timing changes.

## Completion record

- MZ version:
- Test date:
- Result:
- Failed item(s) / notes:
