// The analysis window (overview and monthly table) in the Lambda Cockpit card.
//
// Run from the repository root:  node --test tests/js/cockpit_months.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const SOURCE = readFileSync(
  new URL("../../custom_components/lambda_heat_pumps/frontend/lambda-cockpit-card.js", import.meta.url),
  "utf8",
);

function loadCard(storage = new Map()) {
  const defined = new Map();
  const context = {
    HTMLElement: class {},
    customElements: { get: (n) => defined.get(n), define: (n, c) => defined.set(n, c) },
    localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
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
  const card = defined.get("lambda-cockpit-card");
  card.prototype.english = () => vm.runInContext('LCC_LANG = "en"', context);
  return card;
}

const start = (year, month) => new Date(year, month - 1, 1).getTime();
const rows = (...list) => list.map(([year, month, change]) => ({ start: start(year, month), change }));

// Ids as an old German installation has them; only the translation key tells them apart.
const COUNTERS = {
  compressor_power_consumption_accumulated: "verdichter_energie_gesamt",
  compressor_thermal_energy_output_accumulated: "warmeenergie_gesamt",
  compressor_start_cycling_total: "kompressor_starts_gesamt",
  heating_energy_total: "heizenergie_gesamt",
  heating_thermal_energy_total: "heizwarmeenergie_gesamt",
  heating_runtime_total: "heating_runtime_total",
  stby_energy_total: "stby_energy_total",
  heating_cycling_total: "heizzyklen_gesamt",
  cooling_energy_total: "kuhlenergie_gesamt",
  cooling_cycling_total: "kuhlzyklen_gesamt",
};

function card(stats, { pumps = 1, entities = {}, days = {}, live = {}, storage } = {}) {
  const c = Object.create(loadCard(storage).prototype);
  c._config = { entities: { op: "sensor.eu08l_hp1_status", ...entities } };
  c._hass = { states: {}, entities: {} };
  for (let hp = 1; hp <= pumps; hp++) {
    const add = (name, key) => {
      const id = `sensor.eu08l_hp${hp}_${name}`;
      c._hass.entities[id] = { entity_id: id, platform: "lambda_heat_pumps", device_id: `dev${hp}`, translation_key: key };
      c._hass.states[id] = { entity_id: id, state: "1", attributes: {} };
    };
    add("status", "operating_state");
    for (const [key, name] of Object.entries(COUNTERS)) add(name, key);
    for (const key of Object.keys(live)) if (!COUNTERS[key]) add(key, key);
  }
  if (pumps > 1) c._config.entities.op2 = "sensor.eu08l_hp2_status";
  c._hass.callWS = async (message) => {
    c.asked = { ...c.asked, [message.period]: message };
    if (message.period === "month") c.starts = [...(c.starts || []), new Date(message.start_time).getFullYear()];
    if (stats instanceof Error) throw stats;
    return message.period === "day" ? days : stats;
  };
  for (const [key, [state, unit]] of Object.entries(live)) {
    const entity = Object.values(c._hass.entities).find((e) => e.translation_key === key);
    c._hass.states[entity.entity_id] = { state, attributes: { unit_of_measurement: unit } };
  }
  c._monthTab = "months";
  c._render = () => {};
  return c;
}

const id = (key, hp = 1) => `sensor.eu08l_hp${hp}_${COUNTERS[key]}`;
const group = (c, name, year, sfx = "") => c._monthRows(c._months[sfx], year, c._monthGroups(sfx)).find((g) => g.id === name);

// Marks heating's total as counted from an external meter, as the integration does.
const metered = (c) => {
  c._hass.states[id("heating_energy_total")].attributes.meter = "sensor.meter";
  return c;
};

test("counters are found by their key, whatever language the id is in", async () => {
  const c = card({});
  // Standby only where it is used.
  const all = (...without) => Object.fromEntries(Object.keys(COUNTERS).filter((k) => !without.includes(k)).map((k) => [k, id(k)]));
  assert.deepEqual({ ...c._monthEntities("") }, all("stby_energy_total"));
  assert.deepEqual({ ...metered(c)._monthEntities("") }, all());
});

test("an entity set in the card YAML wins, one that is gone does not", () => {
  const own = card({}, { entities: { e_in: "sensor.meter" } });
  assert.equal(own._monthEntities("").compressor_power_consumption_accumulated, id("compressor_power_consumption_accumulated"));
  own._hass.states["sensor.meter"] = { state: "1", attributes: {} };
  assert.equal(own._monthEntities("").compressor_power_consumption_accumulated, "sensor.meter");
});

test("the button is only there with a counter to show; the totals alone are enough", () => {
  const c = card({});
  assert.deepEqual(Object.keys(c._monthEntities("", true)), []); // period sensors off
  assert.match(c._reportButton(), /data-act="months"/);
  for (const [key, e] of Object.entries(c._hass.entities)) if (e.translation_key !== "operating_state") delete c._hass.entities[key];
  assert.equal(c._reportButton(), "");
});

test("without the daily sensors the overview takes today from the statistics", async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const c = card({}, { days: { [id("heating_energy_total")]: [{ start: today.getTime(), change: 7.5 }] } });
  await c._loadMonths();
  const today_ = c._overview("", new Date()).find((g) => g.id === "heating").rows.input.today;
  assert.equal(today_.v, 7.5);
  assert.equal(today_.ent, undefined);
});

test("Home Assistant is asked for the change per month, in kWh and hours", async () => {
  const c = card({});
  await c._loadMonths();
  assert.deepEqual(Object.keys(c.asked).sort(), ["day", "month"]);
  for (const asked of Object.values(c.asked)) {
    assert.equal(asked.type, "recorder/statistics_during_period");
    assert.deepEqual([...asked.types], ["change"]);
    assert.deepEqual({ ...asked.units }, { energy: "kWh", duration: "h" });
  }
});

test("months, coefficient and sum of a year", async () => {
  const c = card({
    [id("compressor_power_consumption_accumulated")]: rows([2025, 12, 478.233], [2026, 1, 646.365], [2026, 7, 14.115]),
    [id("compressor_thermal_energy_output_accumulated")]: rows([2025, 12, 2404.65], [2026, 1, 2869.921], [2026, 7, 86.67]),
    [id("compressor_start_cycling_total")]: rows([2025, 12, 39], [2026, 1, 141], [2026, 7, 24]),
  });
  await c._loadMonths();
  const g = group(c, "all_modes", 2026);
  assert.equal(g.months[0].input.v, 646.365);
  assert.ok(Number.isNaN(g.months[1].input.v));
  assert.equal(g.sum.starts.v, 165);
  assert.equal(g.months[0].cop.v.toFixed(2), "4.44");
  // December 2025 belongs to its own year.
  assert.equal(group(c, "all_modes", 2025).months[11].input.v, 478.233);
  assert.ok(!g.cols.includes("hours"));
});

