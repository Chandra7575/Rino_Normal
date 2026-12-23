# Skill effect spritesheets

## fire_slash.png

- Native path: `img/skill-effects/fire_slash.png`
- Source file: 3072×1536 PNG with palette transparency.
- Grid: 6 columns × 3 rows.
- Cell size: 512×512 pixels.
- Frame count: 18, indexed left-to-right across each row, then top-to-bottom.
- Current consumer: `CC_BattleVFX.js` v0.4.1 through the `spriteSheet` component asset ID `fire_slash`.
- User-approved Fire Slash baseline: scale 0.80×0.50, offset +100px / −60px, rotation +15°, opacity 100%, duration 30 ticks (18 frames).

The shared VFX engine preloads this Bitmap once and reuses it for each active effect. It crops the current 512×512 cell with RPG Maker MZ's `Sprite.setFrame`; concurrent skill effects share the loaded image while keeping independent playback counters.

For deployment, copy the complete `skill-effects` folder into the deployed project's `img/` directory. Do not place this image in `img/actor-animations/` or `img/projectiles/`.
