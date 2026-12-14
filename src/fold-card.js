import {
  OPERATORS,
  cleanConfig,
  initialOpen,
  normalizeConfig,
  readRemembered,
  rulesOpen,
  storageKey,
  stubConfig,
  watchedEntities,
  writeRemembered,
} from "./helpers.js";
import { translator } from "./translations.js";

// Filled in by scripts/build.mjs from package.json.
// eslint-disable-next-line no-undef
const VERSION = typeof __CARD_VERSION__ === "string" ? __CARD_VERSION__ : "dev";
const OPENED_EVENT = "fold-card-opened";

const getLit = () => {
  const base =
    customElements.get("hui-masonry-view") ||
    customElements.get("ha-panel-lovelace") ||
    customElements.get("ha-app");
  const LitElement = base ? Object.getPrototypeOf(base) : window.LitElement;
  return {
    LitElement,
    html: LitElement?.prototype?.html || window.html,
    css: LitElement?.prototype?.css || window.css,
  };
};

const { LitElement, html, css } = getLit();
const nothing = "";

const fireEvent = (node, type, detail) => {
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
};

// ---------------------------------------------------------------------------
// The card
// ---------------------------------------------------------------------------

class FoldCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    preview: { type: Boolean },
    _open: { state: true },
    _settled: { state: true },
  };

  static getConfigElement() {
    return document.createElement("fold-card-editor");
  }

  static getStubConfig() {
    return stubConfig();
  }

  constructor() {
    super();
    this._open = undefined;
    this._settled = false;
    this._cards = [];
    this._built = false;
    this._ruleState = undefined;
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
    this._open = undefined;
    this._ruleState = undefined;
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
    if (this._open === undefined) {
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
    const signature = watched
      .map((id) => {
        const s = this.hass.states[id];
        return s ? `${s.state}|${JSON.stringify(s.attributes)}` : "-";
      })
      .join("§");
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
        new CustomEvent(OPENED_EVENT, { detail: { group: this._config.group, source: this } }),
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
    const stateObj = id ? this.hass?.states[id] : undefined;
    if (!stateObj) return nothing;
    const text = this.hass.formatEntityState
      ? this.hass.formatEntityState(stateObj)
      : stateObj.state;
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
      c.no_animation ? "instant" : "",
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
              ${this._built && !this._cards.length && this.preview
                ? html`<div class="empty">${t("empty")}</div>`
                : nothing}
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
}

// ---------------------------------------------------------------------------
// The visual editor
// ---------------------------------------------------------------------------

class FoldCardEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    lovelace: { attribute: false },
    _config: { state: true },
    _users: { state: true },
    _stack: { state: true },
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
      this._users = users
        .filter((u) => !u.system_generated && u.is_active !== false)
        .map((u) => ({ value: u.id, label: u.name || u.username || u.id }))
        .sort((a, b) => a.label.localeCompare(b.label));
    } catch {
      // Only administrators may list users; without it the user fields just stay empty.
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
    // The stack editor has its own "title" field, which means nothing inside a Fold Card
    // (the header has the title). Hide it rather than show a field that does nothing.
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
      state: "rule_state_help",
    };
    return helps[schema.name] ? t(helps[schema.name]) : undefined;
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
      open_when: [...this._config.open_when, { entity: "", operator: "is", state: "" }],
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
      { name: "secondary_entity", selector: { entity: {} } },
    ];
    const behaviourSchema = [
      { name: "default_open", selector: { boolean: {} } },
      {
        name: "users_open",
        selector: { select: { multiple: true, mode: "list", options: userOptions } },
      },
      {
        name: "users_closed",
        selector: { select: { multiple: true, mode: "list", options: userOptions } },
      },
      { name: "remember", selector: { boolean: {} } },
      { name: "group", selector: { text: {} } },
    ];
    const lookSchema = [
      {
        name: "style",
        selector: select([
          { value: "card", label: t("style_card") },
          { value: "plain", label: t("style_plain") },
        ]),
      },
      {
        name: "chevron",
        selector: select([
          { value: "right", label: t("chevron_right") },
          { value: "left", label: t("chevron_left") },
        ]),
      },
      { name: "flat", selector: { boolean: {} } },
      { name: "no_animation", selector: { boolean: {} } },
    ];
    const ruleSchema = (rule) => [
      { name: "entity", label: t("rule_entity"), selector: { entity: {} } },
      {
        name: "attribute",
        selector: { attribute: { entity_id: rule.entity || "" } },
      },
      {
        name: "operator",
        selector: select(OPERATORS.map((op) => ({ value: op, label: t(`op_${op}`) }))),
      },
      { name: "state", selector: { text: {} } },
    ];
    const ruleLabel = (schema) =>
      t(
        {
          entity: "rule_entity",
          attribute: "rule_attribute",
          operator: "rule_operator",
          state: "rule_state",
        }[schema.name] || schema.name,
      );
    const modeSchema = [
      {
        name: "open_when_mode",
        selector: select([
          { value: "any", label: t("mode_any") },
          { value: "all", label: t("mode_all") },
        ]),
      },
      { name: "close_when_rules_end", selector: { boolean: {} } },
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
              `,
            )}
            <ha-button @click=${this._addRule}>
              <ha-icon slot="start" icon="mdi:plus"></ha-icon>
              ${t("add_rule")}
            </ha-button>
            ${c.open_when.length
              ? html`${this._form(modeSchema, {
                  open_when_mode: c.open_when_mode,
                  close_when_rules_end: c.close_when_rules_end === true,
                })}`
              : nothing}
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
}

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
    documentationURL: "https://github.com/jonisnet/ha-fold-card",
  });
}

console.info(`%c FOLD-CARD %c v${VERSION} `, "background:#0f7594;color:#fff", "");
