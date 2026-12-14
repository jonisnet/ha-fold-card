import { describe, expect, it } from "vitest";

import {
  cleanConfig,
  initialOpen,
  normalizeConfig,
  readRemembered,
  ruleMatches,
  rulesOpen,
  storageKey,
  watchedEntities,
  writeRemembered,
} from "../src/helpers.js";

const memoryStorage = () => {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  };
};

describe("normalizeConfig", () => {
  it("reads a collapsable-cards config after only the type changed", () => {
    const c = normalizeConfig({
      type: "custom:fold-card",
      title: "Huishouden",
      defaultOpen: "true",
      buttonStyle: "background: none;",
      cards: [{ type: "grid" }],
    });
    expect(c.default_open).toBe(true);
    expect(c.defaultOpen).toBeUndefined();
    expect(c.buttonStyle).toBeUndefined();
    expect(c.cards).toHaveLength(1);
  });

  it("keeps keys it does not know, like visibility and grid_options", () => {
    const c = normalizeConfig({
      visibility: [{ condition: "user" }],
      grid_options: { columns: 12 },
    });
    expect(c.visibility).toHaveLength(1);
    expect(c.grid_options.columns).toBe(12);
  });

  it("fills safe defaults", () => {
    const c = normalizeConfig({});
    expect(c).toMatchObject({
      cards: [],
      default_open: false,
      users_open: [],
      users_closed: [],
      open_when: [],
      open_when_mode: "any",
      style: "card",
      chevron: "right",
    });
  });

  it("rejects a non-object", () => {
    expect(() => normalizeConfig(null)).toThrow();
  });
});

describe("initialOpen", () => {
  const base = normalizeConfig({
    default_open: false,
    users_open: ["parent"],
    users_closed: ["kid"],
  });

  it("uses the default for other users", () => {
    expect(initialOpen(base, "guest", null)).toBe(false);
  });

  it("opens for a user in users_open", () => {
    expect(initialOpen(base, "parent", null)).toBe(true);
  });

  it("closes for a user in users_closed, even when the default is open", () => {
    expect(initialOpen({ ...base, default_open: true }, "kid", null)).toBe(
      false,
    );
  });

  it("a remembered state wins only when remember is on", () => {
    expect(initialOpen(base, "parent", false)).toBe(true);
    expect(initialOpen({ ...base, remember: true }, "parent", false)).toBe(
      false,
    );
    expect(initialOpen({ ...base, remember: true }, "guest", true)).toBe(true);
  });
});

describe("rules", () => {
  const states = {
    "person.alex": { state: "not_home", attributes: {} },
    "sensor.wasmachine": { state: "Afgerond", attributes: { remaining: 0 } },
    "sensor.temp": { state: "21.5", attributes: {} },
  };

  it("is / is not, with a comma-separated list", () => {
    expect(ruleMatches({ entity: "person.alex", state: "home" }, states)).toBe(
      false,
    );
    expect(
      ruleMatches(
        { entity: "person.alex", operator: "is_not", state: "home" },
        states,
      ),
    ).toBe(true);
    expect(
      ruleMatches({ entity: "person.alex", state: "away, not_home" }, states),
    ).toBe(true);
  });

  it("above / below on numbers, never on text", () => {
    expect(
      ruleMatches(
        { entity: "sensor.temp", operator: "above", state: "20" },
        states,
      ),
    ).toBe(true);
    expect(
      ruleMatches(
        { entity: "sensor.temp", operator: "below", state: "20" },
        states,
      ),
    ).toBe(false);
    expect(
      ruleMatches(
        { entity: "sensor.wasmachine", operator: "above", state: "1" },
        states,
      ),
    ).toBe(false);
  });

  it("can look at an attribute", () => {
    expect(
      ruleMatches(
        { entity: "sensor.wasmachine", attribute: "remaining", state: "0" },
        states,
      ),
    ).toBe(true);
  });

  it("a missing entity never matches, also not for is_not", () => {
    expect(
      ruleMatches(
        { entity: "sensor.gone", operator: "is_not", state: "x" },
        states,
      ),
    ).toBe(false);
  });

  it("any / all and no rules", () => {
    const rules = [
      { entity: "person.alex", state: "home" },
      { entity: "sensor.wasmachine", state: "Afgerond" },
    ];
    expect(rulesOpen(normalizeConfig({ open_when: rules }), states)).toBe(true);
    expect(
      rulesOpen(
        normalizeConfig({ open_when: rules, open_when_mode: "all" }),
        states,
      ),
    ).toBe(false);
    expect(rulesOpen(normalizeConfig({}), states)).toBeNull();
  });

  it("watches rule entities and the secondary entity", () => {
    const c = normalizeConfig({
      secondary_entity: "sensor.temp",
      open_when: [{ entity: "person.alex" }, { entity: "" }],
    });
    expect(watchedEntities(c).sort()).toEqual(["person.alex", "sensor.temp"]);
  });
});

describe("remembering", () => {
  it("round-trips through storage", () => {
    const s = memoryStorage();
    expect(readRemembered(s, "k")).toBeNull();
    writeRemembered(s, "k", true);
    expect(readRemembered(s, "k")).toBe(true);
    writeRemembered(s, "k", false);
    expect(readRemembered(s, "k")).toBe(false);
  });

  it("survives storage that throws", () => {
    const broken = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
    };
    expect(readRemembered(broken, "k")).toBeNull();
    expect(() => writeRemembered(broken, "k", true)).not.toThrow();
  });

  it("uses a chosen storage key, otherwise path + title", () => {
    expect(storageKey({ storage_key: "abc" }, "/x")).toBe("fold-card:abc");
    expect(storageKey({ title: "Media" }, "/lovelace/0")).toBe(
      "fold-card:/lovelace/0|Media",
    );
  });
});

describe("cleanConfig", () => {
  it("drops defaults and empties but keeps cards", () => {
    expect(
      cleanConfig({
        type: "custom:fold-card",
        title: "",
        default_open: false,
        remember: false,
        style: "card",
        chevron: "right",
        open_when_mode: "any",
        users_open: [],
        cards: [],
        group: "overzicht",
      }),
    ).toEqual({ type: "custom:fold-card", cards: [], group: "overzicht" });
  });
});