test("the year's coefficient is the ratio of the sums, not the mean of the months'", async () => {
  const c = card({
    [id("heating_energy_total")]: rows([2025, 12, 1], [2026, 1, 600], [2026, 7, 10]),
    [id("heating_thermal_energy_total")]: rows([2025, 12, 4], [2026, 1, 2400], [2026, 7, 60]),
  });
  await c._loadMonths();
  assert.equal(group(c, "heating", 2026).sum.cop.v.toFixed(2), (2460 / 610).toFixed(2));
});

test("with an external meter the total adds up the modes and standby", async () => {
  const c = metered(card({
    [id("compressor_power_consumption_accumulated")]: rows([2025, 12, 1], [2026, 1, 392]),
    [id("compressor_thermal_energy_output_accumulated")]: rows([2025, 12, 1], [2026, 1, 2256]),
    [id("heating_energy_total")]: rows([2025, 12, 1], [2026, 1, 440]),
    [id("heating_thermal_energy_total")]: rows([2025, 12, 1], [2026, 1, 2100]),
    [id("stby_energy_total")]: rows([2025, 12, 1], [2026, 1, 10]),
    [id("compressor_start_cycling_total")]: rows([2025, 12, 1], [2026, 1, 19]),
  }));
  await c._loadMonths();
  const january = group(c, "all_modes", 2026).months[0];
  assert.equal(january.input.v, 450);
  assert.equal(january.heat.v, 2100);
  assert.equal(january.cop.v.toFixed(2), "4.67");
  assert.equal(january.starts.v, 19);
  c._monthYear = 2026;
  for (const tab of ["overview", "months"]) {
    c._monthTab = tab;
    const html = c._renderMonthsPopup();
    assert.match(html, /Wärmepumpe gesamt/);
    assert.match(html, /mit dem externen Zähler/);
    assert.doesNotMatch(html, /Verdichter|Zähler der Lambda/);
  }
});

// As on an installation whose modes were counted later than the Lambda's own counters.
const later = () => metered(card({
  [id("compressor_power_consumption_accumulated")]: rows([2024, 10, 35], [2025, 11, 332], [2025, 12, 478], [2026, 1, 646], [2026, 3, 281], [2026, 4, 130]),
  [id("compressor_thermal_energy_output_accumulated")]: rows([2024, 10, 251], [2025, 11, 1883], [2025, 12, 2405], [2026, 1, 2870], [2026, 3, 1581], [2026, 4, 930]),
  [id("heating_energy_total")]: rows([2025, 12, 256], [2026, 1, 763], [2026, 3, 353], [2026, 4, 191]),
  [id("heating_thermal_energy_total")]: rows([2026, 3, 1394], [2026, 4, 934]),
}));

test("months before the external meter are filled from the Lambda's own counters", async () => {
  const c = later();
  await c._loadMonths();
  const cells = (year, month) => {
    const { input, heat, cop } = group(c, "all_modes", year).months[month - 1];
    return [input.v, !!input.lambda, heat.v, !!heat.lambda, cop.v.toFixed(2), !!cop.lambda];
  };
  assert.deepEqual(cells(2025, 11), [332, true, 1883, false, "5.67", true]);
  // Counted by the modes only from some day in December on.
  assert.deepEqual(cells(2025, 12), [478, true, 2405, false, "5.03", true]);
  // The meter's power is complete, only the modes' heat is missing or began in the month.
  assert.deepEqual(cells(2026, 1), [763, false, 2870, false, "3.76", false]);
  assert.deepEqual(cells(2026, 3), [353, false, 1581, false, "4.48", false]);
  assert.deepEqual(cells(2026, 4), [191, false, 934, false, "4.89", false]);
  // The modes themselves have nothing to fall back on.
  assert.ok(Number.isNaN(group(c, "heating", 2025).months[10].input.v));
});

test("the year's coefficient never mixes the external meter with the Lambda's counter", async () => {
  const c = later();
  await c._loadMonths();
  const only = group(c, "all_modes", 2025).sum;
  assert.equal(only.cop.v, (1883 + 2405) / (332 + 478));
  assert.equal(only.cop.lambda, true);
  assert.equal(only.input.lambda, true);
  // A meter from February on, after a January of the Lambda's counter.
  const mixed = metered(card({
    [id("compressor_power_consumption_accumulated")]: rows([2024, 12, 1], [2025, 1, 100], [2025, 2, 80], [2025, 3, 80]),
    [id("compressor_thermal_energy_output_accumulated")]: rows([2024, 12, 1], [2025, 1, 500], [2025, 2, 400], [2025, 3, 400]),
    [id("heating_energy_total")]: rows([2025, 2, 50], [2025, 3, 100]),
    [id("heating_thermal_energy_total")]: rows([2025, 2, 200], [2025, 3, 400]),
  }));
  await mixed._loadMonths();
  const { input, cop } = group(mixed, "all_modes", 2025).sum;
  assert.deepEqual([input.v, input.lambda, cop.v, cop.lambda], [280, true, 4, false]);
});

test("a heat meter of its own is marked as well, the Lambda's power then is not", async () => {
  const c = later();
  c._hass.states[id("heating_energy_total")].attributes = {};
  c._hass.states[id("heating_thermal_energy_total")].attributes.meter = "sensor.heat";
  await c._loadMonths();
  const { input, heat, cop } = group(c, "all_modes", 2025).months[10];
  assert.deepEqual([!!input.lambda, !!heat.lambda, cop.lambda], [false, true, true]);
});

test("a new installation keeps the external meter in its first month", async () => {
  const c = metered(card({
    [id("compressor_power_consumption_accumulated")]: rows([2026, 3, 80]),
    [id("compressor_thermal_energy_output_accumulated")]: rows([2026, 3, 450]),
    [id("heating_energy_total")]: rows([2026, 3, 100]),
    [id("heating_thermal_energy_total")]: rows([2026, 3, 450]),
  }));
  await c._loadMonths();
  const { input, cop } = group(c, "all_modes", 2026).months[2];
  assert.deepEqual([input.v, input.began, !!input.lambda, cop.v], [100, true, false, 4.5]);
});

