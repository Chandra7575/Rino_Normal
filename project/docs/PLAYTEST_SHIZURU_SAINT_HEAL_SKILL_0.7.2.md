# Playtest — Shizuru Saint Heal receiver opacity refinement 0.7.2

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Preset-only source candidate; actual in-engine visual and movement testing is required.

## Install

- [ ] Replace `data/CC_BattleVFXPresets.json` with the matching branch version.
- [ ] Keep the existing `js/plugins/CC_BattleVFX.js` v0.8.27 enabled at optional plugin #20.
- [ ] Keep plugin positions, Skill 169, Actor 3 Slot 1 and targeting unchanged.
- [ ] Restart RPG Maker MZ after copying the preset.

## Receiver — second opacity reduction

- [ ] Five falling streaks remain visible but are noticeably softer (0.52 opacity).
- [ ] The chest halo is further subdued (0.42 opacity).
- [ ] The central pulse remains readable without washing out the recipient (0.48 opacity).
- [ ] Eight sparkles are subdued (0.45 opacity).
- [ ] Receiver placement remains at offsetY -38px, 38px lower than v0.8.26.
- [ ] Five streaks still converge tightly; no missing or detached particles.
- [ ] Effect remains 84 ticks and fades cleanly.

## Movement and cleanup

- [ ] Stationary recipient: lower convergence remains visually aligned.
- [ ] Walking / pursuit / attack / facing change: all receiver elements follow the live art-ground point.
- [ ] Auto Battle repositioning: no detached effects remain at old coordinates.
- [ ] Defeat, interruption and scene termination clean up all receiver visuals.

## Caster-side preservation

- [ ] Shizuru's casting motes retain the v0.8.27 appearance and brightness.
- [ ] Emitter still runs after completed `skill0` frame 11 through frame 25.
- [ ] Caster particles are not affected by receiver opacity values.

## Gameplay / regression

- [ ] Saint Heal still selects the living deployed ally with the lowest HP percentage.
- [ ] Queue re-evaluation remains unchanged.
- [ ] Saint Heal remains visual-only; recipient HP does not change.
- [ ] Mana, cooldown, skill timing and other presets remain unchanged.

## Result

- [ ] Further opacity reduction PASS.
- [ ] Receiver placement unchanged PASS.
- [ ] Moving-recipient anchoring PASS.
- [ ] Caster particles unchanged PASS.
- [ ] Cleanup / regression PASS.

**Acceptance boundary:** do not mark this revision visually accepted until tested in RPG Maker MZ 1.8.0, including a moving recipient.
