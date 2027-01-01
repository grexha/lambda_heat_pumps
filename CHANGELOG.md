# Changelog

**Deutsche Version siehe unten / [German version see below](#deutsche-version)**

> 📜 Full version history: [CHANGELOG_ALL_CHANGES.md](CHANGELOG_ALL_CHANGES.md) · Vollständige Versionshistorie: [CHANGELOG_ALL_CHANGES.md](CHANGELOG_ALL_CHANGES.md)

<!-- lang:en -->
## English Version

> **📚 Documentation**: A German documentation is currently being built at [https://grexha.github.io/lambda_heat_pumps](https://grexha.github.io/lambda_heat_pumps)

### [3.10.0] - Unreleased

**Lambda Cockpit, "Analysis" window:**
- "Months" tab: new column with the outside temperature, the month's mean with the lowest and highest value, so that two winters can be compared. Past months are included as far as they were recorded. Days on which the Lambda had no sensor value are left out. The CSV file has three more columns for it, directly behind the month.
- New tabs "Solar yield" and "Grid supply": per month what the solar panels produced, what was drawn from the grid, and how much of both went into the heat pump, with CSV file. They work with any hardware: switch on "Analyse solar power and grid supply" in the integration's options and choose the house's energy meters. If Home Assistant's energy dashboard is set up, its meters are filled in. The lists only offer energy meters with statistics (device class energy, or statistics imported by another integration), not this integration's own sensors or the heat pump's meters. A battery needs no meter. A heat pump on a grid meter of its own (heat pump tariff) has a switch. The split is calculated, not measured, and marked with "≈". Display only, nothing is sent to the Lambda. **After the update** nothing changes by itself: open "Configure" once. If the energy dashboard has solar panels and grid consumption, the switch is already on and the meters are filled in, so confirming both steps is enough. Otherwise it is off. [Guide](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/#pv-ertrag-und-strombezug)
- New button "↻ Reload" next to the CSV file: reads all years from Home Assistant again, e.g. after correcting the statistics. The browser keeps past months and otherwise only reads all of them once a day.
- "Overview" and "Months": a month in which a counter's statistics are negative, e.g. after a reset, now shows "–" with a "!" and is left out of the total. Before, the negative value was subtracted from the year.

**Lambda Cockpit, "Functions & counters" window:**
- "Integration functions" now shows all switches of the options dialog, not only the room temperature and the solar surplus. Existing dashboards show it without being rewritten. The "?" opens its own section of the guide.

**Options:**
- The options dialog is reordered: the switches first, with the solar surplus encoding directly below its switch, then the 32-bit register order, the temperature bounds and the polling interval. Nothing changes in the values.
- A controller set up from now on has "Install the Lambda Cockpit dashboard" switched on. Existing installations keep their setting.
- The options dialog has a link to the guide to the options.
- Setup and "Reconfigure": spaces before and after the name and the address are removed.

**Internal:**
- The chosen meters are redacted in the diagnostics download.
- Tests: 305 Python and 95 JavaScript tests green.

### [3.9.1] - 2026-12-30

**Lambda Cockpit:**
- "Analysis" window with an external electricity meter: "Heat pump total" was empty for months in which the counters per operating mode did not exist yet, although the Lambda's own counters go back further. These now fill the gaps. Where the external meter has a month's power but only the heat was missing, the month now has a coefficient. Power taken from the Lambda's counter is marked with "L", as it can be lower and the coefficient then higher; the CSV file names these values in a column of its own. The year's coefficient leaves such months out if there are others. It can differ from the one in 3.9.0, as it now covers more months. Without an external meter nothing changes.

**Internal:**
- Tests: 278 Python and 66 JavaScript tests green.

### [3.9.0] - 2026-12-30

**Lambda Cockpit:**
- New "Analysis" window, opened with the first button under "Actions". It shows power, heat, coefficient of performance, hours and starts, for the whole heat pump and per operating mode. There is nothing to set up and there are no new sensors: the values come from the existing counters and their long-term statistics in Home Assistant, past months included as far as they were recorded. The option for the period energy sensors is not needed; the button is only missing if all total counters are disabled. Existing dashboards show it without being rewritten, also with older, translated entity ids. With two heat pumps there is a switch. [Guide](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/#auswertung)
  - "Overview" tab: today, yesterday, this month, this year and in total. The year's coefficient only uses months in which both power and heat were recorded, so it can differ from the "yearly" COP sensor.
  - "Months" tab: the twelve months of a year with their total, for the whole heat pump, heating, hot water, defrosting and, in years with cooling, cooling. You can page between years; on a phone the table shows one group at a time.
  - CSV file: every recorded month of the chosen heat pump, in the number format of the language (German: semicolon and decimal comma).
  - The window opens at once with the current counters. The first time in a browser, the months can take a few seconds; after that the browser keeps them and only reads the new ones. Once a day it reads all of them again.
  - "Heat pump total" uses the external electricity meter if one is configured and then covers all modes including standby. Otherwise it shows the Lambda's own counters.
- Fixed: the "total" ring of the efficiency tile ignored a configured external electricity meter and could show too high a coefficient. It now uses the meter, so the value can be lower after the update. Without a meter nothing changes.
- Fixed: the cockpit's windows jumped back to the top when a value changed. They now keep their scroll position.

**Internal:**
- The energy totals carry the attribute `meter` with the configured external meter.
- Tests: 278 Python and 60 JavaScript tests green.

### [3.8.1] - 2026-12-28

**Lambda Cockpit:**
- New "Solar" tile for the solar thermal module: collector temperature (register 4002), storage 1 temperature (4003) and the module's state (4001), with a pump symbol that turns green in solar heating. Above the collector a sun; while the module yields heat its rays turn and beams reach the collector. After sunset (`sun.sun`) a moon, as with PV. The tile only appears if the controller has a solar module; existing dashboards show it without being rewritten, also with older, translated entity ids. Display only, nothing is written to the Lambda ([#200](https://github.com/grexha/lambda_heat_pumps/pull/200), thanks to unnamed0ne). [Guide](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/#solar)
- Only what can be clicked lifts a little under the mouse: tiles that open as a whole, single values such as the three efficiency rings, the values at the top, the runtime rows, buttons and the **?**. Runtimes, energy, efficiency, heating curve, switching points and limits no longer lift as a whole, as they do not open as a whole. Not on touch screens.
- Light theme: the buttons "Start circulation" and "Heat water now" in the hot water tile are light as well; before, they kept their dark background and were hard to read.

**Firmware:**
- V1.0.9-3K can be selected. It is set up like V1.0.8-3K: low word first, no outside temperature (register 2) and no registers 1024-1033 and 1051-1060, which the new controller leaves empty.

**Internal:**
- Tests: 266 Python and 32 JavaScript tests green.

### [3.8.0] - 2026-12-22

#### ⚠️ Breaking Changes (only with a solar module)

- `…sol1_power_current` (register 4004) changes from kW/power to °C/temperature. It is the temperature of storage 2. The entity id stays the same, so nothing looks broken at first. Check automations and templates that use it: a `numeric_state` threshold or a calculation in kW gives wrong results from now on.
- `…sol1_energy_total` (registers 4005-4006) is no longer created. Remove it from the energy dashboard, automations and cards, then delete the entity.
- Home Assistant stops the long-term statistics of `…sol1_power_current` until you decide what to do with the old values. It does **not** show this under Repairs, but under **Settings → Tools → Statistics** ("The unit has changed"). Click **Fix** in the sensor's row, keep the first choice ("Update the unit of the historic statistic values from 'kW' to '°C', without converting.") and confirm. The numbers always were °C.

**Hot water: start circulation and hot water now:**
- Two new buttons per boiler: "start circulation interval" (register 2006) and "hot water now" (register 2007). A press sends the start request to the Lambda; only the value 1 is written. The buttons are only there with the new Lambda display and a current firmware that serves these registers; other controllers get none, and the cockpit shows nothing of them.
- Lambda Cockpit: the two start buttons stand above the hot water tank. A pump symbol at the tank shows the circulation pump, green while it runs. "Circ. … min ago" appears only when the cockpit saw the run end, not after a restart of Home Assistant or a reload of the page. Without a pump reported by the controller there is neither symbol nor text.
- If the controller answers these registers with a sentinel (no register, no sensor, no request), there is no button; if the sentinel appears later, the button is unavailable and the cockpit hides it. [Guide](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/#brauchwasser)

**Action `read_modbus_register`:**
- A register the controller does not have is no longer an error in the log. The action answers `{"value": null, "served": false}`; a register it has comes back with `"served": true`. Other faults, such as no answer, still fail the action. [Guide](https://grexha.github.io/lambda_heat_pumps/Anwender/aktionen-modbus/)

**Diagnostics and messages:**
- The diagnostics download no longer contains the name of the controller entry or the entity ids of the chosen room thermometers and PV sensor; they show as `**REDACTED**`. Diagnostics often end up in public issues.
- The repair message "Unknown firmware version" lists the steps and says what happens afterwards.

**Lambda Cockpit:**
- From 24 to 26 December the heat pump in the picture wears a Santa hat. With two heat pumps only the front one wears it. It can be switched off in the Settings tab under *Appearance* (on by default).

**Sensors:**
- Outside temperature (`ambient_temperature`, register 2) is created again from firmware V0.0.10-3K on. Only V1.0.2-3K to V1.0.8-3K leave it out: without a value fed in, that controller reports -30.0 °C there.
- Solar: register 4004 is the temperature of storage 2 in °C, as Lambda's Modbus protocol says, not a power in kW. The entity `…sol1_power_current` keeps its id. Home Assistant reports the change of unit under **Settings → Tools → Statistics** (not under Repairs): click **Fix** and keep the first choice, which updates the unit of the old values without converting them; they always were °C. `…sol1_energy_total` (registers 4005-4006) is not in the protocol; it is no longer created and can be deleted, also from the energy dashboard if it is there. New names: "Storage 1 Temperature", "Storage 2 Temperature", "Maximum Storage Temperature". [Guide](https://grexha.github.io/lambda_heat_pumps/Anwender/sensoren-uebersicht/#solarmodul-solar)

**Card "All Lambda entities":**
- Below the entity id it shows the register the value is read from ("Reg. 1022-1023"); the search finds register numbers too. To open it: Lambda Cockpit → **Functions & counters** → **All Lambda entities**.

**Documentation (German):**
- Cockpit settings: which entities the buffer setpoint needs, and why it can stay empty with the fallback calculation switched on (no heat demand). [Guide](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-einstellungen/#welche-entitaten-das-puffer-soll-braucht)
- Sensor overview: the two new buttons with entity id and register. [Guide](https://grexha.github.io/lambda_heat_pumps/Anwender/sensoren-uebersicht/#warmwasserspeicher-boiler)
- Card "All Lambda entities": explanation texts for the two buttons.

**Internal:**
- `PARALLEL_UPDATES` set in every platform (same behaviour as before) and a `quality_scale.yaml` with the state of each rule of the Home Assistant quality scale.
- Tests: 262 green. Config file tests use a broken YAML file instead of patching `yaml.safe_load` globally.

### [3.7.6] - 2026-12-06

**Home Assistant 2026.12:**
- No more deprecation warnings in the log ("Detected that custom integration 'lambda_heat_pumps' calls `DeviceInfo.keys()`", "sets `DeviceInfo['via_device_id']`", "The deprecated alias UNDEFINED was used"). Home Assistant 2027.12 removes what they warn about; the integration no longer uses it and still runs from Home Assistant 2026.9.

**Lambda Cockpit, switching points:**
- The labels under each bar (start, current value, stop) are in the order of their values, so they match the markers. A return temperature below the start now stands on the left instead of in the middle.
- Heating circuit: the block shows "running" while the circuit is in heating or eco mode; before, it always said "start condition met".
- Heating circuit: the block is marked "estimate". Whether the Lambda switches on the circuit's return depends on the plant, e.g. not with a mixer on a buffer.
- Copy of "heating circuit maximum flow temperature": values up to 70 °C (before 60 °C), as some displays show 68 °C. Only a copy for the cockpit, nothing is written to the controller.

**Lambda Cockpit, heat pump picture:**
- The drawing of the heat pump is replaced by a photo of the Lambda. It glows in the colour of the operating state (e.g. orange for heating, blue for hot water, ice blue for defrosting, red for an error) and the fan turns behind the grille while the compressor runs. The colours of all operating states are listed in the developer documentation (Lambda Cockpit, technical).

**Lambda Cockpit, second heat pump:**
- A second heat pump stands slightly offset behind the first in the picture, in the colour of its own operating state and with its own fan. Its operating state is shown next to the first one's ("HP 1", "HP 2"); errors and the heating rod are shown for each heat pump.
- The heat pump tiles in the top part (flow, return, compressor, output, COP, input, power today, COP day, runtime, defrosts, switches, compressor starts) show both values side by side ("Flow 1 · 2").
- The tiles "Runtimes today", "Energy today" and "Efficiency" get a switch "HP 1 | HP 2"; the browser remembers the choice per tile. The functions popup shows the defrosts of both heat pumps.
- A cockpit written by an earlier version finds the second heat pump's entities by itself, also with entity ids in another language or renamed. With one heat pump the cockpit stays as it was.

### [3.7.5] - 2026-11-29

**Lambda Cockpit:**
- Heating curve: the flow values are drawn into the chart. Flow setpoint (yellow, dashed) and actual flow (orange) as horizontal lines, the calculated flow as a point on the averaged outside temperature, the measured outside temperature as a dashed line. A value list in the bottom right corner of the chart replaces the row below it; the axis grows with the flow values ([#156](https://github.com/grexha/lambda_heat_pumps/issues/156)).
- Settings tab: switch "Heating schedule is enabled on the Lambda" (on by default, display only: the schedule itself is switched on the Lambda). Off, the cockpit leaves out everything about the heating schedule (OT schedule, green line and legend in the heating curve).
- Settings tab: a change takes effect at once on every Lambda card of the page, including the heating circuit tabs; a card that was not on screen reads the settings again when it comes back.
- Light and dark: the cockpit, heating circuit and entities cards can be shown light, or follow Home Assistant's light or dark look (and with it the device). In the Settings tab, *Appearance* can be set to dark (default, the cockpit's former colours), light or automatic (wish from a comment on the homepage).

### [3.7.4] - 2026-11-29

**Lambda Cockpit follows the options:**
- Room thermostat and PV surplus: the cockpit takes the switch, the room sensor of each heating circuit and the PV source from the options as they are now. The integration publishes them as attributes on `hcN_operating_state` (`room_thermostat`, `room_sensor`) and `emgr_actual_power` (`pv_surplus`, `pv_source`). A heating circuit shows room value, room setpoint and its control only if it has a room sensor of its own; switching them on later no longer needs the cockpit to be switched off and on ([#162](https://github.com/grexha/lambda_heat_pumps/issues/162)).
- Flow setpoint ("Soll-VL") in heating mode: register 5007 has one sensor per firmware generation. A sensor left over from an earlier firmware choice, without a value, no longer hides the one that has the value.

**PV surplus:**
- Lambda Cockpit with the encoding `neg`: grid draw no longer shows as PV surplus, export does. The sensor `emgr_actual_power` names the encoding from the options in its new attribute `pv_surplus_mode`, and the cockpit reads it from there; the cockpit does not have to be switched off and on after a change ([#169](https://github.com/grexha/lambda_heat_pumps/issues/169)).
- Encoding `pos`: register 102 is read back unsigned, so a surplus above 32767 W no longer reads as negative ([#158](https://github.com/grexha/lambda_heat_pumps/pull/158), thanks to kben).

**Counters:**
- Cycle counters: going back to the mode a defrost interrupted is no longer counted as a new heating or hot water cycle. Checked against the controller's display, which counts hot water → heating as a heating start but not the return after a defrost. The defrost counter itself is unchanged. From the update on, the heating cycle counters rise more slowly. If you have automations with thresholds on cycles per day, you may need to adjust them ([#183](https://github.com/grexha/lambda_heat_pumps/issues/183)).

**Lambda Cockpit:**
- Settings tab (button *Settings*): the buffer setpoint can take its value from any temperature sensor Home Assistant knows, or from the controller (default). The fallback calculation from the heating circuit setpoint and the buffer offset is switched on there and is off by default. Each heating circuit can be shown as radiators or underfloor heating ([#179](https://github.com/grexha/lambda_heat_pumps/issues/179), [#181](https://github.com/grexha/lambda_heat_pumps/issues/181)). The settings are stored in Home Assistant, so they survive a rewrite of the dashboard and restarts. Help: [Lambda Cockpit: Settings](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-einstellungen/) (German).
- Fallback calculation with several heating circuits: it takes the highest flow setpoint of all circuits, and only shows a value between 0 and 90 °C.

### [3.7.3] - 2026-11-25

- Version number: the manifest and both cards showed 3.7.1 in the 3.7.2 release; they now match the release number ([#173](https://github.com/grexha/lambda_heat_pumps/issues/173)).
- Buffer setpoint: the cockpit shows and calculates with the setpoint the controller reports for the buffer, not the one of the heating circuit ([#179](https://github.com/grexha/lambda_heat_pumps/issues/179)). If that value is missing, the cockpit shows no setpoint.
- Daily cycle counters (compressor starts, heating, hot water) go back to 0 at midnight again. Before, the reset stopped when the yesterday sensor was disabled ([#176](https://github.com/grexha/lambda_heat_pumps/issues/176)). A mode that runs over midnight is not counted again.
- Register sensors name their Modbus register in the attribute `modbus_register`; with 32-bit values as a range, e.g. `1020-1021` ([#179](https://github.com/grexha/lambda_heat_pumps/issues/179) for the buffer setpoint register 3004).

### [3.7.2] - 2026-11-15

**Lambda Cockpit:**
- Values in kW, Wh, MWh or minutes: if you switch the display unit of a power, energy or runtime sensor (e.g. the power consumption to kW), the cockpit converts it instead of showing 0.00 kW; the fan animation follows as well ([#168](https://github.com/grexha/lambda_heat_pumps/issues/168)).
- Hot water shows the temperature at the bottom sensor as well, like the buffer ([#170](https://github.com/grexha/lambda_heat_pumps/issues/170)).
- The browser loads the cards anew whenever their files change, not only with a new version number.
- Documentation: the help page explains that the three heating-curve points can be changed directly in the cockpit by clicking their boxes under the curve.

### [3.7.1] - 2026-11-14

**No more deprecation warnings with Home Assistant 2026.11.** The hot water and room thermostats use Home Assistant's new temperature interface; 2026.9 and 2026.10 keep working.

**Lambda Cockpit:**
- The search in the entity overview no longer loses focus after every letter or every update, so the on-screen keyboard stays open ([#160](https://github.com/grexha/lambda_heat_pumps/issues/160)).
- The switching-point tile reminds you to check the copied hysteresis and limit values against the controller's display, since they start with default values; the hint can be hidden per browser ([#163](https://github.com/grexha/lambda_heat_pumps/issues/163)).
- The heating curve notes that a shown heat-schedule shift can also mean the copy of the heating curve does not match the controller ([#163](https://github.com/grexha/lambda_heat_pumps/issues/163)).
- **New card “Lambda Heizkreis”** (`custom:lambda-heating-circuit-card`) for further heating circuits: circuit tile, heating curve, switching point and limits of one circuit; `circuit: 2` picks the circuit, `heating_type: radiator` draws radiators ([#157](https://github.com/grexha/lambda_heat_pumps/issues/157)). With several circuits the cockpit shows a heating tile for each circuit on its main page, and each circuit gets a tab with its tile, heating curve, switching point and limits; with one circuit the cockpit stays as it was. An existing cockpit is not rewritten on its own: a repair offers it and warns that changes made to the dashboard are lost.
- Under the heating curve: flow calculated, flow setpoint, flow actual and the gap between the Lambda's setpoint and the calculated one ([#156](https://github.com/grexha/lambda_heat_pumps/issues/156), [#128](https://github.com/grexha/lambda_heat_pumps/issues/128)).
- A heating circuit without its own return sensor no longer shows an empty return field and switching point ([#163](https://github.com/grexha/lambda_heat_pumps/issues/163)). The room sensor is taken per heating circuit.
- **Compressor starts today** in the top area, as a tile under “Switches”; the three outside temperatures moved up next to the operating state, so the area does not grow. A cockpit from 3.7.0 shows the tile without being rewritten ([#167](https://github.com/grexha/lambda_heat_pumps/issues/167)).
- Switching the dashboard option off removes the dashboard again even after the integration was deleted and set up anew (an old entry kept it).
- A small **?** on every part of the cockpit opens its section of the new help page [Lambda Cockpit: the tiles](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/) (German) in a new tab. The page also says which values have to be copied from the controller's display by hand.
- Documentation: why runtimes on the day of installation look too low.
- Documentation: several heat pumps (not supported) and several heating circuits (automatic) are described separately; the issue templates link to the documentation.

**Update:** after updating, reload the cockpit page in the browser once (Ctrl+F5; in the Companion App reset the frontend cache) so the new cards are loaded.

### [3.7.0] - 2026-11-09

**Lambda Cockpit: a ready-made dashboard.** The new option **"Install dashboard “Lambda Cockpit”"** under *Configure* creates a dashboard for the heat pump: operating state, hot water, heating circuit, heating curve with the heat schedule, switching points, runtimes, energy and efficiency, plus a page listing every entity of the integration with an explanation. A repair then offers to restart Home Assistant, which is needed once for a new dashboard. Turning the option off removes the dashboard again. Hot water setpoint, heating curve offset, room setpoint and maximum buffer temperature can be set from the cockpit. The cards `custom:lambda-cockpit-card` and `custom:lambda-entities-card` are available in any dashboard, with or without the option. Texts follow the user's language (German/English). [Guide](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit/)

**New sensors and controls:** runtime of heating, hot water, defrost and heating rod (total and daily), switches from heating to hot water (total and daily), the outside temperature the controller works with according to its heat schedule (calculated back from the flow setpoint and the heating curve), room setpoint (register 5051) and maximum buffer temperature (register 3050) as numbers.

**Individually enabled period sensors stay enabled.** Since 3.6.1, saving the options for any reason disabled every per-period sensor while "Enable per-period energy sensors" was off, including ones enabled by hand (e.g. `hp1_compressor_start_cycling_daily`). The toggle now only acts when it is actually flipped. Sensors disabled this way under 3.6.1 are not re-enabled automatically; turn them back on under Settings → Entities.

<!-- /lang:en -->

## Deutsche Version {#deutsche-version}

<!-- lang:de -->

> **📚 Dokumentation**: Eine deutsche Dokumentation wird derzeit unter [https://grexha.github.io/lambda_heat_pumps](https://grexha.github.io/lambda_heat_pumps) aufgebaut

### [3.10.0] - Unveröffentlicht

**Lambda Cockpit, Fenster „Auswertung“:**
- Reiter „Monate“: neue Spalte mit der Außentemperatur, Mittel des Monats mit tiefstem und höchstem Wert. So lassen sich zwei Winter vergleichen. Vergangene Monate erscheinen mit, soweit sie aufgezeichnet wurden. Tage, an denen die Lambda keinen Messwert hatte, bleiben außen vor. Die CSV-Datei hat dafür drei weitere Spalten direkt hinter dem Monat.
- Neue Reiter „PV-Ertrag“ und „Strombezug“: je Monat, was die PV-Anlage erzeugt hat, was aus dem Netz kam und wie viel von beidem in die Wärmepumpe ging, mit CSV-Datei. Das geht mit jeder Hardware: In den Optionen der Integration „PV und Strombezug auswerten“ einschalten und die Energiezähler des Hauses wählen. Ist das Energie-Dashboard von Home Assistant eingerichtet, sind dessen Zähler vorausgefüllt. Zur Auswahl stehen nur Energiezähler mit Statistik (Geräteklasse Energie oder von einer anderen Integration importiert), nicht die Sensoren dieser Integration und nicht die Zähler der Wärmepumpe. Ein Batteriespeicher braucht keinen Zähler. Für Wärmepumpen mit eigenem Netzanschlusszähler (Wärmepumpentarif) gibt es einen Schalter. Die Aufteilung ist gerechnet, nicht gemessen, und mit „≈“ gekennzeichnet. Reine Anzeige, an die Lambda wird nichts gesendet. **Nach dem Update** ändert sich von allein nichts: einmal „Konfigurieren“ öffnen. Sind im Energie-Dashboard PV-Anlage und Netzbezug eingetragen, ist der Schalter schon an und die Zähler sind ausgefüllt; es genügt, beide Schritte zu bestätigen. Sonst steht er auf aus. [Anleitung](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/#pv-ertrag-und-strombezug)
- Neuer Knopf „↻ Neu laden“ neben der CSV-Datei: liest alle Jahre neu aus Home Assistant, z. B. nach einer Korrektur der Statistik. Der Browser merkt sich vergangene Monate und liest sonst nur einmal am Tag alle neu.
- „Übersicht“ und „Monate“: Ein Monat, in dem die Statistik eines Zählers negativ ist, z. B. nach einem Zurücksetzen, zeigt jetzt „–“ mit einem „!“ und fehlt in der Summe. Bisher wurde der negative Wert vom Jahr abgezogen.

**Lambda Cockpit, Fenster „Funktionen & Zähler“:**
- „Funktionen der Integration“ zeigt jetzt alle Schalter des Options-Dialogs, nicht mehr nur Raumtemperatur und PV-Überschuss. Bestehende Dashboards zeigen das, ohne neu geschrieben zu werden. Das „?“ öffnet einen eigenen Abschnitt der Anleitung.

**Optionen:**
- Der Options-Dialog ist neu geordnet: oben die Schalter, die Kodierung des PV-Überschusses direkt unter ihrem Schalter, danach die 32-Bit-Registerreihenfolge, die Temperaturgrenzen und das Abfrageintervall. An den Werten ändert sich nichts.
- Bei einer Lambda, die ab jetzt neu eingerichtet wird, ist „Dashboard Lambda Cockpit installieren“ eingeschaltet. Bestehende Installationen behalten ihre Einstellung.
- Im Options-Dialog führt ein Link zur Anleitung zu den Optionen.
- Einrichtung und „Neu konfigurieren“: Leerzeichen vor und hinter Name und Adresse werden entfernt.

**Intern:**
- Die gewählten Zähler sind im Diagnose-Download geschwärzt.
- Tests: 305 Python- und 95 JavaScript-Tests grün.

### [3.9.1] - 2026-12-30

**Lambda Cockpit:**
- Fenster „Auswertung“ mit externem Stromzähler: „Wärmepumpe gesamt“ war für Monate leer, in denen es die Zähler je Betriebsart noch nicht gab, obwohl die Zähler der Lambda weiter zurückreichen. Diese füllen die Lücken jetzt. Hatte der externe Zähler den Strom eines Monats und fehlte nur die Wärme, gibt es für den Monat jetzt eine Arbeitszahl. Strom vom Zähler der Lambda ist mit „L“ gekennzeichnet, denn er kann niedriger und die Arbeitszahl dann höher sein; die CSV-Datei nennt diese Werte in einer eigenen Spalte. Die Arbeitszahl des Jahres lässt solche Monate weg, wenn es andere gibt. Sie kann von der in 3.9.0 abweichen, weil sie jetzt mehr Monate umfasst. Ohne externen Stromzähler ändert sich nichts.

**Intern:**
- Tests: 278 Python- und 66 JavaScript-Tests grün.

### [3.9.0] - 2026-12-30

**Lambda Cockpit:**
- Neues Fenster „Auswertung“, zu öffnen über die erste Schaltfläche unter „Aktionen“. Es zeigt Strom, Wärme, Arbeitszahl, Stunden und Starts, für die ganze Wärmepumpe und je Betriebsart. Einzurichten ist nichts, neue Sensoren gibt es nicht: Die Werte kommen aus den vorhandenen Zählern und ihrer Langzeitstatistik in Home Assistant, vergangene Monate inklusive, soweit sie aufgezeichnet wurden. Die Option „Perioden-Energiesensoren aktivieren“ ist nicht nötig; die Schaltfläche fehlt nur, wenn alle Gesamtzähler deaktiviert sind. Vorhandene Dashboards zeigen es, ohne neu geschrieben zu werden, auch mit älteren, übersetzten Entitäts-IDs. Bei zwei Wärmepumpen gibt es einen Umschalter. [Anleitung](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/#auswertung)
  - Reiter „Übersicht“: heute, gestern, dieser Monat, dieses Jahr und insgesamt. Die Arbeitszahl des Jahres rechnet nur mit Monaten, in denen Strom und Wärme aufgezeichnet wurden, und kann deshalb vom Sensor „COP Jährlich“ abweichen.
  - Reiter „Monate“: die zwölf Monate eines Jahres mit Summe, getrennt nach Wärmepumpe gesamt, Heizen, Brauchwasser, Abtauen und in Jahren mit Kühlung auch Kühlen. Zwischen den Jahren lässt sich blättern; auf dem Handy zeigt die Tabelle eine Gruppe nach der anderen.
  - CSV-Datei: alle aufgezeichneten Monate der gewählten Wärmepumpe, im Zahlenformat der Sprache (Deutsch: Semikolon und Dezimalkomma).
  - Das Fenster öffnet sofort mit den aktuellen Zählerständen. Beim ersten Mal in einem Browser können die Monate einige Sekunden dauern; danach merkt er sie sich und liest nur die neuen. Einmal am Tag liest er alle neu.
  - „Wärmepumpe gesamt“ nutzt den externen Stromzähler, wenn einer eingetragen ist, und umfasst dann alle Betriebsarten samt Standby. Sonst zeigt es die Zähler der Lambda.
- Behoben: Der Ring „gesamt“ der Kachel Effizienz ließ einen eingetragenen externen Stromzähler außer Acht und konnte eine zu hohe Arbeitszahl zeigen. Jetzt nutzt er ihn, der Wert kann nach dem Update also niedriger sein. Ohne externen Zähler ändert sich nichts.
- Behoben: Die Fenster des Cockpits sprangen an den Anfang zurück, wenn sich ein Wert änderte. Jetzt behalten sie ihre Scrollposition.

**Intern:**
- Die Energie-Gesamtzähler tragen das Attribut `meter` mit dem eingetragenen externen Zähler.
- Tests: 278 Python- und 60 JavaScript-Tests grün.

### [3.8.1] - 2026-12-28

**Lambda Cockpit:**
- Neue Kachel „Solar“ für das Solarmodul (Solarthermie): Kollektortemperatur (Register 4002), Temperatur Speicher 1 (4003) und Zustand des Moduls (4001), mit einem Pumpensymbol, das im Solarbetrieb grün wird. Über dem Kollektor steht eine Sonne; solange das Modul Wärme liefert, drehen sich ihre Strahlen und Lichtstrahlen fallen auf den Kollektor. Nach Sonnenuntergang (`sun.sun`) steht dort wie bei der PV-Anzeige ein Mond. Die Kachel erscheint nur, wenn die Lambda ein Solarmodul hat; vorhandene Dashboards zeigen sie ohne Neuschreiben, auch mit älteren, übersetzten Entity-IDs. Nur Anzeige, auf die Lambda wird nichts geschrieben ([#200](https://github.com/grexha/lambda_heat_pumps/pull/200), danke an unnamed0ne). [Anleitung](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/#solar)
- Beim Überfahren mit der Maus hebt sich nur noch, was sich anklicken lässt: Kacheln, die sich als Ganzes öffnen, einzelne Werte wie die drei Ringe der Effizienz, die Werte im oberen Bereich, die Zeilen der Laufzeiten, Schaltflächen und das **?**. Laufzeiten, Energie, Effizienz, Heizkurve, Schaltpunkte und Grenzwerte heben sich nicht mehr als Ganzes, denn sie öffnen sich nicht als Ganzes. Auf Touch-Bildschirmen gibt es den Effekt nicht.
- Helles Design: Die Schaltflächen „Zirkulation starten“ und „WW jetzt aufheizen“ in der Brauchwasser-Kachel sind jetzt ebenfalls hell; vorher behielten sie ihren dunklen Hintergrund und waren kaum lesbar.

**Firmware:**
- V1.0.9-3K ist wählbar. Sie ist wie V1.0.8-3K eingerichtet: niederwertiges Wort zuerst, keine Außentemperatur (Register 2) und keine Register 1024–1033 und 1051–1060, die die neue Steuerung leer lässt.

**Intern:**
- Tests: 266 Python- und 32 JavaScript-Tests grün.

### [3.8.0] - 2026-12-22

#### ⚠️ Breaking Changes (nur mit Solarmodul)

- `…sol1_power_current` (Register 4004) wechselt von kW/Leistung auf °C/Temperatur. Es ist die Temperatur von Speicher 2. Die Entitäts-ID bleibt gleich, deshalb fällt zunächst nichts auf. Prüfen Sie Automationen und Templates, die den Sensor nutzen: Ein Schwellwert (`numeric_state`) oder eine Rechnung in kW liefert ab jetzt falsche Ergebnisse.
- `…sol1_energy_total` (Register 4005–4006) wird nicht mehr angelegt. Entfernen Sie ihn aus dem Energie-Dashboard, aus Automationen und Karten und löschen Sie danach die Entität.
- Home Assistant hält die Langzeitstatistik von `…sol1_power_current` an, bis Sie entscheiden, was mit den alten Werten geschieht. Die Meldung steht **nicht** unter Reparaturen, sondern unter **Einstellungen → Werkzeuge → Statistik** („Die Maßeinheit hat sich geändert“). Klicken Sie in der Zeile des Sensors auf **Beheben**, behalten Sie die erste Auswahl („Die Maßeinheit der historischen statistischen Werte von „kW“ auf „°C“ aktualisieren, ohne Konvertierung.“) und bestätigen Sie. Die Zahlen waren schon immer °C.

**Warmwasser: Zirkulation und Warmwasser sofort starten:**
- Zwei neue Schaltflächen je Boiler: „Zirkulationsintervall starten“ (Register 2006) und „Warmwasser sofort“ (Register 2007). Ein Druck schickt die Startanforderung an die Lambda; geschrieben wird nur der Wert 1. Die Schaltflächen gibt es nur mit dem neuen Display der Lambda und einer aktuellen Firmware, die diese Register ausliefert; andere Steuerungen bekommen keine, und das Cockpit zeigt nichts davon.
- Lambda Cockpit: Die beiden Start-Schaltflächen stehen über dem Warmwasserspeicher. Ein Pumpensymbol am Speicher zeigt die Zirkulationspumpe, grün, solange sie läuft. „Zirku vor … min“ erscheint nur, wenn das Cockpit das Ende des Laufs selbst gesehen hat, nicht nach einem Neustart von Home Assistant oder dem Neuladen der Seite. Meldet die Steuerung keine Zirkulationspumpe, gibt es weder Symbol noch Text.
- Antwortet die Steuerung bei diesen Registern mit einem Sonderwert (kein Register, kein Fühler, keine Anforderung), gibt es keine Schaltfläche; kommt der Sonderwert später, ist sie nicht verfügbar und das Cockpit blendet sie aus. [Anleitung](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/#brauchwasser)

**Aktion `read_modbus_register`:**
- Ein Register, das die Steuerung nicht hat, steht nicht mehr als Fehler im Log. Die Aktion antwortet mit `{"value": null, "served": false}`; ein vorhandenes Register kommt mit `"served": true`. Andere Störungen, etwa keine Antwort, brechen die Aktion weiter mit einem Fehler ab. [Anleitung](https://grexha.github.io/lambda_heat_pumps/Anwender/aktionen-modbus/)

**Diagnose und Meldungen:**
- Der Diagnose-Download enthält nicht mehr den Namen des Eintrags und die Entitäts-IDs der gewählten Raumthermometer und des PV-Sensors; sie stehen dort als `**REDACTED**`. Diagnosedateien landen oft in öffentlichen Issues.
- Die Reparaturmeldung „Unbekannte Firmware-Version“ nennt die Schritte und sagt, was danach passiert.

**Lambda Cockpit:**
- Vom 24. bis 26. Dezember trägt die Wärmepumpe im Bild eine Weihnachtsmütze, bei zwei Wärmepumpen nur die vordere. Sie lässt sich im Tab Einstellungen unter *Darstellung* abschalten (standardmäßig an).

**Sensoren:**
- Die Außentemperatur (`ambient_temperature`, Register 2) wird ab Firmware V0.0.10-3K wieder angelegt. Nur V1.0.2-3K bis V1.0.8-3K lassen sie weg: Ohne eingespeisten Wert meldet diese Steuerung dort −30,0 °C.
- Solar: Register 4004 ist die Temperatur von Speicher 2 in °C, wie im Modbus-Protokoll der Lambda, nicht eine Leistung in kW. Die Entität `…sol1_power_current` behält ihre ID. Home Assistant meldet den Wechsel der Einheit unter **Einstellungen → Werkzeuge → Statistik** (nicht unter Reparaturen): Klicken Sie auf **Beheben** und behalten Sie die erste Auswahl, „Die Maßeinheit der historischen statistischen Werte von „kW“ auf „°C“ aktualisieren, ohne Konvertierung.“ Die Zahlen waren schon immer °C. `…sol1_energy_total` (Register 4005–4006) steht nicht im Protokoll; er wird nicht mehr angelegt und kann gelöscht werden, auch im Energie-Dashboard, falls er dort steht. Neue Namen: „Temperatur Speicher 1“, „Temperatur Speicher 2“, „Max. Speichertemperatur“. [Anleitung](https://grexha.github.io/lambda_heat_pumps/Anwender/sensoren-uebersicht/#solarmodul-solar)

**Karte „Alle Lambda-Entitäten“:**
- Unter der Entitäts-ID steht das Register, aus dem der Wert gelesen wird („Reg. 1022-1023“); die Suche findet auch Registernummern. Aufruf: Lambda Cockpit → **Funktionen & Zähler** → **Alle Lambda-Entitäten**.

**Dokumentation:**
- Cockpit-Einstellungen: welche Entitäten das Puffer-Soll braucht und warum es trotz Ausweichrechnung leer bleiben kann (kein Wärmebedarf). [Anleitung](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-einstellungen/#welche-entitaten-das-puffer-soll-braucht)
- Sensoren-Übersicht: die beiden neuen Schaltflächen mit Entitäts-ID und Register. [Anleitung](https://grexha.github.io/lambda_heat_pumps/Anwender/sensoren-uebersicht/#warmwasserspeicher-boiler)
- Karte „Alle Lambda-Entitäten“: Erklärtexte für die beiden Schaltflächen.

**Intern:**
- `PARALLEL_UPDATES` in jeder Plattform gesetzt (Verhalten wie bisher) und eine `quality_scale.yaml` mit dem Stand jeder Regel der Home-Assistant-Qualitätsskala.
- Tests: 262 grün. Die Tests zur Konfigurationsdatei nutzen eine kaputte YAML-Datei statt `yaml.safe_load` global zu patchen.

### [3.7.6] - 2026-12-06

**Home Assistant 2026.12:**
- Keine Abkündigungs-Warnungen mehr im Log („Detected that custom integration 'lambda_heat_pumps' calls `DeviceInfo.keys()`“, „sets `DeviceInfo['via_device_id']`“, „The deprecated alias UNDEFINED was used“). Home Assistant 2027.12 entfernt, wovor sie warnen; die Integration nutzt es nicht mehr und läuft weiter ab Home Assistant 2026.9.

**Lambda Cockpit, Schaltpunkte:**
- Die Beschriftung unter jedem Balken (Start, aktueller Wert, Stopp) steht in der Reihenfolge der Werte und passt damit zu den Marken. Ein Rücklauf unter dem Start steht jetzt links statt in der Mitte.
- Heizkreis: Der Block zeigt „läuft“, solange der Heizkreis im Heiz- oder Eco-Betrieb ist; vorher stand dort immer „Start-Bedingung erfüllt“.
- Heizkreis: Der Block ist als „geschätzt“ gekennzeichnet. Ob die Lambda nach dem Rücklauf des Heizkreises schaltet, hängt von der Anlage ab, z. B. nicht bei einem Mischer am Puffer.
- Kopie „Heizkreis maximale Vorlauftemperatur“: Werte bis 70 °C (vorher 60 °C), weil manche Displays 68 °C zeigen. Nur eine Kopie für das Cockpit, an die Lambda wird nichts geschrieben.

**Lambda Cockpit, Bild der Wärmepumpe:**
- Statt der Zeichnung zeigt das Cockpit ein Foto der Lambda. Es leuchtet in der Farbe des Betriebszustands (z. B. orange beim Heizen, blau bei Warmwasser, eisblau beim Abtauen, rot bei einem Fehler), und hinter dem Gitter dreht der Lüfter, solange der Verdichter läuft. Die Farben aller Betriebszustände stehen in der Entwickler-Doku (Lambda Cockpit, technisch).

**Lambda Cockpit, zweite Wärmepumpe:**
- Eine zweite Wärmepumpe steht im Bild leicht versetzt hinter der ersten, in der Farbe ihres eigenen Betriebszustands und mit eigenem Lüfter. Ihr Betriebszustand steht neben dem der ersten („WP 1“, „WP 2“); Fehler und Heizstab erscheinen je Wärmepumpe.
- Die Kacheln der Wärmepumpe im oberen Bereich (VL, RL, Verdichter, Abgabe, AZ, Aufnahme, Strom heute, AZ Tag, Laufzeit, Abtauungen, Umschaltungen, Kompressorstarts) zeigen beide Werte nebeneinander („VL 1 · 2“).
- Die Kacheln „Laufzeiten heute“, „Energie heute“ und „Effizienz“ haben einen Umschalter „WP 1 | WP 2“; der Browser merkt sich die Wahl je Kachel. Das Popup „Funktionen“ zeigt die Abtauungen beider Wärmepumpen.
- Ein Cockpit aus einer früheren Version findet die Entitäten der zweiten Wärmepumpe selbst, auch bei Entity-IDs in anderer Sprache oder umbenannten. Mit einer Wärmepumpe bleibt das Cockpit wie bisher.

### [3.7.5] - 2026-11-29

**Lambda Cockpit:**
- Heizkurve: Die Vorlaufwerte stehen jetzt in der Grafik. VL Soll (gelb, gestrichelt) und VL ist (orange) als waagerechte Linien, VL berechnet als Punkt auf der gemittelten Außentemperatur, AT ist als gestrichelte Linie. Eine Werteliste unten rechts in der Grafik ersetzt die Zeile darunter; die Achse wächst mit den Vorlaufwerten ([#156](https://github.com/grexha/lambda_heat_pumps/issues/156)).
- Tab Einstellungen: Schalter „Wärmefahrplan ist in der Lambda aktiviert“ (standardmäßig an; nur für die Anzeige, der Wärmefahrplan selbst wird an der Lambda geschaltet). Aus blendet das Cockpit alles zum Wärmefahrplan aus (AT Wärmefahrplan, grüne Linie und Legende in der Heizkurve).
- Tab Einstellungen: Eine Änderung wirkt sofort auf alle Lambda-Karten der Seite, auch auf die Heizkreis-Reiter; eine Karte, die nicht sichtbar war, liest die Einstellungen beim Wiederanzeigen neu.
- Hell und dunkel: Cockpit, Heizkreis- und Entitäten-Karte lassen sich hell darstellen oder folgen der hellen oder dunklen Darstellung von Home Assistant (und damit dem Gerät). Im Tab Einstellungen lässt sich die *Darstellung* auf dunkel (Standard, die bisherigen Farben), hell oder automatisch stellen (Wunsch aus einem Kommentar auf der Homepage).

### [3.7.4] - 2026-11-29

**Lambda Cockpit folgt den Optionen:**
- Raumthermostat und PV-Überschuss: Das Cockpit nimmt den Schalter, den Raumfühler je Heizkreis und die PV-Quelle aus den aktuellen Optionen. Die Integration stellt sie als Attribute an `hcN_operating_state` (`room_thermostat`, `room_sensor`) und `emgr_actual_power` (`pv_surplus`, `pv_source`) bereit. Raumwert, Raum-Soll und dessen Regler zeigt ein Heizkreis nur, wenn er einen eigenen Raumfühler hat; wer sie später einschaltet, muss das Cockpit nicht mehr aus- und einschalten ([#162](https://github.com/grexha/lambda_heat_pumps/issues/162)).
- Soll-Vorlauf ("Soll-VL") im Heizbetrieb: Register 5007 hat je Firmware-Generation einen eigenen Sensor. Ein Sensor ohne Wert, der von einer früheren Firmware-Auswahl übrig ist, verdeckt nicht mehr den, der den Wert hat.

**PV-Überschuss:**
- Lambda Cockpit mit der Kodierung `neg`: Netzbezug erscheint nicht mehr als PV-Überschuss, Einspeisung schon. Der Sensor `emgr_actual_power` nennt die Kodierung aus den Optionen im neuen Attribut `pv_surplus_mode`, und das Cockpit liest sie dort; nach einer Änderung muss das Cockpit nicht aus- und eingeschaltet werden ([#169](https://github.com/grexha/lambda_heat_pumps/issues/169)).
- Kodierung `pos`: Register 102 wird vorzeichenlos gelesen, ein Überschuss über 32767 W erscheint nicht mehr negativ ([#158](https://github.com/grexha/lambda_heat_pumps/pull/158), danke an kben).

**Zähler:**
- Zyklenzähler: Die Rückkehr in die Betriebsart, die ein Abtauen unterbrochen hat, zählt nicht mehr als neuer Heiz- oder WW-Zyklus. Geprüft gegen das Display der Lambda: Es zählt WW → Heizen als Heizstart, die Rückkehr nach dem Abtauen nicht. Der Abtauzähler bleibt unverändert. Ab dem Update steigen die Heizzyklen langsamer. Wer Automationen mit Schwellen auf Zyklen pro Tag hat, muss sie eventuell anpassen ([#183](https://github.com/grexha/lambda_heat_pumps/issues/183)).

**Lambda Cockpit:**
- Tab **Einstellungen** (Schaltfläche *Einstellungen*): Der Puffer-Sollwert lässt sich von einem beliebigen Temperatursensor aus Home Assistant nehmen, sonst gilt der Wert der Lambda. Die Ausweichrechnung aus Heizkreis-Sollwert und Puffer-Offset lässt sich dort einschalten und ist standardmäßig aus. Je Heizkreis lässt sich Heizkörper oder Fußbodenheizung wählen ([#179](https://github.com/grexha/lambda_heat_pumps/issues/179), [#181](https://github.com/grexha/lambda_heat_pumps/issues/181)). Die Einstellungen liegen in Home Assistant und überstehen das Neuschreiben des Dashboards und Neustarts. Hilfe: [Lambda Cockpit: Einstellungen](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-einstellungen/).
- Ausweichrechnung bei mehreren Heizkreisen: Sie nimmt den höchsten Vorlauf-Sollwert aller Kreise und zeigt nur einen Wert zwischen 0 und 90 °C.

### [3.7.3] - 2026-11-25

- Versionsnummer: Im Release 3.7.2 standen Manifest und Karten noch auf 3.7.1. Jetzt stimmen sie mit der Release-Nummer überein ([#173](https://github.com/grexha/lambda_heat_pumps/issues/173)).
- Puffer-Sollwert: Das Cockpit zeigt und rechnet mit dem Sollwert, den der Controller für den Puffer meldet, nicht mit dem des Heizkreises ([#179](https://github.com/grexha/lambda_heat_pumps/issues/179)). Ist der Wert nicht da, zeigt das Cockpit keinen Sollwert.
- Tageszähler für Zyklen (Verdichterstarts, Heizen, Warmwasser) gehen um Mitternacht wieder auf 0. Vorher brach der Reset ab, wenn der Vortagessensor deaktiviert war ([#176](https://github.com/grexha/lambda_heat_pumps/issues/176)). Ein Betriebszustand, der über Mitternacht läuft, zählt nicht erneut.
- Registersensoren nennen ihr Modbus-Register im Attribut `modbus_register`, bei 32-Bit-Werten als Bereich, z. B. `1020-1021` (Puffer-Sollwert: Register 3004, siehe [#179](https://github.com/grexha/lambda_heat_pumps/issues/179)).

### [3.7.2] - 2026-11-15

**Lambda Cockpit:**
- Werte in kW, Wh, MWh oder Minuten: Wer die Anzeigeeinheit eines Leistungs-, Energie- oder Laufzeitsensors umstellt (z. B. die Leistungsaufnahme auf kW), bekommt im Cockpit den richtigen Wert statt 0,00 kW; auch die Lüfter-Animation stimmt dann ([#168](https://github.com/grexha/lambda_heat_pumps/issues/168)).
- Brauchwasser zeigt zusätzlich die Temperatur am unteren Fühler, wie der Puffer ([#170](https://github.com/grexha/lambda_heat_pumps/issues/170)).
- Der Browser lädt die Karten neu, sobald sich ihre Dateien ändern, nicht erst mit einer neuen Versionsnummer.
- Doku: Die Hilfeseite erklärt, dass sich die drei Stützpunkte der Heizkurve direkt im Cockpit ändern lassen, per Klick auf die Kästchen unter der Kurve.

### [3.7.1] - 2026-11-14

**Keine Veraltet-Warnungen mehr mit Home Assistant 2026.11.** Warmwasser- und Raum-Thermostat nutzen die neue Temperatur-Schnittstelle von Home Assistant; 2026.9 und 2026.10 funktionieren weiter.

**Lambda Cockpit:**
- Die Suche in der Entitäten-Übersicht verliert nach jedem Buchstaben und bei jedem Update nicht mehr den Fokus, die Bildschirmtastatur bleibt offen ([#160](https://github.com/grexha/lambda_heat_pumps/issues/160)).
- Die Kachel „Schaltpunkte aktuell“ erinnert daran, die kopierten Hysterese- und Grenzwerte mit dem Display abzugleichen, weil sie mit Standardwerten starten; der Hinweis lässt sich pro Browser ausblenden ([#163](https://github.com/grexha/lambda_heat_pumps/issues/163)).
- Die Heizkurve weist darauf hin, dass eine angezeigte Wärmefahrplan-Verschiebung auch eine nicht passende Kopie der Heizkurve bedeuten kann ([#163](https://github.com/grexha/lambda_heat_pumps/issues/163)).
- **Neue Karte „Lambda Heizkreis“** (`custom:lambda-heating-circuit-card`) für weitere Heizkreise: Heizkreis-Kachel, Heizkurve, Schaltpunkt und Grenzwerte eines Heizkreises; `circuit: 2` wählt den Heizkreis, `heating_type: radiator` zeichnet Heizkörper ([#157](https://github.com/grexha/lambda_heat_pumps/issues/157)). Bei mehreren Heizkreisen zeigt das Cockpit auf der Hauptseite für jeden Heizkreis die Kachel Heizbetrieb, und jeder Heizkreis bekommt einen Reiter mit Kachel, Heizkurve, Schaltpunkt und Grenzwerten; mit einem Heizkreis bleibt das Cockpit wie bisher. Ein bestehendes Cockpit wird nicht von selbst neu geschrieben: Eine Reparaturmeldung bietet es an und warnt, dass eigene Änderungen am Dashboard verloren gehen.
- Unter der Heizkurve: VL berechnet, VL Soll, VL ist und die Abweichung zwischen dem Soll der Lambda und dem berechneten Wert ([#156](https://github.com/grexha/lambda_heat_pumps/issues/156), [#128](https://github.com/grexha/lambda_heat_pumps/issues/128)).
- Ein Heizkreis ohne eigenen Rücklauffühler zeigt kein leeres Rücklauf-Feld und keinen leeren Schaltpunkt mehr ([#163](https://github.com/grexha/lambda_heat_pumps/issues/163)). Der Raumfühler wird je Heizkreis zugeordnet.
- **Kompressorstarts heute** im oberen Bereich, als Kachel unter „Umschaltungen“; die drei Außentemperaturen stehen dafür jetzt oben neben dem Betriebszustand, der Bereich wird nicht größer. Ein Cockpit aus 3.7.0 zeigt die Kachel, ohne neu geschrieben zu werden ([#167](https://github.com/grexha/lambda_heat_pumps/issues/167)).
- Das Ausschalten der Dashboard-Option entfernt das Dashboard wieder, auch nachdem die Integration gelöscht und neu eingerichtet wurde (ein alter Eintrag hielt es fest).
- Ein kleines **?** an jedem Teil des Cockpits öffnet in einem neuen Tab den passenden Abschnitt der neuen Hilfeseite [Lambda Cockpit: die Kacheln](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/). Dort steht auch, welche Werte vom Lambda-Display von Hand übertragen werden müssen.
- Doku: Erklärung, warum die Laufzeiten am Installationstag zu niedrig wirken.
- Doku: mehrere Wärmepumpen (nicht unterstützt) und mehrere Heizkreise (automatisch) getrennt beschrieben; die Issue-Vorlagen verweisen auf die Doku.

**Update:** Nach dem Update die Cockpit-Seite im Browser einmal neu laden (Strg+F5; in der Companion App den Frontend-Cache zurücksetzen), damit die neuen Karten geladen werden.

### [3.7.0] - 2026-11-09

**Lambda Cockpit: ein fertiges Dashboard.** Die neue Option **„Dashboard ‚Lambda Cockpit‘ installieren“** unter *Konfigurieren* legt ein Dashboard für die Wärmepumpe an: Betriebszustand, Warmwasser, Heizkreis, Heizkurve mit Wärmefahrplan, Schaltpunkte, Laufzeiten, Energie und Arbeitszahlen, dazu eine Seite mit allen Entitäten der Integration und einer Erklärung. Danach bietet eine Reparaturmeldung den einmal nötigen Neustart von Home Assistant an. Ausschalten entfernt das Dashboard wieder. Warmwasser-Soll, Offset der Heizkurve, Raum-Soll und maximale Puffertemperatur lassen sich im Cockpit einstellen. Die Karten `custom:lambda-cockpit-card` und `custom:lambda-entities-card` stehen in jedem Dashboard zur Verfügung, auch ohne die Option. Die Texte folgen der Sprache des Benutzers (Deutsch/Englisch). [Anleitung](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit/)

**Neue Sensoren und Regler:** Laufzeit Heizen, Warmwasser, Abtauen und Heizstab (gesamt und täglich), Umschaltungen Heizen → Warmwasser (gesamt und täglich), die Außentemperatur, mit der die Lambda laut Wärmefahrplan rechnet (aus Soll-Vorlauf und Heizkurve zurückgerechnet), Raum-Soll (Register 5051) und maximale Puffertemperatur (Register 3050) als Regler.

**Einzeln aktivierte Perioden-Sensoren bleiben aktiv.** Seit 3.6.1 deaktivierte das Speichern der Optionen aus beliebigem Grund alle Perioden-Sensoren, solange „Perioden-Energiesensoren aktivieren“ aus war, auch von Hand eingeschaltete (z. B. `hp1_compressor_start_cycling_daily`). Der Schalter wirkt jetzt nur noch, wenn er tatsächlich umgelegt wird. Unter 3.6.1 so deaktivierte Sensoren werden nicht automatisch wieder aktiviert; bitte unter Einstellungen → Entitäten einschalten.

<!-- /lang:de -->

