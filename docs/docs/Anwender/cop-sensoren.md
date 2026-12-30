---
title: "COP-Sensoren (Leistungszahl)"
---

# COP-Sensoren (Leistungszahl)

*Zuletzt geändert am 30.12.2026*

Die Lambda Heat Pumps Integration bietet **COP-Sensoren** (Coefficient of Performance / Leistungszahl), die das Verhältnis von erzeugter Wärme zu eingesetztem Strom anzeigen. Diese Sensoren helfen Ihnen, die Effizienz Ihrer Wärmepumpe zu überwachen und zu analysieren.

## Was ist COP?

Der **COP (Coefficient of Performance)** ist die Leistungszahl einer Wärmepumpe und gibt an, wie viel Wärmeenergie pro eingesetzter elektrischer Energie erzeugt wird.

**Formel:** `COP = Thermische Energie (kWh) / Elektrische Energie (kWh)`

**Beispiel:** 
- Thermische Energie: 10 kWh
- Elektrische Energie: 2 kWh
- **COP = 10 / 2 = 5.0**

Ein COP von 5.0 bedeutet, dass die Wärmepumpe aus 1 kWh Strom 5 kWh Wärme erzeugt.

## Verfügbare COP-Sensoren

Die Integration erstellt automatisch COP-Sensoren für folgende Betriebsarten:

- **Heizen (Heating)**
- **Warmwasser (Hot Water)**
- **Kühlen (Cooling)**

