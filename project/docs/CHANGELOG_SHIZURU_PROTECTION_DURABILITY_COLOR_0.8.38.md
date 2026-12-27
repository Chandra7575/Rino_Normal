# Changelog — Protection shield durability color (v0.8.38)

**Date:** 2026-12-28  
**Target:** RPG Maker MZ 1.8.0  
**Plugin:** optional #20 `CC_BattleVFX.js`

## Goal

Make the remaining capacity of Shizuru's Protection barrier readable during combat without introducing a shield bar or changing the shield's transparency.

## Change

- Read the live `amount` and `maxAmount` from the exact barrier object that owns each persistent Protection shell.
- Apply a PIXI `ColorMatrixFilter` to the existing shell sprite. The shell's golden color identity is retained; saturation and brightness decrease linearly as the barrier loses capacity.
- At full capacity, saturation / brightness remain at 100% / 100%. Near depletion, they approach 34% / 76%.
- Update the filter only when the remaining-capacity ratio changes; each shell owns and releases its own filter.
- The shell's alpha, spawn fade, dismissal fade, scale, position, foot ring, motes and animation timing remain unchanged. Alpha is not used as the durability meter.
- The existing fade still handles a depleted, expired or replaced barrier. No shield-break animation or debuff-removal VFX is introduced.

## Scope kept unchanged

- Only `project/js/plugins/CC_BattleVFX.js` changes at runtime.
- `CC_Prototype.js`, barrier damage / expiry logic, `CC_BattleVFXPresets.json`, skill definitions, animation profiles, other plugins, assets and plugin order are unchanged.
- Protection potency, duration, Mana, cooldown, target selection and physical-only absorption are unchanged.

## Validation

- JavaScript source syntax: PASS.
- Focused source assertions: PASS (version, live current/max ratio, saturation / brightness mapping, active-barrier gating, filter cleanup, and unchanged alpha path).
- PixiJS 5.3 ColorMatrixFilter API supports per-sprite saturation and brightness adjustments; see the [PixiJS v5.3.3 ColorMatrixFilter reference](https://pixijs.download/v5.3.3/docs/PIXI.filters.ColorMatrixFilter.html).
- RPG Maker MZ 1.8.0 visual smoke test: PASS — the user confirmed on 2026-12-28 that the shield durability color behavior works as intended. Extended expiry / refresh / multi-shield / cleanup regression remains open; see [the v0.8.38 playtest checklist](PLAYTEST_SHIZURU_PROTECTION_DURABILITY_COLOR_0.8.38.md).
