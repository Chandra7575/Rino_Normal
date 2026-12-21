# Mana Developer-Console Test Shortcut — 2026-12-22

## Confirmed command

During an active RPG Maker MZ prototype battle, run this in the developer console:

```js
SceneManager._scene.gainMana(8);
```

This fills the universal battle Mana pool up to its maximum of 8. A smaller amount can be added by changing the argument, for example:

```js
SceneManager._scene.gainMana(4);
```

The existing `gainMana` method respects the pool cap and refreshes the battle status / skill UI.

## Validation

- **User confirmation:** PASS — the user tested the developer-console command during battle and confirmed that it works on 2026-12-22.
- **Event compatibility:** The same call can also be placed in an Event → Script command.
- **Gameplay changes:** None. This is a testing convenience only; normal Mana gain, Mana cap, Skill costs, and cooldown behavior are unchanged.

