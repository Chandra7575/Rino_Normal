# Changelog — final-hit damage popup on victory v0.7.3

**Date:** 2026-12-21  
**Engine target:** RPG Maker MZ 1.8.0  
**Plugin:** `CC_DamagePopup.js` v0.7.3  
**Branch:** `feature/rpgmaker-class-role-integration`

## Bug

A lethal final hit could apply damage correctly but show no damage popup. This was especially noticeable with Break Arrow when it defeated the last living enemy.

## Root cause

The damage popup is created inside the `damageEnemy` wrapper after the core reduces the enemy's HP. Break Arrow's impact handler then checks the battle result. If that hit defeats the final living enemy, the core calls `showResult("VICTORY", ...)` in the same update.

The previous `CC_DamagePopup.js` result wrapper called `clearDamagePopups()` unconditionally before displaying the result. It therefore deleted the final-hit popup immediately after it was created.

A one-hit kill does not inherently prevent a popup. The missing popup was caused by victory-screen cleanup.

## Fix

- When the result is VICTORY, retain only the newest popup that is still attached, non-transparent, and within its display duration.
- Remove older popup entries to avoid carrying the full damage history onto the result screen.
- Create the victory result panel, then move the damage-popup layer above it.
- Continue updating the retained popup through its normal rise / fade duration while the result screen is active.
- On DEFEAT, preserve the previous behavior and clear stale damage popups.

## Scope

- No change to damage, targeting, hit timing, Mana, cooldowns, projectile movement, or critical / Skill Chain calculations.
- No plugin-order changes.
- Applies to all lethal final hits, including Break Arrow and normal attacks.

## Validation

A focused mock runtime test passed:
- A lethal typed skill hit created a damage popup.
- The final enemy reached 0 HP and triggered VICTORY.
- The newest popup remained attached and visible above the result panel.
- The popup continued updating after victory.
- DEFEAT still cleared stale popups.

Actual RPG Maker MZ 1.8.0 playtesting remains pending.
