// Circulation state in the Lambda Cockpit card's hot water box.
//
// Run from the repository root:  node --test tests/js/cockpit_circulation.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SOURCE = readFileSync(
  new URL("../../custom_components/lambda_heat_pumps/frontend/lambda-cockpit-card.js", import.meta.url),
  "utf8",
);

function loadCard() {
  const defined = new Map();
  const context = {
    HTMLElement: class {},
    customElements: { get: (n) => defined.get(n), define: (n, c) => defined.set(n, c) },
    localStorage: { getItem: () => null, setItem: () => {} },
    navigator: { language: "de" },
    console: { info() {}, error() {}, warn() {}, log() {} },
    setInterval: () => 0,
    clearInterval: () => {},
    setTimeout: () => 0,
    clearTimeout: () => {},
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(SOURCE, context);
  return defined.get("lambda-cockpit-card");
}

// A card whose circulation pump has the given state, changed `minutes` ago.
// `set` changes the state on the same card, as Home Assistant would.
function card(state, minutes) {
  const Card = loadCard();
  const c = Object.create(Card.prototype);
  c.set = (st, min) => {
    const changed = new Date(Date.now() - min * 60000).toISOString();
    c._st = (key) => (key === "ww_zirk_pump" ? { state: st, last_changed: changed } : undefined);
    return c;
  };
  return c.set(state, minutes);
}

test("a pump that is on runs", () => {
  assert.equal(card("On", 2)._zirkInfo().mode, "run");
});

test("a run the card saw end a few minutes ago has just run", () => {
  const c = card("On", 20);
  c._zirkInfo();
  const info = c.set("Off", 5)._zirkInfo();
  assert.equal(info.mode, "pause");
  assert.equal(Math.round(info.ago / 60000), 5);
  // It keeps saying so on the next refresh, with the pump still off.
  assert.equal(c._zirkInfo().mode, "pause");
});

test("a pump found off says nothing about when it last ran", () => {
  // After a restart or a reload of the page the last change of an off pump is
  // that restart, not the end of a run.
  const info = card("Off", 1)._zirkInfo();
  assert.equal(info.mode, "idle");
  assert.equal(info.known, true);
});

test("a run that ended more than half an hour ago says nothing", () => {
  const c = card("On", 60);
  c._zirkInfo();
  assert.equal(c.set("Off", 45)._zirkInfo().mode, "idle");
});

test("a controller without a pump reports none", () => {
  for (const state of ["unknown", "unavailable"]) {
    const info = card(state, 3)._zirkInfo();
    assert.equal(info.mode, "idle", state);
    assert.equal(info.known, false, state);
  }
});

test("the start buttons are light in the light theme, readable with its dark text", () => {
  // Dark text (--txt) on the dark default background made them unreadable.
  const rule = (sel) => (SOURCE.match(new RegExp(`:host\\(\\[light\\]\\) \\${sel}\\{([^}]*)\\}`)) || [])[1] || "";
  assert.match(rule(".wwbtn"), /background:#dbe7f7/);
  assert.match(rule(".wwact"), /background:#f8fafc/);
});
