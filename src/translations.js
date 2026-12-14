// Editor and card texts. Dutch and English; anything else falls back to English.

export const TRANSLATIONS = {
  en: {
    card_name: "Fold Card",
    card_description:
      "A header that folds a set of cards open and closed, per user and automatically.",
    section_header: "Header",
    section_behaviour: "Opening and closing",
    section_rules: "Open automatically",
    section_look: "Look",
    section_cards: "Cards inside",
    title: "Title",
    icon: "Icon",
    subtitle: "Subtitle",
    secondary_entity: "Show the state of (right side of the header)",
    default_open: "Open by default",
    users_open: "Always start open for",
    users_closed: "Always start closed for",
    users_help: "These exceptions override the default for the chosen users.",
    remember: "Remember the last state on each device",
    remember_help:
      "When on, a device opens the card the way it was left there. This wins over the default and the user exceptions.",
    group: "Accordion group",
    group_help:
      "Cards with the same group name close each other: opening one folds the others shut.",
    rules_help:
      "The card opens by itself when these conditions become true. You can still fold it by hand.",
    rule_entity: "Entity",
    rule_attribute: "Attribute (optional)",
    rule_operator: "Condition",
    rule_state: "Value",
    rule_state_help:
      "For 'is' and 'is not' you can give several values separated by commas.",
    op_is: "is",
    op_is_not: "is not",
    op_above: "is above",
    op_below: "is below",
    add_rule: "Add condition",
    remove_rule: "Remove condition",
    mode: "Open when",
    mode_any: "any condition is true",
    mode_all: "all conditions are true",
    close_when_rules_end:
      "Fold shut again when the conditions are no longer true",
    style: "Style",
    style_card: "Card (background and border)",
    style_plain: "Plain (no background)",
    chevron: "Arrow",
    chevron_right: "Right",
    chevron_left: "Left",
    flat: "Cards inside without their own background and border",
    no_animation: "No fold animation",
    empty: "Add cards in the card editor.",
    toggle: "Fold open or closed",
  },
  nl: {
    card_name: "Fold Card",
    card_description:
      "Een kop die een groep kaarten open- en dichtklapt, per gebruiker en automatisch.",
    section_header: "Kop",
    section_behaviour: "Openen en sluiten",
    section_rules: "Automatisch openen",
    section_look: "Uiterlijk",
    section_cards: "Kaarten erin",
    title: "Titel",
    icon: "Icoon",
    subtitle: "Ondertitel",
    secondary_entity: "Toon de toestand van (rechts in de kop)",
    default_open: "Standaard open",
    users_open: "Altijd open starten voor",
    users_closed: "Altijd dicht starten voor",
    users_help:
      "Deze uitzonderingen gaan voor de standaard, voor de gekozen gebruikers.",
    remember: "Laatste stand per apparaat onthouden",
    remember_help:
      "Aan: een apparaat opent de kaart zoals hij daar is achtergelaten. Dit gaat voor de standaard en de uitzonderingen per gebruiker.",
    group: "Accordeon-groep",
    group_help:
      "Kaarten met dezelfde groepsnaam sluiten elkaar: opent er één, dan klappen de andere dicht.",
    rules_help:
      "De kaart klapt vanzelf open zodra deze voorwaarden waar worden. Met de hand dichtklappen blijft kunnen.",
    rule_entity: "Entiteit",
    rule_attribute: "Attribuut (optioneel)",
    rule_operator: "Voorwaarde",
    rule_state: "Waarde",
    rule_state_help:
      "Bij 'is' en 'is niet' mag je meerdere waarden geven, gescheiden door komma's.",
    op_is: "is",
    op_is_not: "is niet",
    op_above: "is hoger dan",
    op_below: "is lager dan",
    add_rule: "Voorwaarde toevoegen",
    remove_rule: "Voorwaarde verwijderen",
    mode: "Openen als",
    mode_any: "één van de voorwaarden waar is",
    mode_all: "alle voorwaarden waar zijn",
    close_when_rules_end:
      "Weer dichtklappen als de voorwaarden niet meer waar zijn",
    style: "Stijl",
    style_card: "Kaart (achtergrond en rand)",
    style_plain: "Kaal (geen achtergrond)",
    chevron: "Pijltje",
    chevron_right: "Rechts",
    chevron_left: "Links",
    flat: "Kaarten erin zonder eigen achtergrond en rand",
    no_animation: "Geen klap-animatie",
    empty: "Voeg kaarten toe in de kaarteditor.",
    toggle: "Open- of dichtklappen",
  },
};

export function translator(hass) {
  const lang = (hass?.locale?.language || hass?.language || "en").split("-")[0];
  const table = TRANSLATIONS[lang] || TRANSLATIONS.en;
  return (key) => table[key] ?? TRANSLATIONS.en[key] ?? key;
}
