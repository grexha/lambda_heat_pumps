---
title: "Lambda Cockpit (technisch)"
---

# Lambda Cockpit (technisch)

*Zuletzt geändert am 01.01.2027*

Diese Seite beschreibt, wie das Dashboard „Lambda Cockpit“ aufgebaut ist: wer was schreibt, wie die Karte ihre Entitäten findet und wie die Grafik der Wärmepumpe entsteht. Was das Cockpit Anwendern zeigt, steht unter [Lambda Cockpit](../Anwender/lambda-cockpit.md) und [die Kacheln](../Anwender/lambda-cockpit-kacheln.md).

## Bausteine

| Datei | Aufgabe |
|---|---|
| `dashboard.py` | Liefert die Karten aus, schreibt das Dashboard, ordnet jedem Slot der Karte eine Entität zu |
| `cockpit_settings.py` | Speichert die Einstellungen aus dem Tab „Einstellungen“ in Home Assistant (Websocket `lambda_heat_pumps/cockpit_settings` und `…/set`) |
| `frontend/lambda-cockpit-card.js` | Die Karten `custom:lambda-cockpit-card` und `custom:lambda-heating-circuit-card` (abgeleitet von der Cockpit-Karte) |
| `frontend/lambda-entities-card.js` | Die Karte `custom:lambda-entities-card` (Reiter „Alle Lambda-Entitäten“) |
| `frontend/lambda-unit.webp` | Foto der Wärmepumpe für die Grafik oben links, freigestellt, 286 × 520 px |

Die Karten sind reine Web-Components ohne Build-Schritt und ohne Abhängigkeiten.

## Auslieferung

`async_register_frontend` registriert den Ordner `frontend/` einmal je Home-Assistant-Lauf als statischen Pfad `/lambda_heat_pumps/frontend` und lädt beide Karten über `add_extra_js_url` in jeden Browser. Die Adresse trägt `?v=<Version>-<Hash>`, der Hash ist ein Fingerabdruck des Karteninhalts. Ein Browser lädt die Karte damit nach jeder Änderung neu, auch ohne neue Versionsnummer.

Das Foto lädt die Karte selbst über `LCC_UNIT_IMG` mit `?v=<LCC_VERSION>`.

## Dashboard schreiben

Mit der Option „Lambda Cockpit“ schreibt `build_dashboard` die Konfiguration nach `.storage/lovelace.lambda_cockpit` und trägt das Dashboard in die Dashboard-Liste ein. Danach ist ein Neustart nötig, die Integration meldet ihn als Reparatur.

Ob schon geschrieben wurde, steht je Config-Entry im Store `lambda_heat_pumps.dashboard` (`DASHBOARD_LAYOUT_VERSION` in `const.py`). Ein vorhandenes Dashboard derselben Version bleibt unangetastet. Neu geschrieben wird nur:

- nach einem Update, das `DASHBOARD_LAYOUT_VERSION` erhöht,
- beim Aus- und Einschalten der Option,
- mit der Aktion `lambda_heat_pumps.generate_dashboard`,
- über die Reparatur „Weitere Heizkreise zum Lambda Cockpit hinzufügen“.

Die Konfiguration der Cockpit-Karte:

| Schlüssel | Inhalt |
|---|---|
| `entities` | Slot → Entity-ID (siehe unten) |
| `features` | `room_thermostat`, `pv_surplus`: welche Funktionen der Integration eingeschaltet sind |
| `heating_circuits` | nur bei mehreren Heizkreisen: `circuit` und `entities` je weiterem Heizkreis |
| `details_path` | Pfad zum Reiter mit allen Entitäten |
| `config_entry` | Entry-ID der Anlage |

Von Hand eintragbar sind außerdem `tariffs`, `heating_type` und die Slots, die nicht zur Integration gehören (PV, Batterie, Stromquelle).

## Slots und Entitäten

Die Karte liest jeden Wert über einen **Slot** (`LCC_SLOTS`, z. B. `vl`, `rating`, `ww_top`). Welche Entität dahinter steht, bestimmt die Integration beim Schreiben:

- `_SLOTS` in `dashboard.py` beschreibt jeden Slot als `(slot, domain, modul, key)`.
- `_unique_id` baut daraus die Unique-ID so, wie `entity.py` sie vergibt, z. B. `hp1_compressor_unit_rating`.
- Die Entity-ID kommt aus der Entity-Registry. Umbenannte Entitäten und Suffixe wie `_2` werden so richtig gefunden.
- Ein Slot ohne Entität fehlt in `entities`. Die Karte blendet dann aus, was davon abhängt.

