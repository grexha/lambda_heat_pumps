// The "Functions & counters" window of the Lambda Cockpit card.
//
// Run from the repository root:  node --test tests/js/cockpit_functions.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const SOURCE = read("custom_components/lambda_heat_pumps/frontend/lambda-cockpit-card.js");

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

// The functions as the window lists them: [name, on].
function functions(attributes, features) {
  const c = Object.create(loadCard().prototype);
  c.shadowRoot = {};
  c.setConfig({ entities: { pv_surplus: "sensor.emgr" }, features });
  c._hass = { states: { "sensor.emgr": { state: "0", attributes } }, entities: {} };
  c._info = { fn_cooling_mode_enabled: true };
  const html = c._renderPopup();
  const list = [...html.matchAll(/<div class="aname"><b>(.*?)<\/b><em>(.*?)<\/em>/g)].map((m) => [m[1], m[2]]);
  return { html, list };
}

test("every switch of the options is listed, in the dialog's order", () => {
  const { html, list } = functions({
    pv_surplus: false, cooling_mode_enabled: true, period_sensors_enabled: false, install_dashboard: true, energy_report: true,
  });
  assert.deepEqual(list.map(([name]) => name), [
    "Raumtemperatur an Lambda", "Kühlen", "PV-Überschuss an Lambda",
    "Perioden-Energiesensoren", "Dashboard „Lambda Cockpit“", "PV und Strombezug auswerten",
  ]);
  assert.equal(new Set(list.map(([, on]) => on)).size, 2);
  assert.match(html, /<i>3\/6 aktiv<\/i>/);
  assert.match(html, /eigener Solltemperatur/); // the opened explanation
  assert.doesNotMatch(html, /undefined/);
});

test("the live options win over what was written into the dashboard", () => {
  const old = { cooling_mode_enabled: true };
  assert.match(functions({ cooling_mode_enabled: false }, old).html, /<i>0\/6 aktiv<\/i>/);
  // An integration that does not tell them yet: what the dashboard says.
  assert.match(functions({}, old).html, /<i>1\/6 aktiv<\/i>/);
});

test("its help opens a section the guide has", () => {
  const { html } = functions({});
  assert.match(html, /lambda-cockpit-kacheln\/#funktionen-zahler"/);
  assert.match(read("docs/docs/Anwender/lambda-cockpit-kacheln.md"), /^### Funktionen & Zähler$/m);
});
