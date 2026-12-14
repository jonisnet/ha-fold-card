# Changelog

## 0.0.1-beta.2

- **Card missing after a fresh load.** The card borrowed Lit from Home Assistant's own elements
  and failed when it loaded before them (a direct link, a wall tablet after a restart). Lit is now
  bundled.

## 0.0.1-beta.1

First test release.

- Header with title, icon, subtitle and an optional entity state; arrow left or right.
- Start open or closed with a default plus exceptions per user.
- Remember the last state on each device.
- Open automatically when conditions become true (is, is not, above, below; any or all), and
  optionally fold shut again when they end.
- Accordion groups.
- Card or plain style, and cards inside without their own background, without card-mod.
- Visual editor for everything, including the cards inside (Home Assistant's own card picker
  and editors).
- Reads collapsable-cards configs after only the type is changed.