Standardmäßig gilt jeweils Modul 1 (Wärmepumpe 1, Boiler 1, Puffer 1, Solarmodul 1, Heizkreis 1). Ausnahmen:

- **Weitere Heizkreise:** `_circuit_entities` löst die Heizkreis-Slots für Heizkreis 2, 3 … auf.
- **Zweite Wärmepumpe:** Jeder Wert der Wärmepumpe im oberen Bereich hat einen Zwillings-Slot mit angehängter „2“ (`op2`, `vl2`, `power2`, `strom_hz2` …). Die Liste steht zweimal und muss gleich bleiben: `LCC_HP2_KEYS` in der Karte und `_HP2_SHOWN` in `dashboard.py`; ein Test prüft das. `_SECOND_HP_SLOTS` löst diese Slots für Wärmepumpe 2 auf. Gibt es keine zweite Wärmepumpe, fehlen sie.

Raumfühler und PV-Quelle stammen aus den Optionen (`_external_entities`). Die Karte liest sie und die Feature-Schalter zusätzlich live aus Attributen der Sensoren (`LCC_LIVE_FEATURES`, `LCC_LIVE_ENTITIES`). Eine Änderung in den Optionen wirkt dadurch sofort, ohne dass das Dashboard neu geschrieben wird.

### Slots, die später dazukamen

Ein Dashboard aus einer älteren Version kennt neuere Slots nicht. Statt es neu zu schreiben, sucht die Karte sie selbst:

- `LCC_LATE_KEYS` in der Karte und `_LATE_SLOTS` in `dashboard.py` nennen diese Slots (zurzeit `starts_vd`, `buf_soll`, `ww_zirk_start`, `ww_manual`, die Solar-Slots `sol_col`, `sol_sto`, `sol_state` und alle Slots der zweiten Wärmepumpe).
- Ändert sich die Zahl der Entitäten in der Registry, ruft die Karte `_resolveLate` auf und sucht fehlende Slots über `_resolveMap` am Ende der Entity-ID (z. B. `_hp1_cop`).
- Die Slots der zweiten Wärmepumpe sucht `_resolveMap` als Zwilling der Entität von Wärmepumpe 1: In deren Entity-ID wird `_hp1_` durch `_hp2_` ersetzt. Das klappt in jeder Sprache (`sensor.*_hp1_betriebsstatus` → `sensor.*_hp2_betriebsstatus`). Gibt es diesen Zwilling nicht, weil Wärmepumpe 2 ein anderes Präfix hat, gilt eine Lambda-Entität, die auf denselben `_hp2_…`-Rest endet und am selben Controller hängt wie Wärmepumpe 1 (`_sameController`).
- Für `op2` und `rating2` (1103 und 1110) sowie die Solar-Slots `sol_state`, `sol_col` und `sol_sto` (4001 bis 4003) gibt es zusätzlich eine Suche über das Attribut `modbus_register` (`_byRegister`), für umbenannte Entitäten und ältere, übersetzte Entity-IDs wie `sensor.eu08l_solar1_kollektortemperatur`. Das Attribut kommt als Text. Bei mehreren Anlagen gilt der Sensor, dessen Gerät am selben Controller hängt wie Wärmepumpe 1.
- Die Integration schaltet die Entitäten dieser Slots beim Laden ein, falls sie deaktiviert sind.

Eine Karte ganz ohne `entities` (von Hand in ein eigenes Dashboard gelegt) löst alle Slots über `_resolveMap` auf (`_autoResolve`).

## Zeichnen

Die Karte zeichnet neu, wenn sich der Zustand einer ihrer Entitäten, die Sprache oder die Minute ändert. Sie vergleicht dazu eine Signatur aus diesen Werten (`set hass`) und rendert nur bei einer Änderung, gebündelt über `_scheduleRender`.

Die Einstellungen aus dem Tab „Einstellungen“ lädt jede Karte per Websocket. Ändert eine Karte sie, verteilt sie die neuen Werte mit dem Event `lambda-cockpit-settings` an die anderen Karten im Browser.

## Grafik der Wärmepumpe

`_heroUnit` zeichnet die Wärmepumpe als SVG mit der Box 138 × 200, `_unit` eine einzelne Einheit darin:

1. **Schein:** ein radialer Verlauf hinter dem Gerät in der Farbe der Betriebsart; er pulsiert, solange der Verdichter läuft.
2. **Foto:** `lambda-unit.webp` mit einem `drop-shadow` in derselben Farbe. Der Schein folgt so der Silhouette.
3. **Tönung:** Über dem Gitter liegt eine Fläche in der Farbe der Betriebsart (`mix-blend-mode: screen`), kräftiger, solange der Verdichter läuft.
4. **Lüfter:** fünf Flügel als halbtransparenter Schatten über dem Gitter (`mix-blend-mode: multiply`). Sie drehen, solange der Verdichter läuft: Verdichterleistung über 0 % oder Leistungsaufnahme über 30 W. Eine Umdrehung dauert `2,6 − Leistung/50` Sekunden, begrenzt auf 0,35 bis 2,6 s.
5. **Status-LED** neben dem Typenschild in der Farbe der Betriebsart, beim Abtauen zusätzlich ❄️ über dem Lüfter.

**Zweite Wärmepumpe:** Ist der Slot `op2` belegt, steht eine zweite Einheit versetzt hinter der ersten: kleiner (99 × 144 statt 113 × 164), nach rechts oben verschoben und abgedunkelt (`brightness(.7)`). Sie hat ihre eigene Farbe aus `op2`. Ihr Lüfter dreht, solange `rating2` über 0 % liegt; eine Leistungsaufnahme der zweiten Wärmepumpe liest die Karte nicht. Jede Einheit steckt in einem eigenen, verschachtelten `<svg>`, damit Drehpunkt des Lüfters und IDs von Verlauf und Clip getrennt bleiben.

Im oberen Bereich steht der Betriebszustand von Wärmepumpe 2 als zweite, kleinere Zeile neben dem von Wärmepumpe 1 („WP 1“, „WP 2“). Die Kacheln der Wärmepumpe (`_hpTiles`, `_hpCell`) zeigen beide Werte nebeneinander, beschriftet mit „1 · 2“, z. B. „VL 1 · 2“. Die Einheit steht nur nach dem zweiten Wert, die Laufzeit erscheint kurz als `h:mm`. Strom heute, AZ Tag und Laufzeit rechnet die Karte je Wärmepumpe aus deren eigenen Tageszählern. Ein Klick auf einen Wert öffnet den Verlauf der jeweiligen Wärmepumpe. Die Verdichter-Kachel hat je Wärmepumpe einen Balken.

Fehlermeldung und Heizstab erscheinen für jede Wärmepumpe als eigener Hinweis, mit „WP 1“ bzw. „WP 2“ davor.

Die Kacheln **Laufzeiten heute**, **Energie heute** und **Effizienz** und das Fenster **Auswertung** (Schlüssel `months`) haben oben einen Umschalter „WP 1 | WP 2“ (`_hpSwitch`). Jede Kachel merkt sich ihre Wahl im `localStorage` des Browsers (Schlüssel `lambda-cockpit-hp-tiles`, Werte `""` oder `"2"` je Kachel). Ohne zweite Wärmepumpe gibt es keinen Umschalter, und die Kacheln zeigen Wärmepumpe 1, auch wenn noch eine alte Wahl gespeichert ist. Im Popup „Funktionen“ stehen die Abtauungen (heute, gesamt) beider Wärmepumpen nebeneinander.

Bei Wärmepumpe 1 bzw. der Anlage bleiben: Soll-VL bzw. Soll WW, PV-Überschuss, „seit …“, Herkunft des Stroms, Brauchwasser, Heizkreise und Puffer.

`_unitFactor` rechnet die Slots der zweiten Wärmepumpe wie die der ersten um (z. B. `power2` von kW in W).

## Auswertung

Das Fenster „Auswertung“ mit den Reitern „Übersicht“ und „Monate“ (`_renderMonthsPopup`, geöffnet über die Schaltfläche unter „Aktionen“) braucht keine eigenen Sensoren. `_loadMonths` fragt beim Öffnen `recorder/statistics_during_period` mit `types: ["change"]` ab, einmal mit `period: "month"` und einmal mit `period: "day"` für heute und gestern; `units` rechnet auf kWh und Stunden um.

Home Assistant bildet Monatswerte aus allen Stundenwerten, was über Jahre Sekunden dauert. Deshalb liegen die Monate je Statistik-ID im `localStorage` (Schlüssel `lambda-cockpit-months`): `upto` ist der letzte Abruf, ab dessen Monat neu gefragt wird, `full` der letzte Abruf über alle Jahre, der nach 24 Stunden im Hintergrund wiederholt wird. Bis Werte da sind, zeigt die Übersicht „…“; die aktuellen Zählerstände stehen sofort da.

`LCC_MONTH_MODES` legt die Betriebsarten und ihre Zähler fest; `_monthGroups` stellt „Wärmepumpe gesamt“ (`all_modes`) davor. `_monthEntities` findet die Zähler über den `translation_key` auf dem Gerät der Wärmepumpe (dem Gerät von `op` bzw. `op2`), nicht über die Entitäts-ID. Deshalb funktionieren auch alte, übersetzte IDs, und das Dashboard muss nicht neu geschrieben werden. Zähler mit eigenem Slot (`LCC_MONTH_SLOTS`) folgen dem Slot, damit eine Angabe in der Karten-YAML gilt.

Ohne externen Zähler (`LCC_MONTH_TOTAL`) nimmt `all_modes` die Zähler der Lambda (Register 1020/1022). Mit externem Zähler (`LCC_MONTH_METERED`) hat die Gruppe Listen von Zählern: `input` alle Betriebsarten und Standby, `heat` die Wärmezähler dazu in derselben Reihenfolge, also dieselben Zähler wie „AZ Tag“ (`_powerToday`, `_heatToday`). So folgt sie dem externen Zähler. Ob einer eingetragen ist, liest `_metered` aus dem Attribut `meter` der Energie-Gesamtzähler; der Ring „gesamt“ (`_tileEff`) richtet sich ebenfalls danach.

Die Zähler der Betriebsarten können jünger sein als 1020/1022. Deshalb nennt die Gruppe unter `lambda` die Ersatzzähler, und `_monthRows` nimmt sie je Monat für Strom und Wärme getrennt, wenn die Betriebsarten fehlen, in dem Monat begannen oder (bei der Wärme) nicht zum Strom passen. `lambda` an einer Zelle heißt: Ein externer Zähler hätte diesen Wert gemessen (`meters` der Gruppe). Die Wärme trägt es nur mit eigenem Wärmezähler, denn sonst stammt auch die Wärme je Betriebsart aus 1022. Die AZ des Jahres mischt markierte und andere Monate nicht.

`lccMonthly` merkt sich je Zähler den ersten Monat. `_monthRows` lässt die AZ weg, wenn nur einer der beiden Zähler in diesem Monat begann, und rechnet die AZ des Jahres aus den Summen.

`_overview` nimmt „Heute“ und „Gesamt“ aus den Sensoren (`*_daily`, `*_total`), „Gestern“ aus der Tagesstatistik und „Monat“ und „Jahr“ aus `_monthRows`, damit beide Reiter dieselben Zahlen zeigen. Zähler ohne Tagessensor (Verdichter 1020/1022 oder deaktivierte Tageszähler) füllt die Tagesstatistik. `_reportButton` zeigt die Schaltfläche nur, wenn `_monthEntities` mindestens einen Zähler findet; deaktivierte Entitäten stehen nicht in `hass.entities`.

`_monthsCsv` baut aus denselben geladenen Werten den CSV-Text, `_saveMonthsCsv` bietet ihn im Browser als Download an. Der Server ist daran nicht beteiligt.

### Außentemperatur, PV-Ertrag und Strombezug (ab 3.10.0)

`_loadTemps` liest die berechnete Außentemperatur (`atcalc`) als Tageswerte (`mean`, `min`, `max`) und bildet daraus die Monate. So verfälscht ein Tag ohne Messwert nicht den ganzen Monat. `_tempCell` zeigt die Spalte in allen Monatstabellen.

Die Zähler des Hauses stehen in den Optionen, nicht in der Dashboard-Konfiguration. `_loadHouse` holt sie über den WebSocket-Befehl `lambda_heat_pumps/energy_report` (`energy_report.py`) und liest dann ihre Statistik. `_houseRows` rechnet daraus je Monat die Anteile und nimmt den Strom der Wärmepumpe aus `_monthRows`, damit alle Reiter dieselben Zahlen zeigen. `energy_report.py` liefert dem Options-Dialog auch die Auswahlliste, die Vorschläge aus dem Energie-Dashboard und die Prüfung.

Beide haben eigene Schlüssel im `localStorage`: `lambda-cockpit-temps` und `lambda-cockpit-house`. **↻ Neu laden** setzt mit `lccExpireMonths` nur `full` zurück. Die alten Werte bleiben stehen, bis die neuen da sind.

### Negative Monate (ab 3.10.0)

Ein Zähler läuft nicht rückwärts. Einen Monatswert unter −1 (`lccBackwards`) behandelt die Karte deshalb als Fehler in der Statistik: Der Wert wird `NaN`, und die Zelle trägt `odd`. So zeigt sie „–“ mit „!“ und fehlt in der Summe. Bei „Wärmepumpe gesamt“ mit externem Zähler springt dann der Ersatzzähler der Lambda ein. Hat auch er keinen Wert, bleibt die Zelle markiert. In den Reitern des Hauses setzt `_houseRows` `odd` auch, wenn die Zähler nicht zusammenpassen. `_oddNote` nennt die betroffenen Monate unter der Tabelle.

## Solar-Kachel

`_solTile` zeichnet die Kachel aus den Slots `sol_col`, `sol_sto` und `sol_state`. Fehlen `sol_col` und `sol_state`, gibt sie nichts zurück, und die Kachel entfällt.

Ein Register für die Solarpumpe ist nicht bekannt. Das Pumpensymbol und das Etikett „Solarbetrieb“ hängen deshalb am Betriebszustand `HEATING` (Register 4001). Das Etikett hat einen eigenen Text (`solar_run`), weil `lccState` aus `HEATING` „Heizbetrieb“ macht.

## Klickbar und Anheben

Klickbar ist, was `data-ent` (öffnet den Verlauf der Entität) oder `data-act` (eine Aktion der Karte) trägt. Beides bekommt den Hand-Cursor und hebt sich beim Überfahren um 2 px an, ebenso das **?** (`.help`). Die Regel gilt nur mit `@media (hover:hover)`, damit auf Touch-Geräten nach dem Antippen nichts angehoben bleibt. Ausgenommen sind ein klickbares Element in einem klickbaren Element (es bewegt sich mit der Kachel) sowie Hintergrund und Rahmen der Popups (`.modal`, `data-act="noop"`). Kacheln ohne eigenes `data-ent` (`.tile`) heben sich nicht.

## Farben der Betriebsarten

Die Farbe kommt aus dem Betriebszustand der Wärmepumpe (`sensor.*_hp1_operating_state`, bei der zweiten `…_hp2_…`), Tabelle `LCC_OP` in der Karte. Sie färbt den Schein um das Gerät, die Tönung des Gitters, die Status-LED, den Hintergrund des oberen Bereichs und den Punkt vor dem Betriebszustand.

| Betriebszustand | Farbe | Hex | Modus in der Karte |
|---|---|---|---|
| CH (Heizen) | Orange | `#fb923c` | `heat` |
| DHW (Warmwasser) | Himmelblau | `#38bdf8` | `ww` |
| CC (Kühlen) | Cyan | `#22d3ee` | `cool` |
| DEFROST (Abtauen) | Eisblau | `#7dd3fc` | `defrost` (zusätzlich ❄️) |
| CIRCULATE (Umwälzen) | Violett | `#a78bfa` | `circ` |
| STBY, INFO-MESSAGE, FIRMWARE-DOWNLOAD | Grau-Blau | `#94a3b8` | `idle` |
| FROST, STBY-FROST | Hellblau | `#93c5fd` | `idle` |
| SUMMER, HOLIDAY | Gelb | `#facc15` | `idle` |
| TIME-BLOCK, RELEASE-BLOCK, MINTEMP-BLOCK | Lila | `#c084fc` | `block` |
| WARNING | Bernstein | `#f59e0b` | `error` |
| ERROR | Rot | `#ef4444` | `error` |
| OFF | Dunkelgrau | `#6b7280` | `off` |
| unbekannter Zustand | Grau-Blau | `#94a3b8` | `idle` |

## Tests

- Python, mit der übrigen Testsuite: `tests/test_cockpit.py` (Dashboard, Slots, zweite Wärmepumpe, Solarmodul, Einstellungen).
- JavaScript, ohne Browser: `tests/js/*.test.mjs` laden die Karte in `node:vm` und prüfen einzelne Methoden (Schaltpunkte, Grafik, Verdichter-Kachel, Solar-Kachel, Auswertung). Aufruf aus dem Repository:

```bash
node --test "tests/js/*.test.mjs"
```

## Version

`LCC_VERSION` in `lambda-cockpit-card.js` und `LEC_VERSION` in `lambda-entities-card.js` tragen dieselbe Version wie `manifest.json`. Beim Release alle drei gleich setzen.