test("window and CSV mark the Lambda's counter and explain it only where it is shown", async () => {
  const c = later();
  await c._loadMonths();
  c._monthYear = 2025;
  assert.match(c._renderMonthsPopup(), />478,0<sup>L<\/sup>/);
  assert.match(c._renderMonthsPopup(), /L = Zähler der Lambda/);
  c._monthYear = 2026;
  assert.doesNotMatch(c._renderMonthsPopup(), /<sup>L|L = Zähler/);
  const lines = c._monthsCsv().text.slice(1).trimEnd().split("\r\n").map((l) => l.split(";"));
  assert.ok(lines.every((l) => l.length === lines[0].length));
  assert.equal(lines[0].at(-1), "Zähler der Lambda");
  assert.equal(lines.find((l) => l[0] === "2025-12").at(-1), "Wärmepumpe gesamt Strom (kWh) / Wärmepumpe gesamt AZ");
  assert.equal(lines.find((l) => l[0] === "2026-01").at(-1), "");
});

test("the total has no coefficient for a month in which a mode's heat is missing", async () => {
  const c = metered(card({
    [id("heating_energy_total")]: rows([2025, 12, 1], [2026, 1, 100]),
    [id("heating_thermal_energy_total")]: rows([2025, 12, 1], [2026, 1, 450]),
    [id("cooling_energy_total")]: rows([2025, 12, 0], [2026, 1, 20]),
  }));
  await c._loadMonths();
  assert.ok(Number.isNaN(group(c, "all_modes", 2026).months[0].cop.v));
});

test("the efficiency ring follows an external meter, without one the Lambda's counters", () => {
  const c = card({}, {
    entities: { e_in: id("compressor_power_consumption_accumulated"), e_out: id("compressor_thermal_energy_output_accumulated") },
    live: {
      compressor_power_consumption_accumulated: ["5000", "kWh"], compressor_thermal_energy_output_accumulated: ["27500", "kWh"],
      heating_energy_total: ["1600", "kWh"], heating_thermal_energy_total: ["7650", "kWh"],
      stby_energy_total: ["100", "kWh"], cooling_energy_total: ["0", "kWh"],
    },
  });
  c._ring = (pct, color, label, value) => `[${label} ${value}]`;
  assert.match(c._tileEff(), /\[gesamt 5,50\]/);
  c._hass.states[id("heating_energy_total")].attributes.meter = "sensor.meter";
  assert.match(c._tileEff(), /\[gesamt 4,50\]/);
  // Cooling used power, but its heat counter is missing: no number beats a wrong one.
  c._hass.states[id("cooling_energy_total")].state = "50";
  assert.match(c._tileEff(), /\[gesamt –\]/);
});

test("a month of standby only has no coefficient, but counts for the year's", async () => {
  const c = metered(card({
    [id("heating_energy_total")]: rows([2025, 12, 1], [2026, 5, 90], [2026, 7, 0]),
    [id("heating_thermal_energy_total")]: rows([2025, 12, 1], [2026, 5, 500], [2026, 7, 0]),
    [id("stby_energy_total")]: rows([2025, 12, 1], [2026, 7, 10]),
  }));
  await c._loadMonths();
  const g = group(c, "all_modes", 2026);
  assert.ok(Number.isNaN(g.months[6].cop.v));
  assert.equal(g.sum.cop.v, 5);
});

test("no coefficient for the month in which only one of the counters began", async () => {
  const c = card({
    [id("heating_energy_total")]: rows([2026, 2, 422.63], [2026, 3, 315.794], [2026, 4, 152.56]),
    [id("heating_thermal_energy_total")]: rows([2026, 3, 1276.64], [2026, 4, 792.49]),
  });
  await c._loadMonths();
  const g = group(c, "heating", 2026);
  assert.ok(Number.isNaN(g.months[1].cop.v));
  assert.ok(Number.isNaN(g.months[2].cop.v));
  assert.equal(g.months[2].heat.began, true);
  assert.equal(g.sum.cop.v.toFixed(2), (792.49 / 152.56).toFixed(2));
});

test("a new installation gets a coefficient for its first month", async () => {
  const c = card({
    [id("heating_energy_total")]: rows([2026, 3, 100]),
    [id("heating_thermal_energy_total")]: rows([2026, 3, 450]),
  });
  await c._loadMonths();
  assert.equal(group(c, "heating", 2026).months[2].cop.v, 4.5);
});

test("a month without power has no coefficient", async () => {
  const c = card({
    [id("heating_energy_total")]: rows([2026, 5, 95.08], [2026, 6, 0]),
    [id("heating_thermal_energy_total")]: rows([2026, 5, 519.32], [2026, 6, 0]),
  });
  await c._loadMonths();
  assert.ok(Number.isNaN(group(c, "heating", 2026).months[5].cop.v));
});

test("each heat pump has its own values", async () => {
  const c = card(
    { [id("heating_energy_total", 1)]: rows([2026, 1, 10]), [id("heating_energy_total", 2)]: rows([2026, 1, 20]) },
    { pumps: 2 },
  );
  await c._loadMonths();
  assert.equal(group(c, "heating", 2026).months[0].input.v, 10);
  assert.equal(group(c, "heating", 2026, "2").months[0].input.v, 20);
});

test("the popup marks a counter's first month and shows cooling only when there was some", async () => {
  const year = new Date().getFullYear();
  const heating = { [id("heating_energy_total")]: rows([year - 1, 3, 315.794]) };
  const c = card({ ...heating, [id("cooling_energy_total")]: rows([year - 1, 3, 0]) });
  await c._loadMonths();
  c._monthYear = year - 1;
  let html = c._renderMonthsPopup();
  assert.match(html, />315,8<sup>\*<\/sup>/);
  assert.doesNotMatch(html, /Kühlen/);
  const cooled = card({ ...heating, [id("cooling_energy_total")]: rows([year - 1, 7, 12]) });
  await cooled._loadMonths();
  cooled._monthYear = year - 1;
  html = cooled._renderMonthsPopup();
  assert.match(html, /Kühlen/);
});

test("the years end at the first one recorded and at the current one", async () => {
  const year = new Date().getFullYear();
  const c = card({ [id("heating_energy_total")]: rows([year - 1, 3, 1]) });
  await c._loadMonths();
  c._monthYear = year;
  assert.match(c._renderMonthsPopup(), /data-dir="-1"/);
  assert.doesNotMatch(c._renderMonthsPopup(), /data-dir="1"/);
  c._monthYear = year - 1;
  assert.doesNotMatch(c._renderMonthsPopup(), /data-dir="-1"/);
});

