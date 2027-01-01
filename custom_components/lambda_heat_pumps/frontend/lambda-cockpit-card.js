// =====================================================================
// Lambda Cockpit Card – overview of a Lambda heat pump, shipped with the
// lambda_heat_pumps integration (served from its frontend/ folder).
// Card:  type: custom:lambda-cockpit-card
//
// The integration writes the card's config when it creates the "Lambda
// Cockpit" dashboard: an `entities:` map from each slot below to the entity
// id it found in the entity registry, and `features:` saying which of the
// integration's functions are switched on. Every slot can be overridden in
// the card YAML; a slot without an entity hides what depends on it.
// =====================================================================

const LCC_VERSION = "3.9.1";

// The heat pump values the cockpit shows. A second heat pump has a twin slot
// for each, with "2" appended (vl2, power2, …).
const LCC_HP2_KEYS = [
  "op", "err", "errnum", "heizstab", "rating", "vl", "rl", "heat", "power", "cop", "strom_hz", "strom_ww",
  "strom_abt", "strom_kuehl", "strom_sb", "waerme_hz", "waerme_ww", "waerme_abt", "waerme_kuehl",
  "starts_hz", "starts_ww", "starts_vd", "umschalt", "abtau_tag", "lz_hz", "lz_ww", "lz_abt", "lz_hs",
  "e_in", "e_out", "hz_in", "hz_out", "ww_in", "ww_out", "cnt_abtau",
];
// Which heat pump each tile with a switch shows ("" or "2"), kept per browser.
const LCC_HP_SEL_KEY = "lambda-cockpit-hp-tiles";
// The months of the analysis window, kept per browser.
const LCC_MONTHS_KEY = "lambda-cockpit-months";
// The outside temperature of those months, kept per browser.
const LCC_TEMPS_KEY = "lambda-cockpit-temps";
// The same for the house's meters.
const LCC_HOUSE_KEY = "lambda-cockpit-house";
const lccHp2 = (key) => key + "2";

// The slots the card reads. Filled from the card config.
const LCC_SLOTS = [
  "op", "hpstate", "err", "errnum", "heizstab", "vl", "rl", "flow", "rating", "heat", "power", "cop",
  "at", "at1h", "atcalc", "pv_surplus", "ww_top", "ww_low", "ww_set", "ww_state", "ww_zirk",
  "ww_zirk_pump", "ww_climate", "ww_pv_offset", "ww_zirk_start", "ww_manual", "buf_top", "buf_low", "buf_max", "buf_state", "buf_soll",
  "buf_pv_offset", "sol_col", "sol_sto", "sol_state", "hc_vl", "hc_rl", "hc_soll", "hc_state", "offset", "pv_offset", "room", "room_set",
  "raum_soll", "curve_m22", "curve_0", "curve_p22", "curve_calc", "wfp_at", "strom_hz", "strom_ww",
  "strom_abt", "strom_kuehl", "strom_sb", "waerme_hz", "waerme_ww", "waerme_abt", "waerme_kuehl",
  "starts_hz", "starts_ww", "starts_vd", "umschalt", "abtau_tag", "lz_hz", "lz_ww", "lz_abt", "lz_hs", "e_in",
  "e_out", "hz_in", "hz_out", "ww_in", "ww_out", "cnt_abtau", "p_ww_ein", "p_ww_aus", "p_ww_max",
  "p_buf_ein25", "p_buf_ein50", "p_buf_aus", "p_buf_off", "p_hk_ein", "p_hk_aus", "p_hk_spr",
  "p_hk_grenze", "p_hk_max", "pv_source", ...LCC_HP2_KEYS.map(lccHp2),
  // Not from the integration; only shown when set in the card YAML.
  "pv_power", "bat_soc", "bat_charge", "bat_discharge", "src_pv", "src_bat", "src_grid", "netz_tag",
  "eigen_tag", "sun",
];

// ---------------------------------------------------------------------
// Texts
// ---------------------------------------------------------------------
const LCC_TEXT = {
  de: {
    pv_power: "PV-Strom", charging: "lädt", delivering: "liefert",
    wfp_at: "AT Wärmefahrplan", at_calc: "AT berechnet", at_actual: "AT ist",
    set_ww: "Soll WW", set_flow: "Soll-VL", flow: "VL", ret: "RL", compressor: "Verdichter", hp: "WP",
    output: "Abgabe", cop: "AZ", input: "Aufnahme", power_today: "Strom heute", cop_day: "AZ Tag",
    pv_surplus: "PV-Überschuss", none: "kein", defrosts: "Abtauungen", runtime_today: "Laufzeit heute", compressor_starts: "Kompressorstarts heute",
    heating_rod: "Heizstab", hot_water: "Brauchwasser", buffer: "Puffer", floor: "Heizkreis", solar: "Solar", solar_run: "Solarbetrieb",
    setpoint: "Solltemperatur", pv_increase: "PV-Erhöhung", room_setpoint: "Raum-Soll",
    circ: "Zirku", circ_runs: "läuft", ago: "vor {0} min",
    circ_start: "Zirkulation starten", ww_now: "WW jetzt aufheizen",
    src_now: "STROMQUELLE AKTUELL", hp_idle: "WP ruht", storage: "Speicher", grid: "Netz",
    tariff_title: "NETZENTGELT-FENSTER", tariff_left: "Noch {0} in dieser Tarifzone",
    actions: "AKTIONEN",
    functions_btn: "Funktionen & Zähler", active: "aktiv",
    settings_btn: "Einstellungen", settings_title: "Einstellungen", buf_sensor_title: "Puffer-Sollwert",
    buf_auto: "Automatisch (Wert der Steuerung)", buf_fallback_label: "Ausweichrechnung, wenn kein Wert da ist",
    buf_fallback_info: "Rechnet den Sollwert aus Heizkreis-Sollwert und Puffer-Offset. Nur für Fälle ohne Wert der Steuerung; nur innerhalb 0 bis 90 °C.",
    look_title: "Darstellung", look_label: "Farben", look_auto: "Automatisch (wie Home Assistant)", look_light: "Hell", look_dark: "Dunkel (Standard)",
    look_info: "Automatisch folgt dem Design von Home Assistant und damit, wenn dort eingestellt, dem Gerät. Gilt für Cockpit, Heizkreis- und Entitäten-Karte.",
    xmas_label: "Weihnachtsmütze vom 24. bis 26. Dezember",
    wfp_title: "Wärmefahrplan", wfp_label: "Wärmefahrplan ist in der Lambda aktiviert",
    wfp_info: "Nur für die Anzeige: Der Wärmefahrplan wird an der Lambda ein- und ausgeschaltet, nicht hier. Aus blendet das Cockpit alles zum Wärmefahrplan aus (AT Wärmefahrplan, grüne Linie in der Heizkurve).",
    circuit_type_title: "Heizkörper oder Fußbodenheizung", circuit: "Heizkreis", type_floor: "Fußbodenheizung", type_radiator: "Heizkörper",
    runtimes: "LAUFZEITEN HEUTE", rt_heating: "Heizen", rt_dhw: "Warmwasser", rt_defrost: "Abtauen",
    rt_rod: "Heizstab", rt_rest: "Ruhe/Sonst.", starts_heating: "Starts Heizen", starts_dhw: "Starts WW",
    switches: "Umschaltungen", energy_today: "ENERGIE HEUTE", power: "Strom", heat: "Wärme",
    heating: "Heizen", origin_today: "HERKUNFT HEUTE", pv_storage: "PV + Speicher",
    efficiency: "EFFIZIENZ (ZÄHLER)", jaz: "JAZ", total: "gesamt", since_ha: "seit HA",
    report: "Auswertung", tab_overview: "Übersicht", tab_months: "Monate", tab_pv: "PV-Ertrag", tab_grid: "Strombezug",
    p_today: "Heute", p_yesterday: "Gestern", p_month: "Monat", p_year: "Jahr", p_total: "Gesamt",
    overview_note: "Strom und Wärme in kWh. Heute und Gesamt sind die aktuellen Zählerstände; Gestern, Monat und Jahr (ohne externen Stromzähler bei „Wärmepumpe gesamt“ auch Heute) kommen aus der stündlich ergänzten Langzeitstatistik. Die AZ des Jahres rechnet nur mit Monaten, in denen Strom und Wärme aufgezeichnet wurden.",
    month: "Monat", sum: "Summe", all_modes: "Wärmepumpe gesamt", hours: "Std.", starts: "Starts", cooling: "Kühlen",
    prev_year: "Vorheriges Jahr", next_year: "Nächstes Jahr", csv_title: "Alle Jahre als CSV-Datei speichern", reload: "Neu laden", reload_title: "Alle Monate neu aus Home Assistant lesen, z. B. nach einer Korrektur der Statistik", csv_file: "lambda-monatswerte", incomplete: "Unvollständig", loading: "Lade …",
    months_none: "Keine Werte gefunden. Sie kommen aus der Langzeitstatistik von Home Assistant; die Zähler müssen eingeschaltet sein und vom Recorder aufgezeichnet werden.",
    months_error: "Die Statistik ließ sich nicht laden",
    months_note: "Strom und Wärme in kWh. * = die Aufzeichnung begann in diesem Monat, der Wert ist unvollständig.",
    months_info: "Wärmepumpe gesamt: Zähler der Lambda. Die Betriebsarten zählt die Integration; ihre Summe kann davon abweichen, zum Beispiel nach einem Neustart von Home Assistant.",
    months_metered: "Wärmepumpe gesamt: alle Betriebsarten samt Standby, gemessen mit dem externen Zähler.",
    months_lambda: "L = Zähler der Lambda, weil der externe Zähler hier noch keine vollständigen Werte hat. Er kann weniger Strom erfassen, die AZ ist dann höher. Die AZ des Jahres rechnet ohne diese Monate, wenn es andere gibt.",
    from_lambda: "Zähler der Lambda",
    h_pv: "PV-Ertrag", h_exp: "Eingespeist", h_self: "Selbst genutzt", h_hpPv: "≈ In die WP",
    h_grid: "Netzbezug", h_hp: "Strom WP", h_fromPv: "≈ WP aus PV", h_fromGrid: "≈ WP aus Netz", h_part: "≈ Anteil am Bezug",
    house_file: "lambda-pv-strombezug",
    pv_note: "WP = Wärmepumpe. Werte in kWh, Prozent = Anteil am PV-Ertrag. Selbst genutzt = Ertrag − Einspeisung, auch über eine Batterie.",
    grid_note: "WP = Wärmepumpe. Werte in kWh, Prozent = Anteil an ihrem Strom. Anteil am Bezug = welcher Teil des Netzbezugs auf die WP entfällt.",
    approx_note: "≈ = gerechnet, nicht gemessen: Die Wärmepumpe bekommt denselben PV-Anteil wie das ganze Haus in diesem Monat. Summen mit ≈ enthalten nur Monate, in denen alle Zähler Werte haben.",
    separate_note: "Die Wärmepumpe hat einen eigenen Netzanschlusszähler: Ihr Strom zählt ganz zum Netzbezug und ist darin enthalten.",
    no_export_note: "Die Einspeisung ist nicht gemessen: Der ganze Ertrag gilt als selbst genutzt, die PV-Anteile sind Höchstwerte.",
    no_meters: "Es sind noch keine Zähler gewählt: Einstellungen → Geräte & Dienste → Lambda Heat Pumps → Konfigurieren, „PV und Strombezug auswerten“.",
    odd_note: "! = Die Zähler passen in diesem Monat nicht zusammen (negativer Wert in der Statistik, mehr eingespeist als erzeugt oder Wärmepumpe über dem Verbrauch des Hauses). Bitte die gewählten Zähler unter Konfigurieren prüfen.",
    outside: "Außen", t_mean: "Mittel", t_min: "Minimum", t_max: "Maximum",
    negative_note: "! = Die Statistik eines Zählers ist in diesem Monat negativ, z. B. weil er zurückgesetzt wurde. Der Monat fehlt in der Summe. Korrigieren: Einstellungen → Werkzeuge → Statistik, danach „Neu laden“.",
    began_note: "* = die Aufzeichnung begann in diesem Monat, der Wert ist unvollständig.",
    temp_note: "Außen: Mittel des Monats, darunter tiefster und höchster Wert der berechneten Außentemperatur der Lambda.",
    curve_title: "HEIZKURVE", curve: "Heizkurve", wfp_none: "Wärmefahrplan: keine Verschiebung",
    curve_offset: "Offset Heizkurve", offset_short: "Offset",
    hc_card: "Heizkreis {0}", vl_calc: "VL berechnet", vl_set: "VL Soll", vl_act: "VL ist", vl_dev: "Soll − berechnet",
    sp_title: "SCHALTPUNKTE AKTUELL", pv_active: "PV aktiv", without_pv: "ohne PV",
    no_data: "keine Daten", sp_running: "läuft – Stopp ab {0} °C (noch {1} K)",
    sp_met: "Start-Bedingung erfüllt ({0} K unter Start)", sp_wait: "wartet – Start unter {0} °C (noch {1} K)",
    start: "Start", stop: "Stopp", middle: "oben", top: "oben", set: "Soll", incl_pv: "inkl. +{0} K PV",
    rl_set: "RL-Soll", heat_limit: "Heizgrenze",
    sp_info_ww: "Soll = eingestellte WW-Temperatur{0}. Start = Soll + Einschalthysterese ({1} K), Stopp = Soll + Ausschalthysterese ({2} K). Vergleich mit dem Fühler oben.",
    sp_info_ww_pv: " + PV-Erhöhung",
    sp_info_buf: "Soll = Soll-VL Heizkreis + Solltemperaturoffset ({0} K){1}. Die Einschalthysterese wird zwischen {2} K (bei 25 °C) und {3} K (bei 50 °C) linear gerechnet – so wie die Lambda „T-Ein“ anzeigt. Stopp = Soll + Ausschalthysterese. In den ersten 20 min nach einem Start hebt die Lambda die Ausschaltschwelle zusätzlich an.",
    sp_info_buf_pv: " + PV-Offset Puffer",
    sp_info_hc: "RL-Soll = Soll-VL ({0} °C, enthält Offset und ggf. PV-Erhöhung) − Spreizung ({1} K). Anforderung ab RL-Soll + Einschalthysterese ({2} K), Ende bei RL-Soll + Ausschalthysterese ({3} K). Heizbetrieb nur, solange die berechnete AT unter der Heizgrenze liegt. Annahme: Lambda wertet hier den Rücklauf aus.",
    sp_copy_hint: "Die Hysterese- und Grenzwerte sind Kopien der Lambda-Einstellungen (nicht per Modbus lesbar). Bitte einmal vom Display übernehmen: Gerät → Konfiguration.",
    sp_copy_check: "Die Hysterese- und Grenzwerte sind Kopien der Lambda-Einstellungen und starten mit Standardwerten. Bitte mit dem Display abgleichen (Gerät → Konfiguration), sonst stimmen die Schaltpunkte nicht.",
    hide: "ausblenden", help: "Hilfe zu diesem Teil (öffnet einen neuen Tab)",
    limits: "GRENZWERTE", info: "Info", buf_max: "Puffer max.", hc_max: "Heizkreis max. VL",
    ww_max: "WW max. Soll", heat_limit_at: "Heizgrenze AT", tag_lambda: "Lambda", tag_copy: "Kopie", tag_estimate: "geschätzt",
    limits_info: "<b>Lambda</b> = wird direkt in die Lambda geschrieben.<br><b>Kopie</b> = für diese Werte gibt es kein Modbus-Register. Sie sind eine Kopie der Lambda-Einstellung und werden für die Berechnungen im Cockpit genutzt (z. B. Heizgrenze ✓/✗ bei den Schaltpunkten). Eine Änderung hier verstellt die Lambda nicht – bitte in der Lambda selbst mitändern.",
    limits_hint: "Lambda = schreibt in die WP · Kopie = nur Anzeige/Berechnung",
    popup_title: "Funktionen & Zähler", counters: "ZÄHLER", defrosts_today: "Abtauungen heute",
    defrosts_total: "Abtauungen gesamt", runtime_since: "Laufzeit seit Start", idle_since: "Stillstand seit",
    all_entities: "Alle Lambda-Entitäten", functions: "Funktionen der Integration",
    functions_sub: "Ein- und Ausschalten unter Einstellungen → Geräte & Dienste → Lambda → Konfigurieren",
    on: "an", off: "aus",
    fn_pv: "PV-Überschuss an Lambda",
    fn_pv_info: "Die Integration schickt alle paar Sekunden den Überschuss aus dem gewählten Sensor an den E-Manager der Lambda (Register 102). Darauf reagieren die PV-Erhöhungen von WW, Puffer und Heizkreis.",
    fn_room: "Raumtemperatur an Lambda",
    fn_room_info: "Die Integration schickt die Raumtemperatur des gewählten Fühlers an die Lambda (Register 5004, Raumaufschaltung).",
    fn_cooling_mode_enabled: "Kühlen",
    fn_cooling_mode_enabled_info: "Legt zu jedem Heizkreis einen Kühlkreis mit eigener Solltemperatur an.",
    fn_period_sensors_enabled: "Perioden-Energiesensoren",
    fn_period_sensors_enabled_info: "Schaltet zu jedem Zähler auch die Stunden-, 2h-, 4h-, Tages-, Monats-, Jahres- und Gestern-Sensoren ein. Die Auswertung braucht sie nicht.",
    fn_install_dashboard: "Dashboard „Lambda Cockpit“",
    fn_install_dashboard_info: "Die Integration legt dieses Dashboard an und schreibt es bei Bedarf neu. Ausschalten entfernt es samt eigener Änderungen.",
    fn_energy_report: "PV und Strombezug auswerten",
    fn_energy_report_info: "Ergänzt die Auswertung um die Reiter „PV-Ertrag“ und „Strombezug“ aus den Zählern des Hauses. Reine Anzeige, an die Lambda wird nichts gesendet.",
    foot: "Lambda Cockpit v{0} · Tippen auf einen Wert öffnet den Verlauf", error: "Lambda Cockpit Fehler",
    just_now: "gerade eben", since_min: "seit {0} min", since_h: "seit {0} h {1} min", since_d: "seit {0} d {1} h",
    never: "nie",
  },
  en: {
    pv_power: "PV power", charging: "charging", delivering: "delivering",
    wfp_at: "OT schedule", at_calc: "OT calculated", at_actual: "OT actual",
    set_ww: "DHW set", set_flow: "Flow set", flow: "Flow", ret: "Return", compressor: "Compressor", hp: "HP",
    output: "Output", cop: "COP", input: "Input", power_today: "Power today", cop_day: "COP today",
    pv_surplus: "PV surplus", none: "none", defrosts: "Defrosts", runtime_today: "Runtime today", compressor_starts: "Compressor starts today",
    heating_rod: "Heating rod", hot_water: "Hot water", buffer: "Buffer", floor: "Heating circuit", solar: "Solar", solar_run: "Solar heating",
    setpoint: "Setpoint", pv_increase: "PV increase", room_setpoint: "Room setpoint",
    circ: "Circ.", circ_runs: "running", ago: "{0} min ago",
    circ_start: "Start circulation", ww_now: "Heat water now",
    src_now: "POWER SOURCE NOW", hp_idle: "HP idle", storage: "Battery", grid: "Grid",
    tariff_title: "GRID TARIFF WINDOWS", tariff_left: "{0} left in this tariff zone",
    actions: "ACTIONS",
    functions_btn: "Functions & counters", active: "on",
    settings_btn: "Settings", settings_title: "Settings", buf_sensor_title: "Buffer setpoint",
    buf_auto: "Automatic (controller value)", buf_fallback_label: "Fallback calculation when no value is there",
    buf_fallback_info: "Works out the setpoint from the heating circuit setpoint and the buffer offset. Only when the controller has no value; only within 0 to 90 °C.",
    look_title: "Appearance", look_label: "Colours", look_auto: "Automatic (as Home Assistant)", look_light: "Light", look_dark: "Dark (default)",
    look_info: "Automatic follows the Home Assistant theme and with it, if set there, the device. Applies to the cockpit, heating circuit and entities cards.",
    xmas_label: "Santa hat from 24 to 26 December",
    wfp_title: "Heating schedule", wfp_label: "Heating schedule is enabled on the Lambda",
    wfp_info: "Display only: the heating schedule is switched on and off on the Lambda, not here. Off, the cockpit leaves out everything about it (OT schedule, green line in the heating curve).",
    circuit_type_title: "Radiators or underfloor heating", circuit: "Heating circuit", type_floor: "Underfloor heating", type_radiator: "Radiators",
    runtimes: "RUNTIMES TODAY", rt_heating: "Heating", rt_dhw: "Hot water", rt_defrost: "Defrost",
    rt_rod: "Heating rod", rt_rest: "Idle/other", starts_heating: "heating starts", starts_dhw: "DHW starts",
    switches: "switches", energy_today: "ENERGY TODAY", power: "Power", heat: "Heat",
    heating: "Heating", origin_today: "ORIGIN TODAY", pv_storage: "PV + battery",
    efficiency: "EFFICIENCY (COUNTERS)", jaz: "SCOP", total: "total", since_ha: "since HA",
    report: "Analysis", tab_overview: "Overview", tab_months: "Months", tab_pv: "Solar yield", tab_grid: "Grid supply",
    p_today: "Today", p_yesterday: "Yesterday", p_month: "Month", p_year: "Year", p_total: "Total",
    overview_note: "Power and heat in kWh. Today and Total are the counters' current values; Yesterday, Month and Year (without an external electricity meter also Today of the heat pump total) come from the long-term statistics, updated every hour. The year's COP only uses months in which both power and heat were recorded.",
    month: "Month", sum: "Total", all_modes: "Heat pump total", hours: "Hrs", starts: "Starts", cooling: "Cooling",
    prev_year: "Previous year", next_year: "Next year", csv_title: "Save all years as a CSV file", reload: "Reload", reload_title: "Read all months from Home Assistant again, e.g. after correcting the statistics", csv_file: "lambda-monthly-values", incomplete: "Incomplete", loading: "Loading …",
    months_none: "No values found. They come from Home Assistant's long-term statistics; the counters must be enabled and recorded.",
    months_error: "The statistics could not be loaded",
    months_note: "Power and heat in kWh. * = recording began in this month, the value is incomplete.",
    months_info: "Heat pump total: the Lambda's own counters. The integration counts the modes; their sum can differ, for example after a restart of Home Assistant.",
    months_metered: "Heat pump total: all modes including standby, measured with the external meter.",
    months_lambda: "L = the Lambda's own counter, as the external meter has no complete values here yet. It can miss some of the power, which makes the COP higher. The year's COP leaves these months out if there are others.",
    from_lambda: "Lambda's own counter",
    h_pv: "Solar yield", h_exp: "Fed in", h_self: "Used in the house", h_hpPv: "≈ Into the HP",
    h_grid: "From the grid", h_hp: "HP power", h_fromPv: "≈ HP from solar", h_fromGrid: "≈ HP from the grid", h_part: "≈ Share of supply",
    house_file: "lambda-solar-grid",
    pv_note: "HP = heat pump. Values in kWh, per cent = share of the solar yield. Used in the house = yield − fed in, through a battery as well.",
    grid_note: "HP = heat pump. Values in kWh, per cent = share of its power. Share of supply = how much of the grid supply went into the HP.",
    approx_note: "≈ = calculated, not measured: the heat pump gets the same solar share as the whole house in that month. Totals with ≈ only contain months in which all meters have values.",
    separate_note: "The heat pump has a grid meter of its own: all its power counts as grid supply and is contained in it.",
    no_export_note: "What is fed in is not measured: the whole yield counts as used in the house, the solar shares are upper limits.",
    no_meters: "No meters chosen yet: Settings → Devices & services → Lambda Heat Pumps → Configure, 'Analyse solar power and grid supply'.",
    odd_note: "! = the meters do not fit together in this month (a negative value in the statistics, more fed in than produced, or the heat pump above the house's consumption). Please check the chosen meters under Configure.",
    outside: "Outside", t_mean: "mean", t_min: "minimum", t_max: "maximum",
    negative_note: "! = a counter's statistics are negative in this month, e.g. because it was reset. The month is missing from the total. To correct it: Settings → Tools → Statistics, then \"Reload\".",
    began_note: "* = recording began in this month, the value is incomplete.",
    temp_note: "Outside: the month's mean, below it the lowest and highest value of the Lambda's calculated outside temperature.",
    curve_title: "HEATING CURVE", curve: "Heating curve", wfp_none: "Heating schedule: no shift",
    curve_offset: "Heating curve offset", offset_short: "Offset",
    hc_card: "Heating circuit {0}", vl_calc: "Flow calc.", vl_set: "Flow set", vl_act: "Flow actual", vl_dev: "Set − calc.",
    sp_title: "SWITCHING POINTS", pv_active: "PV active", without_pv: "without PV",
    no_data: "no data", sp_running: "running – stops at {0} °C ({1} K to go)",
    sp_met: "start condition met ({0} K below start)", sp_wait: "waiting – starts below {0} °C ({1} K to go)",
    start: "Start", stop: "Stop", middle: "top", top: "top", set: "Set", incl_pv: "incl. +{0} K PV",
    rl_set: "Return set", heat_limit: "Heating limit",
    sp_info_ww: "Set = configured hot water temperature{0}. Start = set + switch-on hysteresis ({1} K), stop = set + switch-off hysteresis ({2} K). Compared with the top sensor.",
    sp_info_ww_pv: " + PV increase",
    sp_info_buf: "Set = heating circuit flow set + setpoint offset ({0} K){1}. The switch-on hysteresis is interpolated between {2} K (at 25 °C) and {3} K (at 50 °C), as the Lambda shows “T-On”. Stop = set + switch-off hysteresis. In the first 20 min after a start the Lambda raises the switch-off threshold further.",
    sp_info_buf_pv: " + PV buffer offset",
    sp_info_hc: "Return set = flow set ({0} °C, includes offset and any PV increase) − spread ({1} K). Request from return set + switch-on hysteresis ({2} K), end at return set + switch-off hysteresis ({3} K). Heating only while the calculated outside temperature is below the heating limit. Assumption: the Lambda evaluates the return here.",
    sp_copy_hint: "The hysteresis and limit values are copies of the Lambda's settings (not readable over Modbus). Copy them from the display once: device → configuration.",
    sp_copy_check: "The hysteresis and limit values are copies of the Lambda's settings and start with default values. Check them against the display (device → configuration), otherwise the switching points are off.",
    hide: "hide", help: "Help for this part (opens a new tab, German)",
    limits: "LIMITS", info: "Info", buf_max: "Buffer max.", hc_max: "Circuit max. flow",
    ww_max: "DHW max. set", heat_limit_at: "Heating limit OT", tag_lambda: "Lambda", tag_copy: "copy", tag_estimate: "estimate",
    limits_info: "<b>Lambda</b> = written to the Lambda directly.<br><b>Copy</b> = these values have no Modbus register. They copy the Lambda's setting and are used for the cockpit's calculations (e.g. heating limit ✓/✗ in the switching points). Changing them here does not change the Lambda – change it there as well.",
    limits_hint: "Lambda = writes to the HP · copy = display/calculation only",
    popup_title: "Functions & counters", counters: "COUNTERS", defrosts_today: "Defrosts today",
    defrosts_total: "Defrosts total", runtime_since: "Running since start", idle_since: "Idle since",
    all_entities: "All Lambda entities", functions: "Integration functions",
    functions_sub: "Switch on and off under Settings → Devices & services → Lambda → Configure",
    on: "on", off: "off",
    fn_pv: "PV surplus to Lambda",
    fn_pv_info: "Every few seconds the integration sends the surplus from the chosen sensor to the Lambda's energy manager (register 102). The PV increases of hot water, buffer and heating circuit react to it.",
    fn_room: "Room temperature to Lambda",
    fn_room_info: "The integration sends the room temperature of the chosen sensor to the Lambda (register 5004, room influence).",
    fn_cooling_mode_enabled: "Cooling",
    fn_cooling_mode_enabled_info: "Adds a cooling circuit with a target temperature of its own to each heating circuit.",
    fn_period_sensors_enabled: "Per-period energy sensors",
    fn_period_sensors_enabled_info: "Also enables the hourly, 2h, 4h, daily, monthly, yearly and yesterday sensors of every counter. The analysis does not need them.",
    fn_install_dashboard: "Lambda Cockpit dashboard",
    fn_install_dashboard_info: "The integration creates this dashboard and rewrites it when needed. Switching it off removes it, including your own changes.",
    fn_energy_report: "Solar and grid analysis",
    fn_energy_report_info: "Adds the tabs \"Solar yield\" and \"Grid supply\" to the analysis, from the house's meters. Display only, nothing is sent to the Lambda.",
    foot: "Lambda Cockpit v{0} · tap a value for its history", error: "Lambda Cockpit error",
    just_now: "just now", since_min: "for {0} min", since_h: "for {0} h {1} min", since_d: "for {0} d {1} h",
    never: "never",
  },
};
let LCC_LANG = "de";
function L(key, ...args) {
  const t = (LCC_TEXT[LCC_LANG] || LCC_TEXT.de)[key] ?? LCC_TEXT.de[key] ?? key;
  return args.length ? t.replace(/\{(\d)\}/g, (_, i) => args[i]) : t;
}
// The help page: one section per part of the card.
const LCC_HELP_URL = "https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-kacheln/";
// Photo of the unit, served by the integration next to this card
const LCC_UNIT_IMG = "/lambda_heat_pumps/frontend/lambda-unit.webp";
const LCC_CONFIG_URL ="https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit-einstellungen/";

// Units the card calculates in. A user may switch a sensor's display unit (e.g.
// W to kW); its state then comes in that unit and is converted back here.
const LCC_POWER_W = ["power", "pv_surplus", "pv_power", "bat_charge", "bat_discharge", "src_pv", "src_bat", "src_grid"];
const LCC_POWER_KW = ["heat"];
const LCC_ENERGY_KWH = [
  "strom_hz", "strom_ww", "strom_abt", "strom_kuehl", "strom_sb", "waerme_hz", "waerme_ww", "waerme_abt",
  "waerme_kuehl", "e_in", "e_out", "hz_in", "hz_out", "ww_in", "ww_out", "netz_tag", "eigen_tag",
];
const LCC_DURATION_H = ["lz_hz", "lz_ww", "lz_abt", "lz_hs"];
const LCC_W_PER = { w: 1, kw: 1e3, mw: 1e6, gw: 1e9 };
const LCC_H_PER = { h: 1, min: 1 / 60, s: 1 / 3600, ms: 1 / 3.6e6, d: 24 };
const LCC_KWH_PER = { wh: 1e-3, kwh: 1, mwh: 1e3, gwh: 1e6 };

// Slots added after 3.7.0. A dashboard written before does not list them, so
// the card looks them up itself.
const LCC_LATE_KEYS = ["starts_vd", "buf_soll", ...LCC_HP2_KEYS.map(lccHp2), "ww_zirk_start", "ww_manual", "sol_col", "sol_sto", "sol_state"];

// The monthly table's groups: the counter behind each column, by translation
// key, which does not depend on the entity id's language. Defrosting has no
// heat (the controller's counters stand still), cooling no running time.
const LCC_MONTH_MODES = [
  { id: "heating", input: "heating_energy_total", heat: "heating_thermal_energy_total", hours: "heating_runtime_total", starts: "heating_cycling_total" },
  { id: "hot_water", input: "hot_water_energy_total", heat: "hot_water_thermal_energy_total", hours: "hot_water_runtime_total", starts: "hot_water_cycling_total" },
  { id: "rt_defrost", input: "defrost_energy_total", hours: "defrost_runtime_total", starts: "defrost_cycling_total" },
  { id: "cooling", input: "cooling_energy_total", heat: "cooling_thermal_energy_total", starts: "cooling_cycling_total" },
];
// The whole heat pump, in front of them: the Lambda's own counters, or with an external
// meter the counters that follow it, the same as in the heat pump's "COP today".
const LCC_MONTH_TOTAL = [
  { id: "all_modes", input: "compressor_power_consumption_accumulated", heat: "compressor_thermal_energy_output_accumulated", starts: "compressor_start_cycling_total" },
  ...LCC_MONTH_MODES,
];
const LCC_MONTH_METERED = [
  {
    id: "all_modes",
    input: ["heating_energy_total", "hot_water_energy_total", "cooling_energy_total", "defrost_energy_total", "stby_energy_total"],
    heat: ["heating_thermal_energy_total", "hot_water_thermal_energy_total", "cooling_thermal_energy_total", "defrost_thermal_energy_total"],
    starts: "compressor_start_cycling_total",
    // For months the modes' counters do not cover.
    lambda: { input: "compressor_power_consumption_accumulated", heat: "compressor_thermal_energy_output_accumulated" },
  },
  ...LCC_MONTH_MODES,
];
// Those that have a slot follow it, so a YAML override counts here as well.
const LCC_MONTH_SLOTS = {
  compressor_power_consumption_accumulated: "e_in", compressor_thermal_energy_output_accumulated: "e_out",
  heating_energy_total: "hz_in", heating_thermal_energy_total: "hz_out",
  hot_water_energy_total: "ww_in", hot_water_thermal_energy_total: "ww_out", defrost_cycling_total: "cnt_abtau",
  heating_energy_daily: "strom_hz", hot_water_energy_daily: "strom_ww", defrost_energy_daily: "strom_abt", cooling_energy_daily: "strom_kuehl",
  heating_thermal_energy_daily: "waerme_hz", hot_water_thermal_energy_daily: "waerme_ww", cooling_thermal_energy_daily: "waerme_kuehl",
  heating_cycling_daily: "starts_hz", hot_water_cycling_daily: "starts_ww", defrost_cycling_daily: "abtau_tag", compressor_start_cycling_daily: "starts_vd",
  heating_runtime_daily: "lz_hz", hot_water_runtime_daily: "lz_ww", defrost_runtime_daily: "lz_abt",
};
const LCC_MONTH_COLORS = { all_modes: "#a78bfa", heating: "#fb923c", hot_water: "#38bdf8", rt_defrost: "#7dd3fc", cooling: "#22d3ee" };

// The slots that belong to one heating circuit; a further circuit brings its own.
const LCC_HC_KEYS = [
  "hc_vl", "hc_rl", "hc_soll", "hc_state", "offset", "pv_offset", "room", "room_set", "raum_soll",
  "curve_m22", "curve_0", "curve_p22", "curve_calc", "wfp_at", "p_hk_ein", "p_hk_aus", "p_hk_spr",
  "p_hk_grenze", "p_hk_max",
];

// Set in this browser once the user has hidden the "check the copies" hint.
const LCC_COPY_HINT_KEY = "lambda-cockpit-copy-hint-hidden";

// How long after a circulation run the card still mentions it.
const LCC_CIRC_RECENT_MS = 30 * 60000;

const LCC_LOCALE = () => (LCC_LANG === "de" ? "de-DE" : "en-GB");

// The controller's state labels, as the integration's enum sensors report them.
const LCC_STATE_TEXT = {
  de: {
    stby: "Bereit", ch: "Heizbetrieb", heating: "Heizbetrieb", dhw: "Brauchwasser", cc: "Kühlbetrieb",
    cooling: "Kühlbetrieb", circulate: "Umwälzung", defrost: "Abtauung", off: "Aus", frost: "Frostschutz",
    "stby-frost": "Bereit (Frostschutz)", summer: "Sommerbetrieb", holiday: "Urlaub", error: "Störung",
    warning: "Warnung", "info-message": "Info", "time-block": "Sperrzeit", "release-block": "Freigabesperre",
    "mintemp-block": "Mindesttemperatur-Sperre", "firmware-download": "Firmware-Update", legio: "Legionellenschutz",
    "prio-stop": "Pause (Vorrang)", "prompt-dhw": "WW sofort", "trailing-stop": "Nachlauf", "temp-lock": "Temperatursperre",
    eco: "Eco", floordry: "Estrichtrocknung", "max-temp": "Max.-Temperatur", service: "Service",
    "ch-summer": "Sommer (Heizen)", "cc-winter": "Winter (Kühlen)", "release-off": "Freigabe aus",
    "time-off": "Zeitprogramm aus", "stby-heating": "Bereit (Heizen)", "stby-eco": "Bereit (Eco)",
    "stby-cooling": "Bereit (Kühlen)", "stby-floordry": "Bereit (Estrich)", none: "Ok",
    unavailable: "nicht erreichbar", unknown: "unbekannt",
  },
  en: {
    stby: "Standby", ch: "Heating", heating: "Heating", dhw: "Hot water", cc: "Cooling", cooling: "Cooling",
    circulate: "Circulation", defrost: "Defrost", off: "Off", frost: "Frost protection",
    "stby-frost": "Standby (frost)", summer: "Summer", holiday: "Holiday", error: "Fault", warning: "Warning",
    "info-message": "Info", "time-block": "Time block", "release-block": "Release block",
    "mintemp-block": "Min. temperature block", "firmware-download": "Firmware update", legio: "Legionella",
    "prio-stop": "Paused (priority)", "prompt-dhw": "DHW now", "trailing-stop": "Run-on", "temp-lock": "Temperature lock",
    eco: "Eco", floordry: "Floor drying", "max-temp": "Max. temperature", service: "Service",
    "ch-summer": "Summer (heating)", "cc-winter": "Winter (cooling)", "release-off": "Release off",
    "time-off": "Schedule off", "stby-heating": "Standby (heating)", "stby-eco": "Standby (eco)",
    "stby-cooling": "Standby (cooling)", "stby-floordry": "Standby (floor drying)", none: "Ok",
    unavailable: "unavailable", unknown: "unknown",
  },
};
function lccState(t) {
  const k = String(t ?? "").trim().toLowerCase();
  const table = LCC_STATE_TEXT[LCC_LANG] || LCC_STATE_TEXT.de;
  return table[k] || String(t ?? "");
}
window.LCC_STATE = lccState;

// Heat pump operating state label -> [colour, mode]
const LCC_OP = {
  stby: ["#94a3b8", "idle"], ch: ["#fb923c", "heat"], dhw: ["#38bdf8", "ww"], cc: ["#22d3ee", "cool"],
  circulate: ["#a78bfa", "circ"], defrost: ["#7dd3fc", "defrost"], off: ["#6b7280", "off"],
  frost: ["#93c5fd", "idle"], "stby-frost": ["#93c5fd", "idle"], summer: ["#facc15", "idle"],
  holiday: ["#facc15", "idle"], error: ["#ef4444", "error"], warning: ["#f59e0b", "error"],
  "info-message": ["#94a3b8", "idle"], "time-block": ["#c084fc", "block"], "release-block": ["#c084fc", "block"],
  "mintemp-block": ["#c084fc", "block"], "firmware-download": ["#94a3b8", "idle"],
};

function lccEsc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function lccFmt(v, d = 1) {
  if (v === null || v === undefined || Number.isNaN(v)) return "–";
  return Number(v).toLocaleString(LCC_LOCALE(), { minimumFractionDigits: d, maximumFractionDigits: d });
}
function lccClamp(v, a, b) {
  return Math.min(b, Math.max(a, v));
}
const lccGroupCols = (g) => ["input", "heat", "cop", "hours", "starts"].filter((c) => (c === "cop" ? g.heat : g[c]));
// A "2026-1" as a number that can be compared.
const lccOrder = (month) => {
  const [y, m] = month.split("-").map(Number);
  return y * 12 + m;
};
// A number for the CSV file, in the form of the user's language.
const lccCsvNum = (v, digits = 2) => (Number.isNaN(v) ? "" : v.toFixed(digits).replace(".", LCC_LANG === "de" ? "," : "."));
// The byte order mark tells Excel that the file is UTF-8.
const lccCsvText = (lines) => "\ufeff" + lines.map((l) => l.join(LCC_LANG === "de" ? ";" : ",")).join("\r\n") + "\r\n";
// Adds up what there is; NaN only if there is nothing.
// A counter does not run backwards: below this, a month is a fault in its statistics (a
// reset, a replaced meter), which would spoil the year. Above it, it is rounding.
const lccBackwards = (v) => v < -1;
const lccAdd = (a, b) => (Number.isNaN(b) ? a : Number.isNaN(a) ? b : a + b);

// Monthly statistics rows as { "2026-1": change }, and the month the first one
// is in: recording began somewhere in it, so its value is incomplete. A row
// starts at midnight in Home Assistant's time zone; three days on it is the
// same month in the browser's, whatever that is.
function lccMonthly(rows) {
  const values = {};
  let first = null;
  for (const r of rows || []) {
    if (r.change === null || r.change === undefined) continue;
    const d = new Date(new Date(r.start).getTime() + 3 * 864e5);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    first = first || key;
    values[key] = r.change;
  }
  return { values, first };
}
// The months this browser has read, per statistic id: their values, the first one, when
// they were last completed (upto) and when they were last read as a whole (full).
function lccReadMonths(key = LCC_MONTHS_KEY) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch (err) {
    return {};
  }
}
function lccKeepMonths(store, key = LCC_MONTHS_KEY) {
  try {
    localStorage.setItem(key, JSON.stringify(store));
  } catch (err) {
    // Without storage they are read as a whole every time.
  }
}
// Has everything kept read again as a whole the next time. It stays until the new
// values are there, so a failed query does not leave the window empty.
function lccExpireMonths() {
  for (const key of [LCC_MONTHS_KEY, LCC_HOUSE_KEY]) {
    const store = lccReadMonths(key);
    for (const id of Object.keys(store)) store[id] = { ...store[id], full: 0 };
    lccKeepMonths(store, key);
  }
  lccKeepMonths({ ...lccReadMonths(LCC_TEMPS_KEY), full: 0 }, LCC_TEMPS_KEY);
}
// Daily temperature rows as { "2026-1": { sum, n, min, max } }, n being the days. Days on
// which the controller had no sensor value (-300 °C) are left out.
function lccTempMonths(rows, unit) {
  const lowest = unit === "°F" ? -58 : -50;
  const months = {};
  for (const r of rows || []) {
    if (typeof r.mean !== "number" || r.min < lowest) continue;
    const d = new Date(new Date(r.start).getTime() + 12 * 36e5);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    const m = (months[key] = months[key] || { sum: 0, n: 0, min: r.min, max: r.max });
    m.sum += r.mean;
    m.n += 1;
    m.min = Math.min(m.min, r.min);
    m.max = Math.max(m.max, r.max);
  }
  return months;
}
// Today's and yesterday's change out of daily statistics rows. A row starts at midnight
// in Home Assistant's time zone; noon of it is the same day in the browser's.
function lccDays(rows) {
  const on = (back) => {
    const day = new Date();
    day.setDate(day.getDate() - back);
    const hit = (rows || []).find((r) => new Date(new Date(r.start).getTime() + 12 * 36e5).toDateString() === day.toDateString());
    return hit && typeof hit.change === "number" ? hit.change : NaN;
  };
  return { today: on(0), yesterday: on(1) };
}
// 24 to 26 December, every year.
function lccXmas(d = new Date()) {
  return d.getMonth() === 11 && d.getDate() >= 24 && d.getDate() <= 26;
}
// A Santa hat, tilted onto the unit's top right corner (box units, see _unit).
// Tilted far enough that it stays inside the box, which clips it.
const LCC_XMAS_HAT = `
  <g transform="translate(108 15) rotate(30) scale(.8)">
    <path d="M-17 0 C-13 -16 0 -27 12 -26 C22 -25 28 -16 30 -6 C24 -13 18 -16 13 -14 C16 -8 17 -3 17 0 Z"
      fill="#d62828" stroke="#8b1414" stroke-width=".8"/>
    <circle cx="30" cy="-5" r="4.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".6"/>
    <rect x="-20" y="-4" width="40" height="8" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".6"/>
  </g>`;
function lccDur(ms) {
  if (!(ms >= 0)) return "";
  const m = Math.floor(ms / 60000);
  if (m < 1) return L("just_now");
  if (m < 60) return L("since_min", m);
  const h = Math.floor(m / 60);
  if (h < 24) return L("since_h", h, m % 60);
  return L("since_d", Math.floor(h / 24), h % 24);
}
function lccDurHM(h) {
  if (!(h >= 0)) return "–";
  const t = Math.round(h * 60);
  const hh = Math.floor(t / 60);
  const mm = t % 60;
  return hh ? `${hh} h ${mm} min` : `${mm} min`;
}
function lccHours(h) {
  if (!(h >= 0)) return "–";
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  if (hh === 0) return `${mm} min`;
  return `${hh} h ${String(mm).padStart(2, "0")}`;
}
// Temperature -> colour (cold blue, warm red)
function lccTempColor(t, lo = 20, hi = 55) {
  if (Number.isNaN(t)) return "#475569";
  const x = lccClamp((t - lo) / (hi - lo), 0, 1);
  const stops = [
    [0, [59, 130, 246]],
    [0.4, [45, 212, 191]],
    [0.65, [250, 204, 21]],
    [0.82, [251, 146, 60]],
    [1, [239, 68, 68]],
  ];
  for (let i = 1; i < stops.length; i++) {
    if (x <= stops[i][0]) {
      const [p0, c0] = stops[i - 1];
      const [p1, c1] = stops[i];
      const f = (x - p0) / (p1 - p0);
      const c = c0.map((v, k) => Math.round(v + (c1[k] - v) * f));
      return `rgb(${c[0]},${c[1]},${c[2]})`;
    }
  }
  return "rgb(239,68,68)";
}

// Options the integration publishes as attributes, by the slot whose sensor
// carries them: [slot, attribute].
const LCC_LIVE_FEATURES = {
  room_thermostat: ["hc_state", "room_thermostat"],
  pv_surplus: ["pv_surplus", "pv_surplus"],
  cooling_mode_enabled: ["pv_surplus", "cooling_mode_enabled"],
  period_sensors_enabled: ["pv_surplus", "period_sensors_enabled"],
  install_dashboard: ["pv_surplus", "install_dashboard"],
  energy_report: ["pv_surplus", "energy_report"],
};
// The switches of the integration's options, in the order of its dialog:
// [feature, icon, text].
const LCC_FUNCTIONS = [
  ["room_thermostat", "🏠", "fn_room"],
  ["cooling_mode_enabled", "❄️", "fn_cooling_mode_enabled"],
  ["pv_surplus", "☀️", "fn_pv"],
  ["period_sensors_enabled", "📊", "fn_period_sensors_enabled"],
  ["install_dashboard", "🖥️", "fn_install_dashboard"],
  ["energy_report", "🔌", "fn_energy_report"],
];
const LCC_LIVE_ENTITIES = {
  room: ["hc_state", "room_sensor"],
  pv_source: ["pv_surplus", "pv_source"],
};

// Sent on the window when a cockpit setting changes, for the other cards.
const LCC_SETTINGS_EVENT = "lambda-cockpit-settings";

// Colours of the flow and outside temperature lines in the heating curve.
const LCC_C_SOLL = "#facc15";
const LCC_C_IST = "#fb923c";
const LCC_C_AT = "var(--c-at)";

