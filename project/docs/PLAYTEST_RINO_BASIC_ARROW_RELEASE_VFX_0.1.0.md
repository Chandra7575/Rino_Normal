# Playtest — Rino basic arrow-release VFX 0.1.0

**Target:** RPG Maker MZ 1.8.0, 1280×720  
**Status:** Source validation passed. MZ visual and Options persistence confirmation pending.

## Install

- [ ] Replace `js/plugins/CC_ArrowProjectile.js`.
- [ ] Replace `js/plugins/CC_BattleVFX.js`.
- [ ] Replace `data/CC_BattleVFXPresets.json`.
- [ ] Keep the existing plugin order: `CC_ArrowProjectile.js` remains #10 and `CC_BattleVFX.js` remains optional #20.
- [ ] Confirm the optional Battle VFX plugin is enabled.

## Options

- [ ] Open Options and confirm `Basic Attack VFX` is present and defaults to ON.
- [ ] Turn it OFF, save / return, reopen Options and confirm it remains OFF.
- [ ] Turn it ON, save / return, reopen Options and confirm it remains ON.
- [ ] With OFF, Rino's normal arrow still launches and deals damage, but no release flash is created.

## Rino basic attack

- [ ] With the option ON, Rino shows one brief flash at the bow when the normal arrow launches.
- [ ] The flash appears at the completed attack frame-20 release, not at attack start or impact.
- [ ] Test enemies on both sides; the flash remains on the bow / target-facing side.
- [ ] Repeated basic attacks produce one flash per successfully launched arrow.
- [ ] No flash appears if no arrow is successfully launched.

## Regression

- [ ] Normal arrow frame-20 release, homing, speed, impact and damage remain unchanged.
- [ ] Break Arrow frame 15 and its existing red charge / cyan release effects are unchanged.
- [ ] Arrow Rain frames 11 / 12 / 13, waves, arcs, wind trails and impacts are unchanged.
- [ ] Concentration and all other skill VFX remain active regardless of Basic Attack VFX setting.
- [ ] Saren and Shizuru do not receive Rino's release flash.
- [ ] Busy Auto Battle with several allies attacking does not show stuck effects, unbounded sprite accumulation or console errors.
- [ ] Battle victory / defeat and scene exit remove any remaining basic-attack flashes.
