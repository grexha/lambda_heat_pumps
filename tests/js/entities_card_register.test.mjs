// The register number in the "All Lambda entities" card.
//
// Run from the repository root:  node --test tests/js/entities_card_register.test.mjs
//
// Loaded like the cockpit card in cockpit_switching_points.test.mjs: a bare
// context with just enough of a browser for the class to be defined.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SOURCE = readFileSync(
  new URL("../../custom_components/lambda_heat_pumps/frontend/lambda-entities-card.js", import.meta.url),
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
  return defined.get("lambda-entities-card");
}

function card(query = "") {
  const c = Object.create(loadCard().prototype);
  c._info = {};
  c._q = query;
  return c;
}

const counter = {
  attributes: { friendly_name: "EU08L - HP1 Wärmezähler", modbus_register: "1022-1023", unit_of_measurement: "Wh" },
  state: "5000",
};
const counted = { attributes: { friendly_name: "EU08L - HP1 Heizenergie Gesamt", unit_of_measurement: "kWh" }, state: "1.5" };

test("a sensor read from the controller shows its register next to the id", () => {
  const html = card()._row(["sensor.eu08l_hp1_thermal", counter, "compressor_thermal_energy_output_accumulated"], "mess");
  assert.match(html, /<em>sensor\.eu08l_hp1_thermal · Reg\. 1022-1023<\/em>/);
});

test("a value the integration works out has no register", () => {
  const html = card()._row(["sensor.eu08l_hp1_heating_energy_total", counted, "heating_energy_total"], "calc");
  assert.match(html, /<em>sensor\.eu08l_hp1_heating_energy_total<\/em>/);
});

test("the search finds a register number", () => {
  assert.equal(card("1022")._match("sensor.eu08l_hp1_thermal", counter), true);
  assert.equal(card("1022")._match("sensor.eu08l_hp1_heating_energy_total", counted), false);
});
