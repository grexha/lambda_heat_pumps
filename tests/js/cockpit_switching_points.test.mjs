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

// The unit picture and compressor tile, with readings per slot; a slot is
// there when it has a reading.
function heroCard(readings) {
  const c = card(readings, { op: "CH", op2: "DHW" });
  c._has = (key) => key in readings;
  c._id = (key) => `sensor.${key}`;
  return c;
}

// The tiles of the top part, as [label, [values …]] in order.
function tiles(c) {
  c._f = () => false;
  const html = c._hpTiles("", "");
  const text = (s) => s.replace(/<[^>]+>/g, "").trim();
  return [...html.matchAll(/<div class="bd[^"]*"[^>]*><span>(.*?)<\/span><b>(.*?)<\/b>/gs)].map((m) => {
    const parts = [...m[2].matchAll(/<i class="hpv"[^>]*>(.*?)<\/i>/gs)].map((p) => text(p[1]));
    return [m[1], parts.length ? parts : [text(m[2])]];
  });
}

test("one heat pump: one unit, one value per tile", () => {
  const c = heroCard({ rating: 40, power: 900, vl: 35.2, starts_vd: 3 });
  assert.equal((c._heroUnit(c._op(), 40).match(/<image /g) || []).length, 1);
  const t = tiles(c);
  assert.ok(t.every(([, values]) => values.length === 1));
  assert.deepEqual(t[0], ["VL", ["35,2°C"]]);
});

test("two heat pumps: every heat pump tile shows both", () => {
  const c = heroCard({
    op2: 0, vl: 35.2, vl2: 33.1, rating: 40, rating2: 65, power: 900, power2: 1500,
    strom_hz: 2, strom_ww: 1, strom_hz2: 4, waerme_hz: 9, waerme_ww: 3, waerme_hz2: 10,
    starts_vd: 3, starts_vd2: 7, lz_hz: 11.2, lz_ww: 0.3, lz_hz2: 6.5,
  });
  const all = tiles(c);
  // Every tile is labelled for both and shows both, side by side.
  assert.ok(all.every(([label, values]) => label.endsWith(" 1 · 2") && values.length === 2));
  const t = Object.fromEntries(all.map(([label, values]) => [label.replace(" 1 · 2", ""), values]));
  assert.deepEqual(t["VL"], ["35,2°C", "33,1°C"]);
  assert.deepEqual(t["Verdichter"], ["40%", "65%"]);
  assert.deepEqual(t["Aufnahme"], ["0,90kW", "1,50kW"]);
  // Today's sums and the day's COP are each heat pump's own.
  assert.deepEqual(t["Strom heute"], ["3,00kWh", "4,00kWh"]);
  assert.deepEqual(t["AZ Tag"], ["4,00", "2,50"]);
  assert.deepEqual(t["Kompressorstarts heute"], ["3 ▶️", "7 ▶️"]);
  // Short, to fit twice: 11.5 h and 6.5 h.
  assert.deepEqual(t["Laufzeit heute"], ["11:30", "6:30"]);
  // The compressor tile has a bar per heat pump.
  assert.equal((c._hpTiles("", "").match(/class="mini"/g) || []).length, 2);
});

test("the tiles below switch between the heat pumps, each on its own", () => {
  const r = {
    op2: 0, lz_hz: 5, lz_hz2: 2, strom_hz: 3, strom_hz2: 1.5, waerme_hz: 12, waerme_hz2: 4.5,
    e_in: 100, e_out: 400, e_in2: 100, e_out2: 350,
  };
  const c = heroCard(r);
  c._help = () => "";
  c._ring = (p, col, label, value) => `[${label} ${value}]`;
  c._hass = { states: {}, entities: {} };
  c._config = { entities: {} };
  // Heat pump 1 to start with, and a switch in each tile.
  assert.match(c._tileRuntime(), /data-ent="sensor\.lz_hz"[^>]*>.*?<b>5 h 00<\/b>/s);
  assert.match(c._tileEnergy(), /data-act="hp" data-tile="energy" data-hp="2"/);
  assert.match(c._tileEff(), /\[gesamt 4,00\]/);
  // Heat pump 2 in the energy tile only.
  c._hpSel().energy = "2";
  assert.match(c._tileEnergy(), /data-ent="sensor\.strom_hz2"/);
  assert.match(c._tileEnergy(), /<em>1,50 kWh<\/em>/);
  assert.match(c._tileEff(), /\[gesamt 4,00\]/);
  c._hpSel().eff = "2";
  assert.match(c._tileEff(), /\[gesamt 3,50\]/);
});

test("one heat pump: no switch in the tiles below", () => {
  const c = heroCard({ lz_hz: 5, strom_hz: 3 });
  c._help = () => "";
  c._hpSel().energy = "2"; // left over from an earlier second heat pump
  assert.doesNotMatch(c._tileRuntime() + c._tileEnergy(), /data-act="hp"/);
  assert.match(c._tileEnergy(), /data-ent="sensor\.strom_hz"/);
});