test("the CSV has every month since recording began, readable for a German spreadsheet", async () => {
  const year = new Date().getFullYear();
  const c = card({
    [id("heating_energy_total")]: rows([year - 1, 2, 422.63], [year - 1, 3, 1315.794], [year, 1, 700]),
    [id("heating_thermal_energy_total")]: rows([year - 1, 3, 1276.64], [year, 1, 2800]),
    [id("compressor_start_cycling_total")]: rows([year - 1, 2, 84]),
  });
  await c._loadMonths();
  const { name, text } = c._monthsCsv();
  assert.equal(name, `lambda-monatswerte-wp1-${year - 1}-${year}.csv`);
  assert.equal(text.charCodeAt(0), 0xfeff);
  const lines = text.slice(1).trimEnd().split("\r\n").map((l) => l.split(";"));
  const cell = (month, column) => lines.find((l) => l[0] === month)[lines[0].indexOf(column)];
  assert.ok(lines.every((l) => l.length === lines[0].length));
  assert.equal(lines[1][0], `${year - 1}-02`);
  // February to December, then this year up to the current month.
  assert.equal(lines.length - 1, 11 + new Date().getMonth() + 1);
  assert.equal(cell(`${year - 1}-03`, "Heizen Strom (kWh)"), "1315,79");
  assert.equal(cell(`${year - 1}-02`, "Wärmepumpe gesamt Starts"), "84");
  assert.equal(cell(`${year - 1}-02`, "Heizen Wärme (kWh)"), "");
  assert.equal(cell(`${year - 1}-03`, "Heizen AZ"), "");
  assert.equal(cell(`${year}-01`, "Heizen AZ"), "4,00");
  assert.equal(cell(`${year - 1}-02`, "Unvollständig"), "Wärmepumpe gesamt Starts / Heizen Strom (kWh)");
  assert.equal(cell(`${year - 1}-03`, "Unvollständig"), "Heizen Wärme (kWh)");
  assert.ok(!lines[0].some((h) => h.startsWith("Kühlen")));
});

test("the CSV in English, of heat pump 2, with cooling from any year", async () => {
  const year = new Date().getFullYear();
  const c = card(
    { [id("heating_energy_total", 2)]: rows([year, 1, 10.5]), [id("cooling_energy_total", 2)]: rows([year, 1, 3]) },
    { pumps: 2 },
  );
  await c._loadMonths();
  c._hpSelected = { months: "2" };
  c.english();
  const { name, text } = c._monthsCsv();
  assert.equal(name, `lambda-monthly-values-hp2-${year}.csv`);
  const lines = text.slice(1).split("\r\n").map((l) => l.split(","));
  assert.equal(lines[1][lines[0].indexOf("Heating Power (kWh)")], "10.50");
  assert.equal(lines[1][lines[0].indexOf("Cooling Power (kWh)")], "3.00");
});

const NOW = new Date();
const midnight = (back) => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() - back).getTime();
const overview = (c, name) => c._overview("", NOW).find((g) => g.id === name).rows;

test("the overview takes today and total from the counters, the rest from the statistics", async () => {
  const c = card(
    {
      [id("heating_energy_total")]: rows([NOW.getFullYear(), NOW.getMonth() + 1, 425.17]),
      [id("heating_thermal_energy_total")]: rows([NOW.getFullYear(), NOW.getMonth() + 1, 2005.71]),
    },
    {
      days: {
        [id("heating_energy_total")]: [{ start: midnight(1), change: 18 }, { start: midnight(0), change: 14 }],
        [id("heating_thermal_energy_total")]: [{ start: midnight(1), change: 90 }],
        [id("compressor_power_consumption_accumulated")]: [{ start: midnight(0), change: 11.5 }],
      },
      live: {
        heating_energy_daily: ["15.66", "kWh"], heating_thermal_energy_daily: ["75.57", "kWh"],
        heating_energy_total: ["1625.6", "kWh"], heating_thermal_energy_total: ["7571.74", "kWh"],
        compressor_power_consumption_accumulated: ["5898708", "Wh"],
      },
    },
  );
  await c._loadMonths();
  const heating = overview(c, "heating");
  assert.deepEqual(["today", "yesterday", "month", "year", "total"].map((p) => heating.input[p].v), [15.66, 18, 425.17, 425.17, 1625.6]);
  assert.deepEqual(["today", "yesterday", "month", "year", "total"].map((p) => heating.cop[p].v.toFixed(2)), ["4.83", "5.00", "4.72", "4.72", "4.66"]);
  // The Lambda's own counter has none for today, so the statistics fill in; its total comes in Wh.
  const compressor = overview(c, "all_modes");
  assert.equal(compressor.input.today.v, 11.5);
  assert.equal(compressor.input.total.v.toFixed(1), "5898.7");
});

test("the year's coefficient leaves out months in which only power was recorded", async () => {
  const year = NOW.getFullYear();
  const c = card({
    [id("heating_energy_total")]: rows([year, 1, 1000], [year, 2, 100]),
    [id("heating_thermal_energy_total")]: rows([year - 1, 12, 1], [year, 2, 480]),
  });
  await c._loadMonths();
  const heating = overview(c, "heating");
  assert.equal(heating.input.year.v, 1100);
  assert.equal(heating.cop.year.v, 4.8);
});

test("the window opens on the overview, without cooling if there never was any", async () => {
  const live = { heating_energy_total: ["10", "kWh"], cooling_energy_total: ["0", "kWh"], cooling_cycling_total: ["0", "cycles"] };
  const c = card({}, { live });
  c._monthTab = undefined;
  await c._loadMonths();
  const html = c._renderMonthsPopup();
  assert.match(html, /class="panel ov"/);
  assert.match(html, /Heizen/);
  assert.doesNotMatch(html, /Kühlen/);
  assert.doesNotMatch(html, /class="csv"/);
  c._hass.states[id("cooling_energy_total")].state = "5.25";
  assert.match(c._renderMonthsPopup(), /Kühlen/);
});

// The browser's store as a visit `daysAgo` left it, the whole history read `fullAgo` days ago.
const visited = (id, values, first, daysAgo, fullAgo) =>
  new Map([["lambda-cockpit-months", JSON.stringify(Object.fromEntries(Object.keys(COUNTERS).map((k) => {
    const mine = COUNTERS[k] && id === `sensor.eu08l_hp1_${COUNTERS[k]}`;
    return [`sensor.eu08l_hp1_${COUNTERS[k]}`, { values: mine ? values : {}, first: mine ? first : null, upto: Date.now() - daysAgo * 864e5, full: Date.now() - fullAgo * 864e5 }];
  })))]]);

