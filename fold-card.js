/* Fold Card v0.0.1-beta.2 */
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
      return value.filter((v2) => typeof v2 === "string" && v2);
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
      const a3 = Number(actual);
      const b3 = Number(wanted);
      if (Number.isNaN(a3) || Number.isNaN(b3) || wanted === "") return false;
      return operator === "above" ? a3 > b3 : a3 < b3;
    }
    const options = wanted.split(",").map((s4) => s4.trim()).filter((s4) => s4 !== "");
    const hit = options.includes(String(actual));
    return operator === "is" ? hit : !hit;
  }
  function rulesOpen(config, states) {
    const rules = config.open_when.filter((r4) => r4.entity);
    if (!rules.length) return null;
    return config.open_when_mode === "all" ? rules.every((r4) => ruleMatches(r4, states)) : rules.some((r4) => ruleMatches(r4, states));
  }
  function watchedEntities(config) {
    const set = new Set(config.open_when.map((r4) => r4.entity).filter(Boolean));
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

  // node_modules/@lit/reactive-element/css-tag.js
  var t = globalThis;
  var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
  var s = Symbol();
  var o = /* @__PURE__ */ new WeakMap();
  var n = class {
    constructor(t3, e4, o5) {
      if (this._$cssResult$ = true, o5 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
      this.cssText = t3, this.t = e4;
    }
    get styleSheet() {
      let t3 = this.o;
      const s4 = this.t;
      if (e && void 0 === t3) {
        const e4 = void 0 !== s4 && 1 === s4.length;
        e4 && (t3 = o.get(s4)), void 0 === t3 && ((this.o = t3 = new CSSStyleSheet()).replaceSync(this.cssText), e4 && o.set(s4, t3));
      }
      return t3;
    }
    toString() {
      return this.cssText;
    }
  };
  var r = (t3) => new n("string" == typeof t3 ? t3 : t3 + "", void 0, s);
  var i = (t3, ...e4) => {
    const o5 = 1 === t3.length ? t3[0] : e4.reduce((e5, s4, o6) => e5 + ((t4) => {
      if (true === t4._$cssResult$) return t4.cssText;
      if ("number" == typeof t4) return t4;
      throw Error("Value passed to 'css' function must be a 'css' function result: " + t4 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
    })(s4) + t3[o6 + 1], t3[0]);
    return new n(o5, t3, s);
  };
  var S = (s4, o5) => {
    if (e) s4.adoptedStyleSheets = o5.map((t3) => t3 instanceof CSSStyleSheet ? t3 : t3.styleSheet);
    else for (const e4 of o5) {
      const o6 = document.createElement("style"), n4 = t.litNonce;
      void 0 !== n4 && o6.setAttribute("nonce", n4), o6.textContent = e4.cssText, s4.appendChild(o6);
    }
  };
  var c = e ? (t3) => t3 : (t3) => t3 instanceof CSSStyleSheet ? ((t4) => {
    let e4 = "";
    for (const s4 of t4.cssRules) e4 += s4.cssText;
    return r(e4);
  })(t3) : t3;

  // node_modules/@lit/reactive-element/reactive-element.js
  var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
  var a = globalThis;
  var c2 = a.trustedTypes;
  var l = c2 ? c2.emptyScript : "";
  var p = a.reactiveElementPolyfillSupport;
  var d = (t3, s4) => t3;
  var u = { toAttribute(t3, s4) {
    switch (s4) {
      case Boolean:
        t3 = t3 ? l : null;
        break;
      case Object:
      case Array:
        t3 = null == t3 ? t3 : JSON.stringify(t3);
    }
    return t3;
  }, fromAttribute(t3, s4) {
    let i5 = t3;
    switch (s4) {
      case Boolean:
        i5 = null !== t3;
        break;
      case Number:
        i5 = null === t3 ? null : Number(t3);
        break;
      case Object:
      case Array:
        try {
          i5 = JSON.parse(t3);
        } catch (t4) {
          i5 = null;
        }
    }
    return i5;
  } };
  var f = (t3, s4) => !i2(t3, s4);
  var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
  Symbol.metadata ??= Symbol("metadata"), a.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
  var y = class extends HTMLElement {
    static addInitializer(t3) {
      this._$Ei(), (this.l ??= []).push(t3);
    }
    static get observedAttributes() {
      return this.finalize(), this._$Eh && [...this._$Eh.keys()];
    }
    static createProperty(t3, s4 = b) {
      if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t3) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t3, s4), !s4.noAccessor) {
        const i5 = Symbol(), h3 = this.getPropertyDescriptor(t3, i5, s4);
        void 0 !== h3 && e2(this.prototype, t3, h3);
      }
    }
    static getPropertyDescriptor(t3, s4, i5) {
      const { get: e4, set: r4 } = h(this.prototype, t3) ?? { get() {
        return this[s4];
      }, set(t4) {
        this[s4] = t4;
      } };
      return { get: e4, set(s5) {
        const h3 = e4?.call(this);
        r4?.call(this, s5), this.requestUpdate(t3, h3, i5);
      }, configurable: true, enumerable: true };
    }
    static getPropertyOptions(t3) {
      return this.elementProperties.get(t3) ?? b;
    }
    static _$Ei() {
      if (this.hasOwnProperty(d("elementProperties"))) return;
      const t3 = n2(this);
      t3.finalize(), void 0 !== t3.l && (this.l = [...t3.l]), this.elementProperties = new Map(t3.elementProperties);
    }
    static finalize() {
      if (this.hasOwnProperty(d("finalized"))) return;
      if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
        const t4 = this.properties, s4 = [...r2(t4), ...o2(t4)];
        for (const i5 of s4) this.createProperty(i5, t4[i5]);
      }
      const t3 = this[Symbol.metadata];
      if (null !== t3) {
        const s4 = litPropertyMetadata.get(t3);
        if (void 0 !== s4) for (const [t4, i5] of s4) this.elementProperties.set(t4, i5);
      }
      this._$Eh = /* @__PURE__ */ new Map();
      for (const [t4, s4] of this.elementProperties) {
        const i5 = this._$Eu(t4, s4);
        void 0 !== i5 && this._$Eh.set(i5, t4);
      }
      this.elementStyles = this.finalizeStyles(this.styles);
    }
    static finalizeStyles(s4) {
      const i5 = [];
      if (Array.isArray(s4)) {
        const e4 = new Set(s4.flat(1 / 0).reverse());
        for (const s5 of e4) i5.unshift(c(s5));
      } else void 0 !== s4 && i5.push(c(s4));
      return i5;
    }
    static _$Eu(t3, s4) {
      const i5 = s4.attribute;
      return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t3 ? t3.toLowerCase() : void 0;
    }
    constructor() {
      super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
    }
    _$Ev() {
      this._$ES = new Promise((t3) => this.enableUpdating = t3), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t3) => t3(this));
    }
    addController(t3) {
      (this._$EO ??= /* @__PURE__ */ new Set()).add(t3), void 0 !== this.renderRoot && this.isConnected && t3.hostConnected?.();
    }
    removeController(t3) {
      this._$EO?.delete(t3);
    }
    _$E_() {
      const t3 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
      for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t3.set(i5, this[i5]), delete this[i5]);
      t3.size > 0 && (this._$Ep = t3);
    }
    createRenderRoot() {
      const t3 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
      return S(t3, this.constructor.elementStyles), t3;
    }
    connectedCallback() {
      this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(true), this._$EO?.forEach((t3) => t3.hostConnected?.());
    }
    enableUpdating(t3) {
    }
    disconnectedCallback() {
      this._$EO?.forEach((t3) => t3.hostDisconnected?.());
    }
    attributeChangedCallback(t3, s4, i5) {
      this._$AK(t3, i5);
    }
    _$ET(t3, s4) {
      const i5 = this.constructor.elementProperties.get(t3), e4 = this.constructor._$Eu(t3, i5);
      if (void 0 !== e4 && true === i5.reflect) {
        const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
        this._$Em = t3, null == h3 ? this.removeAttribute(e4) : this.setAttribute(e4, h3), this._$Em = null;
      }
    }
    _$AK(t3, s4) {
      const i5 = this.constructor, e4 = i5._$Eh.get(t3);
      if (void 0 !== e4 && this._$Em !== e4) {
        const t4 = i5.getPropertyOptions(e4), h3 = "function" == typeof t4.converter ? { fromAttribute: t4.converter } : void 0 !== t4.converter?.fromAttribute ? t4.converter : u;
        this._$Em = e4;
        const r4 = h3.fromAttribute(s4, t4.type);
        this[e4] = r4 ?? this._$Ej?.get(e4) ?? r4, this._$Em = null;
      }
    }
    requestUpdate(t3, s4, i5, e4 = false, h3) {
      if (void 0 !== t3) {
        const r4 = this.constructor;
        if (false === e4 && (h3 = this[t3]), i5 ??= r4.getPropertyOptions(t3), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t3) && !this.hasAttribute(r4._$Eu(t3, i5)))) return;
        this.C(t3, s4, i5);
      }
      false === this.isUpdatePending && (this._$ES = this._$EP());
    }
    C(t3, s4, { useDefault: i5, reflect: e4, wrapped: h3 }, r4) {
      i5 && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t3) && (this._$Ej.set(t3, r4 ?? s4 ?? this[t3]), true !== h3 || void 0 !== r4) || (this._$AL.has(t3) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t3, s4)), true === e4 && this._$Em !== t3 && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t3));
    }
    async _$EP() {
      this.isUpdatePending = true;
      try {
        await this._$ES;
      } catch (t4) {
        Promise.reject(t4);
      }
      const t3 = this.scheduleUpdate();
      return null != t3 && await t3, !this.isUpdatePending;
    }
    scheduleUpdate() {
      return this.performUpdate();
    }
    performUpdate() {
      if (!this.isUpdatePending) return;
      if (!this.hasUpdated) {
        if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
          for (const [t5, s5] of this._$Ep) this[t5] = s5;
          this._$Ep = void 0;
        }
        const t4 = this.constructor.elementProperties;
        if (t4.size > 0) for (const [s5, i5] of t4) {
          const { wrapped: t5 } = i5, e4 = this[s5];
          true !== t5 || this._$AL.has(s5) || void 0 === e4 || this.C(s5, void 0, i5, e4);
        }
      }
      let t3 = false;
      const s4 = this._$AL;
      try {
        t3 = this.shouldUpdate(s4), t3 ? (this.willUpdate(s4), this._$EO?.forEach((t4) => t4.hostUpdate?.()), this.update(s4)) : this._$EM();
      } catch (s5) {
        throw t3 = false, this._$EM(), s5;
      }
      t3 && this._$AE(s4);
    }
    willUpdate(t3) {
    }
    _$AE(t3) {
      this._$EO?.forEach((t4) => t4.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t3)), this.updated(t3);
    }
    _$EM() {
      this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
    }
    get updateComplete() {
      return this.getUpdateComplete();
    }
    getUpdateComplete() {
      return this._$ES;
    }
    shouldUpdate(t3) {
      return true;
    }
    update(t3) {
      this._$Eq &&= this._$Eq.forEach((t4) => this._$ET(t4, this[t4])), this._$EM();
    }
    updated(t3) {
    }
    firstUpdated(t3) {
    }
  };
  y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ??= []).push("2.1.2");

  // node_modules/lit-html/lit-html.js
  var t2 = globalThis;
  var i3 = (t3) => t3;
  var s2 = t2.trustedTypes;
  var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t3) => t3 }) : void 0;
  var h2 = "$lit$";
  var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
  var n3 = "?" + o3;
  var r3 = `<${n3}>`;
  var l2 = document;
  var c3 = () => l2.createComment("");
  var a2 = (t3) => null === t3 || "object" != typeof t3 && "function" != typeof t3;
  var u2 = Array.isArray;
  var d2 = (t3) => u2(t3) || "function" == typeof t3?.[Symbol.iterator];
  var f2 = "[ 	\n\f\r]";
  var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
  var _ = /-->/g;
  var m = />/g;
  var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
  var g = /'/g;
  var $ = /"/g;
  var y2 = /^(?:script|style|textarea|title)$/i;
  var x = (t3) => (i5, ...s4) => ({ _$litType$: t3, strings: i5, values: s4 });
  var b2 = x(1);
  var w = x(2);
  var T = x(3);
  var E = Symbol.for("lit-noChange");
  var A = Symbol.for("lit-nothing");
  var C = /* @__PURE__ */ new WeakMap();
  var P = l2.createTreeWalker(l2, 129);
  function V(t3, i5) {
    if (!u2(t3) || !t3.hasOwnProperty("raw")) throw Error("invalid template strings array");
    return void 0 !== e3 ? e3.createHTML(i5) : i5;
  }
  var N = (t3, i5) => {
    const s4 = t3.length - 1, e4 = [];
    let n4, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
    for (let i6 = 0; i6 < s4; i6++) {
      const s5 = t3[i6];
      let a3, u3, d3 = -1, f3 = 0;
      for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n4 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n4 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n4 = void 0);
      const x2 = c4 === p2 && t3[i6 + 1].startsWith("/>") ? " " : "";
      l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e4.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
    }
    return [V(t3, l3 + (t3[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e4];
  };
  var S2 = class _S {
    constructor({ strings: t3, _$litType$: i5 }, e4) {
      let r4;
      this.parts = [];
      let l3 = 0, a3 = 0;
      const u3 = t3.length - 1, d3 = this.parts, [f3, v2] = N(t3, i5);
      if (this.el = _S.createElement(f3, e4), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
        const t4 = this.el.content.firstChild;
        t4.replaceWith(...t4.childNodes);
      }
      for (; null !== (r4 = P.nextNode()) && d3.length < u3; ) {
        if (1 === r4.nodeType) {
          if (r4.hasAttributes()) for (const t4 of r4.getAttributeNames()) if (t4.endsWith(h2)) {
            const i6 = v2[a3++], s4 = r4.getAttribute(t4).split(o3), e5 = /([.?@])?(.*)/.exec(i6);
            d3.push({ type: 1, index: l3, name: e5[2], strings: s4, ctor: "." === e5[1] ? I : "?" === e5[1] ? L : "@" === e5[1] ? z : H }), r4.removeAttribute(t4);
          } else t4.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r4.removeAttribute(t4));
          if (y2.test(r4.tagName)) {
            const t4 = r4.textContent.split(o3), i6 = t4.length - 1;
            if (i6 > 0) {
              r4.textContent = s2 ? s2.emptyScript : "";
              for (let s4 = 0; s4 < i6; s4++) r4.append(t4[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
              r4.append(t4[i6], c3());
            }
          }
        } else if (8 === r4.nodeType) if (r4.data === n3) d3.push({ type: 2, index: l3 });
        else {
          let t4 = -1;
          for (; -1 !== (t4 = r4.data.indexOf(o3, t4 + 1)); ) d3.push({ type: 7, index: l3 }), t4 += o3.length - 1;
        }
        l3++;
      }
    }
    static createElement(t3, i5) {
      const s4 = l2.createElement("template");
      return s4.innerHTML = t3, s4;
    }
  };
  function M(t3, i5, s4 = t3, e4) {
    if (i5 === E) return i5;
    let h3 = void 0 !== e4 ? s4._$Co?.[e4] : s4._$Cl;
    const o5 = a2(i5) ? void 0 : i5._$litDirective$;
    return h3?.constructor !== o5 && (h3?._$AO?.(false), void 0 === o5 ? h3 = void 0 : (h3 = new o5(t3), h3._$AT(t3, s4, e4)), void 0 !== e4 ? (s4._$Co ??= [])[e4] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t3, h3._$AS(t3, i5.values), h3, e4)), i5;
  }
  var R = class {
    constructor(t3, i5) {
      this._$AV = [], this._$AN = void 0, this._$AD = t3, this._$AM = i5;
    }
    get parentNode() {
      return this._$AM.parentNode;
    }
    get _$AU() {
      return this._$AM._$AU;
    }
    u(t3) {
      const { el: { content: i5 }, parts: s4 } = this._$AD, e4 = (t3?.creationScope ?? l2).importNode(i5, true);
      P.currentNode = e4;
      let h3 = P.nextNode(), o5 = 0, n4 = 0, r4 = s4[0];
      for (; void 0 !== r4; ) {
        if (o5 === r4.index) {
          let i6;
          2 === r4.type ? i6 = new k(h3, h3.nextSibling, this, t3) : 1 === r4.type ? i6 = new r4.ctor(h3, r4.name, r4.strings, this, t3) : 6 === r4.type && (i6 = new Z(h3, this, t3)), this._$AV.push(i6), r4 = s4[++n4];
        }
        o5 !== r4?.index && (h3 = P.nextNode(), o5++);
      }
      return P.currentNode = l2, e4;
    }
    p(t3) {
      let i5 = 0;
      for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t3, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t3[i5])), i5++;
    }
  };
  var k = class _k {
    get _$AU() {
      return this._$AM?._$AU ?? this._$Cv;
    }
    constructor(t3, i5, s4, e4) {
      this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t3, this._$AB = i5, this._$AM = s4, this.options = e4, this._$Cv = e4?.isConnected ?? true;
    }
    get parentNode() {
      let t3 = this._$AA.parentNode;
      const i5 = this._$AM;
      return void 0 !== i5 && 11 === t3?.nodeType && (t3 = i5.parentNode), t3;
    }
    get startNode() {
      return this._$AA;
    }
    get endNode() {
      return this._$AB;
    }
    _$AI(t3, i5 = this) {
      t3 = M(this, t3, i5), a2(t3) ? t3 === A || null == t3 || "" === t3 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t3 !== this._$AH && t3 !== E && this._(t3) : void 0 !== t3._$litType$ ? this.$(t3) : void 0 !== t3.nodeType ? this.T(t3) : d2(t3) ? this.k(t3) : this._(t3);
    }
    O(t3) {
      return this._$AA.parentNode.insertBefore(t3, this._$AB);
    }
    T(t3) {
      this._$AH !== t3 && (this._$AR(), this._$AH = this.O(t3));
    }
    _(t3) {
      this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t3 : this.T(l2.createTextNode(t3)), this._$AH = t3;
    }
    $(t3) {
      const { values: i5, _$litType$: s4 } = t3, e4 = "number" == typeof s4 ? this._$AC(t3) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
      if (this._$AH?._$AD === e4) this._$AH.p(i5);
      else {
        const t4 = new R(e4, this), s5 = t4.u(this.options);
        t4.p(i5), this.T(s5), this._$AH = t4;
      }
    }
    _$AC(t3) {
      let i5 = C.get(t3.strings);
      return void 0 === i5 && C.set(t3.strings, i5 = new S2(t3)), i5;
    }
    k(t3) {
      u2(this._$AH) || (this._$AH = [], this._$AR());
      const i5 = this._$AH;
      let s4, e4 = 0;
      for (const h3 of t3) e4 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e4], s4._$AI(h3), e4++;
      e4 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e4), i5.length = e4);
    }
    _$AR(t3 = this._$AA.nextSibling, s4) {
      for (this._$AP?.(false, true, s4); t3 !== this._$AB; ) {
        const s5 = i3(t3).nextSibling;
        i3(t3).remove(), t3 = s5;
      }
    }
    setConnected(t3) {
      void 0 === this._$AM && (this._$Cv = t3, this._$AP?.(t3));
    }
  };
  var H = class {
    get tagName() {
      return this.element.tagName;
    }
    get _$AU() {
      return this._$AM._$AU;
    }
    constructor(t3, i5, s4, e4, h3) {
      this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t3, this.name = i5, this._$AM = e4, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
    }
    _$AI(t3, i5 = this, s4, e4) {
      const h3 = this.strings;
      let o5 = false;
      if (void 0 === h3) t3 = M(this, t3, i5, 0), o5 = !a2(t3) || t3 !== this._$AH && t3 !== E, o5 && (this._$AH = t3);
      else {
        const e5 = t3;
        let n4, r4;
        for (t3 = h3[0], n4 = 0; n4 < h3.length - 1; n4++) r4 = M(this, e5[s4 + n4], i5, n4), r4 === E && (r4 = this._$AH[n4]), o5 ||= !a2(r4) || r4 !== this._$AH[n4], r4 === A ? t3 = A : t3 !== A && (t3 += (r4 ?? "") + h3[n4 + 1]), this._$AH[n4] = r4;
      }
      o5 && !e4 && this.j(t3);
    }
    j(t3) {
      t3 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t3 ?? "");
    }
  };
  var I = class extends H {
    constructor() {
      super(...arguments), this.type = 3;
    }
    j(t3) {
      this.element[this.name] = t3 === A ? void 0 : t3;
    }
  };
  var L = class extends H {
    constructor() {
      super(...arguments), this.type = 4;
    }
    j(t3) {
      this.element.toggleAttribute(this.name, !!t3 && t3 !== A);
    }
  };
  var z = class extends H {
    constructor(t3, i5, s4, e4, h3) {
      super(t3, i5, s4, e4, h3), this.type = 5;
    }
    _$AI(t3, i5 = this) {
      if ((t3 = M(this, t3, i5, 0) ?? A) === E) return;
      const s4 = this._$AH, e4 = t3 === A && s4 !== A || t3.capture !== s4.capture || t3.once !== s4.once || t3.passive !== s4.passive, h3 = t3 !== A && (s4 === A || e4);
      e4 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t3), this._$AH = t3;
    }
    handleEvent(t3) {
      "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t3) : this._$AH.handleEvent(t3);
    }
  };
  var Z = class {
    constructor(t3, i5, s4) {
      this.element = t3, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
    }
    get _$AU() {
      return this._$AM._$AU;
    }
    _$AI(t3) {
      M(this, t3);
    }
  };
  var B = t2.litHtmlPolyfillSupport;
  B?.(S2, k), (t2.litHtmlVersions ??= []).push("3.3.3");
  var D = (t3, i5, s4) => {
    const e4 = s4?.renderBefore ?? i5;
    let h3 = e4._$litPart$;
    if (void 0 === h3) {
      const t4 = s4?.renderBefore ?? null;
      e4._$litPart$ = h3 = new k(i5.insertBefore(c3(), t4), t4, void 0, s4 ?? {});
    }
    return h3._$AI(t3), h3;
  };

  // node_modules/lit-element/lit-element.js
  var s3 = globalThis;
  var i4 = class extends y {
    constructor() {
      super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
    }
    createRenderRoot() {
      const t3 = super.createRenderRoot();
      return this.renderOptions.renderBefore ??= t3.firstChild, t3;
    }
    update(t3) {
      const r4 = this.render();
      this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t3), this._$Do = D(r4, this.renderRoot, this.renderOptions);
    }
    connectedCallback() {
      super.connectedCallback(), this._$Do?.setConnected(true);
    }
    disconnectedCallback() {
      super.disconnectedCallback(), this._$Do?.setConnected(false);
    }
    render() {
      return E;
    }
  };
  i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
  var o4 = s3.litElementPolyfillSupport;
  o4?.({ LitElement: i4 });
  (s3.litElementVersions ??= []).push("4.2.2");

  // src/fold-card.js
  var VERSION = true ? "0.0.1-beta.2" : "dev";
  var OPENED_EVENT = "fold-card-opened";
  var nothing = "";
  var fireEvent = (node, type, detail) => {
    node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  };
  var FoldCard = class extends i4 {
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
        const s4 = this.hass.states[id];
        return s4 ? `${s4.state}|${JSON.stringify(s4.attributes)}` : "-";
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
            const i5 = this._cards.indexOf(element);
            if (i5 >= 0) this._cards[i5] = card;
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
      return b2`<span class="secondary">${text}</span>`;
    }
    render() {
      if (!this._config) return nothing;
      const t3 = translator(this.hass);
      const c4 = this._config;
      const open = Boolean(this._open);
      const chevron = b2`<ha-icon
      class="chevron ${open ? "up" : ""}"
      icon="mdi:chevron-down"
    ></ha-icon>`;
      const classes = [
        "body",
        open ? "open" : "",
        this._settled && open ? "settled" : "",
        c4.no_animation ? "instant" : ""
      ].join(" ");
      return b2`
      <ha-card class="${c4.style} ${c4.flat ? "flat" : ""}">
        <div
          class="header"
          role="button"
          tabindex="0"
          aria-expanded=${open ? "true" : "false"}
          title=${t3("toggle")}
          @click=${this._toggle}
          @keydown=${this._keydown}
        >
          ${c4.chevron === "left" ? chevron : nothing}
          ${c4.icon ? b2`<ha-icon class="icon" .icon=${c4.icon}></ha-icon>` : nothing}
          <div class="titles">
            ${c4.title ? b2`<div class="title">${c4.title}</div>` : nothing}
            ${c4.subtitle ? b2`<div class="subtitle">${c4.subtitle}</div>` : nothing}
          </div>
          ${this._secondary()} ${c4.chevron === "right" ? chevron : nothing}
        </div>
        <div class=${classes} @transitionend=${this._transitionEnd}>
          <div class="inner">
            <div class="cards">
              ${this._built ? this._cards : nothing}
              ${this._built && !this._cards.length && this.preview ? b2`<div class="empty">${t3("empty")}</div>` : nothing}
            </div>
          </div>
        </div>
      </ha-card>
    `;
    }
    static styles = i`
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
  var FoldCardEditor = class extends i4 {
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
        this._users = users.filter((u3) => !u3.system_generated && u3.is_active !== false).map((u3) => ({ value: u3.id, label: u3.name || u3.username || u3.id })).sort((a3, b3) => a3.label.localeCompare(b3.label));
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
      const t3 = translator(this.hass);
      const helps = {
        users_closed: "users_help",
        remember: "remember_help",
        group: "group_help",
        state: "rule_state_help"
      };
      return helps[schema.name] ? t3(helps[schema.name]) : void 0;
    };
    _form(schema, data) {
      return b2`<ha-form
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
      const rules = this._config.open_when.filter((_2, i5) => i5 !== index);
      this._emit({ ...this._config, open_when: rules });
    }
    render() {
      if (!this.hass || !this._config) return nothing;
      const t3 = translator(this.hass);
      const c4 = this._config;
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
            { value: "card", label: t3("style_card") },
            { value: "plain", label: t3("style_plain") }
          ])
        },
        {
          name: "chevron",
          selector: select([
            { value: "right", label: t3("chevron_right") },
            { value: "left", label: t3("chevron_left") }
          ])
        },
        { name: "flat", selector: { boolean: {} } },
        { name: "no_animation", selector: { boolean: {} } }
      ];
      const ruleSchema = (rule) => [
        { name: "entity", label: t3("rule_entity"), selector: { entity: {} } },
        {
          name: "attribute",
          selector: { attribute: { entity_id: rule.entity || "" } }
        },
        {
          name: "operator",
          selector: select(OPERATORS.map((op) => ({ value: op, label: t3(`op_${op}`) })))
        },
        { name: "state", selector: { text: {} } }
      ];
      const ruleLabel = (schema) => t3(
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
            { value: "any", label: t3("mode_any") },
            { value: "all", label: t3("mode_all") }
          ])
        },
        { name: "close_when_rules_end", selector: { boolean: {} } }
      ];
      return b2`
      <div class="editor">
        <ha-expansion-panel outlined expanded .header=${t3("section_header")}>
          <div class="panel">${this._form(headerSchema, c4)}</div>
        </ha-expansion-panel>

        <ha-expansion-panel outlined .header=${t3("section_behaviour")}>
          <div class="panel">${this._form(behaviourSchema, c4)}</div>
        </ha-expansion-panel>

        <ha-expansion-panel outlined .header=${t3("section_rules")}>
          <div class="panel">
            <p class="help">${t3("rules_help")}</p>
            ${c4.open_when.map(
        (rule, index) => b2`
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
                    .label=${t3("remove_rule")}
                    @click=${() => this._removeRule(index)}
                  >
                    <ha-icon icon="mdi:delete-outline"></ha-icon>
                  </ha-icon-button>
                </div>
              `
      )}
            <ha-button @click=${this._addRule}>
              <ha-icon slot="start" icon="mdi:plus"></ha-icon>
              ${t3("add_rule")}
            </ha-button>
            ${c4.open_when.length ? b2`${this._form(modeSchema, {
        open_when_mode: c4.open_when_mode,
        close_when_rules_end: c4.close_when_rules_end === true
      })}` : nothing}
          </div>
        </ha-expansion-panel>

        <ha-expansion-panel outlined .header=${t3("section_look")}>
          <div class="panel">${this._form(lookSchema, c4)}</div>
        </ha-expansion-panel>

        <div class="cards-title">${t3("section_cards")}</div>
        <div class="cards">${this._stack || nothing}</div>
      </div>
    `;
    }
    static styles = i`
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
    const t3 = translator(document.querySelector("home-assistant")?.hass);
    window.customCards.push({
      type: "fold-card",
      name: t3("card_name"),
      description: t3("card_description"),
      preview: true,
      documentationURL: "https://github.com/jonisnet/ha-fold-card"
    });
  }
  console.info(`%c FOLD-CARD %c v${VERSION} `, "background:#0f7594;color:#fff", "");
})();
