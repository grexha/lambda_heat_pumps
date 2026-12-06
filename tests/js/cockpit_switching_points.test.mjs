// Switching points in the Lambda Cockpit card.
//
// Run from the repository root:  node --test "tests/js/*.test.mjs"
//
// The card is a plain web component; it is loaded into a bare context with
// just enough of a browser for its classes to be defined, and its methods are
// called on an instance whose readings are given directly.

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

// A card whose readings come from a plain object instead of Home Assistant.
function card(readings = {}, texts = {}) {
  const Card = loadCard();
  const c = Object.create(Card.prototype);
  c._config = {};
  c._n = (key) => (key in readings ? readings[key] : NaN);
  c._t = (key) => texts[key] ?? "";
  c._info_ = () => "";
  return c;
}

// The labels under the bar, as plain text, left to right.
function labels(html) {
  const spans = html.match(/<div class="spvals">(.*?)<\/div>/s)[1];
  return [...spans.matchAll(/<span[^>]*>(.*?)<\/span>/g)].map((m) => m[1].replace("&lt;", "<"));
}

test("labels follow the markers when the value is below the start", () => {
  // Return 30 °C, start below 33 °C, stop at 37 °C: the dot sits left of both
  // markers, so its label belongs on the left, not in the middle.
  const html = card()._spBlock("HK", 30, "RL", 33, 37, false, "", "k", "t");
  const text = labels(html);
  assert.match(text[0], /^RL 30/);
  assert.match(text[1], /33/);
  assert.match(text[2], /37/);
});

test("labels keep start, value, stop when the value lies between", () => {
  const html = card()._spBlock("WW", 47, "oben", 45, 50, false, "", "k", "t");
  const text = labels(html);
  assert.match(text[0], /45/);
  assert.match(text[1], /^oben 47/);
  assert.match(text[2], /50/);
});

test("a missing value leaves just start and stop", () => {
  const html = card()._spBlock("WW", NaN, "oben", 45, 50, false, "", "k", "t");
  assert.equal(labels(html).length, 2);
});

const CIRCUIT = {
  hc_rl: 30, hc_soll: 40, p_hk_spr: 5, p_hk_ein: -2, p_hk_aus: 2, p_hk_grenze: 15, atcalc: 5,
};

test("the heating circuit shows running while it heats", () => {
  for (const state of ["HEATING", "ECO", " heating "]) {
    const html = card(CIRCUIT, { hc_state: state })._spHc();
    assert.match(html, /class="spblk run"/, state);
    assert.match(html, /läuft/, state);
  }
});

test("the heating circuit does not show running otherwise", () => {
  for (const state of ["SUMMER", "FROST", "", "unavailable"]) {
    const html = card(CIRCUIT, { hc_state: state })._spHc();
    assert.doesNotMatch(html, /class="spblk run"/, state);
  }
});

test("the heating circuit block says it is an estimate", () => {
  const html = card(CIRCUIT, { hc_state: "HEATING" })._spHc();
  assert.match(html, /<small class="tag cp">geschätzt<\/small>/);
});