test("the overview shows the counters at once, while the statistics are still being read", async () => {
  const c = card({}, { live: { heating_energy_total: ["1625.6", "kWh"] } });
  c._monthTab = undefined;
  const drawn = [];
  c._render = () => drawn.push(c._renderMonthsPopup());
  const loading = c._loadMonths();
  const html = drawn[0];
  assert.match(html, />1\.626</);
  assert.match(html, />…</);
  await loading;
  assert.doesNotMatch(drawn.at(-1), />…</);
});

test("a second visit shows the kept months at once and reads only the recent ones", async () => {
  const [y, m] = [NOW.getFullYear(), NOW.getMonth() + 1];
  const heating = id("heating_energy_total");
  const storage = visited(heating, { "2024-10": 35, [`${y}-${m}`]: 5 }, "2024-10", 0.1, 0.5);
  const c = card({ [heating]: rows([y, m, 7]) }, { storage });
  const loading = c._loadMonths();
  assert.equal(group(c, "heating", 2024).months[9].input.v, 35);
  await loading;
  assert.equal(c.starts.length, 1);
  assert.ok(c.starts[0] >= y - 1);
  assert.equal(group(c, "heating", y).months[m - 1].input.v, 7);
  assert.equal(group(c, "heating", 2024).months[9].input.v, 35);
  // The first month stays the first.
  assert.equal(group(c, "heating", 2024).months[9].input.began, true);
  assert.equal(JSON.parse(storage.get("lambda-cockpit-months"))[heating].values[`${y}-${m}`], 7);
});

test("months since a visit long ago are read again from the one it was in", async () => {
  const storage = visited(id("heating_energy_total"), {}, null, 400, 0);
  const c = card({}, { storage });
  await c._loadMonths();
  assert.equal(c.asked.month.start_time.slice(0, 10), new Date(Date.now() - 401 * 864e5).toISOString().slice(0, 10));
});

test("once a day the whole history is read again and replaces what was kept", async () => {
  const heating = id("heating_energy_total");
  const storage = visited(heating, { "2024-10": 999 }, "2024-10", 1.5, 1.5);
  const c = card({ [heating]: rows([2024, 11, 30]) }, { storage });
  await c._loadMonths();
  assert.equal(c.starts.at(-1), 2000);
  assert.ok(Number.isNaN(group(c, "heating", 2024).months[9].input.v));
  assert.equal(group(c, "heating", 2024).months[10].input.v, 30);
});

// A click on one of the window's buttons.
const click = (c, act) => c._onClick({ composedPath: () => [{ dataset: { act } }], stopPropagation() {} });

test("reload reads everything again, and keeps the old values until the new ones are there", async () => {
  const heating = id("heating_energy_total");
  const year = NOW.getFullYear();
  const storage = visited(heating, { "2024-10": 999 }, "2024-10", 0.1, 0.1);
  storage.set("lambda-cockpit-house", JSON.stringify({ "sensor.pv": { values: {}, upto: 1, full: 5 } }));
  storage.set("lambda-cockpit-temps", JSON.stringify({ id: "x", months: {}, upto: 1, full: 5 }));
  const c = card({ [heating]: rows([2024, 11, 30], [year, 1, 4]) }, { storage });
  await c._loadMonths();
  assert.equal(group(c, "heating", 2024).months[9].input.v, 999); // kept, not asked for again
  assert.match(c._renderMonthsPopup(), /data-act="month-reload"[^>]*>↻ Neu laden</);

  let fail = true;
  const ask = c._hass.callWS;
  c._hass.callWS = async (message) => {
    if (fail) throw new Error("down");
    return ask(message);
  };
  const reload = async () => {
    const done = [];
    const load = c._loadReport;
    c._loadReport = function () { const p = load.call(this); done.push(p); return p; };
    click(c, "month-reload");
    assert.match(c._renderMonthsPopup(), /<button class="csv" disabled[^>]*>↻ Lade …</);
    click(c, "month-reload"); // a second click while it is reading
    assert.equal(done.length, 1);
    await done[0];
    c._loadReport = load;
  };
  await reload();
  assert.equal(group(c, "heating", 2024).months[9].input.v, 999);
  assert.match(c._renderMonthsPopup(), /down/);

  fail = false;
  await reload();
  assert.ok(Number.isNaN(group(c, "heating", 2024).months[9].input.v));
  assert.equal(group(c, "heating", 2024).months[10].input.v, 30);
  assert.ok(c.starts.includes(new Date(Date.UTC(2000, 0, 1)).getFullYear()));
  for (const key of ["house", "temps"]) assert.doesNotMatch(storage.get(`lambda-cockpit-${key}`), /"full":5/);
});

test("the overview marks the Lambda's counter for month and year as well", async () => {
  const [y, m] = [NOW.getFullYear(), NOW.getMonth() + 1];
  const c = metered(card({
    [id("compressor_power_consumption_accumulated")]: rows([y - 1, 1, 1], [y, m, 80]),
    [id("compressor_thermal_energy_output_accumulated")]: rows([y - 1, 1, 1], [y, m, 400]),
    [id("heating_energy_total")]: rows([y, m, 20]),
    [id("heating_thermal_energy_total")]: rows([y, m, 80]),
  }));
  await c._loadMonths();
  c._monthTab = "overview";
  const html = c._renderMonthsPopup();
  assert.equal(html.match(/80,0<\/span><sup>L<\/sup>/g).length, 2);
  assert.match(html, /L = Zähler der Lambda/);
});

test("a failed query leaves the kept months on screen", async () => {
  const heating = id("heating_energy_total");
  const storage = visited(heating, { [`${NOW.getFullYear()}-1`]: 12.5 }, `${NOW.getFullYear()}-1`, 0.1, 0.1);
  const c = card(new Error("down"), { storage });
  c._monthYear = NOW.getFullYear();
  await c._loadMonths();
  const html = c._renderMonthsPopup();
  assert.match(html, /down/);
  assert.match(html, />12,5/);
});

test("nothing recorded and a failed query say so", async () => {
  const empty = card({});
  await empty._loadMonths();
  assert.match(empty._renderMonthsPopup(), /Keine Werte/);
  const failed = card(new Error("recorder <off>"));
  await failed._loadMonths();
  assert.match(failed._renderMonthsPopup(), /recorder &lt;off&gt;/);
});