test("heat pump 2's values convert like heat pump 1's", () => {
  const c = card();
  const kw = { attributes: { unit_of_measurement: "kW" } };
  assert.equal(c._unitFactor("power2", kw), c._unitFactor("power", kw));
  assert.equal(c._unitFactor("power2", kw), 1000);
});

test("a second heat pump stands behind the first, in its own colour", () => {
  const c = heroCard({ rating: 40, power: 900, op2: 0, rating2: 0 });
  const svg = c._heroUnit(c._op(), 40);
  assert.equal((svg.match(/<image /g) || []).length, 2);
  // Drawn first, so behind; hot water blue, heating orange in front.
  assert.ok(svg.indexOf("#38bdf8") < svg.indexOf("#fb923c"));
  // Its fan stands while its compressor does.
  assert.match(svg, /animation:none/);
});

test("heat pump 2's entities are the twins of heat pump 1's, in any language", () => {
  const ids = [
    "sensor.eu08l_hp1_betriebsstatus", "sensor.eu08l_hp2_betriebsstatus",
    "sensor.eu08l_hp1_vorlauf", "sensor.eu08l_hp2_vorlauf",
    "sensor.eu08l_hp1_heizenergie_taglich", "sensor.eu08l_hp2_heizenergie_taglich",
    // Heat pump 2's entity under another prefix.
    "sensor.eu08l_hp1_heating_runtime_daily", "sensor.fake_hp2_heating_runtime_daily",
  ];
  const c = card();
  c._config = {
    entities: { op: ids[0], vl: ids[2], strom_hz: ids[4], lz_hz: ids[6] },
  };
  c._hass = {
    entities: Object.fromEntries(ids.map((id) => [id, { entity_id: id, platform: "lambda_heat_pumps" }])),
    states: {},
  };
  const map = c._resolveMap(1);
  assert.equal(map.op2, "sensor.eu08l_hp2_betriebsstatus");
  assert.equal(map.vl2, "sensor.eu08l_hp2_vorlauf");
  assert.equal(map.strom_hz2, "sensor.eu08l_hp2_heizenergie_taglich");
  assert.equal(map.lz_hz2, "sensor.fake_hp2_heating_runtime_daily");
  // No twin, no slot.
  assert.equal(map.rl2, undefined);
});

test("heat pump 2 stays when Lovelace sets the config again", () => {
  // The dashboard as written before heat pump 2's slots existed.
  const config = { entities: { op: "sensor.x_hp1_status" } };
  const ids = ["sensor.x_hp1_status", "sensor.x_hp2_status"];
  const hass = {
    entities: Object.fromEntries(ids.map((id) => [id, { entity_id: id, platform: "lambda_heat_pumps" }])),
    states: Object.fromEntries(ids.map((id) => [id, { state: "CH", attributes: {} }])),
    devices: {},
  };
  const Card = loadCard();
  const c = Object.create(Card.prototype);
  c.shadowRoot = { addEventListener() {} };
  c._loadSettings = () => {};
  c._applyTheme = () => {};
  c._scheduleRender = () => {};
  const setHass = Object.getOwnPropertyDescriptor(Card.prototype, "hass").set;

  c.setConfig(config);
  setHass.call(c, hass);
  assert.equal(c._config.entities.op2, "sensor.x_hp2_status");
  // Lovelace hands the same config over again; the registry is unchanged.
  c.setConfig(config);
  setHass.call(c, hass);
  assert.equal(c._config.entities.op2, "sensor.x_hp2_status");
});

test("a renamed second heat pump is found by its register", () => {
  const ent = (entity_id, device_id) => ({ entity_id, device_id, platform: "lambda_heat_pumps" });
  const entities = [
    ent("sensor.eu08l_hp1_betriebsstatus", "hp1"),
    ent("sensor.garage_wp_status", "hp2"),
    ent("sensor.garage_wp_verdichter", "hp2"),
    // A second controller with a heat pump 2 of its own.
    ent("sensor.other_hp2_betriebsstatus", "other_hp2"),
  ];
  // As Home Assistant hands them over: text.
  const register = {
    "sensor.eu08l_hp1_betriebsstatus": "1003",
    "sensor.garage_wp_status": "1103",
    "sensor.garage_wp_verdichter": "1110",
    "sensor.other_hp2_betriebsstatus": "1103",
  };
  const c = card();
  c._config = { entities: { op: "sensor.eu08l_hp1_betriebsstatus" } };
  c._hass = {
    entities: Object.fromEntries(entities.map((e) => [e.entity_id, e])),
    states: Object.fromEntries(
      Object.entries(register).map(([id, r]) => [id, { state: "CH", attributes: { modbus_register: r } }]),
    ),
    devices: {
      hp1: { via_device_id: "ctrl" }, hp2: { via_device_id: "ctrl" }, other_hp2: { via_device_id: "ctrl2" },
    },
  };
  const map = c._resolveMap(1);
  assert.equal(map.op2, "sensor.garage_wp_status");
  assert.equal(map.rating2, "sensor.garage_wp_verdichter");
});

test("the heating circuit block says it is an estimate", () => {
  const html = card(CIRCUIT, { hc_state: "HEATING" })._spHc();
  assert.match(html, /<small class="tag cp">geschätzt<\/small>/);
});