**Nicht für Abtauen**: Für das Abtauen gibt es keinen COP-Sensor. Beim Abtauen liefert die Wärmepumpe keine Wärme, sie entzieht dem Heizwasser Wärme. Ein Verhältnis „Wärme ÷ Strom“ wäre dort negativ und keine Effizienz. Mehr dazu unter [Abtauen ist nicht enthalten](#abtauen-ist-nicht-enthalten).

### Zeiträume

Für Warmwasser und Kühlen werden vier Zeiträume angeboten, für Heizen zusätzlich ein fünfter:

- **Daily (Täglich)**: COP-Wert für den aktuellen Tag
- **Monthly (Monatlich)**: COP-Wert für den aktuellen Monat
- **Yearly (Jährlich)**: COP-Wert für das aktuelle Jahr
- **Total (Gesamt)**: COP-Wert seit Beginn der Erfassung durch die Integration (die Gesamtzähler überstehen Neustarts; Offsets aus der `lambda_wp_config.yaml` sind enthalten)
- **Hourly (Stündlich, nur Heizen)**: COP-Wert für die aktuelle Stunde

Nur die Total-Sensoren sind standardmäßig aktiviert; die übrigen Perioden lassen sich in der Entity-Registry bei Bedarf einschalten.

Daneben gibt es pro Wärmepumpe einen zusätzlichen `cop_calc`-Sensor, der nicht auf den oben genannten Zählern basiert, sondern direkt aus den beiden **Lifetime**-Registern des Controllers berechnet wird (siehe Abschnitt „Zusammenhang mit Energieverbrauchssensoren" unten) – der einzige COP-Wert, der auch die Zeit vor der ersten Home-Assistant-Installation einschließt. Er rechnet immer mit dem Stromzähler der Lambda, auch wenn ein [externer Stromzähler](Energieverbrauchsberechnung.md) eingetragen ist.

### Entity-IDs

Die Sensoren werden mit folgenden Entity-IDs erstellt (`<name>` ist der Name Ihrer Lambda in Kleinbuchstaben, z. B. `eu08l`):

- `sensor.<name>_hp1_heating_cop_daily`
- `sensor.<name>_hp1_heating_cop_monthly`
- `sensor.<name>_hp1_heating_cop_yearly`
- `sensor.<name>_hp1_heating_cop_total`
- `sensor.<name>_hp1_heating_cop_hourly`
- `sensor.<name>_hp1_hot_water_cop_daily` / `_monthly` / `_yearly` / `_total`
- `sensor.<name>_hp1_cooling_cop_daily` / `_monthly` / `_yearly` / `_total`
- `sensor.<name>_hp1_cop_calc` (Lifetime-COP, siehe oben)

**Beispiel:** `sensor.eu08l_hp1_heating_cop_daily`

## Funktionsweise

### Automatische Berechnung

Die COP-Sensoren berechnen sich automatisch aus den vorhandenen Energieverbrauchssensoren:

- **Quell-Sensoren (thermisch)**: `sensor.<name>_hp1_{mode}_thermal_energy_{period}`
- **Quell-Sensoren (elektrisch)**: `sensor.<name>_hp1_{mode}_energy_{period}`

### Automatische Aktualisierung

Die COP-Sensoren aktualisieren sich automatisch, wenn sich die Quellsensoren (thermische oder elektrische Energie) ändern. Sie müssen nichts konfigurieren.

### Berechnungslogik

1. **COP-Berechnung**: `COP = Thermische Energie / Elektrische Energie`
2. **Division durch Null**: Solange in der Periode noch keine elektrische Energie erfasst wurde, zeigt der Sensor `unknown` (nicht `0.0`) – ein COP von 0 wäre eine falsche Effizienzaussage
3. **Präzision**: 2 Dezimalstellen (z.B. 3.45)

### Abtauen ist nicht enthalten

Die COP-Sensoren zeigen die Effizienz **je Betriebsart**: die Wärme beim Heizen geteilt durch den Strom beim Heizen, entsprechend für Warmwasser und Kühlen. Das Abtauen ist darin nicht enthalten. Die Werte sind deshalb **keine Arbeitszahl** im Sinne einer Jahresarbeitszahl (JAZ) oder der VDI 4650, und sie liegen an Tagen mit Abtauungen etwas über der Arbeitszahl.

Was beim Abtauen passiert:

- **Wärmeentzug:** Die Wärmepumpe holt Wärme aus dem Heizwasser, um den Verdampfer abzutauen. Die Heizleistung (Register 1011) wird dabei negativ.
- **Die Zähler der Lambda stehen still:** Der Wärmezähler (Register 1022) sinkt beim Abtauen nicht, er bleibt stehen. Die entzogene Wärme taucht deshalb in keinem Zähler auf, auch nicht in den Wärmezählern der Integration. Bei unserer EU08L blieb auch der Stromzähler der Lambda (Register 1020) beim Abtauen stehen.
- **Strom beim Abtauen:** Er landet in `…_defrost_energy_…`, nicht im Heizen. Ein externer Stromzähler (`energy_consumption_sensors`, siehe [Energieverbrauchsberechnung](Energieverbrauchsberechnung.md)) misst ihn vollständig. Der Stromzähler der Lambda (Register 1020) zählte ihn bei unserer EU08L praktisch nicht.
- **„Abtauwärme“ ist kein Entzug:** `…_defrost_thermal_energy_…` ist positiv. Es ist die Restwärme aus den ersten Sekunden nach dem Wechsel auf „Abtauen“, solange die Heizleistung noch positiv ist.
- **Momentan-COP (Register 1013):** Beim Abtauen zeigt er hohe Werte (z. B. 10 bis 18). Er ist der Betrag aus Heizleistung und Leistungsaufnahme ohne Vorzeichen und ist beim Abtauen nicht aussagekräftig.

**Größenordnung**, Beispiel einer EU08L an einem kalten, feuchten Tag mit 7 Abtauungen:

| | Wert |
|---|---|
| Wärmeentzug durch Abtauen | 5,4 kWh (rund 6 % der Tageswärme) |
| Strom beim Abtauen | 0,7 kWh |
| COP des Tages aus den Zählern (alle Betriebsarten) | 3,63 |
| COP des Tages einschließlich Abtauen (Entzug abgezogen) | 3,43 |

An Tagen ohne Abtauung gibt es keinen Unterschied. Am größten ist er bei Außentemperaturen um 0 °C und hoher Luftfeuchte.

### Periodische Werte und Anzeige

Die periodischen COP-Sensoren (Daily, Monthly, Yearly) **bauen sich erst im Lauf der Zeit auf**. Bis in der jeweiligen Periode sowohl thermische als auch elektrische Energie erfasst wurden, kann der Sensor **`unknown`** oder **`0`** anzeigen – das ist normal. Sobald beide Quellwerte in der Periode anfallen, wird der COP berechnet. Siehe auch [FAQ – COP-Sensoren](../FAQ/cop-sensoren.md).

Begann der Wärmezähler erst nach dem Stromzähler zu zählen, zeigt der COP dieser Periode einen zu niedrigen Wert. Beim COP Jährlich hält das bis zum Jahreswechsel an. Die [Auswertung im Lambda Cockpit](lambda-cockpit-kacheln.md#auswertung) (ab Version 3.9.0) lässt solche Monate bei der Arbeitszahl weg.

## Technische Details

- **Unit**: Keine (COP ist dimensionslos)
- **State Class**: `measurement` (für historische Daten)
- **Device Class**: `None`
- **Precision**: 2 Dezimalstellen
- **Historische Daten**: Werden automatisch im Home Assistant Recorder gespeichert

## Verwendung in Dashboards

### COP-Übersicht

```yaml
type: entities
title: COP-Werte HP1 (Leistungszahl)
entities:
  - entity: sensor.eu08l_hp1_heating_cop_daily
    name: Heizen COP (Täglich)
  - entity: sensor.eu08l_hp1_heating_cop_monthly
    name: Heizen COP (Monatlich)
  - entity: sensor.eu08l_hp1_heating_cop_total
    name: Heizen COP (Gesamt)
  - entity: sensor.eu08l_hp1_hot_water_cop_daily
    name: Warmwasser COP (Täglich)
  - entity: sensor.eu08l_hp1_hot_water_cop_monthly
    name: Warmwasser COP (Monatlich)
  - entity: sensor.eu08l_hp1_hot_water_cop_total
    name: Warmwasser COP (Gesamt)
  - entity: sensor.eu08l_hp1_cooling_cop_daily
    name: Kühlen COP (Täglich)
  - entity: sensor.eu08l_hp1_cooling_cop_monthly
    name: Kühlen COP (Monatlich)
  - entity: sensor.eu08l_hp1_cooling_cop_total
    name: Kühlen COP (Gesamt)
```

### COP-Trend-Analyse

```yaml
type: history-graph
title: COP-Werte HP1 (Trend)
entities:
  - sensor.eu08l_hp1_heating_cop_daily
  - sensor.eu08l_hp1_hot_water_cop_daily
  - sensor.eu08l_hp1_cooling_cop_daily
hours_to_show: 168
refresh_interval: 30
```

### Energieeffizienz-Karte

```yaml
type: gauge
title: COP Heizen (Gesamt)
entity: sensor.eu08l_hp1_heating_cop_total
min: 0
max: 10
severity:
  green: 4
  yellow: 3
  red: 0
```

## Interpretation der Werte

### Typische COP-Werte für Wärmepumpen

- **COP > 4.0**: Sehr effizient (moderne Wärmepumpen)
- **COP 3.0 - 4.0**: Gut (durchschnittliche Wärmepumpen)
- **COP 2.0 - 3.0**: Akzeptabel (ältere oder schlecht dimensionierte Systeme)
- **COP < 2.0**: Ineffizient (möglicherweise Fehler oder falsche Dimensionierung)

### Faktoren, die den COP beeinflussen

- **Außentemperatur**: Höhere Temperaturen = besserer COP
- **Vorlauftemperatur**: Niedrigere Temperaturen = besserer COP
- **Betriebsmodus**: Heizen vs. Kühlen vs. Warmwasser haben unterschiedliche COPs
- **Abtauen**: Senkt die tatsächliche Arbeitszahl, ist in den COP-Sensoren aber nicht enthalten (siehe [Abtauen ist nicht enthalten](#abtauen-ist-nicht-enthalten))
- **Systemzustand**: Verschmutzte Filter, defekte Komponenten reduzieren COP

## Häufige Probleme & Lösungen

### COP zeigt unknown

**Ursache**: In der jeweiligen Periode wurde noch keine elektrische Energie für diesen Modus erfasst – normal direkt nach einem Neustart oder bevor die Wärmepumpe in diesem Modus überhaupt gelaufen ist.

**Lösung**:
- Abwarten, bis die Wärmepumpe im entsprechenden Modus (Heizen/Warmwasser/Kühlen) gelaufen ist
- Prüfen Sie, ob die zugrundeliegenden Energieverbrauchssensoren existieren und Werte liefern

### COP-Werte erscheinen unrealistisch (sehr hoch oder sehr niedrig)

**Ursache**: Fehlerhafte Quellsensoren-Werte oder falsche Konfiguration.

**Lösung**:
- Prüfen Sie die Quellsensoren (thermal_energy und energy) auf realistische Werte
- Prüfen Sie die Einheiten (müssen beide in kWh sein)

### COP-Sensor aktualisiert sich nicht

**Ursache**: Quellsensoren aktualisieren sich nicht oder State-Tracking funktioniert nicht.

**Lösung**:
- Prüfen Sie, ob sich die Quellsensoren aktualisieren
- Prüfen Sie die Logs auf Fehlermeldungen
- Integration neu laden (**⋮ → Neu laden**)

## Zusammenhang mit Energieverbrauchssensoren

Die COP-Sensoren basieren auf den [Energieverbrauchssensoren](Energieverbrauchsberechnung.md):

- **Thermische Energie**: Wird aus `compressor_thermal_energy_output_accumulated` (Modbus Register) berechnet
- **Elektrische Energie**: Wird aus `compressor_power_consumption_accumulated` (Modbus Register) oder externem Sensor berechnet

Für weitere Informationen zu den Energieverbrauchssensoren siehe [Energieverbrauchsberechnung](Energieverbrauchsberechnung.md).

## Nächste Schritte

- [Energieverbrauchsberechnung](Energieverbrauchsberechnung.md) - Detaillierte Informationen zu den Quellsensoren
- [Historische Daten übernehmen](historische-daten.md) - Offsets für historische Daten
- [Vorlagen](../Vorlagen/index.md) - Dashboard-Beispiele

