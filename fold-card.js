/* Fold Card v0.0.1-beta.1 */
(() => {
  // src/helpers.js
  var STORAGE_PREFIX = "fold-card:";
  var OPERATORS = ["is", "is_not", "above", "below"];
  var BOOLEAN_FLAGS = [
    "remember",
    "flat",
    "close_when_rules_end",
    "no_animation"
  ];
  function normalizeConfig(config) {
    if (!config || typeof config !== "object") {
      throw new Error("Fold Card: invalid configuration");
    }
    const out = { ...config };
    if (out.default_open === void 0 && out.defaultOpen !== void 0) {
      out.default_open = out.defaultOpen === true || out.defaultOpen === "true";
    }
    delete out.defaultOpen;
    delete out.buttonStyle;
    out.cards = Array.isArray(out.cards) ? out.cards : [];
    out.default_open = out.default_open === true;
    out.users_open = toList(out.users_open);
    out.users_closed = toList(out.users_closed);
    out.open_when = Array.isArray(out.open_when) ? out.open_when.filter((rule) => rule && typeof rule === "object") : [];
    out.open_when_mode = out.open_when_mode === "all" ? "all" : "any";
    out.style = out.style === "plain" ? "plain" : "card";
    out.chevron = out.chevron === "left" ? "left" : "right";
    return out;
  }
  function toList(value) {
    if (Array.isArray(value))
      return value.filter((v) => typeof v === "string" && v);
    if (typeof value === "string" && value) return [value];
    return [];
  }
  function initialOpen(config, userId, remembered) {
    if (config.remember && typeof remembered === "boolean") return remembered;
    if (userId && config.users_closed.includes(userId)) return false;
    if (userId && config.users_open.includes(userId)) return true;
    return config.default_open;
  }
  function ruleMatches(rule, states) {
    const entity = states?.[rule.entity];
    if (!rule.entity || !entity) return false;
    const actual = rule.attribute ? entity.attributes?.[rule.attribute] : entity.state;
    if (actual === void 0 || actual === null) return false;
    const operator = OPERATORS.includes(rule.operator) ? rule.operator : "is";
    const wanted = rule.state === void 0 || rule.state === null ? "" : String(rule.state);
    if (operator === "above" || operator === "below") {
      const a = Number(actual);
      const b = Number(wanted);
      if (Number.isNaN(a) || Number.isNaN(b) || wanted === "") return false;
      return operator === "above" ? a > b : a < b;
    }
    const options = wanted.split(",").map((s) => s.trim()).filter((s) => s !== "");
    const hit = options.includes(String(actual));
    return operator === "is" ? hit : !hit;
  }
  function rulesOpen(config, states) {
    const rules = config.open_when.filter((r) => r.entity);
    if (!rules.length) return null;
    return config.open_when_mode === "all" ? rules.every((r) => ruleMatches(r, states)) : rules.some((r) => ruleMatches(r, states));
  }
  function watchedEntities(config) {
    const set = new Set(config.open_when.map((r) => r.entity).filter(Boolean));
    if (config.secondary_entity) set.add(config.secondary_entity);
    return [...set];
  }
  function storageKey(config, path) {
    if (config.storage_key) return STORAGE_PREFIX + String(config.storage_key);
    const base = config.title || config.icon || "fold";
    return STORAGE_PREFIX + (path || "") + "|" + base;
  }
  function readRemembered(storage, key) {
    try {
      const raw = storage?.getItem(key);
      if (raw === "1") return true;
      if (raw === "0") return false;
    } catch {
    }
    return null;
  }
  function writeRemembered(storage, key, open) {
    try {
      storage?.setItem(key, open ? "1" : "0");
    } catch {
    }
  }
  function stubConfig() {
    return {
      type: "custom:fold-card",
      title: "Fold Card",
      icon: "mdi:folder-outline",
      default_open: true,
      cards: []
    };
  }
  function cleanConfig(config) {
    const out = {};
    for (const [key, value] of Object.entries(config)) {
      if (value === void 0 || value === null || value === "") continue;
      if (Array.isArray(value) && !value.length && key !== "cards") continue;
      if (key === "open_when_mode" && value === "any") continue;
      if (key === "style" && value === "card") continue;
      if (key === "chevron" && value === "right") continue;
      if (key === "default_open" && value === false) continue;
      if (BOOLEAN_FLAGS.includes(key) && value === false) continue;
      out[key] = value;
    }
    return out;
  }

  // src/translations.js
  var TRANSLATIONS = {
    en: {
      card_name: "Fold Card",
      card_description: "A header that folds a set of cards open and closed, per user and automatically.",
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
      remember_help: "When on, a device opens the card the way it was left there. This wins over the default and the user exceptions.",
      group: "Accordion group",
      group_help: "Cards with the same group name close each other: opening one folds the others shut.",
      rules_help: "The card opens by itself when these conditions become true. You can still fold it by hand.",
      rule_entity: "Entity",
      rule_attribute: "Attribute (optional)",
      rule_operator: "Condition",
      rule_state: "Value",
      rule_state_help: "For 'is' and 'is not' you can give several values separated by commas.",
      op_is: "is",
      op_is_not: "is not",
      op_above: "is above",
      op_below: "is below",
      add_rule: "Add condition",
      remove_rule: "Remove condition",
      mode: "Open when",
      mode_any: "any condition is true",
      mode_all: "all conditions are true",
      close_when_rules_end: "Fold shut again when the conditions are no longer true",
      style: "Style",
      style_card: "Card (background and border)",
      style_plain: "Plain (no background)",
      chevron: "Arrow",
      chevron_right: "Right",
      chevron_left: "Left",
      flat: "Cards inside without their own background and border",
      no_animation: "No fold animation",
      empty: "Add cards in the card editor.",
      toggle: "Fold open or closed"
    },
    nl: {
      card_name: "Fold Card",
      card_description: "Een kop die een groep kaarten open- en dichtklapt, per gebruiker en automatisch.",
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
      users_help: "Deze uitzonderingen gaan voor de standaard, voor de gekozen gebruikers.",
      remember: "Laatste stand per apparaat onthouden",
      remember_help: "Aan: een apparaat opent de kaart zoals hij daar is achtergelaten. Dit gaat voor de standaard en de uitzonderingen per gebruiker.",
      group: "Accordeon-groep",
      group_help: "Kaarten met dezelfde groepsnaam sluiten elkaar: opent er \xE9\xE9n, dan klappen de andere dicht.",
      rules_help: "De kaart klapt vanzelf open zodra deze voorwaarden waar worden. Met de hand dichtklappen blijft kunnen.",
      rule_entity: "Entiteit",
      rule_attribute: "Attribuut (optioneel)",
      rule_operator: "Voorwaarde",
      rule_state: "Waarde",
      rule_state_help: "Bij 'is' en 'is niet' mag je meerdere waarden geven, gescheiden door komma's.",
      op_is: "is",
      op_is_not: "is niet",
      op_above: "is hoger dan",
      op_below: "is lager dan",
      add_rule: "Voorwaarde toevoegen",
      remove_rule: "Voorwaarde verwijderen",
      mode: "Openen als",
      mode_any: "\xE9\xE9n van de voorwaarden waar is",
      mode_all: "alle voorwaarden waar zijn",
      close_when_rules_end: "Weer dichtklappen als de voorwaarden niet meer waar zijn",
      style: "Stijl",
      style_card: "Kaart (achtergrond en rand)",
      style_plain: "Kaal (geen achtergrond)",
      chevron: "Pijltje",
      chevron_right: "Rechts",
      chevron_left: "Links",
      flat: "Kaarten erin zonder eigen achtergrond en rand",
      no_animation: "Geen klap-animatie",
      empty: "Voeg kaarten toe in de kaarteditor.",
      toggle: "Open- of dichtklappen"
    }
  };
  function translator(hass) {
    const lang = (hass?.locale?.language || hass?.language || "en").split("-")[0];
    const table = TRANSLATIONS[lang] || TRANSLATIONS.en;
    return (key) => table[key] ?? TRANSLATIONS.en[key] ?? key;
  }

  // src/fold-card.js
  var VERSION = true ? "0.0.1-beta.1" : "dev";
  var OPENED_EVENT = "fold-card-opened";
  var getLit = () => {
    const base = customElements.get("hui-masonry-view") || customElements.get("ha-panel-lovelace") || customElements.get("ha-app");
    const LitElement2 = base ? Object.getPrototypeOf(base) : window.LitElement;
    return {
      LitElement: LitElement2,
      html: LitElement2?.prototype?.html || window.html,
      css: LitElement2?.prototype?.css || window.css
    };
  };
  var { LitElement, html, css } = getLit();
  var nothing = "";
  var fireEvent = (node, type, detail) => {
    node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  };
  var FoldCard = class extends LitElement {
    static properties = {
      hass: { attribute: false },
      preview: { type: Boolean },
      _open: { state: true },
      _settled: { state: true }
    };
    static getConfigElement() {
      return document.createElement("fold-card-editor");
    }
    static getStubConfig() {
      return stubConfig();
    }
    constructor() {
      super();
      this._open = void 0;
      this._settled = false;
      this._cards = [];
      this._built = false;
      this._ruleState = void 0;
      this._watchSignature = "";
      this._onOtherOpened = (event) => {
        const group = this._config?.group;
        if (!group || event.detail?.source === this) return;
        if (event.detail?.group === group && this._open) this._setOpen(false, { user: false });
      };
    }
    setConfig(config) {
      this._config = normalizeConfig(config);
      this._cards = [];
      this._built = false;
      this._open = void 0;
      this._ruleState = void 0;
      this._watchSignature = "";
      this.requestUpdate();
    }
    connectedCallback() {
      super.connectedCallback();
      window.addEventListener(OPENED_EVENT, this._onOtherOpened);
    }
    disconnectedCallback() {
      window.removeEventListener(OPENED_EVENT, this._onOtherOpened);
      super.disconnectedCallback();
    }
    get _key() {
      return storageKey(this._config, window.location?.pathname);
    }
    willUpdate(changed) {
      if (!this._config || !this.hass) return;
      if (this._open === void 0) {
        const remembered = this._config.remember ? readRemembered(localStorage, this._key) : null;
        this._open = initialOpen(this._config, this.hass.user?.id, remembered);
        this._settled = this._open;
      }
      if (changed.has("hass")) {
        this._evaluateRules();
        for (const card of this._cards) card.hass = this.hass;
      }
      if (changed.has("preview")) {
        for (const card of this._cards) card.preview = this.preview;
      }
      if (this._open && !this._built) this._buildCards();
    }
    _evaluateRules() {
      const watched = watchedEntities(this._config);
      if (!watched.length) return;
      const signature = watched.map((id) => {
        const s = this.hass.states[id];
        return s ? `${s.state}|${JSON.stringify(s.attributes)}` : "-";
      }).join("\xA7");
      if (signature === this._watchSignature) return;
      this._watchSignature = signature;
      const result = rulesOpen(this._config, this.hass.states);
      if (result === null) return;
      const previous = this._ruleState;
      this._ruleState = result;
      if (result === previous) return;
      if (result) this._setOpen(true, { user: false });
      else if (previous === true && this._config.close_when_rules_end) {
        this._setOpen(false, { user: false });
      }
    }
    _buildCards() {
      this._built = true;
      const make = (config) => {
        let element;
        if (customElements.get("hui-card")) {
          element = document.createElement("hui-card");
          element.hass = this.hass;
          element.preview = this.preview;
          element.config = config;
          element.load?.();
        } else {
          element = document.createElement("div");
          window.loadCardHelpers?.().then((helpers) => {
            const card = helpers.createCardElement(config);
            card.hass = this.hass;
            element.replaceWith(card);
            const i = this._cards.indexOf(element);
            if (i >= 0) this._cards[i] = card;
          });
        }
        return element;
      };
      this._cards = this._config.cards.map(make);
    }
    _setOpen(open, { user }) {
      if (open === this._open) return;
      this._open = open;
      this._settled = false;
      if (this._config.no_animation) this._settled = open;
      if (user && this._config.remember) writeRemembered(localStorage, this._key, open);
      if (open && this._config.group) {
        window.dispatchEvent(
          new CustomEvent(OPENED_EVENT, { detail: { group: this._config.group, source: this } })
        );
      }
      fireEvent(this, "iron-resize");
    }
    _toggle(event) {
      event?.stopPropagation();
      this._setOpen(!this._open, { user: true });
    }
    _keydown(event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this._toggle(event);
      }
    }
    _transitionEnd(event) {
      if (event.target !== event.currentTarget) return;
      this._settled = this._open;
    }
    getCardSize() {
      if (!this._config) return 1;
      return this._open ? 1 + Math.max(1, this._config.cards.length) * 2 : 1;
    }
    getGridOptions() {
      return { columns: 12, min_columns: 3, rows: "auto" };
    }
    _secondary() {
      const id = this._config.secondary_entity;
      const stateObj = id ? this.hass?.states[id] : void 0;
      if (!stateObj) return nothing;
      const text = this.hass.formatEntityState ? this.hass.formatEntityState(stateObj) : stateObj.state;
      return html`<span class="secondary">${text}</span>`;
    }
    render() {
      if (!this._config) return nothing;
      const t = translator(this.hass);
      const c = this._config;
      const open = Boolean(this._open);
      const chevron = html`<ha-icon
      class="chevron ${open ? "up" : ""}"
      icon="mdi:chevron-down"
    ></ha-icon>`;
      const classes = [
        "body",
        open ? "open" : "",
        this._settled && open ? "settled" : "",
        c.no_animation ? "instant" : ""
      ].join(" ");
      return html`
      <ha-card class="${c.style} ${c.flat ? "flat" : ""}">
        <div
          class="header"
          role="button"
          tabindex="0"
          aria-expanded=${open ? "true" : "false"}
          title=${t("toggle")}
          @click=${this._toggle}
          @keydown=${this._keydown}
        >
          ${c.chevron === "left" ? chevron : nothing}
          ${c.icon ? html`<ha-icon class="icon" .icon=${c.icon}></ha-icon>` : nothing}
          <div class="titles">
            ${c.title ? html`<div class="title">${c.title}</div>` : nothing}
            ${c.subtitle ? html`<div class="subtitle">${c.subtitle}</div>` : nothing}
          </div>
          ${this._secondary()} ${c.chevron === "right" ? chevron : nothing}
        </div>
        <div class=${classes} @transitionend=${this._transitionEnd}>
          <div class="inner">
            <div class="cards">
              ${this._built ? this._cards : nothing}
              ${this._built && !this._cards.length && this.preview ? html`<div class="empty">${t("empty")}</div>` : nothing}
            </div>
          </div>
        </div>
      </ha-card>
    `;
    }
    static styles = css`
    :host {
      display: block;
    }
    ha-card {
      overflow: hidden;
    }
    ha-card.plain {
      background: none;
      border: none;
      box-shadow: none;
    }
    .header {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 48px;
      padding: 0 12px;
      cursor: pointer;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
      border-radius: var(--ha-card-border-radius, 12px);
      outline: none;
    }
    .header:focus-visible {
      box-shadow: inset 0 0 0 2px var(--primary-color);
    }
    ha-card.plain .header {
      padding: 0 4px;
    }
    .icon {
      color: var(--state-icon-color, var(--paper-item-icon-color));
      flex: none;
    }
    .titles {
      flex: 1;
      min-width: 0;
    }
    .title {
      font-size: var(--ha-font-size-l, 16px);
      font-weight: var(--ha-font-weight-medium, 500);
      color: var(--primary-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .subtitle,
    .secondary {
      font-size: var(--ha-font-size-s, 12px);
      color: var(--secondary-text-color);
    }
    .secondary {
      flex: none;
      font-size: var(--ha-font-size-m, 14px);
    }
    .chevron {
      flex: none;
      color: var(--secondary-text-color);
      transition: transform 0.25s ease;
    }
    .chevron.up {
      transform: rotate(180deg);
    }
    .body {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows 0.25s ease;
    }
    .body.open {
      grid-template-rows: 1fr;
    }
    .body.instant,
    .body.instant + .chevron {
      transition: none;
    }
    .inner {
      min-height: 0;
      overflow: hidden;
    }
    .body.settled .inner {
      overflow: visible;
    }
    .body:not(.open) .inner {
      visibility: hidden;
      transition: visibility 0s 0.25s;
    }
    .cards {
      display: flex;
      flex-direction: column;
      gap: var(--fold-card-gap, 8px);
      padding: 0 var(--fold-card-padding, 12px) var(--fold-card-padding, 12px);
    }
    ha-card.plain .cards {
      padding: 0 0 4px;
    }
    .flat .cards {
      --ha-card-background: transparent;
      --card-background-color: transparent;
      --ha-card-border-width: 0;
      --ha-card-box-shadow: none;
    }
    .empty {
      color: var(--secondary-text-color);
      font-size: 14px;
      padding: 8px 0;
    }
  `;
  };
  var FoldCardEditor = class extends LitElement {
    static properties = {
      hass: { attribute: false },
      lovelace: { attribute: false },
      _config: { state: true },
      _users: { state: true },
      _stack: { state: true }
    };
    constructor() {
      super();
      this._users = null;
      this._stack = null;
      this._stackPending = false;
    }
    setConfig(config) {
      this._config = normalizeConfig(config);
      if (this._stack && !this._ownStackChange) {
        this._stack.setConfig({ type: "vertical-stack", cards: this._config.cards });
      }
      this._ownStackChange = false;
    }
    willUpdate(changed) {
      if (changed.has("hass") && this.hass) {
        if (this._users === null) this._loadUsers();
        if (this._stack) this._stack.hass = this.hass;
      }
      if (changed.has("lovelace") && this._stack) this._stack.lovelace = this.lovelace;
      if (!this._stack && !this._stackPending && this.hass && this._config) this._loadStack();
    }
    async _loadUsers() {
      this._users = [];
      try {
        const users = await this.hass.callWS({ type: "config/auth/list" });
        this._users = users.filter((u) => !u.system_generated && u.is_active !== false).map((u) => ({ value: u.id, label: u.name || u.username || u.id })).sort((a, b) => a.label.localeCompare(b.label));
      } catch {
        this._users = [];
      }
    }
    async _loadStack() {
      this._stackPending = true;
      let cls = customElements.get("hui-vertical-stack-card");
      if (!cls && window.loadCardHelpers) {
        const helpers = await window.loadCardHelpers();
        helpers.createCardElement({ type: "vertical-stack", cards: [] });
        await customElements.whenDefined("hui-vertical-stack-card");
        cls = customElements.get("hui-vertical-stack-card");
      }
      if (!cls?.getConfigElement) return;
      const editor = await cls.getConfigElement();
      editor.hass = this.hass;
      editor.lovelace = this.lovelace;
      editor.setConfig({ type: "vertical-stack", cards: this._config.cards });
      editor.addEventListener("config-changed", (event) => {
        event.stopPropagation();
        const cards = event.detail?.config?.cards ?? [];
        this._ownStackChange = true;
        this._emit({ ...this._config, cards });
      });
      this._stack = editor;
      await editor.updateComplete;
      if (editor.shadowRoot && !editor.shadowRoot.querySelector("style[data-fold-card]")) {
        const style = document.createElement("style");
        style.dataset.foldCard = "";
        style.textContent = ":host > ha-form:first-child { display: none; }";
        editor.shadowRoot.appendChild(style);
      }
    }
    _emit(config) {
      const rest = { ...config };
      delete rest.type;
      const out = cleanConfig({ type: "custom:fold-card", ...rest });
      this._config = normalizeConfig(out);
      fireEvent(this, "config-changed", { config: out });
    }
    _formChanged(event) {
      event.stopPropagation();
      this._emit({ ...this._config, ...event.detail.value });
    }
    _label = (schema) => translator(this.hass)(schema.name);
    _helper = (schema) => {
      const t = translator(this.hass);
      const helps = {
        users_closed: "users_help",
        remember: "remember_help",
        group: "group_help",
        state: "rule_state_help"
      };
      return helps[schema.name] ? t(helps[schema.name]) : void 0;
    };
    _form(schema, data) {
      return html`<ha-form
      .hass=${this.hass}
      .data=${data}
      .schema=${schema}
      .computeLabel=${this._label}
      .computeHelper=${this._helper}
      @value-changed=${this._formChanged}
    ></ha-form>`;
    }
    _ruleChanged(index, event) {
      event.stopPropagation();
      const rules = [...this._config.open_when];
      rules[index] = cleanConfig({ ...rules[index], ...event.detail.value });
      this._emit({ ...this._config, open_when: rules });
    }
    _addRule() {
      this._emit({
        ...this._config,
        open_when: [...this._config.open_when, { entity: "", operator: "is", state: "" }]
      });
    }
    _removeRule(index) {
      const rules = this._config.open_when.filter((_, i) => i !== index);
      this._emit({ ...this._config, open_when: rules });
    }
    render() {
      if (!this.hass || !this._config) return nothing;
      const t = translator(this.hass);
      const c = this._config;
      const userOptions = this._users || [];
      const select = (options) => ({ select: { mode: "dropdown", options } });
      const headerSchema = [
        { name: "title", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        { name: "subtitle", selector: { text: {} } },
        { name: "secondary_entity", selector: { entity: {} } }
      ];
      const behaviourSchema = [
        { name: "default_open", selector: { boolean: {} } },
        {
          name: "users_open",
          selector: { select: { multiple: true, mode: "list", options: userOptions } }
        },
        {
          name: "users_closed",
          selector: { select: { multiple: true, mode: "list", options: userOptions } }
        },
        { name: "remember", selector: { boolean: {} } },
        { name: "group", selector: { text: {} } }
      ];
      const lookSchema = [
        {
          name: "style",
          selector: select([
            { value: "card", label: t("style_card") },
            { value: "plain", label: t("style_plain") }
          ])
        },
        {
          name: "chevron",
          selector: select([
            { value: "right", label: t("chevron_right") },
            { value: "left", label: t("chevron_left") }
          ])
        },
        { name: "flat", selector: { boolean: {} } },
        { name: "no_animation", selector: { boolean: {} } }
      ];
      const ruleSchema = (rule) => [
        { name: "entity", label: t("rule_entity"), selector: { entity: {} } },
        {
          name: "attribute",
          selector: { attribute: { entity_id: rule.entity || "" } }
        },
        {
          name: "operator",
          selector: select(OPERATORS.map((op) => ({ value: op, label: t(`op_${op}`) })))
        },
        { name: "state", selector: { text: {} } }
      ];
      const ruleLabel = (schema) => t(
        {
          entity: "rule_entity",
          attribute: "rule_attribute",
          operator: "rule_operator",
          state: "rule_state"
        }[schema.name] || schema.name
      );
      const modeSchema = [
        {
          name: "open_when_mode",
          selector: select([
            { value: "any", label: t("mode_any") },
            { value: "all", label: t("mode_all") }
          ])
        },
        { name: "close_when_rules_end", selector: { boolean: {} } }
      ];
      return html`
      <div class="editor">
        <ha-expansion-panel outlined expanded .header=${t("section_header")}>
          <div class="panel">${this._form(headerSchema, c)}</div>
        </ha-expansion-panel>

        <ha-expansion-panel outlined .header=${t("section_behaviour")}>
          <div class="panel">${this._form(behaviourSchema, c)}</div>
        </ha-expansion-panel>

        <ha-expansion-panel outlined .header=${t("section_rules")}>
          <div class="panel">
            <p class="help">${t("rules_help")}</p>
            ${c.open_when.map(
        (rule, index) => html`
                <div class="rule">
                  <ha-form
                    .hass=${this.hass}
                    .data=${{ operator: "is", ...rule }}
                    .schema=${ruleSchema(rule)}
                    .computeLabel=${ruleLabel}
                    .computeHelper=${this._helper}
                    @value-changed=${(event) => this._ruleChanged(index, event)}
                  ></ha-form>
                  <ha-icon-button
                    class="remove"
                    .label=${t("remove_rule")}
                    @click=${() => this._removeRule(index)}
                  >
                    <ha-icon icon="mdi:delete-outline"></ha-icon>
                  </ha-icon-button>
                </div>
              `
      )}
            <ha-button @click=${this._addRule}>
              <ha-icon slot="start" icon="mdi:plus"></ha-icon>
              ${t("add_rule")}
            </ha-button>
            ${c.open_when.length ? html`${this._form(modeSchema, {
        open_when_mode: c.open_when_mode,
        close_when_rules_end: c.close_when_rules_end === true
      })}` : nothing}
          </div>
        </ha-expansion-panel>

        <ha-expansion-panel outlined .header=${t("section_look")}>
          <div class="panel">${this._form(lookSchema, c)}</div>
        </ha-expansion-panel>

        <div class="cards-title">${t("section_cards")}</div>
        <div class="cards">${this._stack || nothing}</div>
      </div>
    `;
    }
    static styles = css`
    .editor {
      display: grid;
      gap: 12px;
    }
    .panel {
      display: grid;
      gap: 8px;
      padding: 8px 0 4px;
    }
    .help {
      color: var(--secondary-text-color);
      font-size: 0.9rem;
      margin: 0;
    }
    .rule {
      display: flex;
      align-items: flex-start;
      gap: 4px;
      border: 1px solid var(--divider-color);
      border-radius: 10px;
      padding: 8px 4px 8px 12px;
    }
    .rule ha-form {
      flex: 1;
    }
    .cards-title {
      font-weight: 500;
      margin-top: 8px;
    }
  `;
  };
  if (!customElements.get("fold-card")) customElements.define("fold-card", FoldCard);
  if (!customElements.get("fold-card-editor")) {
    customElements.define("fold-card-editor", FoldCardEditor);
  }
  window.customCards = window.customCards || [];
  if (!window.customCards.some((card) => card.type === "fold-card")) {
    const t = translator(document.querySelector("home-assistant")?.hass);
    window.customCards.push({
      type: "fold-card",
      name: t("card_name"),
      description: t("card_description"),
      preview: true,
      documentationURL: "https://github.com/jonisnet/ha-fold-card"
    });
  }
  console.info(`%c FOLD-CARD %c v${VERSION} `, "background:#0f7594;color:#fff", "");
})();
