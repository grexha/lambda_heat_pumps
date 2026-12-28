// The solar thermal tile in the Lambda Cockpit card.
//
// Run from the repository root:  node --test tests/js/cockpit_solar.test.mjs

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

const IDS = {
  sol_col: "sensor.eu10l_sol1_collector_temperature",
  sol_sto: "sensor.eu10l_sol1_storage_temperature",
  sol_state: "sensor.eu10l_sol1_operating_state",
};

function card(values, entities = IDS) {
  const c = Object.create(loadCard().prototype);
  const states = {};
  const registry = {};
  for (const [slot, state] of Object.entries(values)) {
    states[IDS[slot]] = { entity_id: IDS[slot], state, attributes: {} };
    registry[IDS[slot]] = { entity_id: IDS[slot], platform: "lambda_heat_pumps" };
  }
  c._hass = { states, entities: registry };
  c._config = { entities: { ...entities } };
  return c;
}

test("a controller without a solar module has no tile", () => {
  assert.equal(card({}, {})._solTile(), "");
});

test("the tile shows collector, storage and a waiting module", () => {
  const html = card({ sol_col: "5.4", sol_sto: "29.5", sol_state: "STBY" })._solTile();
  assert.match(html, />5,4</);
  assert.match(html, />29,5</);
  assert.match(html, /Bereit/);
  assert.doesNotMatch(html, /class="pulse"/);
});

test("a running module says so and its pump turns", () => {
  const html = card({ sol_col: "61.2", sol_sto: "44", sol_state: "HEATING" })._solTile();
  assert.match(html, /Solarbetrieb/);
  assert.match(html, /class="pulse"/);
});

test("a fault is not shown as running", () => {
  const html = card({ sol_col: "5.4", sol_sto: "29.5", sol_state: "ERROR" })._solTile();
  assert.match(html, /Störung/);
  assert.doesNotMatch(html, /class="pulse"/);
});

test("a dashboard written before the tile finds the entities itself", () => {
  const c = card({ sol_col: "5.4", sol_sto: "29.5", sol_state: "STBY" }, {});
  c._resolveLate();
  for (const [slot, id] of Object.entries(IDS)) assert.equal(c._config.entities[slot], id);
});

test("a dashboard written before the tile finds entities with older, translated ids", () => {
  const old = {
    sol_col: ["sensor.eu08l_solar1_kollektortemperatur", "4002"],
    sol_sto: ["sensor.eu08l_solar1_speichertemperatur", "4003"],
    sol_state: ["sensor.eu08l_solar1_betriebsstatus", "4001"],
  };
  const c = Object.create(loadCard().prototype);
  const states = {};
  const entities = {};
  for (const [id, register] of Object.values(old)) {
    states[id] = { entity_id: id, state: "1", attributes: { modbus_register: register } };
    entities[id] = { entity_id: id, platform: "lambda_heat_pumps" };
  }
  c._hass = { states, entities };
  c._config = { entities: {} };
  c._resolveLate();
  for (const [slot, [id]] of Object.entries(old)) assert.equal(c._config.entities[slot], id);
});

test("by day a sun, its rays turning and beams on the collector while it yields heat", () => {
  const yields = card({ sol_col: "61.2", sol_sto: "44", sol_state: "HEATING" })._solTile();
  assert.match(yields, /class="srays spin"/);
  assert.match(yields, /class="sbeam"/);
  assert.doesNotMatch(yields, /cmoon/);
  const idle = card({ sol_col: "20", sol_sto: "44", sol_state: "STBY" })._solTile();
  assert.match(idle, /class="srays"/);
  assert.doesNotMatch(idle, /sbeam/);
});

test("after sunset a moon instead of the sun", () => {
  const c = card({ sol_col: "5.4", sol_sto: "29.5", sol_state: "STBY" });
  c._hass.states["sun.sun"] = { entity_id: "sun.sun", state: "below_horizon", attributes: {} };
  c._config.entities.sun = "sun.sun";
  const html = c._solTile();
  assert.match(html, /cmoon/);
  assert.match(html, /class="scol night"/);
  assert.doesNotMatch(html, /srays/);
});
