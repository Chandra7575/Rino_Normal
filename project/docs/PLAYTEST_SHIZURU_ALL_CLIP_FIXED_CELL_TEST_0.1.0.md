# Playtest — Shizuru all-clip fixed-cell renderer test 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Build:** `CC_ActorAnimation.js` v0.9.1.16  
**Status:** Awaiting in-engine results.

## Install

- [ ] Replace only `js/plugins/CC_ActorAnimation.js` with v0.9.1.16.
- [ ] Keep `data/CC_AnimationProfiles.json` unchanged.
- [ ] Keep plugin order and Plugin Manager parameters unchanged.
- [ ] Do not modify any `actor_03_*.png` source sheet.

## Animation checks

For each clip, check whether Shizuru's torso / waist remains registered around the same visual pivot while the pose changes. Also check that the intended pose is not clipped, shrunk, enlarged, or displaced.

- [ ] Idle — remains stable (regression check for the confirmed fix).
- [ ] Walk / Run — no horizontal body slide or unwanted ground movement.
- [ ] Basic attack — no alignment jump; strike pose stays correctly placed.
- [ ] Skill 1 — no crop / anchor jump through the full sequence.
- [ ] Skill 2 — no crop / anchor jump through the full sequence.
- [ ] Skill 3 — specifically check the wider 965px-cell sheet for horizontal offset or scale mismatch.
- [ ] Damage reaction — character stays on the intended battlefield pivot.
- [ ] Death — the fall / final pose stays correctly registered.
- [ ] Victory / result — no sudden position or scale change.

## Transition checks

- [ ] Idle → Walk / Run → Idle.
- [ ] Idle → Basic attack → Idle.
- [ ] Idle → each Skill → Idle.
- [ ] Walk / Run → Damage reaction → Idle.
- [ ] Death transition and final fade.
- [ ] Victory / result transition.

## Gameplay and regression

- [ ] Shizuru's basic-attack damage and popup still occur on attack frame 14.
- [ ] Shizuru movement, facing, targeting, hit reactions and projectiles remain functional.
- [ ] Rino animation remains unchanged.
- [ ] Saren animation remains unchanged.
- [ ] No console errors, missing sheets, or atlas-loading failures.

## Result

For each non-idle clip, record one of:
- **Better / stable:** fixed-cell rendering removes visible shifting and the pose remains correctly placed.
- **No difference:** the original compact renderer may be preferable for this clip.
- **Worse:** restore that clip to compact/cropped rendering.

Notes / affected clip and frame:

