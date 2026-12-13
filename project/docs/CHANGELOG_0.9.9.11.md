# Development candidate — v0.9.9.11

**Base:** user-confirmed 0.9.9.10  
**Target:** RPG Maker MZ 1.8.0  
**Resolution:** 1280×720  
**Branch:** `feature/rino-actor1-skills`

> This is a development candidate. Source syntax and integration checks have been run, but this candidate has not yet been Playtested in the user's RPG Maker MZ project. The last user-confirmed MZ checkpoint remains 0.9.9.10.

## Actor mapping

- Database Actor 1 is assigned to the ARCHER battle role for Rino.
- Database Actor 3 is assigned to WARRIOR.
- Knight remains Actor 2; Mage remains Actor 4.
- The Database Bridge is v0.8.10. Verify saved Plugin Manager parameters because existing values may override updated source defaults.

## Three independent Archer skills

Archer now has three real active skill slots with independent cooldowns. The selected slot is carried through targeting, pending activation, the skill-chain wrapper, damage popups, status effects, buff/debuff hooks, and the animation hook.

| Slot | Skill | Mana | Cooldown | Initial effect |
|---|---|---:|---:|---|
| 1 | VOLLEY | 1 | 8s | 26 damage to each in-range enemy |
| 2 | PIERCING SHOT | 1 | 10s | 52 damage to one in-range enemy |
| 3 | ARROW STORM | 2 | 14s | 34 damage to enemies clustered near the primary target |

These are initial candidate values for playtesting and balance adjustment. Arrow Storm currently uses the shared 125px enemy-area check and one-row vertical reach. Archer poison is evaluated against the actual targets of the selected skill.

Auto Skill uses situational selection rather than rotation: Arrow Storm is considered for dense groups, Piercing Shot for low-HP targets or aggressive boss focus, and Volley for multiple in-range enemies. Each selected slot must be off cooldown and have enough mana.

Mage Nova retains the original 0.9.9.10 damage-area geometry. The existing narrower Mage burn/slow eligibility checks are preserved.

Other classes retain their existing slot-1 skill. Their slots 2 and 3 remain unassigned.

## Rino atlas animation

- Replaced the older 72 extracted frame PNGs with the eight 6×5 Rino atlases in `img/actor-animations/actor_01/`.
- Each atlas is 3240×3200, with 540×640 cells.
- The mapping uses the user's requested idle, run, attack, three skill, damage, and death cells. The logical death coordinate 2-8 resolves to zero-based atlas cell 13, which is physical atlas row 3, column 2 in the six-column sheet.
- Skill slot 1 selects `actor_01_skill0.png`; slot 2 selects `actor_01_skill1.png`; slot 3 selects `actor_01_skill2.png`. There is no animation rotation.
- `CC_ActorAnimation.js` is v0.3.0. It retains the v0.2.0 shared center-bottom crop compensation and horizontal flip.

## Performance work

- Only the active action atlas is requested through MZ's ImageManager; no eager loading of all eight sheets is added.
- Alpha bounds are scanned only in the selected 540×640 cell, rather than scanning the whole 3240×3200 atlas.
- Per-cell alpha bounds are cached for the session.
- Repeated animation ticks do not register duplicate load listeners while an atlas is pending.
- When a pending atlas finishes loading, the latest requested pose is applied rather than an outdated captured frame.
- The live Sprite does not reassign its Bitmap on every frame when the active atlas has not changed.

## Preserved core behavior

The candidate is based on the confirmed 0.9.9.10 source and keeps its eight-plugin load order, movement, targeting, collision, reservation, Auto Battle, firing-position, HUD, and character-profile behavior. No changes were intended to the core battlefield tuning.

## Validation

- All nine plugin JavaScript files pass source syntax compilation.
- Source checks verify the Actor 1 / Archer and Actor 3 / Warrior mapping.
- Source checks verify the three Archer skill configurations, separate cooldown slots, queued-slot propagation, Auto Skill choices, and skill-slot argument forwarding through the wrappers.
- Source checks verify the eight atlas assets and removal of the 72 legacy extracted PNGs from the candidate asset directory.
- These are source-level checks, not a live RPG Maker MZ Playtest. Confirm visual animation stability, all three skill effects, cooldown independence, status effects, skill chains, Auto Skill, and performance in the local MZ 1.8.0 project.