// The outside temperature next to the months.
const AT = "sensor.eu08l_ambient_temperature_calculated";
const withTemps = async (days, { unit = "°C", storage, stats = {}, ...rest } = {}) => {
  const c = card(stats, { entities: { atcalc: AT }, storage, ...rest });
  c._hass.states[AT] = { state: "5", attributes: { unit_of_measurement: unit } };
  const other = c._hass.callWS;
  c._hass.callWS = async (message) => {
    if (message.statistic_ids?.[0] !== AT) return other(message);
    c.askedTemps = message;
    if (days instanceof Error) throw days;
    return { [AT]: days };
  };
  await c._loadMonths();
  await c._loadTemps();
  return c;
};
const day = (year, month, date, mean, min = mean - 2, max = mean + 2) => ({ start: new Date(year, month - 1, date).getTime(), mean, min, max });
const fullMonth = (year, month, mean) => Array.from({ length: new Date(year, month, 0).getDate() }, (_, i) => day(year, month, i + 1, mean));

test("a month's outside temperature is the mean of its days, with the lowest and highest value", async () => {
  const c = await withTemps([day(2026, 1, 1, 2, -3, 6), day(2026, 1, 2, 4, 1, 9), day(2026, 2, 1, 7)]);
  assert.deepEqual([...c.askedTemps.types], ["mean", "min", "max"]);
  const jan = c._temp(2026, 1);
  assert.deepEqual([jan.mean, jan.min, jan.max], [3, -3, 9]);
  assert.ok(Number.isNaN(c._temp(2026, 3).mean));
});

test("a day without a sensor value does not spoil its month", async () => {
  const c = await withTemps([day(2026, 1, 1, 4), day(2026, 1, 2, -20, -300, 5), { start: start(2026, 1), mean: null, min: null, max: null }]);
  assert.equal(c._temp(2026, 1).mean, 4);
  assert.equal(c._temp(2026, 1).min, 2);
  // In °F -55 is a real temperature, -572 is not.
  const f = await withTemps([day(2026, 1, 1, -50, -55, -40), day(2026, 1, 2, 10, -508, 20)], { unit: "°F" });
  assert.equal(f._temp(2026, 1).min, -55);
});

test("the year has a mean only with all its months, weighted by days", async () => {
  const some = await withTemps([...fullMonth(2025, 1, 0), ...fullMonth(2025, 2, 10)]);
  assert.ok(Number.isNaN(some._temp(2025).mean));
  assert.equal(some._temp(2025).max, 12);
  const all = await withTemps(Array.from({ length: 12 }, (_, i) => fullMonth(2025, i + 1, i === 1 ? 365 / 28 : 0)).flat());
  assert.equal(all._temp(2025).mean.toFixed(6), "1.000000");
});

test("the table has the column in every row, marks the first month, and does without a sensor", async () => {
  const stats = { [id("compressor_power_consumption_accumulated")]: rows([2025, 11, 20], [2025, 12, 30]) };
  const c = await withTemps([day(2025, 11, 20, 3.5, -1, 8), ...fullMonth(2025, 12, 1)], { stats });
  c._monthYear = 2025;
  const html = c._renderMonthsPopup();
  assert.equal(html.match(/class="at"/g).length, 14); // head, twelve months, sum
  assert.match(html, /3,5<sup>\*<\/sup><small>-1,0 … 8,0<\/small>/);
  assert.match(html, /1,0<small>-1,0 … 3,0<\/small>/);
  for (const without of [await withTemps([], { stats }), await withTemps(new Error("no"), { stats })]) {
    without._monthYear = 2025;
    assert.doesNotMatch(without._renderMonthsPopup(), /class="at"/);
  }
});

test("the CSV has the temperature in three columns behind the month", async () => {
  const c = await withTemps([day(2025, 12, 1, 1.25, -1, 3)], { stats: { [id("compressor_power_consumption_accumulated")]: rows([2025, 11, 20], [2025, 12, 30]) } });
  const lines = c._monthsCsv().text.slice(1).split("\r\n");
  assert.match(lines[0], /^Monat;Außen Mittel \(°C\);Außen Minimum \(°C\);Außen Maximum \(°C\);Wärmepumpe gesamt Strom/);
  assert.match(lines[1], /^2025-11;;;;20,00/);
  assert.match(lines[2], /^2025-12;1,25;-1,00;3,00;30,00/);
});

test("a second visit reads the temperature from the month of the last one and replaces that", async () => {
  const storage = new Map();
  const now = new Date();
  const [y, m] = [now.getFullYear(), now.getMonth() + 1];
  await withTemps([day(2020, 5, 1, 12), day(y, m, 1, 5)], { storage });
  const c = await withTemps([day(y, m, 1, 7)], { storage });
  assert.equal(new Date(c.askedTemps.start_time).getTime(), start(y, m));
  assert.equal(c._temp(2020, 5).mean, 12);
  assert.equal(c._temp(y, m).mean, 7);
  // Another unit is another history.
  const f = await withTemps([day(y, m, 1, 45)], { storage, unit: "°F" });
  assert.equal(new Date(f.askedTemps.start_time).getUTCFullYear(), 2000);
});

// The house's meters next to the heat pump. Every meter begins in 2024, so that no month
// of 2025 is incomplete unless a test wants it to be.
const METERS = { enabled: true, pv: ["sensor.pv"], import: ["sensor.import"], export: ["sensor.export"], separate: false };
const before = [2024, 12, 0];
const POWER = "compressor_power_consumption_accumulated";
async function withHouse({ pv, imp, exp, hp, hp2 }, { meters = {}, more = {}, ...rest } = {}) {
  const chosen = { ...METERS, ...meters };
  const of = (list) => rows(before, ...list.map((v, i) => [2025, i + 1, v]).filter((r) => r[2] !== undefined));
  const stats = {
    "sensor.pv": of(pv), "sensor.import": of(imp), "sensor.export": of(exp || []),
    [id(POWER)]: of(hp), ...(hp2 ? { [id(POWER, 2)]: of(hp2) } : {}), ...more,
  };
  const c = card(stats, { pumps: hp2 ? 2 : 1, ...rest });
  const other = c._hass.callWS;
  c._hass.callWS = async (message) => {
    if (message.type !== "lambda_heat_pumps/energy_report") return other(message);
    c.askedFor = message.entity_id;
    return chosen;
  };
  await c._loadMonths();
  await c._loadHouse();
  c._monthYear = 2025;
  return c;
}
const near = (v, expected, digits = 2) => assert.equal(v.toFixed(digits), expected.toFixed(digits));

