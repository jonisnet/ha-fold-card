# Fold Card

[![Version](https://img.shields.io/github/v/release/jonisnet/ha-fold-card?include_prereleases&style=flat-square&label=version&cacheSeconds=86400)](https://github.com/jonisnet/ha-fold-card/releases)
[![Marketplace](https://img.shields.io/badge/Marketplace-custom_repository-orange?style=flat-square)](https://www.home-assistant.io/integrations/marketplace/)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](https://github.com/jonisnet/ha-fold-card/blob/main/LICENSE)
[![HA](https://img.shields.io/badge/Home%20Assistant-2025.4%2B-41bdf5?style=flat-square)](https://www.home-assistant.io)
[![Downloads](https://img.shields.io/github/downloads/jonisnet/ha-fold-card/total?style=flat-square&label=downloads&cacheSeconds=86400)](https://github.com/jonisnet/ha-fold-card/releases)
[![Validate](https://img.shields.io/github/actions/workflow/status/jonisnet/ha-fold-card/validate.yml?style=flat-square&label=validate)](https://github.com/jonisnet/ha-fold-card/actions/workflows/validate.yml)
[![Sponsor](https://img.shields.io/badge/sponsor-ea4aaa?style=flat-square&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/jonisnet)
[![Buy Me A Coffee](https://img.shields.io/badge/buy_me_a_coffee-FFDD00?style=flat-square&logo=buymeacoffee&logoColor=black)](https://www.buymeacoffee.com/jonisnet)

A Home Assistant card with a header that folds a set of cards open and closed — set up entirely
in the visual editor, including the cards inside it.

- **Open or closed per user.** One card, with a default and exceptions per user. No more copies of
  the same block with different visibility just to start it open for one person and closed for
  another.
- **Remembers the last state** on each device, if you want it to.
- **Opens by itself** when a condition becomes true — someone leaves home, the washing machine
  is done, the temperature goes above a value — and can fold shut again afterwards.
- **Accordion groups:** opening one card folds the others in the same group shut.
- **No card-mod needed** for the usual looks: card or plain style, arrow left or right, and cards
  inside without their own background and border.
- **A real visual editor.** The header, the behaviour, the conditions and the cards inside are all
  edited with Home Assistant's own controls, including its card picker and card editors.

## Installation

Home Assistant 2026.11 and newer have HACS built in as the **Marketplace**.

[![Open in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=jonisnet&repository=ha-fold-card&category=plugin)

1. Click the button above, or go to **Settings → Marketplace → Add from link** and enter
   `https://github.com/jonisnet/ha-fold-card`.
2. Install **Fold Card** and reload the browser.
3. Add the card with **+ Add card → Fold Card**.

On Home Assistant before 2026.11, add the same address to HACS as a **Dashboard** custom
repository instead.

### Manual

Download `fold-card.js` from the [latest release](https://github.com/jonisnet/ha-fold-card/releases),
put it in `/config/www/` and add `/local/fold-card.js` as a JavaScript module under
**Settings → Dashboards → ⋮ → Resources**.

## Configuration

Everything below can be set in the visual editor. In YAML:

```yaml
type: custom:fold-card
title: Household
icon: mdi:home
default_open: false
users_open: # user IDs that always start with the card open
  - 0123456789abcdef0123456789abcdef
remember: true
group: overview
open_when:
  - entity: sensor.washing_machine
    state: finished
close_when_rules_end: true
cards:
  - type: tile
    entity: todo.shopping_list
```

| Option                 | Default | Meaning                                                                                         |
| ---------------------- | ------- | ----------------------------------------------------------------------------------------------- |
| `title`                |         | Header text.                                                                                    |
| `icon`                 |         | Header icon.                                                                                    |
| `subtitle`             |         | Small text under the title.                                                                     |
| `secondary_entity`     |         | Shows this entity's state on the right of the header.                                           |
| `default_open`         | `false` | Whether the card starts open.                                                                   |
| `users_open`           | `[]`    | Users for whom the card always starts open.                                                     |
| `users_closed`         | `[]`    | Users for whom the card always starts closed.                                                   |
| `remember`             | `false` | Remember the last state on each device. Wins over the default and the user exceptions.          |
| `storage_key`          |         | Optional name to remember the state under; by default the page path and title are used.         |
| `group`                |         | Accordion group: opening a card closes the others with the same group name on the page.         |
| `open_when`            | `[]`    | Conditions that open the card: `entity`, optional `attribute`, `operator`, `state` (see below). |
| `open_when_mode`       | `any`   | `any`: one condition is enough; `all`: every condition must be true.                            |
| `close_when_rules_end` | `false` | Fold shut again when the conditions stop being true.                                            |
| `style`                | `card`  | `card` (background and border) or `plain`.                                                      |
| `chevron`              | `right` | Arrow on the `right` or `left`.                                                                 |
| `flat`                 | `false` | Cards inside without their own background and border.                                           |
| `no_animation`         | `false` | Open and close without the fold animation.                                                      |
| `cards`                | `[]`    | The cards inside.                                                                               |

`operator` is `is` (the default), `is_not`, `above` or `below`. For `is` and `is_not`, `state` may
list several values separated by commas, for example `not_home, unknown`. A condition on an entity
that does not exist is never true.

The start state is decided in this order: a remembered state (with `remember`), then
`users_closed`, then `users_open`, then `default_open`. A condition that becomes true opens the
card on top of that; you can always fold it by hand.

### Coming from collapsable-cards

Change `type: custom:collapsable-cards` to `type: custom:fold-card`. `title`, `defaultOpen` and
`cards` are read as they are; `buttonStyle` is ignored. If you used card-mod only to give the
block a card background, you can drop it — that is the default `card` style.

## License

MIT
