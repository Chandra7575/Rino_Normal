# Playtest confirmation — CC_ActorAnimation.js v0.9.1.7

**Date:** 2026-12-18  
**Branch:** `checkpoint/0.9.9.35`  
**Implementation commit:** `6570fad6c6811b51556ea5b95a20bc876184a558`  
**Engine:** RPG Maker MZ 1.8.0  
**Resolution baseline:** 1280×720  
**Result:** User-confirmed.

## Changes installed

- Saren / WARRIOR target-side attack artwork advance: 18px during her normal attack.
- Saren / WARRIOR normal-attack hit frame: 12 (one-based).
- Actual HP damage and the existing DamagePopup number are produced on the same update in which frame 12 becomes active.
- No core combat plug-in, atlas PNG, or load-order change.

## User confirmation

After installing v0.9.1.7, the user confirmed: **“yes that works!”**

This confirms the two requested behaviors:

1. Saren's sword now visually reaches the enemy.
2. Her damage popup appears on the 12th attacking frame.

## Scope

The confirmation covers the reported visual reach and frame-12 hit / popup timing in the user's actual MZ 1.8.0 project. It is not a full regression certification for all profiles, skills, enemies, platforms, or extended battle scenarios.

## Source validation already completed

- JavaScript syntax parse passed.
- Manifest JSON parse and Saren setting checks passed.
- Frame 12 / zero-based index mapping was checked.
- Target-side visual offset sign was checked.
- Interruption / invalid-target guards were included.
- Exact v0.9.1.6 animation source and pre-v0.9.1.7 profile backups were committed.

## Investigation record

See `docs/BUG_NOTE_SAREN_ATTACK_REACH_AND_FRAME12_DAMAGE.md` for the complete start-to-finish investigation, source call path, implementation details, validation, and the reusable workflow for future animation / hit-timing problems.
