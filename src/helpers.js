// Pure logic for Fold Card. Nothing in here touches the DOM, so all of it is unit-tested.

export const STORAGE_PREFIX = "fold-card:";

const OPERATORS = ["is", "is_not", "above", "below"];
const BOOLEAN_FLAGS = [
  "remember",
  "flat",
  "close_when_rules_end",
  "no_animation",
];

/**
 * Accepts a Fold Card config, or a collapsable-cards config that only had its type changed,
 * and returns one normalised shape. Unknown keys are kept, so nothing a user wrote is lost.
 */
export function normalizeConfig(config) {
  if (!config || typeof config !== "object") {
    throw new Error("Fold Card: invalid configuration");
  }
  const out = { ...config };
  // collapsable-cards used camelCase; read it so switching only means changing the type.
  if (out.default_open === undefined && out.defaultOpen !== undefined) {
    out.default_open = out.defaultOpen === true || out.defaultOpen === "true";
  }
  delete out.defaultOpen;
  delete out.buttonStyle;
  out.cards = Array.isArray(out.cards) ? out.cards : [];
  out.default_open = out.default_open === true;
  out.users_open = toList(out.users_open);
  out.users_closed = toList(out.users_closed);
  out.open_when = Array.isArray(out.open_when)
    ? out.open_when.filter((rule) => rule && typeof rule === "object")
    : [];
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

/**
 * Whether the card starts open for this user. Order: a remembered state wins, then a
 * per-user exception, then the default.
 */
export function initialOpen(config, userId, remembered) {
  if (config.remember && typeof remembered === "boolean") return remembered;
  if (userId && config.users_closed.includes(userId)) return false;
  if (userId && config.users_open.includes(userId)) return true;
  return config.default_open;
}

/** One auto-open rule against the current states. A missing entity never matches. */
export function ruleMatches(rule, states) {
  const entity = states?.[rule.entity];
  if (!rule.entity || !entity) return false;
  const actual = rule.attribute
    ? entity.attributes?.[rule.attribute]
    : entity.state;
  if (actual === undefined || actual === null) return false;
  const operator = OPERATORS.includes(rule.operator) ? rule.operator : "is";
  const wanted =
    rule.state === undefined || rule.state === null ? "" : String(rule.state);
  if (operator === "above" || operator === "below") {
    const a = Number(actual);
    const b = Number(wanted);
    if (Number.isNaN(a) || Number.isNaN(b) || wanted === "") return false;
    return operator === "above" ? a > b : a < b;
  }
  // "is"/"is not" accept a comma-separated list, e.g. "not_home, unknown".
  const options = wanted
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s !== "");
  const hit = options.includes(String(actual));
  return operator === "is" ? hit : !hit;
}

/** null when there are no rules, otherwise whether the rules say "open". */
export function rulesOpen(config, states) {
  const rules = config.open_when.filter((r) => r.entity);
  if (!rules.length) return null;
  return config.open_when_mode === "all"
    ? rules.every((r) => ruleMatches(r, states))
    : rules.some((r) => ruleMatches(r, states));
}

/**
 * The entities the rules look at, so the card only re-evaluates when one of those changes
 * instead of on every state change in the house.
 */
export function watchedEntities(config) {
  const set = new Set(config.open_when.map((r) => r.entity).filter(Boolean));
  if (config.secondary_entity) set.add(config.secondary_entity);
  return [...set];
}

/** A stable key for remembering the state per card, unless the user chose one. */
export function storageKey(config, path) {
  if (config.storage_key) return STORAGE_PREFIX + String(config.storage_key);
  const base = config.title || config.icon || "fold";
  return STORAGE_PREFIX + (path || "") + "|" + base;
}

export function readRemembered(storage, key) {
  try {
    const raw = storage?.getItem(key);
    if (raw === "1") return true;
    if (raw === "0") return false;
  } catch {
    // Private mode or blocked storage: behave as if nothing was remembered.
  }
  return null;
}

export function writeRemembered(storage, key, open) {
  try {
    storage?.setItem(key, open ? "1" : "0");
  } catch {
    // Not being able to remember is not worth breaking the card for.
  }
}

/** A starting config for the card picker: one grid with nothing in it yet. */
export function stubConfig() {
  return {
    type: "custom:fold-card",
    title: "Fold Card",
    icon: "mdi:folder-outline",
    default_open: true,
    cards: [],
  };
}

/** Removes empty and default values so the YAML the editor writes stays short. */
export function cleanConfig(config) {
  const out = {};
  for (const [key, value] of Object.entries(config)) {
    if (value === undefined || value === null || value === "") continue;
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

export { OPERATORS };
