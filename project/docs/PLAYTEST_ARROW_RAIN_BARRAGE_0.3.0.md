# Playtest — Arrow Rain ten-arrow barrage v0.3.0

**Skill:** Reid / Actor 1 — Arrow Rain, Skill ID 163, Slot 3  
**Animation:** `actor_01_skill2`  
**Engine:** RPG Maker MZ 1.8.0  
**Current source status:** Syntax and focused source harnesses passed; actual MZ playtest pending.

## Installation

Replace only these existing project files:

| Plugin position | File | Version |
|---:|---|---:|
| #1 | `CC_Prototype.js` | 0.9.9.92 |
| #9 | `CC_ActorAnimation.js` | 0.9.1.11 |
| #10 | `CC_ArrowProjectile.js` | 0.3.0 |
| #18 | `CC_ActorSkillExecution.js` | 0.4.5 |

Update the native `data/Skills.json` record for Skill ID 163 with the committed repository version / description. Keep plugin positions #1–#18 in their existing order; do not change any Actor skill IDs or slot mappings.

## Release timing and visual trajectory

- [ ] Confirm Reid uses Slot 3 / Skill ID 163 and plays `actor_01_skill2`.
- [ ] Confirm the loaded Actor Animation API advertises Slot 1 release frame 15 and Slot 3 release frames 11 / 12 / 13; update `CC_ActorAnimation.js` and `CC_ArrowProjectile.js` together if the contract is missing.
- [ ] Confirm exactly **3 arrows** launch after animation frame 11 completes its visible duration.
- [ ] Confirm exactly **3 more arrows** launch after frame 12 completes.
- [ ] Confirm exactly **4 more arrows** launch after frame 13 completes.
- [ ] Confirm the total is **10 projectiles**, not 10 projectiles per wave.
- [ ] Confirm each arrow follows an upward-forward arc and descends toward its assigned enemy.
- [ ] Confirm the projectiles remain visually distinct enough to read as a ten-arrow barrage and are not all drawn on one identical path.
- [ ] Confirm the damage does not occur at release; it occurs only on each projectile's impact.

## Target selection and impact

- [ ] With one durable enemy in forward strike range, confirm all ten arrows can be assigned to that enemy and each successful impact deals the configured per-arrow damage.
- [ ] With two or three valid enemies in range, confirm arrows are distributed round-robin across those targets; multiple arrows may hit the same target.
- [ ] Confirm enemies outside Reid's forward strike range are not selected.
- [ ] Confirm each successful arrow impact applies one damage event and one `ARROW RAIN` popup.
- [ ] Confirm a target defeated / deactivated / made invalid before an arrow impacts receives no damage from that arrow and the projectile disappears without retargeting.
- [ ] Confirm an enemy killed by an early arrow causes later projectiles assigned to it to disappear without further damage.
- [ ] Confirm the last enemy being killed by an Arrow Rain projectile uses the existing final-popup-first sequence: the final popup appears before the delayed VICTORY panel.

## Resources, scaling and interruption

- [ ] Confirm Mana cost is **2 once** for the whole barrage.
- [ ] Confirm Slot 3 cooldown is **14 seconds once**, not ten cooldown starts.
- [ ] Confirm Skill Level and ATK passive scaling affect each arrow's configured base damage.
- [ ] Confirm critical hits use Reid's critical context.
- [ ] Confirm Skill Chain multiplier / chain label are preserved on each delayed impact.
- [ ] Interrupt Reid after frame 11: confirm the three already-launched arrows continue, while unreleased frame-12 / frame-13 waves are cancelled.
- [ ] Confirm an Arrow Rain command that fails before activation spends no Mana and starts no cooldown.
- [ ] With an intentionally outdated / missing Actor Animation release-frame contract, confirm Arrow Rain safely uses the legacy immediate AoE fallback instead of spending Mana and waiting for unreleased projectiles.

## Auto Skill

- [ ] In Balanced mode, confirm Arrow Rain can activate against a single in-range boss when Mana and cooldown requirements are met.
- [ ] In Aggressive mode, confirm the existing three-target wave threshold remains.
- [ ] In Balanced mode without a boss, confirm the existing four-target wave threshold remains.

## Regression checks

- [ ] Break Arrow (Skill ID 161 / Slot 1) still releases after frame 15, travels straight, uses its 1.3x skill-only size, and applies one damage popup on impact.
- [ ] Normal Archer basic arrows still release after attack frame 20 and home toward their target.
- [ ] Concentration (Skill ID 162 / Slot 2) remains a self-buff and does not launch projectiles.
- [ ] Other Actors / Classes and other skills do not use Arrow Rain's frame callbacks.
- [ ] Plugin order #1–#18 remains unchanged.
- [ ] Test a full battle with the standard final result screen and verify no projectile or popup remains stuck after leaving the battle.

Report frame offsets, trajectory problems, wrong target assignment, duplicate / missing popups, incorrect per-arrow damage, resource errors, or any regression before treating this candidate as accepted.