class LambdaCockpitCard extends HTMLElement {
  setConfig(config) {
    config = config || {};
    this._extra = null;
    this._late = false;
    // A new config lacks what was looked up for the old one (heat pump 2's
    // slots on an older dashboard): look again on the next hass.
    this._entCount = undefined;
    this._config = {
      details_path: "",
      wp_soll_offset: 1, // flow set of HP/buffer = circuit flow set + 1 K, if the setting is missing
      tariffs: { standard: { name: "Standard", price: null, color: "#60a5fa" }, windows: [] },
      ...config,
      entities: { sun: "sun.sun", ...(config.entities || {}) },
      features: Object.fromEntries(
        LCC_FUNCTIONS.map(([name]) => [name, !!(config.features && config.features[name])])
      ),
    };
    this._sig = "";
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (ev) => this._onClick(ev));
      this.shadowRoot.addEventListener("change", (ev) => {
        const el = ev.target;
        if (!el || !el.dataset || !el.dataset.setting) return;
        const value = el.type === "checkbox" ? el.checked : el.value || null;
        this._setSetting(el.dataset.setting, value);
      });
      // A render replaces the whole card. One landing between pressing and
      // releasing a button would swallow the click, so none happens while a
      // button is held; the one that was due follows on release.
      this.shadowRoot.addEventListener("pointerdown", () => (this._held = true));
      const release = () => {
        this._held = false;
        if (this._due) this._scheduleRender();
      };
      this.shadowRoot.addEventListener("pointerup", release);
      this.shadowRoot.addEventListener("pointercancel", release);
      this.shadowRoot.addEventListener("pointerleave", release);
    }
  }

  // At most one render a second, and never while a button is held.
  _scheduleRender() {
    this._due = true;
    if (this._held || this._timer) return;
    const wait = Math.max(0, (this._lastRender || 0) + 1000 - Date.now());
    this._timer = setTimeout(() => {
      this._timer = null;
      if (this._held) return;
      this._due = false;
      this._lastRender = Date.now();
      this._render();
    }, wait);
  }

  static getStubConfig() {
    return { entities: {}, features: {} };
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._settings && !this._settingsLoading) this._loadSettings();
    this._applyTheme();
    const lang = String((hass.locale && hass.locale.language) || hass.language || "de");
    LCC_LANG = lang.startsWith("de") ? "de" : "en";
    if (!this._resolved && !Object.keys(this._config.entities).some((k) => k !== "sun")) {
      this._autoResolve();
    }
    // Entities that appear after the dashboard was written (a buffer, a second circuit)
    // are looked up again whenever the entity registry changes.
    if (hass.entities) {
      const count = Object.keys(hass.entities).length;
      if (count !== this._entCount) {
        this._entCount = count;
        this._resolveLate();
      }
    }
    const ids = Object.values(this._config.entities).concat(
      ...this._extraCircuits().map((c) => Object.values(c.entities))
    );
    const minute = Math.floor(Date.now() / 60000);
    const sig =
      LCC_LANG + "|" + minute + "|" +
      ids.map((id) => {
        const s = hass.states[id];
        return s ? s.state + (s.attributes && s.attributes.temperature) : "";
      }).join("|");
    if (sig === this._sig) return;
    this._sig = sig;
    this._scheduleRender();
  }

  // A card added by hand, without the integration's entity map: find the
  // first controller's entities by their unique id suffix.
  _autoResolve() {
    this._resolved = true;
    const map = this._resolveMap(parseInt(this._config.circuit, 10) || 1);
    for (const [k, v] of Object.entries(map)) if (v && !this._config.entities[k]) this._config.entities[k] = v;
  }

  // A dashboard from an older version lacks the slots added since; find them.
  _resolveLate() {
    this._late = true;
    const missing = LCC_SLOTS.filter((k) => !(k in this._config.entities));
    if (!missing.length) return;
    const map = this._resolveMap(parseInt(this._config.circuit, 10) || 1);
    for (const k of missing) if (map[k]) this._config.entities[k] = map[k];
  }

  // Every slot's entity for the first controller, with the given heating circuit.
  _resolveMap(circuit) {
    const reg = this._hass.entities || {};
    const mine = Object.values(reg).filter((e) => e.platform === "lambda_heat_pumps");
    const find = (domain, suffix) => {
      const hit = mine.find((e) => e.entity_id.startsWith(domain + ".") && e.entity_id.endsWith(suffix));
      return hit ? hit.entity_id : undefined;
    };
    const s = (k) => find("sensor", k);
    const n = (k) => find("number", k);
    const hc = `_hc${circuit}_`;
    const map = {
      op: s("_hp1_operating_state"), err: s("_hp1_error_state"), errnum: s("_hp1_error_number"),
      heizstab: s("_hp1_relais_state_2nd_heating_stage"), vl: s("_hp1_flow_line_temperature"),
      rl: s("_hp1_return_line_temperature"), rating: s("_hp1_compressor_unit_rating"),
      heat: s("_hp1_actual_heating_capacity"), power: s("_hp1_inverter_power_consumption"), cop: s("_hp1_cop"),
      at: s("_hp1_energy_source_inlet_temperature"), atcalc: s("_ambient_temperature_calculated"),
      pv_surplus: s("_emgr_actual_power"), ww_top: s("_boil1_actual_high_temperature"),
      ww_low: s("_boil1_actual_low_temperature"), ww_set: s("_boil1_target_high_temperature"),
      ww_state: s("_boil1_operating_state"), ww_zirk_pump: s("_boil1_actual_circulation_pump_state"),
      ww_climate: find("climate", "_boil1_hot_water"), buf_top: s("_buff1_actual_high_temperature"), buf_soll: s("_buff1_buffer_temperature_high_setpoint"),
      ww_zirk_start: find("button", "_boil1_circulation_interval_start_button"),
      ww_manual: find("button", "_boil1_hot_water_immediate_start_button"),
      buf_low: s("_buff1_actual_low_temperature"), buf_state: s("_buff1_operating_state"),
      sol_col: s("_sol1_collector_temperature"), sol_sto: s("_sol1_storage_temperature"),
      sol_state: s("_sol1_operating_state"),
      buf_max: n("_buff1_maximum_buffer_temp_number"), hc_vl: s(hc + "flow_line_temperature"),
      hc_rl: s(hc + "return_line_temperature"), hc_soll: s(hc + "target_temp_flow_line"),
      hc_state: s(hc + "operating_state"), offset: n(hc + "flow_line_offset_temperature_number"),
      room_set: s(hc + "target_room_temperature"), raum_soll: n(hc + "target_room_temperature_number"),
      curve_m22: n(hc + "heating_curve_cold_outside_temp_number"),
      curve_0: n(hc + "heating_curve_mid_outside_temp_number"),
      curve_p22: n(hc + "heating_curve_warm_outside_temp_number"),
      wfp_at: s(hc + "schedule_outside_temperature_calc"),
      curve_calc: s(hc + "heating_curve_flow_line_temperature_calc"),
      p_hk_ein: n(hc + "hc_switch_on_hysteresis_number"), p_hk_aus: n(hc + "hc_switch_off_hysteresis_number"),
      p_hk_spr: n(hc + "hc_temperature_spread_number"), p_hk_grenze: n(hc + "heating_limit_outside_temperature_number"),
      p_hk_max: n(hc + "hc_maximum_flow_temperature_number"),
      strom_hz: s("_hp1_heating_energy_daily"), strom_ww: s("_hp1_hot_water_energy_daily"),
      waerme_hz: s("_hp1_heating_thermal_energy_daily"), waerme_ww: s("_hp1_hot_water_thermal_energy_daily"),
      starts_hz: s("_hp1_heating_cycling_daily"), starts_ww: s("_hp1_hot_water_cycling_daily"),
      starts_vd: s("_hp1_compressor_start_cycling_daily"),
      umschalt: s("_hp1_heating_to_hot_water_cycling_daily"), abtau_tag: s("_hp1_defrost_cycling_daily"),
      lz_hz: s("_hp1_heating_runtime_daily"), lz_ww: s("_hp1_hot_water_runtime_daily"),
      lz_abt: s("_hp1_defrost_runtime_daily"), lz_hs: s("_hp1_heating_rod_runtime_daily"),
      e_in: s("_hp1_compressor_power_consumption_accumulated"),
      e_out: s("_hp1_compressor_thermal_energy_output_accumulated"),
      hz_in: s("_hp1_heating_energy_total"), hz_out: s("_hp1_heating_thermal_energy_total"),
      ww_in: s("_hp1_hot_water_energy_total"), ww_out: s("_hp1_hot_water_thermal_energy_total"),
      cnt_abtau: s("_hp1_defrost_cycling_total"),
    };
    // Heat pump 2: the twin of heat pump 1's entity (…_hp1_… → …_hp2_…, in
    // whatever language the id is), else any of ours ending the same way (a
    // different prefix); its state and compressor also by register.
    const ids = new Set(mine.map((e) => e.entity_id));
    for (const k of LCC_HP2_KEYS) {
      const one = this._config.entities[k] || map[k];
      const at = one ? one.lastIndexOf("_hp1_") : -1;
      if (at < 0) continue;
      const tail = "_hp2_" + one.slice(at + 5);
      const twin = one.slice(0, at) + tail;
      const domain = one.split(".")[0] + ".";
      const hit = ids.has(twin)
        ? twin
        : [...ids].find((id) => id.startsWith(domain) && id.endsWith(tail) && this._sameController(id));
      if (hit) map[lccHp2(k)] = hit;
    }
    map.op2 = map.op2 || this._byRegister(mine, 1103);
    map.rating2 = map.rating2 || this._byRegister(mine, 1110);
    // Solar entities registered under older, translated ids
    // (`sensor.eu08l_solar1_kollektortemperatur`) end in no English key.
    map.sol_state = map.sol_state || this._byRegister(mine, 4001);
    map.sol_col = map.sol_col || this._byRegister(mine, 4002);
    map.sol_sto = map.sol_sto || this._byRegister(mine, 4003);
    return map;
  }

  // A sensor found by the register it reads, for entity ids the suffix does
  // not find (named in another language, renamed). With several controllers,
  // the one heat pump 1 belongs to.
  _byRegister(mine, register) {
    const hits = mine.filter((e) => {
      const st = this._hass.states[e.entity_id];
      // The attribute comes as text ("1103").
      return e.entity_id.startsWith("sensor.") && st && Number(st.attributes.modbus_register) === register;
    });
    if (hits.length < 2) return hits[0] && hits[0].entity_id;
    const hit = hits.find((e) => this._controllerOf(e.entity_id) && this._sameController(e.entity_id));
    return hit && hit.entity_id;
  }

  // The controller an entity's device hangs off (modules are devices of their own).
  _controllerOf(id) {
    const e = (this._hass.entities || {})[id];
    const d = e && (this._hass.devices || {})[e.device_id];
    return d && d.via_device_id;
  }

  // Whether an entity belongs to heat pump 1's controller; true when that is unknown.
  _sameController(id) {
    const own = this._controllerOf(this._config.entities.op);
    return !own || this._controllerOf(id) === own;
  }

  // Further heating circuits the cockpit shows a tile for (`heating_circuits`
  // in the config): each with its own entities, or found by its number alone.
  _extraCircuits() {
    const list = this._config.heating_circuits;
    if (!Array.isArray(list) || !list.length || !this._hass) return [];
    if (!this._extra) {
      this._extra = list
        .map((c) => {
          const circuit = parseInt(typeof c === "object" && c ? c.circuit : c, 10);
          let entities = typeof c === "object" && c && c.entities ? { ...c.entities } : null;
          if (!entities && circuit > 0) {
            const map = this._resolveMap(circuit);
            entities = {};
            for (const k of LCC_HC_KEYS) if (map[k]) entities[k] = map[k];
          }
          return { circuit, entities: entities || {} };
        })
        .filter((c) => c.circuit > 0);
    }
    return this._extra;
  }

  // Render something as if this card showed another heating circuit.
  _withCircuit(c, fn) {
    const entities = this._config.entities;
    const circuit = this._config.circuit;
    const base = {};
    for (const [k, v] of Object.entries(entities)) if (!LCC_HC_KEYS.includes(k)) base[k] = v;
    this._config.entities = { ...base, ...c.entities };
    this._config.circuit = c.circuit;
    try {
      return fn();
    } finally {
      this._config.entities = entities;
      this._config.circuit = circuit;
    }
  }

  // One heating circuit tile, or one per circuit when there are several.
  _hcTiles() {
    const extra = this._extraCircuits();
    if (!extra.length) return this._hcTile();
    return this._hcTile(true) + extra.map((c) => this._withCircuit(c, () => this._hcTile(true))).join("");
  }

  getCardSize() {
    return 24;
  }
  getGridOptions() {
    return { columns: "full" };
  }

  // ---------- Helpers ----------
  _id(key) {
    // The room sensor and the PV source come from the integration's options,
    // which the sensors carry as attributes: a change there shows at once,
    // without the dashboard being written again (#162). The dashboard's own
    // entry is the fallback for an integration without them.
    const live = LCC_LIVE_ENTITIES[key];
    if (live) {
      const attrs = this._attrs(live[0]);
      if (attrs && live[1] in attrs) return attrs[live[1]] || "";
    }
    const id = this._config.entities[key] || "";
    // Register 5007 has a sensor per firmware generation; one left over from
    // an earlier firmware choice has no value, the other one has.
    if (key === "hc_soll" && id && this._hass) {
      const s = this._hass.states[id];
      if (!s || s.state === "unavailable") {
        const alt = /_target_temp_flow_line$/.test(id)
          ? id.replace(/_target_temp_flow_line$/, "_flow_line_temperature_setpoint")
          : id.replace(/_flow_line_temperature_setpoint$/, "_target_temp_flow_line");
        const a = this._hass.states[alt];
        if (alt !== id && a && a.state !== "unavailable") return alt;
      }
    }
    return id;
  }
  _attrs(key) {
    const id = this._config.entities[key];
    const s = id && this._hass ? this._hass.states[id] : undefined;
    return s ? s.attributes : undefined;
  }
  _st(key) {
    const id = this._id(key);
    return id && this._hass ? this._hass.states[id] : undefined;
  }
  _has(key) {
    return !!this._st(key);
  }
  _n(key) {
    const s = this._st(key);
    if (!s) return NaN;
    const v = parseFloat(String(s.state).replace(",", "."));
    if (Number.isNaN(v)) return NaN;
    // A circuit without a request reports a flow setpoint of 0.
    if (key === "hc_soll" && v <= 0) return NaN;
    return v * this._unitFactor(key, s);
  }

  // The PV surplus in W, positive while there is one. The register holds it in
  // the encoding chosen in the integration's options, which the sensor names in
  // its attribute pv_surplus_mode: with "neg" it is the grid power, draw
  // positive and export negative, so the surplus is its negation (#169).
  // Without the attribute (an older integration) it reads as "pos".
  _pvSurplus() {
    const v = this._n("pv_surplus");
    const s = this._st("pv_surplus");
    const mode = s && s.attributes ? s.attributes.pv_surplus_mode : undefined;
    return mode === "neg" ? -v : v;
  }

  // Factor from the sensor's unit to the one the card calculates in; 1 when the
  // unit is the expected one, missing or unknown.
  _unitFactor(slot, s) {
    // Heat pump 2's slots convert like heat pump 1's.
    const key = slot.endsWith("2") && LCC_HP2_KEYS.includes(slot.slice(0, -1)) ? slot.slice(0, -1) : slot;
    const u = String((s.attributes && s.attributes.unit_of_measurement) || "").trim().toLowerCase();
    if (LCC_POWER_W.includes(key)) return LCC_W_PER[u] || 1;
    if (LCC_POWER_KW.includes(key)) return LCC_W_PER[u] ? LCC_W_PER[u] / 1e3 : 1;
    if (LCC_ENERGY_KWH.includes(key)) return LCC_KWH_PER[u] || 1;
    if (LCC_DURATION_H.includes(key)) return LCC_H_PER[u] || 1;
    return 1;
  }
  _t(key) {
    const s = this._st(key);
    return s ? s.state : "unavailable";
  }
  _f(name) {
    // Live from the integration's options where a sensor carries them, so a
    // function switched on later shows without rewriting the dashboard (#162).
    const live = LCC_LIVE_FEATURES[name];
    if (live) {
      const attrs = this._attrs(live[0]);
      if (attrs && typeof attrs[live[1]] === "boolean") {
        // The room thermostat belongs to a circuit that has a room sensor,
        // and only while that sensor is there.
        if (name === "room_thermostat" && attrs[live[1]]) return this._has("room");
        return attrs[live[1]];
      }
    }
    return !!(this._config.features && this._config.features[name]);
  }

  _op(slot = "op") {
    const raw = this._t(slot);
    const k = String(raw).trim().toLowerCase();
    const [color, mode] = LCC_OP[k] || ["#94a3b8", "idle"];
    return { raw, text: lccState(raw), color, mode };
  }

  _tariffNow() {
    const tf = this._config.tariffs;
    const d = new Date();
    const h = d.getHours() + d.getMinutes() / 60;
    for (const w of tf.windows) {
      if (h >= w.from && h < w.to) return { ...w, endsIn: w.to - h };
    }
    const next = tf.windows
      .map((w) => ({ ...w, start: w.from > h ? w.from : w.from + 24 }))
      .sort((a, b) => a.start - b.start)[0];
    return { ...tf.standard, endsIn: next ? next.start - h : 24 - h, from: null };
  }

  // ---------- Interaction ----------
  _onClick(ev) {
    if (ev.composedPath().some((n) => n.classList && n.classList.contains("help"))) return;
    const el = ev.composedPath().find((n) => n.dataset && (n.dataset.act || n.dataset.ent));
    if (!el) return;
    const act = el.dataset.act;
    const ent = el.dataset.ent;
    ev.stopPropagation();
    if (act === "num") {
      // A number entity: step by its own step, within its own bounds.
      const s = this._hass.states[ent];
      if (!s) return;
      const cur = this._pendVal(ent);
      if (Number.isNaN(cur)) return;
      const step = parseFloat(el.dataset.step) || parseFloat(s.attributes.step) || 0.5;
      let v = Math.round((cur + step * parseFloat(el.dataset.dir)) * 10) / 10;
      const min = parseFloat(s.attributes.min);
      const max = parseFloat(s.attributes.max);
      if (!Number.isNaN(min)) v = Math.max(min, v);
      if (!Number.isNaN(max)) v = Math.min(max, v);
      this._hass.callService(ent.split(".")[0], "set_value", { entity_id: ent, value: v });
      this._pend = this._pend || {};
      this._pend[ent] = { v, t: Date.now() };
      this._render();
    } else if (act === "clim") {
      const c = this._hass.states[ent];
      if (!c) return;
      const cur = this._pendVal(ent);
      const v = lccClamp(cur + parseFloat(el.dataset.dir), parseFloat(c.attributes.min_temp) || 40, parseFloat(c.attributes.max_temp) || 60);
      this._hass.callService("climate", "set_temperature", { entity_id: ent, temperature: v });
      this._pend = this._pend || {};
      this._pend[ent] = { v, t: Date.now() };
      this._render();
    } else if (act === "sec") {
      this._sec = this._sec || {};
      this._sec[el.dataset.key] = !this._sec[el.dataset.key];
      this._render();
    } else if (act === "info") {
      this._info = this._info || {};
      this._info[el.dataset.key] = !this._info[el.dataset.key];
      this._render();
    } else if (act === "nav") {
      this._popup = false;
      this._render();
      history.pushState(null, "", el.dataset.path);
      window.dispatchEvent(new CustomEvent("location-changed", { bubbles: true, composed: true }));
    } else if (act === "hide-copy") {
      try {
        localStorage.setItem(LCC_COPY_HINT_KEY, "1");
      } catch (err) {
        // Without storage the hint just stays.
      }
      this._render();
    } else if (act === "hp") {
      this._hpSel()[el.dataset.tile] = el.dataset.hp;
      try {
        localStorage.setItem(LCC_HP_SEL_KEY, JSON.stringify(this._hpSel()));
      } catch (err) {
        // Without storage the choice lasts until the page reloads.
      }
      this._render();
    } else if (act === "noop") {
      return;
    } else if (act === "settings-popup") {
      this._popup = "settings";
      this._render();
    } else if (act === "press") {
      // A start request: the integration's button writes it to the controller.
      if (!ent || !this._hass.states[ent]) return;
      this._hass.callService("button", "press", { entity_id: ent });
      this._flash(el);
    } else if (act === "months") {
      this._popup = "months";
      this._monthYear = new Date().getFullYear();
      this._loadReport();
    } else if (act === "month-tab") {
      this._monthTab = el.dataset.tab;
      this._render();
    } else if (act === "month-year") {
      this._monthYear += parseInt(el.dataset.dir, 10);
      this._render();
    } else if (act === "month-reload") {
      if (this._reportBusy()) return;
      lccExpireMonths();
      this._loadReport();
    } else if (act === "month-csv") {
      this._saveMonthsCsv();
    } else if (act === "month-group") {
      this._monthGroup = el.dataset.group;
      this._render();
    } else if (act === "popup") {
      this._popup = "functions";
      this._render();
    } else if (act === "close-popup") {
      this._popup = false;
      this._render();
    } else if (ent) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: ent } }));
    }
  }
  // The buffer's setpoint: the sensor chosen in the settings, else the controller's own
  // value. The calculated fallback is only used when the settings switch it on, and only
  // if the result lies in the buffer's range (0 to 90 °C).
  // The highest flow setpoint of all heating circuits (the buffer follows the warmest one).
  _hcSollMax() {
    const vals = [this._n("hc_soll")].concat(
      this._extraCircuits().map((c) => this._withCircuit(c, () => this._n("hc_soll")))
    );
    const ok = vals.filter((v) => !Number.isNaN(v));
    return ok.length ? Math.max(...ok) : NaN;
  }

  _bufSoll(hcSoll, pv) {
    const s = this._settings || {};
    if (s.buffer_setpoint_sensor && this._hass.states[s.buffer_setpoint_sensor]) {
      const v = parseFloat(this._hass.states[s.buffer_setpoint_sensor].state);
      if (!Number.isNaN(v)) return v;
    }
    const reg = this._n("buf_soll");
    if (!Number.isNaN(reg)) return reg;
    if (!s.buffer_fallback || Number.isNaN(hcSoll)) return NaN;
    const calc = hcSoll + this._bufOff() + pv;
    return calc >= 0 && calc <= 90 ? calc : NaN;
  }

  _bufOff() {
    const v = this._n("p_buf_off");
    return Number.isNaN(v) ? this._config.wp_soll_offset : v;
  }

  // The current value, including a change just written and not read back yet.
  _pendVal(id) {
    const s = this._hass.states[id];
    let v = NaN;
    if (s) v = id.startsWith("climate.") ? parseFloat(s.attributes.temperature) : parseFloat(s.state);
    const p = this._pend && this._pend[id];
    if (p) {
      if (Math.abs(p.v - v) < 0.05 || Date.now() - p.t > 90000) delete this._pend[id];
      else return p.v;
    }
    return v;
  }

  // Heating curve: three points at +22 / 0 / -22 °C, linear between them
  _curve(t) {
    const m22 = this._n("curve_m22");
    const z = this._n("curve_0");
    const p22 = this._n("curve_p22");
    const x = lccClamp(t, -22, 22);
    return x >= 0 ? z + ((p22 - z) * x) / 22 : z + ((m22 - z) * -x) / 22;
  }
  // The outside temperature the controller's heating schedule assumes; the
  // integration computes it (sensor "heating schedule outside temperature").
  _atWfp() {
    return this._n("wfp_at");
  }
  // Light or dark: the setting (dark, the cockpit's own look, by default), or
  // on "auto" whatever Home Assistant shows, which follows the device when set to.
  _isLight() {
    const mode = (this._settings && this._settings.appearance) || "dark";
    if (mode === "light") return true;
    if (mode === "dark") return false;
    const dark = this._hass && this._hass.themes && this._hass.themes.darkMode;
    return dark === false;
  }
  _applyTheme() {
    const light = this._isLight();
    if (this.hasAttribute("light") !== light) {
      this.toggleAttribute("light", light);
      this._sig = "";
    }
  }

  // Whether the controller's heating schedule is in use (cockpit setting, on
  // by default). Off, nothing about it is shown.
  _wfpOn() {
    return !this._settings || this._settings.heat_schedule !== false;
  }

  // Whether the Santa hat may show (cockpit setting, on by default).
  _xmasHatOn() {
    return !this._settings || this._settings.xmas_hat !== false;
  }

  _ctl(label, valTxt, attrs, ent) {
    return `<div class="cstep"><span>${label}</span>
      <button ${attrs} data-dir="-1" data-ent="${lccEsc(ent)}">−</button>
      <b data-ent="${lccEsc(ent)}">${valTxt}</b>
      <button ${attrs} data-dir="1" data-ent="${lccEsc(ent)}">+</button></div>`;
  }
  // A control for a number entity, or nothing if the entity is not there.
  _numCtl(label, key, unit, step) {
    const id = this._id(key);
    if (!id || !this._hass.states[id]) return "";
    const v = this._pendVal(id);
    const pend = this._pend && this._pend[id];
    const d = unit === "" ? 0 : 1;
    const txt = `${v > 0 && unit === "K" ? "+" : ""}${lccFmt(v, d)}${unit === "K" ? " K" : unit === "°" ? "°" : ""}${pend ? ' <i class="sync">⟳</i>' : ""}`;
    return this._ctl(label, txt, `data-act="num"${step ? ` data-step="${step}"` : ""}`, id);
  }

  // A "?" that opens this part's section of the help page in a new tab.
  _help(anchor) {
    return `<a class="help" href="${LCC_HELP_URL}#${anchor}" target="_blank" rel="noopener" title="${lccEsc(L("help"))}" aria-label="${lccEsc(L("help"))}">?</a>`;
  }

  _info_(key, text) {
    const open = this._info && this._info[key];
    return `<span class="ibtn ${open ? "on" : ""}" data-act="info" data-key="${key}">i</span>${open ? `<div class="itxt">${text}</div>` : ""}`;
  }

  _wwBase() {
    const c = this._st("ww_climate");
    const t = c ? parseFloat(c.attributes.temperature) : NaN;
    return Number.isNaN(t) ? this._n("ww_set") : t;
  }

  // Circulation pump: running, or ended within the last half hour. `known` is
  // false where no pump is reported (unknown, unavailable, absent). A run has
  // only just ended when this card saw the pump on before it went off; a pump
  // found off (after a restart, a reload of the page) says nothing about when.
  _zirkInfo() {
    const s = this._st("ww_zirk_pump");
    if (!s) return { mode: "idle", known: false };
    const state = String(s.state).trim();
    if (/^(on|1)$/i.test(state)) {
      this._zirkSeenOn = true;
      return { mode: "run", known: true };
    }
    if (!/^(off|0)$/i.test(state)) return { mode: "idle", known: false };
    if (this._zirkSeenOn) {
      this._zirkSeenOn = false;
      this._zirkEnd = new Date(s.last_changed).getTime();
    }
    const ago = this._zirkEnd ? Date.now() - this._zirkEnd : Infinity;
    return ago < LCC_CIRC_RECENT_MS ? { mode: "pause", ago, known: true } : { mode: "idle", known: true };
  }

  // The two start requests of the hot water. The circulation pump's state is
  // drawn next to the tank. A start request is shown only where the
  // integration offers its button.
  _wwActions() {
    // Only where the button exists and the controller offers the request now.
    const offered = (key) => { const s = this._st(key); return !!s && s.state !== "unavailable"; };
    const btn = (label, key) => offered(key)
      ? `<button class="wwbtn" data-act="press" data-ent="${lccEsc(this._id(key))}">${label}</button>`
      : "";
    const buttons = btn(`▶ ${L("circ_start")}`, "ww_zirk_start") + btn(`🔥 ${L("ww_now")}`, "ww_manual");
    return buttons ? `<div class="wwact"><div class="wwbtns">${buttons}</div></div>` : "";
  }

  _flash(el) {
    el.classList.add("flash");
    setTimeout(() => el.classList.remove("flash"), 700);
  }

  // ---------- Building blocks ----------
  // The heat pump as a picture; with a second heat pump, that one stands
  // slightly offset behind the first, in its own colour.
  _heroUnit(op, rating) {
    const front = this._unit(op, rating > 0 || this._n("power") > 30, rating, "1");
    if (!this._has("op2")) return `<svg class="unit" viewBox="0 0 138 200" aria-hidden="true">${front}</svg>`;
    const rating2 = this._n("rating2");
    const back = this._unit(this._op("op2"), rating2 > 0, rating2, "2", "brightness(.7)");
    return `
    <svg class="unit" viewBox="0 0 138 200" aria-hidden="true">
      <svg x="39" y="0" width="99" height="144" viewBox="0 0 138 200" overflow="visible">${back}</svg>
      <svg x="0" y="36" width="113" height="164" viewBox="0 0 138 200" overflow="visible">${front}</svg>
    </svg>`;
  }

  // One unit in a 138 × 200 box. The photo fills it minus a margin for the
  // glow; the fan sits behind the grille, whose place in the photo is given
  // in box units. `id` keeps the gradient and clip apart when there are two.
  _unit(op, running, rating, id, dim = "") {
    const speed = running ? lccClamp(2.6 - rating / 50, 0.35, 2.6) : 0;
    const col = op.color;
    const [fx, fy, fs] = [70, 59, 0.8];
    const blade = (a) =>
      `<path transform="rotate(${a} ${fx} ${fy})" d="M${fx} ${fy} c ${3 * fs} ${-20 * fs}, ${19 * fs} ${-34 * fs}, ${34 * fs} ${-29 * fs} c ${-6 * fs} ${16 * fs}, ${-21 * fs} ${26 * fs}, ${-34 * fs} ${29 * fs} Z"/>`;
    return `
      <defs>
        <radialGradient id="uglow${id}" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stop-color="${col}" stop-opacity=".75"/>
          <stop offset="60%" stop-color="${col}" stop-opacity=".25"/>
          <stop offset="100%" stop-color="${col}" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="ugrill${id}"><rect x="27" y="7" width="86" height="104"/></clipPath>
      </defs>
      <ellipse cx="69" cy="96" rx="69" ry="104" fill="url(#uglow${id})" class="${running ? "pulse" : ""}"/>
      <image href="${LCC_UNIT_IMG}?v=${LCC_VERSION}" x="16.2" y="4" width="105.6" height="192"
        style="filter:${dim} drop-shadow(0 0 2px ${col}) drop-shadow(0 0 7px ${col})"/>
      <g clip-path="url(#ugrill${id})">
        <rect x="27" y="7" width="86" height="104" fill="${col}" opacity="${running ? 0.22 : 0.08}" style="mix-blend-mode:screen"/>
        <g class="fan" fill="#05080d" opacity=".35" style="mix-blend-mode:multiply;transform-origin:${fx}px ${fy}px;${running ? `animation-duration:${speed}s` : "animation:none"}">
          ${[0, 72, 144, 216, 288].map(blade).join("")}
          <circle cx="${fx}" cy="${fy}" r="5"/>
        </g>
      </g>
      <circle cx="108" cy="121" r="2.2" fill="${col}" class="pulse"/>
      ${id === "1" && this._xmasHatOn() && lccXmas() ? LCC_XMAS_HAT : ""}
      ${op.mode === "defrost" ? `<text x="${fx}" y="${fy + 8}" text-anchor="middle" font-size="24" class="spin-slow">❄️</text>` : ""}`;
  }

  _ring(pct, color, label, value, sub = "", ent = "") {
    const r = 34;
    const c = 2 * Math.PI * r;
    const p = lccClamp(Number.isNaN(pct) ? 0 : pct, 0, 1);
    return `
    <div class="ring" ${ent ? `data-ent="${lccEsc(ent)}"` : ""}>
      <svg viewBox="0 0 84 84">
        <circle cx="42" cy="42" r="${r}" stroke="#1e293b" stroke-width="8" fill="none"/>
        <circle cx="42" cy="42" r="${r}" stroke="${color}" stroke-width="8" fill="none" stroke-linecap="round"
          stroke-dasharray="${c * p} ${c}" transform="rotate(-90 42 42)" style="filter:drop-shadow(0 0 4px ${color})"/>
      </svg>
      <div class="ringtxt"><b>${value}</b><span>${label}</span>${sub ? `<em>${sub}</em>` : ""}</div>
    </div>`;
  }

  // ---------- Header ----------
  _pvBadge() {
    if (!this._has("pv_power")) return "";
    const pv = this._n("pv_power");
    const on = pv > 0;
    const night = this._t("sun") === "below_horizon";
    const icon = on ? "☀️" : night ? "🌙" : "☁️";
    const kw = Number.isNaN(pv) ? "–" : pv >= 1000 ? `${lccFmt(pv / 1000, 2)}<small>kW</small>` : `${lccFmt(pv, 0)}<small>W</small>`;
    return `<div class="pvbadge ${on ? "on" : ""}" data-ent="${lccEsc(this._id("pv_power"))}">
      <i class="${on ? "spin8" : ""}">${icon}</i><div><span>${L("pv_power")}</span><b>${kw}</b></div></div>`;
  }

  _battery() {
    if (!this._has("bat_soc")) return "";
    const soc = this._n("bat_soc");
    const ch = this._n("bat_charge") || 0;
    const dis = this._n("bat_discharge") || 0;
    const p = lccClamp(Number.isNaN(soc) ? 0 : soc, 0, 100);
    const col = p < 20 ? "#ef4444" : p < 50 ? "#f59e0b" : "#22c55e";
    const mode = ch > 5 ? "charge" : dis > 5 ? "discharge" : "idle";
    const txt = mode === "charge" ? `⚡ ${L("charging")} ${lccFmt(ch, 0)} W` : mode === "discharge" ? `▼ ${L("delivering")} ${lccFmt(dis, 0)} W` : "";
    const w = 96;
    return `<div class="batt ${mode}" data-ent="${lccEsc(this._id("bat_soc"))}">
      <svg viewBox="0 0 110 40">
        <defs><linearGradient id="bfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
        <rect x="2" y="4" width="100" height="32" rx="7" fill="#0b1220" stroke="#94a3b8" stroke-width="2"/>
        <rect x="103" y="13" width="5" height="14" rx="2" fill="#94a3b8"/>
        <rect x="5" y="7" width="${(w - 2) * p / 100}" height="26" rx="5" fill="${col}" class="${mode === "charge" ? "pulse" : ""}" style="filter:drop-shadow(0 0 6px ${col})"/>
        <rect x="5" y="7" width="${(w - 2) * p / 100}" height="26" rx="5" fill="url(#bfill)"/>
        ${mode === "charge" ? `<path d="M56 9 L46 22 H53 L49 31 L60 17 H53 Z" fill="#fff" opacity=".9"/>` : ""}
        <text x="52" y="26" text-anchor="middle" class="btxt" ${mode === "charge" ? 'dx="-18"' : ""}>${Number.isNaN(soc) ? "–" : lccFmt(soc, 0) + "%"}</text>
      </svg>
      ${txt ? `<span>${txt}</span>` : ""}
    </div>`;
  }

  _box(x, y, w, h, val, d = 1) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" class="vbox"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" class="vtxt">${lccFmt(val, d)}</text>`;
  }

  _ctrlTiles() {
    const wwTop = this._n("ww_top");
    const wwState = this._t("ww_state");
    const bTop = this._n("buf_top");
    const bLow = this._n("buf_low");
    const bState = this._t("buf_state");
    const hcSoll = this._n("hc_soll");
    const showWw = this._has("ww_top") || this._has("ww_state");
    const showBuf = this._has("buf_top") || this._has("buf_state");
    // Circulation: a short note while the pump runs or has just run
    const zk = this._zirkInfo();
    let zTxt = "";
    if (zk.mode === "run") zTxt = L("circ_runs");
    else if (zk.mode === "pause") zTxt = L("ago", Math.round(zk.ago / 60000));
    const wwRun = !/stby|off|unknown|unavail/i.test(wwState);
    const bRun = !/stby|off|unknown|unavail/i.test(bState);
    const pump = (x, y, on) => this._pump(x, y, on);
    let coil = "M84 60";
    for (let i = 0; i < 9; i++) coil += ` L${i % 2 ? 84 : 116} ${60 + i * 7 + 3.5}`;
    const st = (s, on) => this._stateBadge(s, on);
    const ww = !showWw ? "" : `
      <div class="ctrl" data-ent="${lccEsc(this._id("ww_top"))}">
        <div class="cbar"><span class="cval">◀ ${lccFmt(this._wwBase(), 1)}°</span>${st(wwState, wwRun)}</div>
        ${this._wwActions()}
        <div class="cimg"><svg viewBox="0 0 200 150">
          <defs><linearGradient id="cww" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4444"/><stop offset=".55" stop-color="#a855f7"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>
          <path d="M100 14 V4 H150" class="pr"/>
          <rect x="70" y="14" width="60" height="120" rx="24" fill="url(#cww)" opacity=".85" stroke="#cbd5e1" stroke-width="1.5"/>
          <path d="${coil}" fill="none" stroke="#7c3aed" stroke-width="3" opacity=".9"/>
          <path d="M14 40 H70" class="pr"/>${pump(40, 40, wwRun)}
          <path d="M100 134 V146 H150" class="pb"/>
          <path d="M14 116 H70" class="pb"/>
          ${zk.known ? `<path d="M130 74 H172" class="pr"/>${pump(152, 74, zk.mode === "run")}<text x="140" y="94" class="ztxt">${L("circ")}</text>` : ""}
          ${zTxt ? `<text x="140" y="106" class="ztxt ${zk.mode}">${zTxt}</text>` : ""}
          ${this._has("ww_low")
            ? this._box(74, 24, 52, 22, wwTop) + this._box(74, 104, 52, 22, this._n("ww_low"))
            : this._box(74, 62, 52, 22, wwTop)}
        </svg></div>
        ${this._has("ww_climate")
          ? this._ctl(`🌡️ ${L("setpoint")}`, `${lccFmt(this._pendVal(this._id("ww_climate")), 0)}°`, 'data-act="clim"', this._id("ww_climate"))
          : ""}
        ${this._numCtl(`☀️ ${L("pv_increase")}`, "ww_pv_offset", "K", 0.5)}
        <div class="cfoot">${L("hot_water")}${this._help("brauchwasser")}</div>
      </div>`;
    const buf = !showBuf ? "" : `
      <div class="ctrl" data-ent="${lccEsc(this._id("buf_top"))}">
        <div class="cbar"><span class="cval">◀ ${lccFmt(this._bufSoll(this._hcSollMax(), 0), 1)}°</span>${st(bState, bRun)}</div>
        <div class="cimg"><svg viewBox="0 0 200 150">
          <defs><linearGradient id="cbf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b7280"/><stop offset=".45" stop-color="#d1d5db"/><stop offset="1" stop-color="#4b5563"/></linearGradient></defs>
          <rect x="84" y="14" width="86" height="122" rx="10" fill="url(#cbf)" stroke="#e5e7eb" stroke-width="1"/>
          <ellipse cx="127" cy="16" rx="43" ry="6" fill="#e5e7eb" opacity=".6"/>
          <path d="M10 40 H96" class="pr"/>${pump(46, 40, bRun)}<circle cx="96" cy="40" r="4" fill="#111827"/>
          <path d="M10 112 H96" class="pb"/><circle cx="96" cy="112" r="4" fill="#111827"/>
          ${this._box(104, 29, 52, 22, bTop)}
          ${this._box(104, 101, 52, 22, bLow)}
        </svg></div>
        ${this._numCtl(`☀️ ${L("pv_increase")}`, "buf_pv_offset", "K", 0.5)}
        <div class="cfoot">${L("buffer")}${this._help("puffer")}</div>
      </div>`;
    const hc = this._hcTiles();
    return `<div class="ctrls">${ww}${buf}${hc}${this._solTile()}</div>`;
  }

  // The solar thermal module's tile; only there when the controller has one.
  // The module reports no pump, so the pump follows its operating state.
  _solTile() {
    if (!this._has("sol_col") && !this._has("sol_state")) return "";
    const state = this._t("sol_state");
    const run = /^heating$/i.test(state);
    // "HEATING" would read as heating the house here; say what it is.
    const badge = run ? `<span class="cstate on">${L("solar_run")}</span>` : this._stateBadge(state, false);
    const main = this._has("sol_col") ? "sol_col" : "sol_state";
    const night = this._t("sun") === "below_horizon";
    return `
      <div class="ctrl" data-ent="${lccEsc(this._id(main))}">
        <div class="cbar"><span class="cval" style="visibility:hidden">◀</span>${badge}</div>
        <div class="cimg"><svg viewBox="0 0 200 150">
          <defs><linearGradient id="csol" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d4ed8"/><stop offset=".45" stop-color="#3b82f6"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>
            <radialGradient id="csun"><stop offset="0" stop-color="#fffbeb"/><stop offset=".55" stop-color="#facc15"/><stop offset="1" stop-color="#f59e0b"/></radialGradient>
            <radialGradient id="csunglow"><stop offset="0" stop-color="#fde68a" stop-opacity=".55"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient></defs>
          ${this._solSky(night, run)}
          <path d="M82 71 V123 H48" class="pr"/>
          <path d="M117 71 V140 H48" class="pb"/>
          <g class="scol${night ? " night" : ""}">
            <path d="M110 25 L134.3 25 L117.3 45 L93 45 Z" fill="url(#csol)"/>
            <path d="M135.7 25 L160 25 L143 45 L118.7 45 Z" fill="url(#csol)"/>
            <path d="M91.9 46.4 L116.2 46.4 L95.3 71 L71 71 Z" fill="url(#csol)"/>
            <path d="M117.6 46.4 L141.9 46.4 L121 71 L96.7 71 Z" fill="url(#csol)"/>
          </g>
          <g transform="rotate(-90 117 90)">${this._pump(117, 90, run)}</g>
          ${this._box(153, 36, 46, 22, this._n("sol_col"))}
          ${this._box(2, 112, 46, 22, this._n("sol_sto"))}
        </svg></div>
        <div class="cfoot">${L("solar")}${this._help("solar")}</div>
      </div>`;
  }

  // Above the collector: the moon once the sun has set (as with PV), else a
  // radiant sun. While the module reports heat yield its rays turn and beams
  // reach the collector.
  _solSky(night, run) {
    const cx = 62, cy = 26;
    if (night) {
      return `<g class="smoon"><mask id="cmoon"><circle cx="${cx}" cy="${cy}" r="12" fill="#fff"/><circle cx="${cx + 6}" cy="${cy - 5}" r="10" fill="#000"/></mask>
          <circle cx="${cx}" cy="${cy}" r="12" fill="#e0e7ff" mask="url(#cmoon)" class="smb"/></g>
          <g class="sstars"><circle cx="30" cy="14" r="1.4"/><circle cx="94" cy="10" r="1.1"/><circle cx="38" cy="46" r="1"/></g>`;
    }
    const rays = Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      const at = (r) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
      return `M${at(15)} L${at(i % 2 ? 20 : 24)}`;
    }).join(" ");
    return `<circle cx="${cx}" cy="${cy}" r="27" fill="url(#csunglow)"/>
          <path d="${rays}" class="srays${run ? " spin" : ""}"/>
          <circle cx="${cx}" cy="${cy}" r="11" fill="url(#csun)" class="score"/>
          ${run ? `<path d="M77 31 L100 40 M71 39 L88 56 M79 24 L107 29" class="sbeam"/>` : ""}`;
  }

  _pump(x, y, on) {
    return `<circle cx="${x}" cy="${y}" r="7" fill="${on ? "#a3e635" : "#e5e7eb"}" stroke="#111827" stroke-width="1.2" class="${on ? "pulse" : ""}"/><path d="M${x - 3} ${y - 4} L${x + 4} ${y} L${x - 3} ${y + 4} Z" fill="#111827"/>`;
  }

  _stateBadge(s, on) {
    return `<span class="cstate ${on ? "on" : ""}">${lccEsc(lccState(s))}</span>`;
  }

  // The heating circuit's tile. The cockpit and the heating circuit card share
  // it; `heating_type: radiator` draws radiators instead of floor heating.
  _hcTile(numbered = false) {
    if (!this._has("hc_vl") && !this._has("hc_state")) return "";
    const hcVl = this._n("hc_vl");
    const hcRl = this._n("hc_rl");
    const hcSoll = this._n("hc_soll");
    // Room value, room setpoint and its control belong to a circuit with a
    // room thermostat; without one the setpoint has nothing to act on.
    const roomOn = this._f("room_thermostat");
    const room = roomOn ? this._n("room") : NaN;
    const roomSet = this._n("room_set");
    const hcState = this._t("hc_state");
    const hcRun = this._hcRunning();
    const circuit = parseInt(this._config.circuit, 10) || 1;
    let emitter;
    if (this._heatingType() === "radiator") {
      let fins = "";
      for (let i = 0; i < 8; i++) fins += `<line x1="${60 + i * 10}" x2="${60 + i * 10}" y1="20" y2="50" stroke="#0f172a" stroke-width="2" opacity=".35"/>`;
      emitter = `<rect x="52" y="16" width="88" height="38" rx="4" fill="url(#chk)" opacity=".9"/>${fins}`;
    } else {
      let mea = "M52 54 V16";
      let my = 16;
      for (let i = 1; i <= 11; i++) {
        my = my === 16 ? 54 : 16;
        mea += ` H${52 + i * 8} V${my}`;
      }
      emitter = `<path d="${mea}" fill="none" stroke="url(#chk)" stroke-width="3"/>`;
    }
    return `
      <div class="ctrl" data-ent="${lccEsc(this._id("hc_vl"))}">
        <div class="cbar"><span class="cval">◀ ${lccFmt(hcSoll, 1)}°</span>${this._stateBadge(hcState, hcRun)}</div>
        <div class="cimg"><svg viewBox="0 0 200 150">
          <defs><linearGradient id="chk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#ef4444"/></linearGradient></defs>
          ${emitter}
          <path d="M14 136 H186" class="pr"/><path d="M14 144 H186" class="pb"/>
          <path d="M52 54 V144" class="pb"/><path d="M140 54 V136" class="pr"/>
          ${this._pump(140, 124, hcRun)}
          <text x="57" y="64" class="plbl">${L("ret")}</text><text x="135" y="64" text-anchor="end" class="plbl">${L("flow")}</text>
          ${Number.isNaN(hcRl) ? "" : this._box(4, 70, 44, 22, hcRl)}
          ${this._box(92, 70, 44, 22, hcVl)}
          ${roomOn ? this._box(150, 70, 46, 22, room) : ""}
          ${roomOn ? `<path d="M147 108 l6 -6 v12 z" fill="#cbd5e1"/>${this._box(152, 97, 44, 22, roomSet)}` : ""}
        </svg></div>
        ${roomOn ? this._numCtl(`🎯 ${L("room_setpoint")}`, "raum_soll", "°", 0.5) : ""}
        ${this._numCtl(`☀️ ${L("pv_increase")}`, "pv_offset", "K", 0.5)}
        <div class="cfoot">${L("floor")}${numbered || circuit > 1 ? ` ${circuit}` : ""}${this._help("heizkreis")}</div>
      </div>`;
  }

  // The cockpit settings the integration keeps in Home Assistant's storage.
  async _loadSettings() {
    this._settingsLoading = true;
    try {
      this._settings = await this._hass.callWS({ type: "lambda_heat_pumps/cockpit_settings" });
    } catch (err) {
      console.error(err);
      this._settings = {};
    }
    this._settingsLoading = false;
    this._applyTheme();
    this._render();
  }

  async _setSetting(key, value) {
    try {
      this._settings = await this._hass.callWS({ type: "lambda_heat_pumps/cockpit_settings/set", key, value });
      // The other Lambda cards on the page (the heating circuit tabs) show the
      // same settings; they take them over at once instead of on a reload.
      window.dispatchEvent(new CustomEvent(LCC_SETTINGS_EVENT, { detail: { settings: this._settings, from: this } }));
      this._applyTheme();
    } catch (err) {
      console.error(err);
    }
    this._render();
  }

  connectedCallback() {
    if (!this._onSettings) {
      this._onSettings = (ev) => {
        if (!ev.detail || ev.detail.from === this) return;
        this._settings = ev.detail.settings;
        this._applyTheme();
        this._render();
      };
    }
    window.addEventListener(LCC_SETTINGS_EVENT, this._onSettings);
    // A card on a tab that was not shown missed the event: read the settings
    // again whenever it comes back on screen.
    if (this._hass && !this._settingsLoading) this._loadSettings();
  }

  disconnectedCallback() {
    if (this._onSettings) window.removeEventListener(LCC_SETTINGS_EVENT, this._onSettings);
  }

  // Radiator or floor heating of the circuit this tile shows: the setting wins over the card's YAML.
  _heatingType() {
    const n = parseInt(this._config.circuit, 10) || 1;
    const set = this._settings && this._settings["heating_type_" + n];
    return set || this._config.heating_type || "floor";
  }

  _renderSettingsPopup() {
    const s = this._settings || {};
    const cur = s.buffer_setpoint_sensor || "";
    const opt = (v, label, sel) => `<option value="${lccEsc(v)}" ${sel ? "selected" : ""}>${lccEsc(label)}</option>`;
    // Every temperature sensor Home Assistant knows, whatever integration it comes from.
    const sensors = Object.keys(this._hass.states)
      .filter((id) => id.startsWith("sensor.") && (this._hass.states[id].attributes || {}).device_class === "temperature")
      .sort();
    const sensorOpts = [opt("", L("buf_auto"), !cur)]
      .concat(sensors.map((id) => opt(id, `${(this._hass.states[id].attributes || {}).friendly_name || id} (${id})`, id === cur)))
      .join("");
    const circuits = [parseInt(this._config.circuit, 10) || 1]
      .concat(this._extraCircuits().map((c) => c.circuit))
      .filter((n, i, all) => all.indexOf(n) === i);
    const typeSel = (n) => {
      const v = s["heating_type_" + n] || this._config.heating_type || "floor";
      return `<select data-setting="heating_type_${n}">${opt("floor", L("type_floor"), v === "floor")}${opt("radiator", L("type_radiator"), v === "radiator")}</select>`;
    };
    return `
    <div class="modal" data-act="close-popup">
      <div class="mbox" data-act="noop">
        <div class="mhead"><b>⚙️ ${L("settings_title")}</b><a class="help" href="${LCC_CONFIG_URL}" target="_blank" rel="noopener" title="${lccEsc(L("help"))}" aria-label="${lccEsc(L("help"))}">?</a><span class="mx" data-act="close-popup">✕</span></div>
        <div class="panel">
          <div class="ph">🧱 ${L("buf_sensor_title")}</div>
          <select data-setting="buffer_setpoint_sensor">${sensorOpts}</select>
          <label class="chk"><input type="checkbox" data-setting="buffer_fallback" ${s.buffer_fallback ? "checked" : ""}> ${L("buf_fallback_label")}</label>
          <div class="hint">${L("buf_fallback_info")}</div>
        </div>
        <div class="panel">
          <div class="ph">🎨 ${L("look_title")}</div>
          <div class="srow"><span>${L("look_label")}</span><select data-setting="appearance">${opt("dark", L("look_dark"), (s.appearance || "dark") === "dark")}${opt("light", L("look_light"), s.appearance === "light")}${opt("auto", L("look_auto"), s.appearance === "auto")}</select></div>
          <div class="hint">${L("look_info")}</div>
          <label class="chk"><input type="checkbox" data-setting="xmas_hat" ${this._xmasHatOn() ? "checked" : ""}> ${L("xmas_label")}</label>
        </div>
        <div class="panel">
          <div class="ph">🗓️ ${L("wfp_title")}</div>
          <label class="chk"><input type="checkbox" data-setting="heat_schedule" ${this._wfpOn() ? "checked" : ""}> ${L("wfp_label")}</label>
          <div class="hint">${L("wfp_info")}</div>
        </div>
        <div class="panel">
          <div class="ph">🔥 ${L("circuit_type_title")}</div>
          ${circuits.map((n) => `<div class="srow"><span>${L("circuit")} ${n}</span>${typeSel(n)}</div>`).join("")}
        </div>
      </div>
    </div>`;
  }

  _renderPopup() {
    const opS = this._st("op");
    const running = ["heat", "ww", "defrost", "cool"].includes(this._op().mode);
    const runTxt = opS ? lccDur(Date.now() - new Date(opS.last_changed).getTime()) : "–";
    const runLbl = running ? L("runtime_since") : L("idle_since");
    const fn = (key, name, icon, info, ext = "") => {
      const on = this._f(key);
      const ik = "fn_" + key;
      const open = this._info && this._info[ik];
      return `<div class="arow ${on ? "on" : ""}">
        <div class="arow1">
          <span class="emo">${icon}</span>
          <div class="aname"><b>${lccEsc(name)}</b><em>${on ? L("on") : L("off")}</em></div>
          <span class="ibtn ${open ? "on" : ""}" data-act="info" data-key="${lccEsc(ik)}">i</span>
          <div class="sw" data-act="noop"><i></i></div>
        </div>
        ${open ? `<div class="itxt">${info}</div>` : ""}
        ${on ? ext : ""}
      </div>`;
    };
    const nOn = LCC_FUNCTIONS.filter(([k]) => this._f(k)).length;
    // A heat pump counter; with a second heat pump both, side by side.
    const counter = (key, label) => {
      const v = (k) => `<b data-ent="${lccEsc(this._id(k))}">${lccFmt(this._n(k), 0)}</b>`;
      return this._has("op2")
        ? `<div class="dual2">${v(key)}<b class="sep">·</b>${v(lccHp2(key))}<span>${label} 1 · 2</span></div>`
        : `<div data-ent="${lccEsc(this._id(key))}">${v(key)}<span>${label}</span></div>`;
    };
    return `
    <div class="modal" data-act="close-popup">
      <div class="mbox" data-act="noop">
        <div class="mhead"><b>🤖 ${L("popup_title")}</b>${this._help("funktionen-zahler")}<span class="mx" data-act="close-popup">✕</span></div>
        <div class="panel">
          <div class="ph">🧮 ${L("counters")}</div>
          <div class="counters c3">
            ${counter("abtau_tag", L("defrosts_today"))}
            ${counter("cnt_abtau", L("defrosts_total"))}
            <div data-ent="${lccEsc(this._id("op"))}"><b>${lccEsc(runTxt)}</b><span>${runLbl}</span></div>
          </div>
        </div>
        ${this._config.details_path ? `<button class="act ghost wide" data-act="nav" data-path="${lccEsc(this._config.details_path)}"><span>📋</span>${L("all_entities")}</button>` : ""}
        <div class="agrp">
          <div class="agh"><span>🎛️</span><div><b>${L("functions")}</b><em>${L("functions_sub")}</em></div><i>${nOn}/${LCC_FUNCTIONS.length} ${L("active")}</i></div>
          <div class="agb">
            ${LCC_FUNCTIONS.map(([key, icon, text]) => fn(key, L(text), icon, L(text + "_info"))).join("")}
          </div>
        </div>
      </div>
    </div>`;
  }

  _sum(keys) {
    const vals = keys.map((k) => this._n(k)).filter((v) => !Number.isNaN(v));
    return vals.length ? vals.reduce((a, b) => a + b, 0) : NaN;
  }
  // `sfx` "2" for heat pump 2.
  _powerToday(sfx = "") {
    return this._sum(["strom_hz", "strom_ww", "strom_abt", "strom_kuehl", "strom_sb"].map((k) => k + sfx));
  }
  _heatToday(sfx = "") {
    return this._sum(["waerme_hz", "waerme_ww", "waerme_abt", "waerme_kuehl"].map((k) => k + sfx));
  }

  // A tile with a heat pump value. `value(sfx, dual)` and `extra(sfx)` build it
  // for one heat pump ("" or "2"); `dual` asks for a short form. With a second heat pump the tile shows both
  // side by side ("VL 1 · 2"), so the tile grid keeps its shape.
  _hpCell(key, label, value, extra = () => "", cls = "") {
    const ent = (k) => `data-ent="${lccEsc(this._id(k))}"`;
    if (!this._has("op2")) {
      return `<div class="bd ${cls}" ${ent(key)}><span>${label}</span><b>${value("")}</b>${extra("")}</div>`;
    }
    const part = (sfx) => `<i class="hpv" ${ent(key + sfx)}>${value(sfx, true)}</i>`;
    return `<div class="bd dual ${cls}" ${ent(key)}><span>${label} 1 · 2</span><b>${part("")} ${part("2")}</b>${extra("")}${extra("2")}</div>`;
  }

  // The heat pump's tiles in the top part, after the setpoint. `pvClass` and
  // `pvValue` fill the PV surplus tile, which belongs to the controller.
  _hpTiles(pvClass, pvValue) {
    const n = (k, sfx) => this._n(k + sfx);
    const kw = (v) => `${lccFmt(Number.isNaN(v) ? NaN : v, 2)}<small>kW</small>`;
    const good = (v) => `<em class="${v >= 4 ? "good" : ""}">${lccFmt(Number.isNaN(v) ? NaN : Math.max(0, v), 2)}</em>`;
    const dayAz = (sfx) => {
      const s = this._powerToday(sfx);
      return s > 0.05 ? this._heatToday(sfx) / s : NaN;
    };
    const bar = (sfx) => `<div class="mini"><i style="width:${lccClamp(n("rating", sfx) || 0, 0, 100)}%"></i></div>`;
    return [
      this._hpCell("vl", L("flow"), (s) => `<em class="vlred">${lccFmt(n("vl", s), 1)}</em><small>°C</small>`),
      this._hpCell("rl", L("ret"), (s) => `<em style="color:${lccTempColor(n("rl", s), 15, 55)}">${lccFmt(n("rl", s), 1)}</em><small>°C</small>`),
      this._hpCell("rating", L("compressor"), (s) => `${lccFmt(n("rating", s), 0)}<small>%</small>`, bar),
      this._hpCell("heat", L("output"), (s) => kw(n("heat", s))),
      this._hpCell("cop", L("cop"), (s) => good(n("cop", s))),
      this._hpCell("power", L("input"), (s) => kw(n("power", s) / 1000)),
      this._hpCell("strom_hz", L("power_today"), (s) => `${lccFmt(this._powerToday(s), 2)}<small>kWh</small>`),
      this._hpCell("waerme_hz", L("cop_day"), (s) => good(dayAz(s))),
      this._f("pv_surplus")
        ? `<div class="bd pvtile ${pvClass}" data-ent="${lccEsc(this._id("pv_surplus"))}"><span>${L("pv_surplus")}</span><b>${pvValue}</b></div>`
        : this._hpCell("lz_hz", L("runtime_today"), (s, dual) => {
            const h = this._sum(["lz_hz", "lz_ww", "lz_abt"].map((k) => k + s));
            if (!dual || !(h >= 0)) return lccHours(h);
            const m = Math.round(h * 60);
            return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
          }),
      this._hpCell("abtau_tag", L("defrosts"), (s) => `${lccFmt(n("abtau_tag", s), 0)} <small>❄️</small>`),
      this._hpCell("umschalt", L("switches"), (s) => `${lccFmt(n("umschalt", s), 0)} <small>🔁</small>`),
      this._has("starts_vd")
        ? this._hpCell("starts_vd", L("compressor_starts"), (s) => `${lccFmt(n("starts_vd", s), 0)} <small>▶️</small>`, () => "", "row5")
        : "",
    ].join("");
  }

  _renderTop() {
    const op = this._op();
    const op2 = this._has("op2") ? this._op("op2") : null;
    const rating = this._n("rating");
    const opState = this._st("op");
    const since = opState ? lccDur(Date.now() - new Date(opState.last_changed).getTime()) : "";

    // Power sources (optional, from the card YAML)
    const pv = Math.max(0, this._n("src_pv") || 0);
    const bat = Math.max(0, this._n("src_bat") || 0);
    const grid = Math.max(0, this._n("src_grid") || 0);
    const sum = pv + bat + grid;

    // Tariff (optional, from the card YAML)
    const tn = this._tariffNow();
    const tf = this._config.tariffs;
    const now = new Date();
    const nowPos = ((now.getHours() + now.getMinutes() / 60) / 24) * 100;
    let segs = "";
    let cursor = 0;
    const wins = [...tf.windows].sort((a, b) => a.from - b.from);
    for (const w of wins) {
      if (w.from > cursor) segs += `<div class="seg" style="left:${(cursor / 24) * 100}%;width:${((w.from - cursor) / 24) * 100}%;background:${tf.standard.color}">${lccFmt(tf.standard.price, 2)}</div>`;
      segs += `<div class="seg" style="left:${(w.from / 24) * 100}%;width:${((w.to - w.from) / 24) * 100}%;background:${w.color}">${lccFmt(w.price, 2)}</div>`;
      cursor = w.to;
    }
    if (cursor < 24) segs += `<div class="seg" style="left:${(cursor / 24) * 100}%;width:${((24 - cursor) / 24) * 100}%;background:${tf.standard.color}">${lccFmt(tf.standard.price, 2)}</div>`;

    const wwNow = op.mode === "ww";
    const fnOn = LCC_FUNCTIONS.filter(([k]) => this._f(k)).length;

    const cell = (key, label, value, extra = "") =>
      `<div class="bd" data-ent="${lccEsc(this._id(key))}"><span>${label}</span><b>${value}</b>${extra}</div>`;

    // Error and heating rod of each heat pump; heat pump 2's say so.
    const alerts = (op2 ? ["", "2"] : [""])
      .map((sfx) => {
        const e = this._t("err" + sfx);
        const no = op2 ? `${L("hp")} ${sfx || 1} ` : "";
        const rod = this._t("heizstab" + sfx);
        const rodOn = this._has("heizstab" + sfx) && !/^(aus|off|0|unknown|unavailable)$/i.test(String(rod).trim());
        return [
          !/^(ok|none|0|unknown|unavailable)$/i.test(String(e).trim())
            ? `<span class="badge bad" data-ent="${lccEsc(this._id("err" + sfx))}">⚠ ${no}${lccEsc(lccState(e))} #${lccEsc(this._t("errnum" + sfx))}</span>`
            : "",
          rodOn ? `<span class="badge warn" data-ent="${lccEsc(this._id("heizstab" + sfx))}">🔥 ${no}${L("heating_rod")}</span>` : "",
        ].join("");
      })
      .join("");
    const surplus = this._pvSurplus();
    const pvOn = surplus > 0;
    const night = this._t("sun") === "below_horizon";
    const pvIcon = pvOn ? '<i class="pvi sun">☀️</i>' : night ? '<i class="pvi moon">🌙</i>' : '<i class="pvi cloud">☁️</i>';
    const pvText = pvOn ? `${lccFmt(surplus, 0)}<small>W</small>` : night ? "" : L("none");
    const hasLeft = this._has("pv_power") || this._has("bat_soc");

    return `
    <div class="hero" style="--op:${op.color}">
      <div class="leftcol">
        ${this._pvBadge()}
        <div class="unitbox">${this._heroUnit(op, rating)}</div>
        ${this._battery()}
      </div>
      <div class="herotxt">
        <div class="hhead">
          <div class="opline" data-ent="${lccEsc(this._id("op"))}"><span class="dot"></span>${op2 ? `<small class="hpno">${L("hp")} 1</small>` : ""}${lccEsc(op.text)}</div>
          ${op2 ? `<div class="opline op2" style="--op:${op2.color}" data-ent="${lccEsc(this._id("op2"))}"><span class="dot"></span><small class="hpno">${L("hp")} 2</small>${lccEsc(op2.text)}</div>` : ""}
          ${alerts}
          <div class="since">${lccEsc(since)}</div>
          ${this._help("oberer-bereich")}
          <div class="atrow">
            ${this._wfpOn() && this._has("wfp_at") ? `<div class="wfp" data-ent="${lccEsc(this._id("wfp_at"))}"><span>${L("wfp_at")}</span><b>${lccFmt(this._atWfp(), 1)}°</b></div>` : ""}
            <div data-ent="${lccEsc(this._id("atcalc"))}"><span>${L("at_calc")}</span><b>${lccFmt(this._n("atcalc"), 1)}°</b></div>
            <div data-ent="${lccEsc(this._id("at"))}"><span>${L("at_actual")}</span><b>${lccFmt(this._n("at"), 1)}°</b></div>
          </div>
        </div>
        <div class="bgrid">
          ${wwNow
            ? cell("ww_set", L("set_ww"), `${lccFmt(this._wwBase() + (pvOn ? this._n("ww_pv_offset") || 0 : 0), 1)}<small>°C</small>`)
            : cell("hc_soll", L("set_flow"), `${lccFmt(this._n("hc_soll") + this._bufOff(), 1)}<small>°C</small>`)}
          ${this._hpTiles(pvOn ? "glow" : night ? "night" : "", `${pvIcon} ${pvText}`)}
        </div>
      </div>
    </div>

    ${this._ctrlTiles()}

    <div class="row2 curverow">
      ${this._extraCircuits().length ? "" : this._tileHeizkurve()}
      ${this._tileSchaltpunkte()}
    </div>

    <div class="row2">
      ${this._has("src_pv") || this._has("src_grid") ? `<div class="panel">
        <div class="ph"><b>🔌 ${L("src_now")}${this._help("stromquelle-und-netzentgelt")}</b> <span>${sum > 0 ? lccFmt(sum, 0) + " W" : L("hp_idle")}</span></div>
        <div class="srcbar">
          ${sum > 0
            ? `<i style="width:${(pv / sum) * 100}%;background:#fbbf24" data-ent="${lccEsc(this._id("src_pv"))}"></i><i style="width:${(bat / sum) * 100}%;background:#34d399" data-ent="${lccEsc(this._id("src_bat"))}"></i><i style="width:${(grid / sum) * 100}%;background:#f87171" data-ent="${lccEsc(this._id("src_grid"))}"></i>`
            : `<i style="width:100%;background:#1e293b"></i>`}
        </div>
        <div class="legend"><span><i style="background:#fbbf24"></i>PV ${lccFmt(pv, 0)} W</span><span><i style="background:#34d399"></i>${L("storage")} ${lccFmt(bat, 0)} W</span><span><i style="background:#f87171"></i>${L("grid")} ${lccFmt(grid, 0)} W</span></div>
      </div>` : ""}
      ${tf.windows.length || tf.standard.price != null ? `<div class="panel">
        <div class="ph"><b>💶 ${L("tariff_title")}${this._help("stromquelle-und-netzentgelt")}</b> <span style="color:${tn.color}">${lccEsc(tn.name)} · ${lccFmt(tn.price, 2)} ct</span></div>
        <div class="tbar">${segs}<div class="needle" style="left:${nowPos}%"></div></div>
        <div class="tticks"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>
        <div class="tleft" style="color:${tn.color}">${L("tariff_left", lccDurHM(tn.endsIn))}</div>
      </div>` : ""}
    </div>

    <div class="panel">
      <div class="ph"><b>🎛️ ${L("actions")}</b></div>
      <div class="actions">
        ${this._reportButton()}
        <button class="act ghost" data-act="popup"><span>🤖</span>${L("functions_btn")}<em>${fnOn} ${L("active")}</em></button>
        <button class="act ghost" data-act="settings-popup"><span>⚙️</span>${L("settings_btn")}</button>
      </div>
    </div>`;
  }

  // ---------- Tiles ----------
  // The heat pump a tile with a switch shows: "" for 1, "2" for 2.
  _hpSel() {
    if (!this._hpSelected) {
      try {
        this._hpSelected = JSON.parse(localStorage.getItem(LCC_HP_SEL_KEY)) || {};
      } catch (err) {
        this._hpSelected = {};
      }
    }
    return this._hpSelected;
  }
  _hpSfx(tile) {
    return this._has("op2") && this._hpSel()[tile] === "2" ? "2" : "";
  }

  // The switch "WP 1 | WP 2" in a tile's head; nothing with one heat pump.
  _hpSwitch(tile) {
    if (!this._has("op2")) return "";
    const sfx = this._hpSfx(tile);
    const opt = (hp, no) =>
      `<i class="${sfx === hp ? "on" : ""}" data-act="hp" data-tile="${tile}" data-hp="${hp}">${L("hp")} ${no}</i>`;
    return `<span class="hpsw">${opt("", 1)}${opt("2", 2)}</span>`;
  }

  _tileRuntime() {
    const sfx = this._hpSfx("runtime");
    const k = (key) => key + sfx;
    const parts = [
      [L("rt_heating"), this._n(k("lz_hz")), "#fb923c", k("lz_hz")],
      [L("rt_dhw"), this._n(k("lz_ww")), "#38bdf8", k("lz_ww")],
      [L("rt_defrost"), this._n(k("lz_abt")), "#7dd3fc", k("lz_abt")],
      [L("rt_rod"), this._n(k("lz_hs")), "#ef4444", k("lz_hs")],
    ];
    const now = new Date();
    const elapsed = now.getHours() + now.getMinutes() / 60;
    const total = Math.max(elapsed, parts.reduce((s, p) => s + (p[1] || 0), 0)) || 1;
    const run = (parts[0][1] || 0) + (parts[1][1] || 0) + (parts[2][1] || 0);
    const r = 40;
    const c = 2 * Math.PI * r;
    let acc = 0;
    const donut = parts
      .map(([, h, col]) => {
        const f = (h || 0) / total;
        const s = `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="14" stroke-dasharray="${c * f} ${c}" stroke-dashoffset="${-c * acc}" transform="rotate(-90 50 50)"/>`;
        acc += f;
        return s;
      })
      .join("");
    const rest = Math.max(0, elapsed - parts.reduce((s, p) => s + (p[1] || 0), 0) + (parts[3][1] || 0));
    return `
    <div class="tile">
      <div class="th"><span>⏱️ ${L("runtimes")}${this._help("laufzeiten-heute")}</span>${this._hpSwitch("runtime")}<em>${lccFmt((run / Math.max(elapsed, 0.01)) * 100, 0)} % ${L("active")}</em></div>
      <div class="rt">
        <svg viewBox="0 0 100 100" class="donut"><circle cx="50" cy="50" r="${r}" fill="none" stroke="#0f172a" stroke-width="14"/>${donut}
          <text x="50" y="48" text-anchor="middle" class="dv">${lccHours(run)}</text><text x="50" y="62" text-anchor="middle" class="dl">${L("compressor")}</text></svg>
        <div class="rtl">${parts
          .map(([n, h, col, k]) => `<div data-ent="${lccEsc(this._id(k))}"><i style="background:${col}"></i><span>${n}</span><b>${lccHours(h)}</b></div>`)
          .join("")}<div><i style="background:#334155"></i><span>${L("rt_rest")}</span><b>${lccHours(rest)}</b></div></div>
      </div>
      <div class="chips">
        <span data-ent="${lccEsc(this._id(k("starts_hz")))}">🔥 ${lccFmt(this._n(k("starts_hz")), 0)} ${L("starts_heating")}</span>
        <span data-ent="${lccEsc(this._id(k("starts_ww")))}">🚿 ${lccFmt(this._n(k("starts_ww")), 0)} ${L("starts_dhw")}</span>
        <span data-ent="${lccEsc(this._id(k("umschalt")))}">🔁 ${lccFmt(this._n(k("umschalt")), 0)} ${L("switches")}</span>
      </div>
    </div>`;
  }

  _tileEnergy() {
    const sfx = this._hpSfx("energy");
    const k = (key) => key + sfx;
    const sHz = this._n(k("strom_hz"));
    const sWw = this._n(k("strom_ww"));
    const wHz = this._n(k("waerme_hz"));
    const wWw = this._n(k("waerme_ww"));
    const netz = this._n("netz_tag");
    const eigen = this._n("eigen_tag");
    const tot = this._powerToday(sfx);
    const copHz = sHz > 0.05 ? wHz / sHz : NaN;
    const copWw = sWw > 0.05 ? wWw / sWw : NaN;
    const maxS = Math.max(sHz || 0, sWw || 0, 0.1);
    const maxW = Math.max(wHz || 0, wWw || 0, 0.1);
    const bar = (label, s, w, cop, col, ks, kw) => `
      <div class="ebar">
        <div class="eh"><b>${label}</b><span>${L("cop")} ${lccFmt(cop, 2)}</span></div>
        <div class="eline" data-ent="${lccEsc(this._id(ks))}"><em>${L("power")}</em><div><i style="width:${((s || 0) / maxS) * 100}%;background:#facc15"></i></div><b>${lccFmt(s, 2)} kWh</b></div>
        <div class="eline" data-ent="${lccEsc(this._id(kw))}"><em>${L("heat")}</em><div><i style="width:${((w || 0) / maxW) * 100}%;background:${col}"></i></div><b>${lccFmt(w, 1)} kWh</b></div>
      </div>`;
    const origin = this._has("netz_tag") || this._has("eigen_tag");
    const otot = (netz || 0) + (eigen || 0);
    return `
    <div class="tile">
      <div class="th"><span>⚡ ${L("energy_today")}${this._help("energie-heute")}</span>${this._hpSwitch("energy")}<em>${lccFmt(tot, 2)} kWh</em></div>
      ${bar(`🔥 ${L("heating")}`, sHz, wHz, copHz, "#fb923c", k("strom_hz"), k("waerme_hz"))}
      ${bar(`🚿 ${L("hot_water")}`, sWw, wWw, copWw, "#38bdf8", k("strom_ww"), k("waerme_ww"))}
      ${origin ? `<div class="ph" style="margin-top:10px">${L("origin_today")}</div>
      <div class="srcbar">${otot > 0 ? `<i style="width:${(eigen / otot) * 100}%;background:#34d399" data-ent="${lccEsc(this._id("eigen_tag"))}"></i><i style="width:${(netz / otot) * 100}%;background:#f87171" data-ent="${lccEsc(this._id("netz_tag"))}"></i>` : `<i style="width:100%;background:#1e293b"></i>`}</div>
      <div class="legend"><span><i style="background:#34d399"></i>${L("pv_storage")} ${lccFmt(eigen, 2)} kWh</span><span><i style="background:#f87171"></i>${L("grid")} ${lccFmt(netz, 2)} kWh</span></div>` : ""}
    </div>`;
  }

  _tileEff() {
    const sfx = this._hpSfx("eff");
    const k = (key) => key + sfx;
    // With an external meter the total has to follow it, like the modes do.
    const metered = this._metered(sfx);
    const jaz = metered
      ? this._overview(sfx, new Date()).find((g) => g.id === "all_modes").rows.cop.total.v
      : this._n(k("e_out")) / this._n(k("e_in"));
    const jHz = this._n(k("hz_out")) / this._n(k("hz_in"));
    const jWw = this._n(k("ww_out")) / this._n(k("ww_in"));
    const sc = (x) => lccClamp((x - 1) / 6, 0, 1);
    return `
    <div class="tile">
      <div class="th"><span>🏆 ${L("efficiency")}${this._help("effizienz")}</span>${this._hpSwitch("eff")}<em>${L("jaz")}</em></div>
      <div class="rings">
        ${this._ring(sc(jaz), "#a78bfa", L("total"), lccFmt(jaz, 2), metered ? L("since_ha") : "", metered ? "" : this._id(k("e_out")))}
        ${this._ring(sc(jHz), "#fb923c", L("heating"), lccFmt(jHz, 2), L("since_ha"), this._id(k("hz_out")))}
        ${this._ring(sc(jWw), "#38bdf8", L("hot_water"), lccFmt(jWw, 2), L("since_ha"), this._id(k("ww_out")))}
      </div>
    </div>`;
  }

  // Only with a counter to show: the totals may all be disabled.
  _reportButton() {
    if (!["", "2"].some((sfx) => Object.keys(this._monthEntities(sfx)).length)) return "";
    return `<button class="act ghost" data-act="months"><span>📅</span>${L("report")}</button>`;
  }

  // Whether an external meter is configured for the heat pump; its energy totals say so.
  _metered(sfx) {
    const { input, heat } = this._meters(sfx);
    return input || heat;
  }

  _meters(sfx) {
    const ids = this._monthEntities(sfx, false, LCC_MONTH_MODES);
    const has = (key) => !!((this._hass.states[ids[key]] || {}).attributes || {}).meter;
    return { input: has("heating_energy_total"), heat: has("heating_thermal_energy_total") };
  }

  _monthGroups(sfx) {
    if (!this._metered(sfx)) return LCC_MONTH_TOTAL;
    const meters = this._meters(sfx);
    return LCC_MONTH_METERED.map((g) => (g.lambda ? { ...g, meters } : g));
  }

  // The entity behind each counter of the monthly table, for one heat pump ("" or "2"):
  // the slot's, else the one with that translation key on the heat pump's device.
  // With `daily` its counter for today, where there is one.
  _monthEntities(sfx, daily = false, groups = this._monthGroups(sfx)) {
    const reg = this._hass.entities || {};
    const op = reg[this._config.entities["op" + sfx]];
    const found = {};
    for (const e of Object.values(reg)) {
      if (op && e.platform === "lambda_heat_pumps" && e.device_id === op.device_id && e.entity_id.startsWith("sensor.")) {
        found[e.translation_key] = e.entity_id;
      }
    }
    const ids = {};
    for (const g of groups) {
      for (const key of [g.input, g.heat, g.hours, g.starts, ...Object.values(g.lambda || {})].flat()) {
        if (!key || (daily && !key.endsWith("_total"))) continue;
        const name = daily ? key.replace(/_total$/, "_daily") : key;
        const own = LCC_MONTH_SLOTS[name] && this._config.entities[LCC_MONTH_SLOTS[name] + sfx];
        const id = own && this._hass.states[own] ? own : found[name];
        if (id) ids[key] = id;
      }
    }
    return ids;
  }

  // All three parts of the analysis window.
  _loadReport() {
    return Promise.all([this._loadMonths(), this._loadTemps(), this._loadHouse()]);
  }
  _reportBusy() {
    return !!(this._monthsBusy || this._tempsBusy || this._houseBusy);
  }

  // The monthly change of every counter, over all years, and the daily one of today and
  // yesterday, from Home Assistant's long-term statistics. Home Assistant adds a month up
  // from its hourly rows, which takes seconds over years. So the browser keeps the months:
  // they are shown at once, only those since the last visit are read again, and once a day
  // all of them, for corrections made to the statistics.
  async _loadMonths() {
    const now = Date.now();
    const today = new Date().toDateString();
    if (this._daysOf !== today) this._days = undefined;
    this._daysOf = today;
    this._monthError = "";
    const wanted = (this._has("op2") ? ["", "2"] : [""]).map((sfx) => [sfx, this._monthEntities(sfx)]);
    const ids = [...new Set(wanted.flatMap(([, map]) => Object.values(map)))];
    const store = lccReadMonths();
    const perPump = (get) =>
      Object.fromEntries(wanted.map(([sfx, map]) => [sfx, Object.fromEntries(Object.entries(map).map(([key, id]) => [key, get(id)]))]));
    const show = () => {
      this._months = perPump((id) => store[id]);
      this._render();
    };
    const known = ids.every((id) => store[id]);
    // Opened again while the first query is still running: that one will do.
    const read = !this._monthsBusy && ids.length > 0;
    if (read) this._monthsBusy = true;
    if (known) show();
    else this._render();
    if (!read) return;
    const days = async () => {
      const rows = await this._changes(ids, "day", now - 3 * 864e5);
      this._days = perPump((id) => lccDays(rows[id]));
      this._render();
    };
    try {
      await Promise.all([days(), this._readMonths(ids, store, LCC_MONTHS_KEY, show)]);
    } catch (err) {
      console.error(err);
      this._monthError = String((err && err.message) || err);
    }
    this._monthsBusy = false;
    this._render();
  }

  // The change of these counters per day or month, from Home Assistant's statistics.
  _changes(ids, period, start) {
    return this._hass.callWS({
      type: "recorder/statistics_during_period", start_time: new Date(start).toISOString(), statistic_ids: ids,
      period, types: ["change"], units: { energy: "kWh", duration: "h" },
    });
  }

  // Brings the kept months of these counters up to date, and calls show after each step.
  async _readMonths(ids, store, storeKey, show) {
    const now = Date.now();
    const known = ids.every((id) => store[id]);
    if (known) {
      // From the month of the last visit, which was not over yet; a day earlier, as
      // the last hours of a month are only added after it.
      const rows = await this._changes(ids, "month", Math.min(...ids.map((id) => store[id].upto)) - 864e5);
      for (const id of ids) {
        const { values, first } = lccMonthly(rows[id]);
        store[id] = { ...store[id], values: { ...store[id].values, ...values }, first: store[id].first || first, upto: now };
      }
      lccKeepMonths(store, storeKey);
      show();
    }
    if (!known || ids.some((id) => now - store[id].full > 864e5)) {
      const rows = await this._changes(ids, "month", Date.UTC(2000, 0, 1));
      for (const id of ids) store[id] = { ...lccMonthly(rows[id]), upto: now, full: now };
      lccKeepMonths(store, storeKey);
      show();
    }
  }

  // The house's meters chosen in the integration's options, and their months. Without
  // the option there is no `_house`, and the window has no tabs for it.
  async _loadHouse() {
    if (this._houseBusy) return;
    this._houseBusy = true;
    this._houseError = "";
    try {
      const meters = await this._hass.callWS({ type: "lambda_heat_pumps/energy_report", entity_id: this._config.entities.op });
      if (!meters.enabled) {
        this._house = undefined;
      } else if (!meters.pv.length && !meters.import.length) {
        // Switched on without going through the step that asks for them.
        this._house = { meters, series: {} };
      } else {
        const ids = [...new Set([...meters.pv, ...meters.import, ...meters.export])];
        const store = lccReadMonths(LCC_HOUSE_KEY);
        const show = () => {
          this._house = { meters, series: Object.fromEntries(ids.map((id) => [id, store[id]])) };
          this._render();
        };
        if (ids.every((id) => store[id])) show();
        else this._house = { meters };
        this._render();
        await this._readMonths(ids, store, LCC_HOUSE_KEY, show);
      }
    } catch (err) {
      console.error(err);
      this._houseError = String((err && err.message) || err);
    }
    this._houseBusy = false;
    this._render();
  }

  // One year of the house next to the shown heat pump: twelve months and their sum.
  // What is used in the house comes from the roof (yield − fed in) or from the grid; the
  // heat pump gets the same mix. A battery needs no meter for that: charged from the roof
  // it is part of the one, charged from the grid of the other.
  _houseRows(year, sfx) {
    const { meters, series } = this._house;
    const meter = (ids, m) => {
      const all = ids.map((id) => series[id]);
      const firsts = all.map((s) => s.first).filter(Boolean).map(lccOrder);
      const values = all.map((s) => s.values[`${year}-${m}`]).map((v) => (v === undefined ? NaN : v));
      const odd = values.some(lccBackwards);
      return { v: odd ? NaN : values.reduce(lccAdd, NaN), began: firsts.length > 0 && Math.min(...firsts) === year * 12 + m, odd };
    };
    const pumps = Object.fromEntries((this._has("op2") ? ["", "2"] : [""]).map((s) =>
      [s, this._monthRows((this._months || {})[s] || {}, year, this._monthGroups(s))[0].months]));
    const ratio = (a, b) => (b > 0 ? a / b : NaN);
    const months = Array.from({ length: 12 }, (_, i) => {
      const [pv, imp, exp] = [meters.pv, meters.import, meters.export].map((ids) => meter(ids, i + 1));
      const hp = pumps[sfx][i].input;
      const pumpOdd = Object.values(pumps).some((rows) => rows[i].input.odd);
      const allPumps = pumpOdd ? NaN : Object.values(pumps).map((rows) => rows[i].input.v).reduce(lccAdd, NaN);
      const measured = meters.export.length > 0;
      const left = measured ? pv.v - exp.v : pv.v;
      const self = { v: Math.max(0, left), began: pv.began || (measured && exp.began) };
      const used = self.v + imp.v;
      const broken = pv.odd || (measured && exp.odd);
      const odd = broken || imp.odd || hp.odd || left < -1 || (!meters.separate && allPumps > used * 1.05 + 1);
      // Meters that began at different times within a month cannot be set against each other.
      const together = pv.began === imp.began && (!measured || pv.began === exp.began);
      const solar = meters.separate ? 0 : together && !odd ? ratio(self.v, used) : NaN;
      const fromPv = { v: hp.v * solar, began: hp.began, odd };
      const fromGrid = { v: hp.v - hp.v * solar, began: hp.began, odd };
      const grid = meters.separate ? { v: imp.v + allPumps, began: imp.began || hp.began, odd: imp.odd || pumpOdd } : imp;
      const part = hp.began === imp.began ? ratio(fromGrid.v, grid.v) : NaN;
      return { pv, exp, self: { ...self, odd: broken || left < -1 }, hpPv: fromPv, grid, hp, fromPv, fromGrid, part: { v: part, odd: odd || grid.odd } };
    });
    const sum = {};
    for (const c of ["pv", "exp", "self", "hpPv", "grid", "hp", "fromPv", "fromGrid"]) {
      sum[c] = { v: months.map((row) => row[c].v).reduce(lccAdd, NaN), lambda: c === "hp" && months.some((row) => row.hp.lambda && row.hp.v > 0) };
    }
    // The year's shares, over the months that have both values.
    const over = (a, b) => {
      const both = months.filter((row) => !Number.isNaN(row[a].v) && !Number.isNaN(row[b].v));
      const add = (c) => both.reduce((total, row) => total + row[c].v, 0);
      return ratio(add(a), add(b));
    };
    sum.part = { v: over("fromGrid", "grid") };
    for (const row of months) {
      row.self.share = ratio(row.self.v, row.pv.v);
      row.hpPv = { ...row.hpPv, share: ratio(row.hpPv.v, row.pv.v) };
      row.fromPv.share = ratio(row.fromPv.v, row.hp.v);
      row.fromGrid.share = ratio(row.fromGrid.v, row.hp.v);
    }
    sum.self.share = over("self", "pv");
    sum.hpPv.share = over("hpPv", "pv");
    sum.fromPv.share = over("fromPv", "hp");
    sum.fromGrid.share = over("fromGrid", "hp");
    return { months, sum };
  }

  // The columns of the two tabs; what the options leave without meaning is left out.
  _houseCols(tab) {
    const { meters } = this._house;
    if (tab === "pv") return ["pv", ...(meters.export.length ? ["exp", "self"] : []), ...(meters.separate ? [] : ["hpPv"])];
    return ["grid", "hp", ...(meters.separate ? [] : ["fromPv", "fromGrid"]), "part"];
  }

  _houseTable(tab, year, now, sfx) {
    const { meters } = this._house;
    const { months, sum } = this._houseRows(year, sfx);
    const cols = this._houseCols(tab);
    const percent = (v) => (Number.isNaN(v) ? "–" : `${lccFmt(v * 100, 0)} %`);
    const cells = (row, empty) => cols.map((c) => {
      if (empty) return "<td></td>";
      const { v, began, lambda, odd, share } = row[c];
      const mark = odd ? "!" : v > 0 ? `${began ? "*" : ""}${lambda ? "L" : ""}` : "";
      const small = share === undefined || Number.isNaN(share) ? "" : `<small>${percent(share)}</small>`;
      return `<td>${c === "part" ? percent(v) : lccFmt(v, v >= 100 ? 0 : 1)}${mark && `<sup>${mark}</sup>`}${small}</td>`;
    }).join("");
    const rows = months.map((row, m) => {
      const current = year === now.getFullYear() && m === now.getMonth();
      const future = year === now.getFullYear() && m > now.getMonth();
      const name = new Date(year, m, 1).toLocaleString(LCC_LOCALE(), { month: "short" });
      return `<tr class="${current ? "cur" : ""}"><th scope="row">${name}</th>${this._tempCell(year, m + 1, future)}${cells(row, future)}</tr>`;
    }).join("");
    const shown = months.flatMap((row) => cols.map((c) => row[c]));
    const notes = [
      L(tab === "pv" ? "pv_note" : "grid_note"),
      L(meters.separate ? "separate_note" : "approx_note"),
      !meters.export.length && L("no_export_note"),
      this._oddNote("odd_note", year, months.map((row) => cols.map((c) => row[c]))),
      shown.some((x) => x.began && x.v > 0) && L("began_note"),
      this._hasTemps() && L("temp_note"),
      tab === "grid" && this._monthSource(sfx, shown),
    ];
    return `
        <div class="mscroll house"><table>
          <thead><tr><th rowspan="2">${L("month")}</th>${this._tempHead()}${cols.map((c) => `<th>${L("h_" + c)}</th>`).join("")}</tr></thead>
          <tbody>${rows}</tbody>
          <tfoot><tr><th scope="row">${L("sum")}</th>${this._tempCell(year)}${cells(sum)}</tr></tfoot>
        </table></div>
        <div class="hint">${notes.filter(Boolean).join("<br>")}</div>`;
  }

  // Every recorded month of both tabs as CSV.
  _houseCsv() {
    const sfx = this._hpSfx("months");
    const cols = [...new Set([...this._houseCols("pv"), ...this._houseCols("grid")])].filter((c) => c !== "hpPv");
    const shares = { self: "h_pv", fromPv: "h_hp", fromGrid: "h_hp" };
    const now = new Date();
    const first = Math.min(...Object.values(this._house.series).filter((s) => s.first).map((s) => lccOrder(s.first))) - 1;
    const last = now.getFullYear() * 12 + now.getMonth();
    const name = (c) => L("h_" + c).replace("≈ ", "");
    const temps = this._hasTemps() ? ["mean", "min", "max"] : [];
    const lines = [[
      L("month"), ...temps.map((c) => `${L("outside")} ${L("t_" + c)} (${this._temps.unit})`),
      ...cols.flatMap((c) => [`${name(c)} (${c === "part" ? "%" : "kWh"})`, ...(shares[c] ? [`${name(c)} (% ${L(shares[c])})`] : [])]),
      L("incomplete"), L("from_lambda"),
    ]];
    const years = {};
    for (let i = first; i <= last; i++) {
      const y = Math.floor(i / 12);
      const m = (i % 12) + 1;
      years[y] = years[y] || this._houseRows(y, sfx).months;
      const row = years[y][m - 1];
      const marked = (mark) => cols.filter((c) => row[c][mark] && row[c].v > 0).map(name).join(" / ");
      lines.push([
        `${y}-${String(m).padStart(2, "0")}`, ...temps.map((c) => lccCsvNum(this._temp(y, m)[c])),
        ...cols.flatMap((c) => [lccCsvNum(row[c].v * (c === "part" ? 100 : 1)), ...(shares[c] ? [lccCsvNum(row[c].share * 100)] : [])]),
        marked("began"), marked("lambda"),
      ]);
    }
    const from = Math.floor(first / 12);
    const span = from === now.getFullYear() ? from : `${from}-${now.getFullYear()}`;
    return { name: `${L("house_file")}-${LCC_LANG === "de" ? "wp" : "hp"}${sfx || "1"}-${span}.csv`, text: lccCsvText(lines) };
  }

  // The outside temperature per month, for the tables. Read by the day, so that a single
  // day without a sensor value does not spoil its month. Kept like the counters' months.
  async _loadTemps() {
    const id = this._config.entities.atcalc;
    const s = id && this._hass.states[id];
    if (!s || this._tempsBusy) return;
    this._tempsBusy = true;
    const unit = s.attributes.unit_of_measurement;
    const now = Date.now();
    const kept = lccReadMonths(LCC_TEMPS_KEY);
    const known = kept.id === id && kept.unit === unit;
    if (known) {
      this._temps = kept;
      this._render();
    }
    const whole = !known || now - kept.full > 864e5;
    // Else from the month of the last visit on; that one is replaced, not added to.
    const last = new Date(kept.upto);
    const from = whole ? new Date(Date.UTC(2000, 0, 1)) : new Date(last.getFullYear(), last.getMonth(), 1);
    try {
      const rows = await this._hass.callWS({
        type: "recorder/statistics_during_period", start_time: from.toISOString(), statistic_ids: [id],
        period: "day", types: ["mean", "min", "max"],
      });
      const months = { ...(whole ? {} : kept.months), ...lccTempMonths(rows[id], unit) };
      this._temps = { id, unit, months, upto: now, full: whole ? now : kept.full };
      lccKeepMonths(this._temps, LCC_TEMPS_KEY);
    } catch (err) {
      // The tables do without the column.
      console.error(err);
    }
    this._tempsBusy = false;
    this._render();
  }

  // A month's outside temperature (m from 1), or without m the year's. The year has a mean
  // only with all its months: half a winter says nothing about a year.
  _temp(year, m) {
    const months = (this._temps || {}).months || {};
    const of = (i) => months[`${year}-${i}`];
    if (m) {
      const t = of(m);
      const began = t && t.n < new Date(year, m, 0).getDate() && Object.keys(months)[0] === `${year}-${m}`;
      return t ? { mean: t.sum / t.n, min: t.min, max: t.max, began } : { mean: NaN, min: NaN, max: NaN };
    }
    const all = Array.from({ length: 12 }, (_, i) => of(i + 1)).filter(Boolean);
    if (!all.length) return { mean: NaN, min: NaN, max: NaN };
    const add = (c) => all.reduce((sum, t) => sum + t[c], 0);
    return { mean: all.length === 12 ? add("sum") / add("n") : NaN, min: Math.min(...all.map((t) => t.min)), max: Math.max(...all.map((t) => t.max)) };
  }

  _hasTemps() {
    return Object.keys((this._temps || {}).months || {}).length > 0;
  }

  // The column next to the month, the same in every monthly table.
  _tempCell(year, m, future) {
    if (!this._hasTemps()) return "";
    if (future) return '<td class="at"></td>';
    const { mean, min, max, began } = this._temp(year, m);
    const range = Number.isNaN(min) ? "" : `<small>${lccFmt(min)} … ${lccFmt(max)}</small>`;
    return `<td class="at">${lccFmt(mean)}${began ? "<sup>*</sup>" : ""}${range}</td>`;
  }

  _tempHead() {
    return this._hasTemps() ? `<th rowspan="2" class="at">${L("outside")}<small>${lccEsc(this._temps.unit)}</small></th>` : "";
  }

  // One year of the table: per group the twelve months and their sum. A month's
  // coefficient needs both counters over the same time, so there is none when one of
  // them only began in it. The year's is the ratio of the sums over those months.
  // With an external meter the modes' counters may have begun later than the Lambda's own.
  // Those fill in then, power and heat each for itself; `lambda` marks a value that an
  // external meter would have measured. The year's coefficient does not mix the two.
  _monthRows(series, year, groups) {
    const at = (key, m) => {
      if (Array.isArray(key)) {
        const parts = key.map((one) => at(one, m));
        const odd = parts.some((p) => p.odd);
        return { v: odd ? NaN : parts.map((p) => p.v).reduce(lccAdd, NaN), began: parts.some((p) => p.began && p.v > 0), odd };
      }
      const one = series[key] || { values: {} };
      const month = `${year}-${m}`;
      const v = one.values[month];
      const odd = lccBackwards(v);
      return { v: v === undefined || odd ? NaN : v, began: one.first === month, odd };
    };
    // Whether every mode that used power has its heat over the same time.
    const matched = (g, m) => [g.heat].flat().every((key, i) => {
      const input = at([g.input].flat()[i], m);
      const heat = at(key, m);
      return !(input.v > 0) || (!Number.isNaN(heat.v) && input.began === heat.began);
    });
    const cell = (g, c, m) => {
      const own = at(g[c], m);
      if (!g.lambda || !g.lambda[c]) return own;
      const firsts = g[c].map((key) => (series[key] || {}).first).filter(Boolean).map(lccOrder);
      const began = Math.min(...firsts) === year * 12 + m;
      if (!Number.isNaN(own.v) && !began && (c === "input" || matched(g, m))) return own;
      const other = at(g.lambda[c], m);
      const better = Number.isNaN(own.v) ? !Number.isNaN(other.v) : other.v > 0 && !other.began;
      return better ? { ...other, filled: true, lambda: g.meters[c] } : own;
    };
    return groups.map((g) => {
      const cols = lccGroupCols(g);
      const sum = Object.fromEntries(cols.map((c) => [c, { v: NaN }]));
      const ratio = { metered: { input: 0, heat: 0 }, lambda: { input: 0, heat: 0 } };
      const months = [];
      for (let m = 1; m <= 12; m++) {
        const row = {};
        for (const c of cols) if (c !== "cop") row[c] = cell(g, c, m);
        if (cols.includes("cop")) {
          const filled = row.input.filled || row.heat.filled;
          const ok = row.input.v > 0 && !Number.isNaN(row.heat.v) && (filled ? row.input.began === row.heat.began : matched(g, m));
          const lambda = !!(row.input.lambda || row.heat.lambda);
          row.cop = { v: ok && row.heat.v > 0 ? row.heat.v / row.input.v : NaN, lambda, odd: !!(row.input.odd || row.heat.odd) };
          if (ok) {
            const of = ratio[lambda ? "lambda" : "metered"];
            of.input += row.input.v;
            of.heat += row.heat.v;
          }
        }
        for (const c of cols) {
          if (c === "cop") continue;
          sum[c].v = lccAdd(sum[c].v, row[c].v);
          if (row[c].lambda && row[c].v > 0) sum[c].lambda = true;
        }
        months.push(row);
      }
      const lambda = !(ratio.metered.input > 0);
      const { input, heat } = ratio[lambda ? "lambda" : "metered"];
      if (sum.cop && input > 0) sum.cop = { v: heat / input, lambda };
      return { id: g.id, cols, months, sum };
    });
  }

  // A counter's current value in kWh or hours, whatever unit the user has chosen for it.
  _counterValue(id) {
    const s = id && this._hass.states[id];
    if (!s) return NaN;
    const u = String((s.attributes && s.attributes.unit_of_measurement) || "").trim().toLowerCase();
    return parseFloat(s.state) * (LCC_KWH_PER[u] || LCC_H_PER[u] || 1);
  }

  // The overview: per group the values of today, yesterday, this month, this year and in
  // total. Month and year are those of the monthly table.
  _overview(sfx, now) {
    const groups = this._monthGroups(sfx);
    const live = this._monthEntities(sfx, true, groups);
    const total = this._monthEntities(sfx, false, groups);
    const days = (this._days || {})[sfx] || {};
    return this._monthRows((this._months || {})[sfx] || {}, now.getFullYear(), groups).map((g) => {
      const keys = groups.find((x) => x.id === g.id);
      const month = g.months[now.getMonth()];
      const rows = {};
      const split = {};
      for (const c of g.cols) {
        if (c === "cop") continue;
        const parts = [keys[c]].flat().map((key) => {
          const day = days[key] || { today: NaN, yesterday: NaN };
          const today = this._counterValue(live[key]);
          return { today: Number.isNaN(today) ? day.today : today, yesterday: day.yesterday, total: this._counterValue(total[key]) };
        });
        split[c] = parts;
        const sum = (p) => parts.map((part) => part[p]).reduce(lccAdd, NaN);
        // A sum has no entity to open.
        const one = Array.isArray(keys[c]) ? undefined : keys[c];
        rows[c] = {
          today: { v: sum("today"), ent: live[one] },
          yesterday: { v: sum("yesterday") },
          month: month[c],
          year: g.sum[c],
          total: { v: sum("total"), ent: total[one] },
        };
      }
      if (g.cols.includes("cop")) {
        // None while a mode that used power has no heat counter.
        const of = (p) => {
          const ok = split.heat.every((heat, i) => !(split.input[i][p] > 0) || !Number.isNaN(heat[p]));
          return { v: ok && rows.input[p].v > 0 && rows.heat[p].v > 0 ? rows.heat[p].v / rows.input[p].v : NaN };
        };
        rows.cop = { today: of("today"), yesterday: of("yesterday"), month: month.cop, year: g.sum.cop, total: of("total") };
      }
      return { id: g.id, rows };
    });
  }

  // The explanation of the "!" in a monthly table, with the months that have one: the mark
  // is small, and a month next to it may look just as odd without being negative.
  _oddNote(key, year, months) {
    const names = months.flatMap((cells, m) =>
      (cells.some((x) => x.odd) ? [new Date(year, m, 1).toLocaleString(LCC_LOCALE(), { month: "short" })] : []));
    return names.length ? L(key).replace("! =", `! (${names.join(", ")}) =`) : "";
  }

  _overviewHtml(sfx, now) {
    const periods = ["today", "yesterday", "month", "year", "total"];
    const any = (g) => Object.values(g.rows).some((row) => periods.some((p) => row[p].v > 0));
    const all = this._overview(sfx, now);
    // What is still being read shows as "…".
    const waiting = (p) => this._monthsBusy && (p === "month" || p === "year" ? !this._months : p !== "total" && !this._days);
    if (!all.some(any)) return `<div class="hint">${L(periods.some(waiting) ? "loading" : "months_none")}</div>`;
    const names = { input: L("power"), heat: L("heat"), cop: L("cop"), hours: L("hours"), starts: L("starts") };
    const show = (c, v) => lccFmt(v, c === "starts" ? 0 : c === "cop" ? 2 : v >= 100 ? 0 : 1);
    const panel = (g) => `
          <div class="panel ov">
            <b class="ovt"><i style="background:${LCC_MONTH_COLORS[g.id]}"></i>${L(g.id)}</b>
            <table>
              <thead><tr><td></td>${periods.map((p) => `<th>${L("p_" + p)}</th>`).join("")}</tr></thead>
              <tbody>${["input", "heat", "cop", "hours", "starts"].filter((c) => g.rows[c]).map((c) => `<tr class="r-${c}"><th scope="row">${names[c]}</th>${periods.map((p) => {
                const { v, ent, lambda, odd } = g.rows[c][p];
                return `<td><span ${ent ? `data-ent="${lccEsc(ent)}"` : ""}>${Number.isNaN(v) && waiting(p) ? "…" : show(c, v)}</span>${odd ? "<sup>!</sup>" : lambda && v > 0 ? "<sup>L</sup>" : ""}</td>`;
              }).join("")}</tr>`).join("")}</tbody>
            </table>
          </div>`;
    const cells = all.filter((g) => g.id !== "cooling" || any(g)).flatMap((g) => Object.values(g.rows).flatMap((row) => [row.month, row.year]));
    return `
        <div class="ovs">${all.filter((g) => g.id !== "cooling" || any(g)).map(panel).join("")}</div>
        <div class="hint">${L("overview_note")}<br>${cells.some((x) => x.odd) ? `${L("negative_note")}<br>` : ""}${this._monthSource(sfx, cells)}</div>`;
  }

  // What the whole heat pump's values are measured with, and the mark in the cells, if any.
  _monthSource(sfx, cells) {
    const text = L(this._metered(sfx) ? "months_metered" : "months_info");
    return cells.some((x) => x.lambda && x.v > 0) ? `${text}<br>${L("months_lambda")}` : text;
  }

  // Every recorded month of the shown heat pump as CSV, in the form a spreadsheet of
  // the user's language opens directly: German with semicolon and decimal comma.
  // A counter's first month is named in the last column, so that the numbers stay numbers.
  _monthsCsv() {
    const sfx = this._hpSfx("months");
    const series = this._months[sfx];
    const now = new Date();
    const order = (key) => {
      const [y, m] = key.split("-").map(Number);
      return y * 12 + m - 1;
    };
    const first = Math.min(...Object.values(series).filter((s) => s.first).map((s) => order(s.first)));
    const last = now.getFullYear() * 12 + now.getMonth();
    const years = {};
    for (let y = Math.floor(first / 12); y <= now.getFullYear(); y++) years[y] = this._monthRows(series, y, this._monthGroups(sfx));
    const cooled = Object.values(years).some((all) => all.some((g) => g.id === "cooling" && (g.sum.input.v > 0 || g.sum.starts.v > 0)));
    const german = LCC_LANG === "de";
    const names = { input: `${L("power")} (kWh)`, heat: `${L("heat")} (kWh)`, cop: L("cop"), hours: L("hours"), starts: L("starts") };
    const num = (v, c) => lccCsvNum(v, c === "starts" ? 0 : 2);
    const cols = Object.values(years)[0]
      .filter((g) => g.id !== "cooling" || cooled)
      .flatMap((g) => g.cols.map((c) => ({ group: g.id, c, name: `${L(g.id)} ${names[c]}` })));
    const marked = Object.values(years).some((all) => all.some((g) => g.months.some((row) => Object.values(row).some((x) => x.lambda && x.v > 0))));
    const temps = this._hasTemps() ? ["mean", "min", "max"] : [];
    const lines = [[L("month"), ...temps.map((c) => `${L("outside")} ${L("t_" + c)} (${this._temps.unit})`), ...cols.map((x) => x.name), L("incomplete"), ...(marked ? [L("from_lambda")] : [])]];
    for (let i = first; i <= last; i++) {
      const y = Math.floor(i / 12);
      const cells = cols.map((x) => years[y].find((g) => g.id === x.group).months[i % 12][x.c]);
      lines.push([
        `${y}-${String((i % 12) + 1).padStart(2, "0")}`,
        ...temps.map((c) => num(this._temp(y, (i % 12) + 1)[c])),
        ...cells.map((cell, n) => num(cell.v, cols[n].c)),
        ...["began", ...(marked ? ["lambda"] : [])].map((mark) => cols.filter((x, n) => cells[n][mark] && cells[n].v > 0).map((x) => x.name).join(" / ")),
      ]);
    }
    const from = Math.floor(first / 12);
    const span = from === now.getFullYear() ? from : `${from}-${now.getFullYear()}`;
    return {
      name: `${L("csv_file")}-${german ? "wp" : "hp"}${sfx || "1"}-${span}.csv`,
      text: lccCsvText(lines),
    };
  }

  _saveMonthsCsv() {
    const { name, text } = this._houseTab() ? this._houseCsv() : this._monthsCsv();
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  // The open tab if it is one of the house's ("pv", "grid").
  _houseTab() {
    return this._house && ["pv", "grid"].includes(this._monthTab) ? this._monthTab : "";
  }

  _renderMonthsPopup() {
    const sfx = this._hpSfx("months");
    const series = this._months && this._months[sfx];
    const house = this._houseTab();
    const table = this._monthTab === "months" || !!house;
    const years = Object.values((house ? this._house.series : series) || {}).filter((s) => s.first).map((s) => parseInt(s.first, 10));
    const now = new Date();
    const thisYear = now.getFullYear();
    const firstYear = Math.min(thisYear, ...years);
    const year = lccClamp(this._monthYear, firstYear, thisYear);
    this._monthYear = year;
    let body;
    if (!table) body = this._overviewHtml(sfx, now);
    else if (house && !this._house.series) body = this._houseError ? "" : `<div class="hint">${L("loading")}</div>`;
    else if (house && !Object.keys(this._house.series).length) body = `<div class="hint">${L("no_meters")}</div>`;
    else if (house && years.length) body = this._houseTable(house, year, now, sfx);
    else if (!years.length) body = `<div class="hint">${L(series || !this._monthsBusy ? "months_none" : "loading")}</div>`;
    else body = this._monthTable(this._monthRows(series, year, this._monthGroups(sfx)), year, now, sfx);
    const tab = (id, on) => `<button class="${on ? "on" : ""}" data-act="month-tab" data-tab="${id}">${L("tab_" + id)}</button>`;
    const busy = this._reportBusy();
    const step = (dir, sign, label, on) =>
      `<button class="ystep" ${on ? `data-act="month-year" data-dir="${dir}"` : "disabled"} aria-label="${lccEsc(label)}" title="${lccEsc(label)}">${sign}</button>`;
    return `
    <div class="modal" data-act="close-popup">
      <div class="mbox months" data-act="noop">
        <div class="mhead"><b>📅 ${L("report")}</b>${this._help("auswertung")}<span class="mx" data-act="close-popup">✕</span></div>
        <div class="ybar"><div class="tabs">${tab("overview", !table)}${tab("months", table && !house)}${this._house ? tab("pv", house === "pv") + tab("grid", house === "grid") : ""}</div>${this._hpSwitch("months")}</div>
        ${table ? `<div class="ybar">${step(-1, "‹", L("prev_year"), year > firstYear)}<b>${year}</b>${step(1, "›", L("next_year"), year < thisYear)}<div class="ybtns"><button class="csv" ${busy ? "disabled" : 'data-act="month-reload"'} title="${lccEsc(L("reload_title"))}">↻ ${L(busy ? "loading" : "reload")}</button>${years.length ? `<button class="csv" data-act="month-csv" title="${lccEsc(L("csv_title"))}">⬇ CSV</button>` : ""}</div></div>` : ""}
        ${this._monthError ? `<div class="hint">${L("months_error")}: ${lccEsc(this._monthError)}</div>` : ""}
        ${house && this._houseError ? `<div class="hint">${L("months_error")}: ${lccEsc(this._houseError)}</div>` : ""}
        ${this._monthError && !series && table ? "" : body}
      </div>
    </div>`;
  }

  _monthTable(all, year, now, sfx) {
    // Cooling only when there was some in this year.
    const groups = all.filter((g) => g.id !== "cooling" || g.sum.input.v > 0 || g.sum.starts.v > 0);
    const shown = groups.some((g) => g.id === this._monthGroup) ? this._monthGroup : groups[0].id;
    // On a phone only the chosen group is shown (`off` hides the others there).
    const cls = (g, i) => `${i ? "" : "gs"} ${g.id === shown ? "" : "off"}`;
    const head = { input: L("power"), heat: L("heat"), cop: L("cop"), hours: L("hours"), starts: L("starts") };
    const digits = { input: 1, heat: 1, cop: 2, hours: 1, starts: 0 };
    const cells = (pick, empty) =>
      groups.map((g) => g.cols.map((c, i) => {
        const { v, began, lambda, odd } = pick(g)[c];
        const mark = odd ? "!" : v > 0 ? `${began ? "*" : ""}${lambda ? "L" : ""}` : "";
        return `<td class="${cls(g, i)}">${empty ? "" : lccFmt(v, digits[c])}${mark && `<sup>${mark}</sup>`}</td>`;
      }).join("")).join("");
    const rows = Array.from({ length: 12 }, (_, m) => {
      const current = year === now.getFullYear() && m === now.getMonth();
      const future = year === now.getFullYear() && m > now.getMonth();
      const name = new Date(year, m, 1).toLocaleString(LCC_LOCALE(), { month: "short" });
      return `<tr class="${current ? "cur" : ""}"><th scope="row">${name}</th>${this._tempCell(year, m + 1, future)}${cells((g) => g.months[m], future)}</tr>`;
    }).join("");
    const negative = this._oddNote("negative_note", year, Array.from({ length: 12 }, (_, m) => groups.flatMap((g) => Object.values(g.months[m]))));
    const shownCells = groups.flatMap((g) => [...g.months, g.sum].flatMap((row) => Object.values(row)));
    return `
        <div class="mgroups">${groups.map((g) => `<button class="${g.id === shown ? "on" : ""}" data-act="month-group" data-group="${g.id}">${L(g.id)}</button>`).join("")}</div>
        <div class="mscroll"><table>
          <thead>
            <tr><th rowspan="2">${L("month")}</th>${this._tempHead()}${groups.map((g) => `<th colspan="${g.cols.length}" class="gh ${cls(g, 0)}">${L(g.id)}</th>`).join("")}</tr>
            <tr>${groups.map((g) => g.cols.map((c, i) => `<th class="${cls(g, i)}">${head[c]}</th>`).join("")).join("")}</tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot><tr><th scope="row">${L("sum")}</th>${this._tempCell(year)}${cells((g) => g.sum)}</tr></tfoot>
        </table></div>
        <div class="hint">${L("months_note")}<br>${this._hasTemps() ? `${L("temp_note")}<br>` : ""}${negative && `${negative}<br>`}${this._monthSource(sfx, shownCells)}</div>`;
  }

  _tileHeizkurve() {
    const W = 340;
    const H = 232;
    const pad = { l: 30, r: 30, t: 10, b: 58 };
    const ok = ["curve_m22", "curve_0", "curve_p22"].every((k) => !Number.isNaN(this._n(k)));
    const soll = this._n("hc_soll");
    const ist = this._n("hc_vl");
    const calc = this._n("curve_calc");
    // Scale the y axis to the curve and the flow lines, in steps of 5 K. A flow
    // gone cold while the circuit stands (below 15 °C) does not stretch it.
    const pts = (ok ? [this._n("curve_m22"), this._n("curve_0"), this._n("curve_p22")] : [25, 35])
      .concat([soll, calc, ist >= 15 ? ist : NaN].filter((v) => !Number.isNaN(v)));
    const yMin = Math.min(15, Math.floor(Math.min(...pts) / 5) * 5);
    const yMax = Math.max(45, Math.ceil(Math.max(...pts) / 5) * 5);
    const X = (t) => pad.l + ((22 - t) / 44) * (W - pad.l - pad.r); // +22 on the left, -22 on the right, as on the Lambda
    const Y = (v) => pad.t + (1 - (lccClamp(v, yMin, yMax) - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
    const atW = this._atWfp();
    const atC = this._n("atcalc");
    const atI = this._n("at");
    const yBot = H - pad.b;
    const xL = pad.l;
    const xR = W - pad.r;
    const wfpOn = this._wfpOn();
    const wfpActive = wfpOn && !Number.isNaN(atW) && !Number.isNaN(atC) && Math.abs(atW - atC) >= 0.3;
    let grid = "";
    for (let v = yMin; v <= yMax; v += 5) grid += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${pad.l - 4}" y="${Y(v) + 3}" text-anchor="end" class="gt">${v}</text><text x="${W - pad.r + 4}" y="${Y(v) + 3}" class="gt">${v}</text>`;
    for (let t = 20; t >= -20; t -= 4) grid += `<line x1="${X(t)}" x2="${X(t)}" y1="${pad.t}" y2="${yBot}" class="gl dash"/><text x="${X(t)}" y="${yBot + 11}" text-anchor="middle" class="gt">${t}</text>`;
    const path = `M${X(22)},${Y(this._curve(22))} L${X(0)},${Y(this._curve(0))} L${X(-22)},${Y(this._curve(-22))}`;
    let marks = "";
    if (ok && !Number.isNaN(atC)) marks += `<line x1="${X(atC)}" x2="${X(atC)}" y1="${yBot}" y2="${Y(this._curve(atC))}" stroke="#3b82f6" stroke-width="3"/>`;
    if (ok && wfpActive) marks += `<line x1="${X(atW)}" x2="${X(atW)}" y1="${yBot}" y2="${Y(this._curve(atW))}" stroke="#22c55e" stroke-width="3"/><circle cx="${X(atW)}" cy="${Y(this._curve(atW))}" r="4" fill="#22c55e" class="pulse"/>`;
    // The measured outside temperature, for comparison with the averaged one.
    if (!Number.isNaN(atI) && atI >= -22 && atI <= 22) marks += `<line x1="${X(atI)}" x2="${X(atI)}" y1="${pad.t}" y2="${yBot}" style="stroke:${LCC_C_AT}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    // The flow lines across the plot: what the Lambda asks for, what flows.
    if (!Number.isNaN(soll)) marks += `<line x1="${xL}" x2="${xR}" y1="${Y(soll)}" y2="${Y(soll)}" stroke="${LCC_C_SOLL}" stroke-width="2" stroke-dasharray="6 4"/>`;
    if (!Number.isNaN(ist)) marks += `<line x1="${xL}" x2="${xR}" y1="${Y(ist)}" y2="${Y(ist)}" stroke="${LCC_C_IST}" stroke-width="1.5" opacity=".9"/>`;
    // What the integration calculates, where the averaged outside temperature meets it.
    if (!Number.isNaN(calc) && !Number.isNaN(atC)) marks += `<circle cx="${X(atC)}" cy="${Y(calc)}" r="4" fill="#fff" stroke="#3b82f6" stroke-width="2"/>`;
    const box = (t, key) => {
      const cx = X(t);
      const v = this._n(key);
      return `<g data-ent="${lccEsc(this._id(key))}"><path d="M${cx - 22},${yBot + 26} L${cx},${yBot + 18} L${cx + 22},${yBot + 26} Z" fill="#9ca3af"/>
        <rect x="${cx - 24}" y="${yBot + 26}" width="48" height="20" fill="#e5e7eb" stroke="#6b7280"/>
        <text x="${cx}" y="${yBot + 40}" text-anchor="middle" class="ptxt">${lccFmt(v, 1)}</text></g>`;
    };
    return `
    <div class="tile hk">
      <div class="th"><span>📈 ${L("curve_title")}${this._help("heizkurve")}</span><em>${L("set_flow")} ${lccFmt(soll, 1)}°</em></div>
      <svg class="curve2" viewBox="0 0 ${W} ${H}">
        <rect x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${yBot - pad.t}" class="plotbg"/>
        ${grid}
        ${ok ? `<path d="${path}" class="cvr"/>` : ""}
        ${marks}
        ${this._vlList(xR - 120, yBot - 66, soll, ist, calc)}
        ${box(20, "curve_p22")}${box(0, "curve_0")}${box(-20, "curve_m22")}
      </svg>
      <div class="legend"><span><i style="background:#ef4444"></i>${L("curve")}</span><span><i style="background:#3b82f6"></i>${L("at_calc")} ${lccFmt(atC, 1)}°</span><span><i style="background:${LCC_C_AT}"></i>${L("at_actual")} ${lccFmt(atI, 1)}°</span>${wfpOn ? `<span><i style="background:#22c55e"></i>${wfpActive ? `${L("wfp_at")} ${lccFmt(atW, 1)}°` : L("wfp_none")}</span>` : ""}</div>
      <div class="hkoff">${this._numCtl(`📈 ${L("curve_offset")}`, "offset", "K", 0.5)}</div>
    </div>`;
  }

  // The flow temperatures in the bottom right corner of the curve, where the
  // curve (high on the cold side) leaves room, in the colours of their
  // lines: what the integration calculates, the curve offset, what the Lambda
  // asks for, what flows, and how far the Lambda's setpoint is from the
  // calculated one (a gap hints at a curve copy that does not match). A value
  // that is missing reads "–" (#156).
  _vlList(x, y, soll, ist, calc) {
    const off = this._n("offset");
    const d = soll - calc;
    const sign = (v) => (v > 0 ? "+" : "");
    const rows = [
      ["curve_calc", L("vl_calc"), `${lccFmt(calc, 1)}°`, "var(--c-calc)"],
      ["offset", L("offset_short"), Number.isNaN(off) ? "–" : `${sign(off)}${lccFmt(off, 1)} K`, "var(--c-at)"],
      ["hc_soll", L("vl_set"), `${lccFmt(soll, 1)}°`, LCC_C_SOLL],
      ["hc_vl", L("vl_act"), `${lccFmt(ist, 1)}°`, LCC_C_IST],
      [null, L("vl_dev"), Number.isNaN(d) ? "–" : `${sign(d)}${lccFmt(d, 1)} K`, !Number.isNaN(d) && Math.abs(d) >= 1 ? "#fbbf24" : "#94a3b8"],
    ];
    const lh = 12;
    let out = `<rect x="${x - 2}" y="${y - 2}" width="118" height="${rows.length * lh + 4}" rx="4" class="vlbg"/>`;
    rows.forEach(([key, label, val, color], i) => {
      const ty = y + (i + 1) * lh - 3;
      const text = `<text x="${x + 2}" y="${ty}" class="vll" style="fill:${color}">${label}</text><text x="${x + 112}" y="${ty}" class="vll" text-anchor="end" style="fill:${color}" font-weight="700">${val}</text>`;
      out += key ? `<g data-ent="${lccEsc(this._id(key))}" style="cursor:pointer">${text}</g>` : text;
    });
    return out;
  }

  _copyHintHidden() {
    try {
      return localStorage.getItem(LCC_COPY_HINT_KEY) === "1";
    } catch (err) {
      return false;
    }
  }

  _tileSchaltpunkte() {
    const pvOn = this._pvSurplus() > 0;
    const blk = (...args) => this._spBlock(...args);
    const opMode = this._op().mode;
    const has = (k) => this._has(k);
    const missing = !["p_ww_ein", "p_buf_ein25", "p_hk_spr"].some(has);
    // Hot water
    const wwSet = this._wwBase();
    const wwPv = pvOn ? this._n("ww_pv_offset") || 0 : 0;
    const wwSoll = wwSet + wwPv;
    const wwEin = wwSoll + this._n("p_ww_ein");
    const wwAus = wwSoll + this._n("p_ww_aus");
    // Buffer
    const hcSoll = this._n("hc_soll");
    const bPv = pvOn ? this._n("buf_pv_offset") || 0 : 0;
    const bSoll = this._bufSoll(this._hcSollMax(), bPv);
    const h25 = this._n("p_buf_ein25");
    const h50 = this._n("p_buf_ein50");
    const bH = h25 + ((h50 - h25) * (lccClamp(bSoll, 25, 50) - 25)) / 25;
    const bEin = bSoll + bH;
    const bAus = bSoll + this._n("p_buf_aus");
    return `
    <div class="tile sp">
      <div class="th"><span>🎯 ${L("sp_title")}${this._help("schaltpunkte")}</span><em>${pvOn ? `☀️ ${L("pv_active")}` : L("without_pv")}</em></div>
      ${missing
        ? `<div class="hint" style="margin-bottom:8px">${L("sp_copy_hint")}</div>`
        : this._copyHintHidden()
          ? ""
          : `<div class="hint" style="margin-bottom:8px">${L("sp_copy_check")} <a class="hidelink" data-act="hide-copy">${L("hide")}</a></div>`}
      ${has("ww_top") ? blk(`🚿 ${L("hot_water")}`, this._n("ww_top"), L("top"), wwEin, wwAus, opMode === "ww", `${L("set")} ${lccFmt(wwSoll, 1)}°${wwPv ? ` (${L("incl_pv", lccFmt(wwPv, 1))})` : ""}`, "sp_ww",
        L("sp_info_ww", pvOn ? L("sp_info_ww_pv") : "", lccFmt(this._n("p_ww_ein"), 1), lccFmt(this._n("p_ww_aus"), 1))) : ""}
      ${has("buf_top") ? blk(`🧱 ${L("buffer")}`, this._n("buf_top"), L("top"), bEin, bAus, opMode === "heat", `${L("set")} ${lccFmt(bSoll, 1)}°`, "sp_buf",
        L("sp_info_buf", lccFmt(this._bufOff(), 1), pvOn ? L("sp_info_buf_pv") : "", lccFmt(h25, 1), lccFmt(h50, 1))) : ""}
      ${this._extraCircuits().length ? "" : this._spHc()}
    </div>`;
  }

  _spBlock(title, ist, istLbl, ein, aus, running, extra, infoKey, infoTxt) {
    const okv = [ein, aus].every((x) => !Number.isNaN(x));
    const lo = Math.min(ein, aus, Number.isNaN(ist) ? ein : ist) - 3;
    const hi = Math.max(ein, aus, Number.isNaN(ist) ? aus : ist) + 3;
    const P = (v) => lccClamp(((v - lo) / (hi - lo)) * 100, 0, 100);
    let status;
    if (!okv) status = L("no_data");
    else if (running) status = L("sp_running", lccFmt(aus, 1), lccFmt(Math.max(0, aus - ist), 1));
    else if (ist < ein) status = L("sp_met", lccFmt(ein - ist, 1));
    else status = L("sp_wait", lccFmt(ein, 1), lccFmt(ist - ein, 1));
    return `
    <div class="spblk ${running ? "run" : ""}">
      <div class="sph"><b>${title}</b>${this._info_(infoKey, infoTxt)}</div>
      <div class="spbar">
        ${okv ? `<i class="zone" style="left:${P(Math.min(ein, aus))}%;width:${Math.abs(P(aus) - P(ein))}%"></i>
        <i class="mk ein" style="left:${P(ein)}%"></i><i class="mk aus" style="left:${P(aus)}%"></i>` : ""}
        ${okv && !Number.isNaN(ist) ? `<i class="dot" style="left:${P(ist)}%"></i>` : ""}
      </div>
      <div class="spvals">${this._spLabels(ist, istLbl, ein, aus)}</div>
      <div class="spstat">${status}${extra ? ` · ${extra}` : ""}</div>
    </div>`;
  }

  // The labels under the bar, in the order of their values, so each one stands
  // on the same side as its marker: a current value below the start is the
  // leftmost label, not the middle one.
  _spLabels(ist, istLbl, ein, aus) {
    const labels = [
      [ein, `<span class="cblue">${L("start")} &lt; ${lccFmt(ein, 1)}°</span>`],
      [aus, `<span class="cred">${L("stop")} ≥ ${lccFmt(aus, 1)}°</span>`],
    ];
    if (!Number.isNaN(ist)) labels.push([ist, `<span>${istLbl} ${lccFmt(ist, 1)}°</span>`]);
    // A stable sort keeps start before stop when the values are equal.
    return labels
      .sort((a, b) => (Number.isNaN(a[0]) || Number.isNaN(b[0]) ? 0 : a[0] - b[0]))
      .map(([, html]) => html)
      .join("");
  }

  // Whether the circuit heats right now: its own state, as the tile reads it.
  _hcRunning() {
    return /^(heating|eco)$/i.test(String(this._t("hc_state")).trim());
  }

  // The heating circuit's switching point. Without a return sensor on the
  // circuit there is nothing to compare, so the block is left out. Whether the
  // Lambda switches on this circuit's return at all depends on the plant (not
  // with a mixer on a buffer), so the block says it is an estimate.
  _spHc() {
    const ist = this._n("hc_rl");
    if (Number.isNaN(ist)) return "";
    const hcSoll = this._n("hc_soll");
    const rlSoll = hcSoll - this._n("p_hk_spr");
    const hEin = rlSoll + this._n("p_hk_ein");
    const hAus = rlSoll + this._n("p_hk_aus");
    const grenze = this._n("p_hk_grenze");
    const atC = this._n("atcalc");
    return this._spBlock(`♨️ ${L("floor")} <small class="tag cp">${L("tag_estimate")}</small>`, ist, L("ret"), hEin, hAus, this._hcRunning(), `${L("rl_set")} ${lccFmt(rlSoll, 1)}° · ${L("heat_limit")} ${lccFmt(grenze, 1)}° ${atC < grenze ? "✓" : "✗"}`, "sp_hk",
      L("sp_info_hc", lccFmt(hcSoll, 1), lccFmt(this._n("p_hk_spr"), 1), lccFmt(this._n("p_hk_ein"), 1), lccFmt(this._n("p_hk_aus"), 1)));
  }

  _tileGrenzen() {
    const tagL = `<small class="tag lam">${L("tag_lambda")}</small>`;
    const tagC = `<small class="tag cp">${L("tag_copy")}</small>`;
    // With several circuits each one's limits are on its own tab.
    const oneCircuit = !this._extraCircuits().length;
    const rows = [
      this._numCtl(`🧱 ${L("buf_max")} ${tagL}`, "buf_max", "°", 1),
      oneCircuit ? this._numCtl(`♨️ ${L("hc_max")} ${tagC}`, "p_hk_max", "°", 0.5) : "",
      this._numCtl(`🚿 ${L("ww_max")} ${tagC}`, "p_ww_max", "°", 0.5),
      oneCircuit ? this._numCtl(`🌡️ ${L("heat_limit_at")} ${tagC}`, "p_hk_grenze", "°", 0.5) : "",
    ].join("");
    if (!rows) return "";
    return `
    <div class="tile grz">
      <div class="th"><span>ℹ️ ${L("limits")}${this._help("grenzwerte")}</span><em>${L("info")}</em></div>
      ${rows}
      <div class="hint">${this._info_("grz", L("limits_info"))} ${L("limits_hint")}</div>
    </div>`;
  }

  _render() {
    if (!this._hass || !this._config) return;
    const oldBox = this.shadowRoot.querySelector && this.shadowRoot.querySelector(".mbox");
    const keepScroll = oldBox ? oldBox.scrollTop : 0;
    const oldTable = oldBox && oldBox.querySelector(".mscroll");
    const keepLeft = oldTable ? oldTable.scrollLeft : 0;
    let html;
    try {
      html = `
      <ha-card>
        <div class="wrap">
          ${this._renderTop()}
          <div class="tiles">
            ${this._tileRuntime()}
            ${this._tileEnergy()}
            ${this._tileEff()}
            ${this._tileGrenzen()}
          </div>
          <div class="foot">${L("foot", LCC_VERSION)}</div>
        </div>
        ${this._popup === "settings" ? this._renderSettingsPopup() : this._popup === "months" ? this._renderMonthsPopup() : this._popup ? this._renderPopup() : ""}
      </ha-card>`;
    } catch (e) {
      html = `<ha-card><div style="padding:16px;color:#f87171">${L("error")}: ${lccEsc(e.message)}</div></ha-card>`;
      console.error(e);
    }
    this.shadowRoot.innerHTML = `<style>${LCC_CSS}</style>${html}`;
    if (keepScroll || keepLeft) {
      // The new ha-card lays out its content only after its first update, and
      // until then there is nothing to scroll.
      const card = this.shadowRoot.querySelector("ha-card");
      Promise.resolve(card && card.updateComplete).then(() => {
        const nb = this.shadowRoot.querySelector(".mbox");
        const nt = this.shadowRoot.querySelector(".mscroll");
        if (nb) nb.scrollTop = keepScroll;
        if (nt) nt.scrollLeft = keepLeft;
      });
    }
  }
}

const LCC_CSS = `
.srow{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0;font-size:13px}
.srow select,.panel select{background:#0d1629;color:var(--txt);border:1px solid #27406b;border-radius:8px;padding:6px;max-width:70%}
.hint{font-size:12px;color:var(--mut);margin-top:4px}
.chk{display:flex;gap:8px;align-items:center;margin-top:8px;font-size:13px}
:host{--bg1:#0b1324;--bg2:#0f1b33;--card:#111c31;--card2:#0d1629;--line:#1f2d47;--txt:#e2e8f0;--mut:#8aa0bf;--acc:#5eead4;--c-at:#cbd5e1;--c-calc:#fff;}
.plotbg{fill:#2b3138}.vlbg{fill:#0f172a;opacity:.8}
ha-card{background:radial-gradient(1200px 500px at 0% 0%,#13284a 0%,transparent 60%),linear-gradient(180deg,var(--bg1),var(--bg2));color:var(--txt);border-radius:22px;border:1px solid var(--line);overflow:hidden;font-family:inherit}
.wrap{padding:16px;display:flex;flex-direction:column;gap:14px}
.eyebrow{font-size:11px;letter-spacing:.18em;color:var(--mut);font-weight:600}
small{font-size:.6em;color:var(--mut);margin-left:2px;font-weight:500}
[data-ent],[data-act]{cursor:pointer}
/* Whatever can be clicked lifts a little under the mouse, and nothing else.
   A clickable inside a clickable (a stepper in a tile) moves with its tile;
   the popups' backdrop and box are click targets only to close or to stay. */
[data-ent],[data-act],.help{transition:transform .15s}
@media (hover:hover){
[data-ent]:hover,[data-act]:hover,.help:hover{transform:translateY(-2px)}
.modal:hover,[data-act=noop]:hover,[data-ent] [data-ent]:hover,[data-ent] [data-act]:hover{transform:none}
}
.hero{display:flex;align-items:stretch;gap:14px;padding:12px 14px;border-radius:18px;background:linear-gradient(135deg,color-mix(in srgb,var(--op) 18%,transparent),transparent 70%),var(--card2);border:1px solid color-mix(in srgb,var(--op) 35%,var(--line))}
.herol{display:flex;align-items:center;gap:14px;min-width:0}
.unit{width:100%;height:100%;display:block;filter:drop-shadow(0 4px 10px rgba(0,0,0,.5))}
.fan{transform-origin:58px 55px;animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.pulse{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:.55}50%{opacity:1}}
.spin-slow{animation:pulse 1.2s infinite}
.opline{font-size:28px;font-weight:800;display:flex;align-items:center;gap:10px;color:var(--op);text-shadow:0 0 18px color-mix(in srgb,var(--op) 50%,transparent)}
.dot{width:12px;height:12px;border-radius:50%;background:var(--op);box-shadow:0 0 12px var(--op);animation:pulse 1.6s infinite}
.since{color:var(--mut);font-size:13px;margin-top:2px}.raw{opacity:.6}
.badges{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.badge{font-size:12px;padding:4px 10px;border-radius:999px;background:#1a2640;border:1px solid var(--line);color:var(--mut)}
.badge.ok{color:#34d399;border-color:#065f46}.badge.bad{color:#fca5a5;border-color:#7f1d1d;background:#2a1215}.badge.warn{color:#fdba74;border-color:#7c2d12}
.heror{text-align:right;margin-left:auto}
.bigtemp{font-size:44px;font-weight:800;line-height:1}
.atsub{display:flex;flex-direction:column;font-size:12px;color:var(--mut);margin-top:4px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.kpi,.tcell{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:4px;transition:transform .15s}
.kpi span,.tcell span{font-size:12px;color:var(--mut)}
.kpi b,.tcell b{font-size:22px;font-weight:700}
.kpi em{font-style:normal}
.good{color:#34d399;text-shadow:0 0 10px rgba(52,211,153,.4)}
.hpv{font-style:normal}.hpv+.hpv{margin-left:6px}.mini+.mini{margin-top:2px}
.hpsw{display:inline-flex;margin-left:auto;margin-right:6px;border:1px solid var(--line);border-radius:999px;overflow:hidden;letter-spacing:0}
.hpsw i{font-style:normal;font-size:11px;padding:2px 8px;cursor:pointer;color:var(--mut)}.hpsw i.on{background:#475569;color:#f8fafc;font-weight:700}
.counters .dual2 b{display:inline}.dual2 .sep{margin:0 4px;opacity:.5}.counters .dual2 span{display:block}
.bd.dual .hpv:first-child small{display:none}
@media (max-width:480px){.bd.dual b{font-size:13px}.hpv+.hpv{margin-left:4px}}
.mini{height:5px;background:#1e293b;border-radius:4px;overflow:hidden}.mini i{display:block;height:100%;background:linear-gradient(90deg,#5eead4,#a78bfa);border-radius:4px;transition:width .6s}
.row2{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.panel{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px}
.ph{display:flex;justify-content:space-between;gap:8px;font-size:11px;letter-spacing:.14em;color:var(--mut);font-weight:700;margin-bottom:10px}
.ph span{letter-spacing:0;font-size:13px;color:var(--txt)}
.srcbar{display:flex;height:14px;border-radius:8px;overflow:hidden;background:#1e293b}
.srcbar i{display:block;height:100%;transition:width .6s}
.legend{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:var(--mut);margin-top:8px}
.legend i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px;vertical-align:middle}
.tbar{position:relative;height:24px;border-radius:8px;overflow:hidden;background:#1e293b}
.seg{position:absolute;top:0;bottom:0;opacity:.85;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#0b1220;overflow:hidden;white-space:nowrap}
.tleft{margin-top:8px;font-size:13px;font-weight:700}
.needle{position:absolute;top:-2px;bottom:-2px;width:3px;background:#fff;box-shadow:0 0 8px #fff;border-radius:2px}
.tticks{display:flex;justify-content:space-between;font-size:10px;color:var(--mut);margin-top:3px}
.today{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
.actions{display:flex;flex-wrap:wrap;gap:8px}
.act{flex:1 1 140px;display:flex;align-items:center;gap:8px;justify-content:center;padding:12px;border-radius:14px;border:1px solid #27406b;background:linear-gradient(180deg,#183057,#122444);color:var(--txt);font:inherit;font-weight:600;font-size:14px;cursor:pointer;position:relative}
.act span{font-size:18px}
.act em{font-style:normal;font-size:11px;color:#34d399;margin-left:4px}
.act.live{border-color:#10b981;box-shadow:0 0 14px rgba(16,185,129,.35)}
.act.ghost{background:transparent;border-style:dashed}
.flash{animation:flash .7s}
@keyframes flash{0%{box-shadow:0 0 0 0 rgba(94,234,212,.8)}100%{box-shadow:0 0 0 14px rgba(94,234,212,0)}}
.stepper{flex:1 1 200px;display:flex;align-items:center;gap:8px;justify-content:center;padding:8px 12px;border-radius:14px;border:1px solid var(--line);background:var(--card2)}
.stepper .slabel{font-size:13px;color:var(--mut);margin-right:auto}
.stepper button{width:36px;height:36px;border-radius:50%;border:1px solid #27406b;background:#183057;color:var(--txt);font-size:20px;cursor:pointer}
.stepper b{font-size:22px;min-width:64px;text-align:center}
.counters{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.counters div{background:var(--card2);border-radius:12px;padding:8px;text-align:center;border:1px solid var(--line)}
.counters b{display:block;font-size:20px;color:#5eead4}
.counters span{font-size:11px;color:var(--mut)}
.autos{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.autos.small{margin-top:8px}
.auto{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:12px;background:var(--card2);border:1px solid var(--line);opacity:.7;transition:all .2s}
.auto.on{opacity:1;border-color:#155e75;background:linear-gradient(90deg,rgba(20,184,166,.12),transparent)}
.aname{display:flex;align-items:center;gap:8px;min-width:0}
.aname b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aname em{font-style:normal;font-size:11px;color:var(--mut)}
.emo{font-size:18px}
.sw{width:40px;height:22px;border-radius:12px;background:#334155;position:relative;flex:none;transition:background .2s}
.sw i{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#cbd5e1;transition:left .2s}
.auto.on .sw{background:#14b8a6}.auto.on .sw i{left:21px;background:#fff}
.morebtn{margin-top:10px;font-size:12px;color:var(--mut);text-align:center;padding:6px;border-radius:10px;border:1px dashed var(--line)}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.tile{background:linear-gradient(180deg,#122039,#0d172b);border:1px solid var(--line);border-radius:18px;padding:14px;transition:transform .15s;min-width:0}
.tile.wide{grid-column:span 2}
@media (max-width:700px){.tile.wide{grid-column:span 1}}
.th{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:.14em;font-weight:700;color:var(--mut);margin-bottom:10px}
.help{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;margin-left:7px;border-radius:50%;border:1px solid currentColor;font-size:11px;font-weight:700;letter-spacing:0;line-height:1;color:var(--mut);text-decoration:none;vertical-align:middle;opacity:.8;cursor:pointer}
.help:hover{opacity:1;color:#5eead4}
.cfoot .help{color:#cbd5e1}
.hhead .help{align-self:center;margin-left:0}
.ph b{font-weight:inherit}
.th em{font-style:normal;letter-spacing:0;font-size:12px;padding:3px 10px;border-radius:999px;background:#1a2640;color:var(--mut)}
.th em.hot{background:rgba(251,146,60,.15);color:#fdba74;box-shadow:0 0 10px rgba(251,146,60,.25)}
.tankwrap{display:flex;gap:10px;align-items:center}
.tank{width:110px;height:190px;flex:none}
.wave{animation:wave 3s ease-in-out infinite}
@keyframes wave{0%,100%{transform:translateX(0)}50%{transform:translateX(-9px)}}
.bubble{animation:bubble 3s linear infinite}
@keyframes bubble{0%{transform:translateY(0);opacity:0}20%{opacity:.4}100%{transform:translateY(-140px);opacity:0}}
.tanklabels{display:flex;flex-direction:column;gap:6px;flex:1}
.tl{display:flex;justify-content:space-between;align-items:baseline;padding:6px 10px;border-radius:10px;background:var(--card2);border:1px solid var(--line)}
.tl span{font-size:12px;color:var(--mut)}.tl b{font-size:18px}
.fun{margin-top:10px;font-size:13px;line-height:1.5}
.ducks{font-size:18px;letter-spacing:2px;line-height:1.3}
.hint{font-size:11px;color:var(--mut)}
.vll{font-size:9px}
.hidelink{color:#5eead4;cursor:pointer;text-decoration:underline;white-space:nowrap}
.curve{width:100%;height:auto}
.gl{stroke:#1e2d47;stroke-width:1}.gt{fill:#64748b;font-size:10px}
.cv{fill:none;stroke:#38bdf8;stroke-width:3;filter:drop-shadow(0 0 4px #38bdf8)}
.cvo{fill:none;stroke:#a78bfa;stroke-width:2;stroke-dasharray:6 4}
.grid4{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:10px}
.grid4 div{background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:7px 10px;display:flex;flex-direction:column}
.grid4 span{font-size:11px;color:var(--mut)}.grid4 b{font-size:17px}
.cold{color:#60a5fa}.warm{color:#fb923c}
.gauge{width:100%;max-width:300px;display:block;margin:0 auto}
.gval{fill:#f8fafc;font-size:22px;font-weight:800}
.needleg{transition:all .8s}
.rt{display:flex;gap:12px;align-items:center}
.donut{width:120px;height:120px;flex:none}
.dv{fill:#f8fafc;font-size:13px;font-weight:700}.dl{fill:#64748b;font-size:8px}
.rtl{flex:1;display:flex;flex-direction:column;gap:5px}
.rtl div{display:flex;align-items:center;gap:6px;font-size:13px}
.rtl i{width:10px;height:10px;border-radius:3px}.rtl span{flex:1;color:var(--mut)}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.chips span{font-size:12px;padding:4px 10px;border-radius:999px;background:var(--card2);border:1px solid var(--line)}
.ebar{margin-bottom:10px}
.eh{display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px}.eh span{color:#34d399;font-weight:700}
.eline{display:grid;grid-template-columns:48px 1fr 80px;gap:8px;align-items:center;font-size:12px;margin:3px 0}
.eline em{font-style:normal;color:var(--mut)}
.eline div{height:9px;background:#1e293b;border-radius:5px;overflow:hidden}.eline div i{display:block;height:100%;border-radius:5px}
.eline b{text-align:right;font-weight:600}
.rings{display:flex;justify-content:space-around;gap:6px}
.ring{position:relative;width:96px;height:96px}
.ring svg{width:100%;height:100%}
.ringtxt{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.ringtxt b{font-size:18px}.ringtxt span{font-size:10px;color:var(--mut)}.ringtxt em{font-size:9px}
.tblwrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:13px}
th{font-size:11px;color:var(--mut);text-align:right;font-weight:600;padding:4px 6px}
th:first-child,td:first-child{text-align:left}
td{text-align:right;padding:7px 6px;border-top:1px solid var(--line)}
td.dim{color:var(--mut)}td.red{color:#fca5a5}
.abar{position:relative;height:18px;background:#1e293b;border-radius:6px;overflow:hidden;min-width:90px}
.abar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#10b981,#5eead4)}
.abar span{position:relative;font-size:11px;font-weight:700;padding-right:6px;line-height:18px}
.foot{text-align:center;font-size:11px;color:#475569}
.atrow .wfp{border-color:#3b82f6;background:rgba(59,130,246,.12)}
.atrow .wfp b{color:#93c5fd}
.sync{font-style:normal;color:#fbbf24;display:inline-block;animation:spin 1.2s linear infinite}
.curverow{grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}
.curve2{width:100%;height:auto;display:block;border-radius:8px}
.gl.dash{stroke-dasharray:2 3}
.cvw{fill:none;stroke:#f8fafc;stroke-width:1.5;opacity:.7}
.cvr{fill:none;stroke:#ef4444;stroke-width:3}
.ptxt{fill:#111827;font-size:12px;font-weight:700}
.hkoff .cstep{border:1px solid var(--line);border-radius:10px;margin-top:8px}
.cvg{fill:none;stroke:#22c55e;stroke-width:3;filter:drop-shadow(0 0 4px rgba(34,197,94,.7))}
.grz .cstep{border:1px solid var(--line);border-radius:10px;margin-bottom:6px}
.tag{font-size:9px;padding:1px 6px;border-radius:999px;margin-left:4px;vertical-align:middle}
.tag.lam{background:#14532d;color:#86efac}.tag.cp{background:#1e293b;color:#94a3b8}
.agrp{border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}
.agrp.alt{border-style:dashed}
.agh{display:flex;align-items:center;gap:10px;padding:10px 12px;cursor:pointer}
.agh>span:first-child{font-size:20px}
.agh div{flex:1}.agh b{display:block;font-size:14px}.agh em{font-style:normal;font-size:11px;color:var(--mut)}
.agh i{font-style:normal;font-size:11px;color:var(--mut)}
.chev{color:var(--mut);font-size:12px}
.agb{padding:0 10px 10px;display:flex;flex-direction:column;gap:6px}
.arow{border:1px solid var(--line);border-radius:12px;background:var(--card2);padding:6px 8px;opacity:.75}
.arow.on{opacity:1;border-color:#155e75}
.arow1{display:flex;align-items:center;gap:8px}
.arow1 .aname{flex:1;min-width:0;display:block}
.arow1 .aname b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.arow1 .aname em{font-style:normal;font-size:11px;color:var(--mut)}
.arow.on .sw{background:#14b8a6}.arow.on .sw i{left:21px;background:#fff}
.aext{margin-top:6px}
.counters.c3{grid-template-columns:repeat(3,1fr)}
.act.wide{flex:none;width:100%}
.agrp.unter{border-style:dashed}
.agrp.unter .agrp{background:var(--card2)}
.aext .cstep{border:1px solid var(--line);border-radius:10px;margin-bottom:4px}
.hkpts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.hkpts .cstep{border:1px solid var(--line);border-radius:10px;padding:5px 6px;gap:4px;flex-wrap:wrap;justify-content:center}
.hkpts .cstep span{margin:0;width:100%;text-align:center}
.hkpts .cstep b{min-width:40px;font-size:15px}
.hkpts .cstep button{width:26px;height:26px;font-size:15px}
.ibtn{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;border:1.5px solid #64748b;color:#94a3b8;font:italic 700 11px Georgia,serif;cursor:pointer;margin:0 4px;vertical-align:middle}
.ibtn.on{border-color:#5eead4;color:#5eead4}
.itxt{margin:6px 0;padding:8px 10px;border-radius:10px;background:#0b1220;border:1px solid #155e75;font-size:12px;line-height:1.45;color:#cbd5e1;font-style:normal}
.spblk{padding:8px 10px;border-radius:12px;background:var(--card2);border:1px solid var(--line);margin-bottom:8px}
.spblk.run{border-color:#10b981}
.sph{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;font-size:13px;margin-bottom:6px}
.sph .itxt{width:100%}
.spbar{position:relative;height:10px;border-radius:6px;background:#1e293b;margin:8px 0 6px}
.spbar .zone{position:absolute;top:0;bottom:0;background:linear-gradient(90deg,rgba(59,130,246,.35),rgba(239,68,68,.35))}
.spbar .mk{position:absolute;top:-3px;bottom:-3px;width:3px;border-radius:2px;transform:translateX(-50%)}
.spbar .mk.ein{background:#3b82f6}.spbar .mk.aus{background:#ef4444}
.spbar .dot{position:absolute;top:50%;width:14px;height:14px;border-radius:50%;background:#f8fafc;border:3px solid #0b1220;transform:translate(-50%,-50%);box-shadow:0 0 8px #fff}
.spvals{display:flex;justify-content:space-between;font-size:12px}
.cblue{color:#60a5fa}.cred{color:#f87171}
.spstat{font-size:11px;color:var(--mut);margin-top:3px}
.unitbox{flex:none;aspect-ratio:138/200}
.atrow{display:flex;gap:5px;margin-left:auto;align-self:center}
.atrow div{text-align:center;padding:1px 8px;border-radius:10px;background:rgba(13,22,41,.8);border:1px solid var(--line);white-space:nowrap;line-height:1.15}
.atrow span{display:block;font-size:10px;color:var(--mut)}.atrow b{font-size:15px}
.hhead{margin-bottom:4px;row-gap:4px}
.bgrid>.bd:nth-child(-n+4){grid-column:1}.bgrid>.bd:nth-child(n+5):nth-child(-n+8){grid-column:2}.bgrid>.bd:nth-child(n+9){grid-column:3}
.bgrid>.bd.row5{grid-row:5;grid-column:3}
.bgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.bcol{display:flex;flex-direction:column;gap:6px;min-width:0}
.bd.glow{border-color:#facc15;background:rgba(250,204,21,.12);box-shadow:0 0 14px rgba(250,204,21,.45)}
.bd.glow b{color:#fde047;text-shadow:0 0 10px rgba(250,204,21,.6)}
.bd .sub.on{color:#fde047}
.bgrid{grid-template-rows:repeat(4,auto);grid-auto-flow:column;row-gap:5px}
.bgrid>.bd{justify-content:center;min-width:0;overflow:hidden}
.bgrid>.bd b{line-height:1.25;white-space:nowrap}
.bgrid>.bd span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pvi{font-style:normal;font-size:1em;line-height:1;display:inline-block;vertical-align:-1px}
.leftcol{flex:none;width:124px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:8px}
.leftcol .unitbox{width:100%}
.pvbadge{width:100%;display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:12px;background:rgba(13,22,41,.8);border:1px solid var(--line)}
.pvbadge i{font-style:normal;font-size:22px;display:inline-block}
.pvbadge span{display:block;font-size:10px;color:var(--mut)}.pvbadge b{font-size:16px}
.pvbadge.on{border-color:#facc15;background:linear-gradient(135deg,rgba(250,204,21,.22),rgba(13,22,41,.8));box-shadow:0 0 14px rgba(250,204,21,.35)}
.pvbadge.on b{color:#fde047}
.spin8{animation:spin 8s linear infinite}
.batt{width:100%;text-align:center}
.batt svg{width:100%;height:auto;display:block}
.batt span{font-size:11px;color:var(--mut)}
.batt.charge span{color:#4ade80}.batt.discharge span{color:#fbbf24}
.btxt{fill:#f8fafc;font-size:14px;font-weight:800;paint-order:stroke;stroke:#0b1220;stroke-width:3px}
.pvi.sun{animation:spin 8s linear infinite;filter:drop-shadow(0 0 10px rgba(250,204,21,.8))}
.pvi.cloud{animation:drift 6s ease-in-out infinite;opacity:.85}
.pvi.moon{filter:drop-shadow(0 0 8px rgba(191,219,254,.6));animation:pulse 4s ease-in-out infinite}
.srays{stroke:#facc15;stroke-width:2.4;stroke-linecap:round;fill:none}
.srays.spin{animation:spin 24s linear infinite;transform-box:view-box;transform-origin:62px 26px}
.score{filter:drop-shadow(0 0 6px rgba(250,204,21,.9))}
.sbeam{stroke:#fde047;stroke-width:1.6;stroke-linecap:round;stroke-dasharray:3 5;fill:none;opacity:.85;animation:sbeam 1.2s linear infinite}
@keyframes sbeam{to{stroke-dashoffset:-8}}
.smoon{filter:drop-shadow(0 0 6px rgba(191,219,254,.7))}
.sstars circle{fill:#e0e7ff;animation:pulse 3s ease-in-out infinite}
.sstars circle:nth-child(2){animation-delay:1s}
.sstars circle:nth-child(3){animation-delay:2s}
.scol.night{opacity:.6}
@keyframes drift{0%,100%{transform:translateX(-4px)}50%{transform:translateX(4px)}}
.bd.night{}
.vlred{color:#f87171}
.hhead .badge{align-self:center}
.herotxt{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center}
.hhead{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.hhead .opline{font-size:24px}
.hhead .opline.op2{font-size:16px;gap:7px}.opline.op2 .dot{width:9px;height:9px}
.hpno{font-style:normal;font-size:.5em;font-weight:700;color:inherit;opacity:.75;margin:0 2px 0 0;letter-spacing:.05em}
.plbl{fill:#cbd5e1;font-size:9px;font-weight:700}
.ztxt{fill:#94a3b8;font-size:10px;font-weight:700}
.ztxt.run{fill:#34d399}.ztxt.pause{fill:#fbbf24}
.bdata{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:6px;margin-top:8px}
.bd{background:rgba(13,22,41,.8);border:1px solid var(--line);border-radius:10px;padding:5px 9px;display:flex;flex-direction:column;gap:2px}
.bd span{font-size:11px;color:var(--mut)}.bd b{font-size:17px;font-weight:700;white-space:nowrap}.bd b em{font-style:normal}
.bd .sub{font-style:normal;font-size:10px;color:var(--mut)}
.ctrls{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
.ctrl{background:#1a222d;border:1px solid #2a3a50;border-radius:12px;overflow:hidden;transition:transform .15s;display:flex;flex-direction:column}
.cimg{flex:1;display:flex;align-items:center;background:#242b34}
.cimg svg{flex:1}
.cstep{display:flex;align-items:center;gap:8px;padding:6px 10px;background:#232b36;border-top:1px solid #2a3a50}
.cstep span{font-size:12px;color:var(--mut);margin-right:auto}
.cstep button{width:30px;height:30px;border-radius:50%;border:1px solid #27406b;background:#183057;color:var(--txt);font-size:18px;cursor:pointer}
.wwact{display:grid;gap:6px;padding:6px 10px;background:#232b36;border-bottom:1px solid #2a3a50}
.wwbtns{display:flex;flex-wrap:wrap;gap:6px}
.wwbtn{flex:1 1 auto;padding:7px 10px;border-radius:10px;border:1px solid #27406b;background:#183057;color:var(--txt);font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.cstep b{font-size:17px;min-width:50px;text-align:center}
.cbar{display:flex;justify-content:space-between;align-items:center;padding:5px 8px;background:linear-gradient(180deg,#2f7196,#1d4f6e)}
.cval{font-size:13px;font-weight:700;padding:1px 8px;border:1px solid #cbd5e1;border-radius:3px;background:#0f2233}
.cstate{font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,.6);color:#cbd5e1}
.cstate.on{background:#14532d;color:#86efac}
.ctrl svg{display:block;width:100%;height:auto;max-height:190px;background:#242b34}
.cfoot{text-align:center;font-size:13px;padding:6px;background:#2b3440;color:#e5e7eb}
.vbox{fill:#2f3640;stroke:#9ca3af;stroke-width:1}
.vtxt{fill:#f1f5f9;font-size:14px;font-weight:700;font-family:ui-monospace,Menlo,Consolas,monospace}
.pr{fill:none;stroke:#ef4444;stroke-width:3}.pb{fill:none;stroke:#3b82f6;stroke-width:3}
.modal{position:fixed;inset:0;z-index:999;background:rgba(2,6,15,.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;cursor:default}
.mbox{width:min(900px,100%);max-height:88vh;overflow:auto;background:linear-gradient(180deg,#0f1b33,#0b1324);border:1px solid var(--line);border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:12px;cursor:default}
.mbox.months{width:min(1240px,100%)}
.ybar{display:flex;align-items:center;gap:10px;font-size:16px}
.ystep{width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:var(--card2);color:var(--txt);font:inherit;font-size:20px;line-height:1}
.ystep:disabled{opacity:.35}
.ybtns{margin-left:auto;display:flex;gap:8px}
.ybtns button:disabled{opacity:.5;cursor:default}
.csv{border:1px solid var(--line);border-radius:999px;background:var(--card2);color:var(--txt);font:inherit;font-size:13px;padding:8px 14px}
.tabs,.mgroups{display:flex;gap:6px;flex-wrap:wrap}
.mgroups{display:none}
.tabs button,.mgroups button{border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--mut);font:inherit;font-size:13px;padding:8px 12px}
.ovs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:12px}
.ov{padding:10px 12px}
.ov table{font-variant-numeric:tabular-nums;table-layout:fixed}
.ov th,.ov td{border:none;padding:4px 3px;white-space:nowrap}
.ov td:first-child,.ov tbody th{width:17%}
.ovt{font-size:14px}
.ovt i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:6px}
.ov td>span{display:inline-block}
.ov .r-cop td{font-weight:700}
.tabs button.on,.mgroups button.on{background:#475569;color:#f8fafc;font-weight:700}
.mscroll{overflow-x:auto;flex:none;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.mscroll table{border-collapse:separate;border-spacing:0;width:100%;font-size:12.5px;font-variant-numeric:tabular-nums}
.mscroll th,.mscroll td{font-size:inherit;border-top:none;padding:6px 7px;text-align:right;white-space:nowrap;border-bottom:1px solid var(--line)}
.mscroll thead th{color:var(--mut);font-weight:600}
.mscroll th.gh{text-align:center;color:var(--txt);font-weight:700}
.mscroll td{position:relative}
.mscroll .gs{border-left:1px solid var(--line)}
.mscroll tr>th:first-child[scope],.mscroll th[rowspan]:first-child{position:sticky;left:0;z-index:1;background:var(--card);text-align:left;font-weight:600}
.mscroll tr.cur th,.mscroll tr.cur td{color:var(--acc)}
.mscroll tfoot th,.mscroll tfoot td{font-weight:700;border-bottom:none;border-top:1px solid var(--mut)}
.mscroll.house thead th{white-space:normal;vertical-align:bottom}
.mscroll small{display:block;color:var(--mut);font-size:.82em;font-weight:400}
.mscroll sup,.ov sup{color:var(--mut);line-height:0;position:absolute}
@media (max-width:700px){.mgroups{display:flex}.mscroll .off{display:none}.mscroll table{font-size:14px}
.mscroll.house table{font-size:13px}.mscroll.house th,.mscroll.house td{padding:6px 4px}.mscroll.house thead th{font-size:11px}.mscroll.house .at small{display:none}.mscroll.house thead .at small{display:block}}
.mhead{display:flex;justify-content:space-between;align-items:center;font-size:16px}
.mx{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#1a2640;border:1px solid var(--line);cursor:pointer}
@media (max-width:480px){.leftcol{width:78px}.pvbadge{flex-direction:column;gap:2px;padding:4px;text-align:center}.pvbadge b{font-size:13px}.bd b{font-size:15px}.bd span{font-size:10px}.hhead .opline{font-size:19px}.atrow b{font-size:14px}.atrow div{padding:1px 6px}.hhead{margin-bottom:3px}.bgrid{gap:4px;grid-template-rows:repeat(4,auto)}.hero{gap:8px;padding:10px}.counters{grid-template-columns:repeat(2,1fr)}.bd{padding:4px 7px}}
/* Light: the same layout on Home Assistant's light look. Dark is the base above. */
:host([light]){--bg1:#f8fafc;--bg2:#eef2f7;--card:#ffffff;--card2:#f1f5f9;--line:#d5dde8;--txt:#0f172a;--mut:#5b6b82;--acc:#0d9488;--c-at:#64748b;--c-calc:#0f172a}
:host([light]) ha-card{background:linear-gradient(180deg,var(--bg1),var(--bg2))}
:host([light]) .srow select,:host([light]) .panel select{background:#fff;border-color:#cbd5e1}
:host([light]) .badge,:host([light]) .th em,:host([light]) .mx{background:#eef2f7}
:host([light]) .mini,:host([light]) .srcbar,:host([light]) .tbar,:host([light]) .eline div,:host([light]) .abar,:host([light]) .spbar{background:#e2e8f0}
:host([light]) .act{background:linear-gradient(180deg,#eaf1fb,#dbe7f7);border-color:#b6c8e3}
:host([light]) .stepper button,:host([light]) .cstep button{background:#dbe7f7;border-color:#b6c8e3}
:host([light]) .counters b,:host([light]) .hidelink{color:#0d9488}
:host([light]) .tile{background:linear-gradient(180deg,#ffffff,#f4f7fb)}
:host([light]) .gl{stroke:#d5dde8}
:host([light]) .gval,:host([light]) .dv{fill:#0f172a}
:host([light]) .itxt{background:#f1f5f9;color:#334155}
:host([light]) .atrow div,:host([light]) .bd,:host([light]) .pvbadge{background:rgba(255,255,255,.85)}
:host([light]) .pvbadge.on{background:linear-gradient(135deg,rgba(250,204,21,.25),rgba(255,255,255,.9))}
:host([light]) .bd.glow b,:host([light]) .pvbadge.on b,:host([light]) .bd .sub.on{color:#a16207}
:host([light]) .btxt{fill:#0f172a;stroke:#fff}
:host([light]) .ctrl{background:#fff;border-color:#d5dde8}
:host([light]) .cbar{background:linear-gradient(180deg,#dbeafe,#bfdbfe)}
:host([light]) .cval{background:#fff;color:#0f172a;border-color:#94a3b8}
:host([light]) .cstate{background:#e2e8f0;color:#334155}
:host([light]) .cstate.on{background:#dcfce7;color:#166534}
:host([light]) .cimg,:host([light]) .ctrl svg{background:#eef2f7}
:host([light]) .smb{fill:#94a3b8}
:host([light]) .sstars circle{fill:#94a3b8}
:host([light]) .sbeam{stroke:#eab308}
:host([light]) .cstep{background:#f8fafc;border-top-color:#d5dde8}
:host([light]) .wwact{background:#f8fafc;border-bottom-color:#d5dde8}
:host([light]) .wwbtn{background:#dbe7f7;border-color:#b6c8e3}
:host([light]) .cfoot{background:#e8edf3;color:#1e293b}
:host([light]) .cfoot .help{color:#475569}
:host([light]) .vbox{fill:#fff;stroke:#94a3b8}
:host([light]) .vtxt{fill:#0f172a}
:host([light]) .plbl{fill:#475569}
:host([light]) .modal{background:rgba(15,23,42,.35)}
:host([light]) .mbox{background:linear-gradient(180deg,#ffffff,#f4f7fb)}
:host([light]) .foot{color:#94a3b8}
:host([light]) .tag.cp{background:#e2e8f0;color:#475569}
:host([light]) .tag.lam{background:#dcfce7;color:#166534}
:host([light]) .needle{background:#0f172a;box-shadow:none}
:host([light]) .sw{background:#cbd5e1}
:host([light]) .plotbg{fill:#f1f5f9}
:host([light]) .vlbg{fill:#ffffff;opacity:.9}
:host([light]) .good,:host([light]) .opline{text-shadow:none}
:host([light]) .atrow .wfp b{color:#1d4ed8}
:host([light]) .ztxt{fill:#475569}
`;

// Home Assistant loads this file before its own code. In browsers without
// scoped custom element registries (Firefox) it then replaces
// window.customElements with a polyfill that does not know elements defined
// before, and the card shows "Custom element doesn't exist". So define it again
// in whatever registry is current, until Home Assistant itself is up.
function lccDefine(name, cls) {
  const define = () => {
    const reg = window.customElements;
    if (!reg.get(name)) reg.define(name, cls);
  };
  define();
  let tries = 0;
  const timer = setInterval(() => {
    try {
      define();
    } catch (err) {
      console.warn(`${name}: define failed`, err);
    }
    if (window.customElements.get("home-assistant") || ++tries > 300) clearInterval(timer);
  }, 100);
}

// One heating circuit on its own: its tile, its heating curve, its switching
// point and its limits, for installations with more than one circuit. The
// integration writes its entities into the config; added by hand, the card finds
// them itself for `circuit: <n>`.
class LambdaHeatingCircuitCard extends LambdaCockpitCard {
  static getStubConfig() {
    return { circuit: 2 };
  }

  getCardSize() {
    return 8;
  }

  _render() {
    if (!this._hass || !this._config) return;
    const circuit = parseInt(this._config.circuit, 10) || 1;
    let html;
    try {
      const tagC = `<small class="tag cp">${L("tag_copy")}</small>`;
      const sp = this._spHc();
      const limits = [
        this._numCtl(`♨️ ${L("hc_max")} ${tagC}`, "p_hk_max", "°", 0.5),
        this._numCtl(`🌡️ ${L("heat_limit_at")} ${tagC}`, "p_hk_grenze", "°", 0.5),
      ].join("");
      html = `
      <ha-card>
        <div class="wrap">
          <div class="th"><span>♨️ ${L("hc_card", circuit)}${this._help("karte-lambda-heizkreis")}</span></div>
          <div class="row2 curverow">
            <div class="ctrls">${this._hcTile()}</div>
            ${this._tileHeizkurve()}
          </div>
          ${sp || limits ? `
          <div class="tile sp">
            <div class="th"><span>🎯 ${L("sp_title")}${this._help("schaltpunkte")}</span></div>
            ${this._has("p_hk_spr") ? "" : `<div class="hint" style="margin-bottom:8px">${L("sp_copy_hint")}</div>`}
            ${sp}
            ${limits}
          </div>` : ""}
        </div>
      </ha-card>`;
    } catch (e) {
      html = `<ha-card><div style="padding:16px;color:#f87171">${L("error")}: ${lccEsc(e.message)}</div></ha-card>`;
      console.error(e);
    }
    this.shadowRoot.innerHTML = `<style>${LCC_CSS}</style>${html}`;
  }
}

lccDefine("lambda-cockpit-card", LambdaCockpitCard);
lccDefine("lambda-heating-circuit-card", LambdaHeatingCircuitCard);
window.customCards = window.customCards || [];
if (!window.customCards.find((c) => c.type === "lambda-heating-circuit-card")) {
  window.customCards.push({
    type: "lambda-heating-circuit-card",
    name: "Lambda Heizkreis",
    description: "One heating circuit of a Lambda heat pump (lambda_heat_pumps integration)",
  });
}
if (!window.customCards.find((c) => c.type === "lambda-cockpit-card")) {
  window.customCards.push({
    type: "lambda-cockpit-card",
    name: "Lambda Cockpit",
    description: "Overview of a Lambda heat pump (lambda_heat_pumps integration)",
  });
}
console.info(`%c LAMBDA-COCKPIT %c v${LCC_VERSION} `, "background:#14b8a6;color:#fff;border-radius:3px 0 0 3px", "background:#0f172a;color:#5eead4;border-radius:0 3px 3px 0");
