# Changelog — 0.9.6.5

## Manual / Auto basic-attack cadence parity

- Fixed manual melee focus orders attacking much faster than Auto Battle.
- Removed the per-frame 0.14-second attack-timer clamp from manual pursuit.
- Removed the one-time 0.12-second cooldown reduction when assigning a focus target.
- Manual targeting still controls target selection and pursuit; it does not change basic-attack speed or damage.
- Auto Battle and manual focus now use the same player.interval cadence through updatePlayerAttacks().
- DatabaseBridge remains v0.8.8. Plugin load order unchanged.

Update from 0.9.6.4: replace only CC_Prototype.js.