test("the heat pump gets the solar share of the house, month by month", async () => {
  // January: 100 of 400 kWh from the roof. July: 300 of 300.
  const c = await withHouse({ pv: [110, 800], imp: [300, 0], exp: [10, 500], hp: [200, 30] });
  assert.equal(c.askedFor, "sensor.eu08l_hp1_status");
  const { months: [jan, feb, mar], sum } = c._houseRows(2025, "");
  near(jan.self.v, 100);
  near(jan.fromPv.v, 50);
  near(jan.fromPv.share, 0.25);
  near(jan.fromGrid.v, 150);
  near(jan.part.v, 0.5);
  near(feb.fromPv.v, 30);
  assert.ok(Number.isNaN(feb.part.v)); // no grid supply to have a share of
  assert.ok(Number.isNaN(mar.fromPv.v));
  // The year: the ratio of the sums, not the mean of the months' shares.
  near(sum.fromPv.v, 80);
  near(sum.fromPv.share, 80 / 230);
  near(sum.part.v, 0.5);
  near(sum.self.share, 400 / 910);
});

test("solar, of it and from the grid always add up to the heat pump's power", async () => {
  const c = await withHouse({ pv: [0, 5, 900], imp: [500, 480, 1], exp: [0, 0, 650], hp: [300, 280, 90] });
  for (const row of c._houseRows(2025, "").months.slice(0, 3)) near(row.fromPv.v + row.fromGrid.v, row.hp.v);
  near(c._houseRows(2025, "").months[0].fromPv.share, 0); // winter without sun
});

test("several meters of a kind are added up, one that came later does not blank the year", async () => {
  const c = await withHouse({ pv: [100, 100], imp: [100, 100], exp: [0, 0], hp: [50, 50] }, {
    meters: { pv: ["sensor.pv", "sensor.balcony"] }, more: { "sensor.balcony": rows([2025, 2, 50]) },
  });
  const { months } = c._houseRows(2025, "");
  near(months[0].pv.v, 100);
  near(months[1].pv.v, 150);
  near(months[1].fromPv.share, 0.6);
});

test("a heat pump on a grid meter of its own gets no solar and adds to the supply", async () => {
  const c = await withHouse({ pv: [100], imp: [100], exp: [20], hp: [300], hp2: [100] }, { meters: { separate: true } });
  const [jan] = c._houseRows(2025, "").months;
  near(jan.grid.v, 500); // house and both heat pumps
  near(jan.fromGrid.v, 300);
  near(jan.part.v, 0.6);
  c._monthTab = "grid";
  const html = c._renderMonthsPopup();
  assert.doesNotMatch(html, /WP aus PV/);
  assert.match(html, /eigenen Netzanschlusszähler/);
  c._monthTab = "pv";
  assert.doesNotMatch(c._renderMonthsPopup(), /In die WP/);
});

test("two heat pumps share the solar power by what each uses", async () => {
  const c = await withHouse({ pv: [100], imp: [300], exp: [0], hp: [200], hp2: [40] });
  near(c._houseRows(2025, "").months[0].fromPv.v, 50);
  near(c._houseRows(2025, "2").months[0].fromPv.v, 10);
});

test("meters that do not fit together give a mark instead of numbers", async () => {
  // Fed in more than produced; then a heat pump above the whole house.
  const c = await withHouse({ pv: [100, 100], imp: [300, 20], exp: [150, 50], hp: [200, 200] });
  const { months: [jan, feb] } = c._houseRows(2025, "");
  assert.ok(jan.self.odd && jan.fromPv.odd && Number.isNaN(jan.fromPv.v));
  assert.ok(!feb.self.odd && feb.fromPv.odd && Number.isNaN(feb.fromPv.v));
  c._monthTab = "grid";
  assert.match(c._renderMonthsPopup(), /–<sup>!<\/sup>[\s\S]*! \(Jan, Feb\) = Die Zähler passen/);
});

test("a meter that ran backwards is marked and left out of the year", async () => {
  const c = await withHouse({ pv: [100, -9000], imp: [300, -2000], exp: [0, -6000], hp: [200, 200] });
  const { months: [, feb], sum } = c._houseRows(2025, "");
  for (const col of ["pv", "exp", "self", "grid", "fromPv", "fromGrid", "part"]) assert.ok(feb[col].odd && Number.isNaN(feb[col].v), col);
  near(sum.pv.v, 100);
  near(sum.grid.v, 300);
  near(sum.fromPv.share, 0.25);
  c._monthTab = "pv";
  assert.doesNotMatch(c._renderMonthsPopup(), /-9|-6/);
});

test("a heat pump's counter that ran backwards is marked and left out of the year", async () => {
  // As after a reset of the cooling heat counter: September takes June's value back.
  const c = metered(card({
    [id("heating_energy_total")]: rows([2024, 12, 1], [2025, 6, 10], [2025, 9, 20]),
    [id("heating_thermal_energy_total")]: rows([2024, 12, 1], [2025, 6, 40], [2025, 9, 80]),
    [id("cooling_energy_total")]: rows([2024, 12, 1], [2025, 6, 5], [2025, 9, -24.8]),
    [id("heating_cycling_total")]: rows([2024, 12, 1], [2025, 6, 3], [2025, 9, -1]),
  }));
  await c._loadMonths();
  const cooling = group(c, "cooling", 2025);
  assert.ok(cooling.months[8].input.odd && Number.isNaN(cooling.months[8].input.v));
  near(cooling.sum.input.v, 5);
  // The total of the modes has nothing to go by either, nor its coefficient.
  const all = group(c, "all_modes", 2025);
  assert.ok(all.months[8].input.odd && all.months[8].cop.odd && Number.isNaN(all.months[8].input.v));
  assert.ok(!group(c, "heating", 2025).months[8].input.odd);
  // One less is no fault.
  assert.ok(!group(c, "heating", 2025).months[8].starts.odd);
  c._monthYear = 2025;
  const html = c._renderMonthsPopup();
  assert.match(html, /–<sup>!<\/sup>[\s\S]*! \(Sep\) = Die Statistik eines Zählers ist in diesem Monat negativ/);
  assert.doesNotMatch(html, /-24,8/);
  c._monthYear = 2024;
  assert.doesNotMatch(c._renderMonthsPopup(), /<sup>!|! \(|! = /);
  assert.doesNotMatch(c._monthsCsv().text, /-24,8/);
});

test("the Lambda's own counter fills in for a mode that ran backwards", async () => {
  const c = metered(card({
    [id("compressor_power_consumption_accumulated")]: rows([2024, 12, 1], [2025, 9, 18]),
    [id("compressor_thermal_energy_output_accumulated")]: rows([2024, 12, 1], [2025, 9, 90]),
    [id("heating_energy_total")]: rows([2024, 12, 1], [2025, 9, 20]),
    [id("heating_thermal_energy_total")]: rows([2024, 12, 1], [2025, 9, -24.8]),
  }));
  await c._loadMonths();
  const { heat, cop } = group(c, "all_modes", 2025).months[8];
  assert.ok(!heat.odd && !cop.odd);
  near(heat.v, 90);
  near(cop.v, 4.5);
});

test("the overview marks a negative current month", async () => {
  const [year, month] = [NOW.getFullYear(), NOW.getMonth() + 1];
  const c = card({ [id("heating_energy_total")]: rows([year - 1, 1, 9], [year, month, -50]) }, { live: { heating_energy_total: ["100", "kWh"] } });
  c._monthTab = "overview";
  await c._loadMonths();
  const html = c._renderMonthsPopup();
  assert.match(html, /<sup>!<\/sup>[\s\S]*! = Die Statistik/);
  assert.doesNotMatch(html, /-50/);
});

test("a heat pump's negative month spoils neither the house's tables nor their sums", async () => {
  const c = await withHouse({ pv: [100, 100], imp: [300, 300], exp: [0, 0], hp: [200, -500] });
  const { months: [, feb], sum } = c._houseRows(2025, "");
  for (const col of ["hp", "fromPv", "fromGrid", "part"]) assert.ok(feb[col].odd && Number.isNaN(feb[col].v), col);
  near(feb.grid.v, 300);
  near(sum.hp.v, 200);
  // On a meter of its own the supply is the sum with the heat pumps, so it is unknown too.
  const own = await withHouse({ pv: [100], imp: [300], exp: [0], hp: [200], hp2: [-500] }, { meters: { separate: true } });
  const [jan] = own._houseRows(2025, "").months;
  assert.ok(jan.grid.odd && Number.isNaN(jan.grid.v) && jan.part.odd);
});

test("without an export meter the yield counts as used, and the window says so", async () => {
  const c = await withHouse({ pv: [100], imp: [100], hp: [100] }, { meters: { export: [] } });
  near(c._houseRows(2025, "").months[0].fromPv.v, 50);
  c._monthTab = "pv";
  const html = c._renderMonthsPopup();
  assert.doesNotMatch(html, /Eingespeist/);
  assert.match(html, /Einspeisung ist nicht gemessen/);
});

test("meters that began at different times in a month get no share for it", async () => {
  const c = await withHouse({ pv: [100, 100], imp: [], exp: [0, 0], hp: [50, 50] }, { more: { "sensor.import": rows([2025, 1, 40], [2025, 2, 100]) } });
  const { months: [jan, feb] } = c._houseRows(2025, "");
  assert.ok(Number.isNaN(jan.fromPv.v) && jan.grid.began);
  near(feb.fromPv.share, 0.5);
});

test("the tabs are there only with the option, and a tab left open falls back", async () => {
  const c = await withHouse({ pv: [100], imp: [300], exp: [0], hp: [200] });
  c._monthTab = "pv";
  const html = c._renderMonthsPopup();
  assert.match(html, /class="on" data-act="month-tab" data-tab="pv">PV-Ertrag/);
  assert.match(html, /data-tab="grid">Strombezug/);
  assert.match(html, /50,0<small>50 %<\/small>/); // a quarter of the heat pump, half of the yield
  c._hass.callWS = async () => ({ enabled: false });
  await c._loadHouse();
  assert.doesNotMatch(c._renderMonthsPopup(), /data-tab="pv"/);
  assert.match(c._renderMonthsPopup(), /class="on" data-act="month-tab" data-tab="overview"/);
});

test("without any meter chosen the tabs say where to choose them", async () => {
  const c = await withHouse({ pv: [], imp: [], hp: [200] }, { meters: { pv: [], import: [], export: [] } });
  for (const tab of ["pv", "grid"]) {
    c._monthTab = tab;
    const html = c._renderMonthsPopup();
    assert.match(html, /noch keine Zähler gewählt/);
    assert.doesNotMatch(html, /<table>|Invalid time|data-act="month-csv"/);
  }
  assert.equal(c._houseError, "");
});

test("a failed query of the house's meters is told in its tabs only", async () => {
  const c = await withHouse({ pv: [100], imp: [300], exp: [0], hp: [200] });
  c._hass.callWS = async (message) => {
    if (message.type === "lambda_heat_pumps/energy_report") return { ...METERS, pv: ["sensor.other"] };
    throw new Error("recorder gone");
  };
  await c._loadHouse();
  c._monthTab = "grid";
  assert.match(c._renderMonthsPopup(), /recorder gone/);
  c._monthTab = "months";
  assert.doesNotMatch(c._renderMonthsPopup(), /recorder gone/);
});

test("the house's months are kept apart from the heat pump's", async () => {
  const storage = new Map();
  await withHouse({ pv: [100], imp: [300], exp: [0], hp: [200] }, { storage });
  assert.deepEqual(Object.keys(JSON.parse(storage.get("lambda-cockpit-house"))).sort(), ["sensor.export", "sensor.import", "sensor.pv"]);
  assert.ok(!storage.get("lambda-cockpit-months").includes("sensor.pv"));
  const again = await withHouse({ pv: [], imp: [], exp: [], hp: [] }, { storage });
  near(again._houseRows(2025, "").months[0].self.v, 100);
});

test("the CSV of the house has both tabs' values with their shares", async () => {
  const c = await withHouse({ pv: [110], imp: [300], exp: [10], hp: [200] });
  c._monthTab = "grid";
  const { name, text } = c._houseCsv();
  assert.equal(name, `lambda-pv-strombezug-wp1-2024-${new Date().getFullYear()}.csv`);
  const lines = text.slice(1).split("\r\n");
  assert.equal(lines[0], "Monat;PV-Ertrag (kWh);Eingespeist (kWh);Selbst genutzt (kWh);Selbst genutzt (% PV-Ertrag);Netzbezug (kWh);Strom WP (kWh);" +
    "WP aus PV (kWh);WP aus PV (% Strom WP);WP aus Netz (kWh);WP aus Netz (% Strom WP);Anteil am Bezug (%);Unvollständig;Zähler der Lambda");
  assert.equal(lines[2], "2025-01;110,00;10,00;100,00;90,91;300,00;200,00;50,00;25,00;150,00;75,00;50,00;;");
  c.english();
  assert.match(c._houseCsv().text.split("\r\n")[2], /^2025-01,110\.00,10\.00,/);
});

test("the outside temperature stands in the house's tables as well", async () => {
  const c = await withHouse({ pv: [100], imp: [300], exp: [0], hp: [200] });
  c._temps = { unit: "°C", months: { "2025-1": { sum: 62, n: 31, min: -4, max: 9 } } };
  for (const tab of ["pv", "grid"]) {
    c._monthTab = tab;
    assert.match(c._renderMonthsPopup(), /2,0<small>-4,0 … 9,0<\/small>/);
  }
});
