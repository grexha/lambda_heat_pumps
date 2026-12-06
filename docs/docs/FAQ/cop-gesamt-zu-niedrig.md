---
title: "FAQ – COP gesamt zu niedrig"
---

# COP gesamt zu niedrig oder unplausibel

*Zuletzt geändert am 06.12.2026*

Die Sensoren **COP gesamt** (`…_heating_cop_total`, `…_hot_water_cop_total`, `…_cooling_cop_total`) zeigen einen deutlich niedrigeren Wert als die Tages- und Monatswerte, etwa 2,2 statt 4,5 oder sogar unter 1. Der COP aus den Zählern der Lambda selbst (`…_cop_calc`) und die Anzeige am Display liegen dagegen im erwarteten Bereich.

Das ist in den meisten Fällen kein Messfehler der Wärmepumpe und kein Bedienfehler. Diese Seite erklärt die Ursachen und wie Sie den Wert korrigieren.

## Woran es liegt

Der COP gesamt teilt die **gesamte Wärme** einer Betriebsart durch den **gesamten Strom** dieser Betriebsart:

> COP gesamt Heizen = `…_heating_thermal_energy_total` ÷ `…_heating_energy_total`

Das stimmt nur, wenn beide Zähler über denselben Zeitraum gezählt haben. Zählt der Strom länger als die Wärme, ist der COP zu niedrig. Dafür gibt es zwei Ursachen.

### Ursache 1: Installation vor Version 2.3

Die Stromzähler je Betriebsart gibt es seit Version 1.4.2, die Wärmezähler je Betriebsart erst seit **Version 2.3** (März 2026). Wer die Integration vorher installiert hat, hat Strom länger gezählt als Wärme.

Bis Version 2.8 hat der COP gesamt das selbst ausgeglichen: Er rechnete erst ab dem Zeitpunkt, an dem beide Zähler vorhanden waren. Mit dem Umbau in Version 3.5 ist dieser Ausgleich entfallen. Seitdem teilt der COP gesamt die beiden Zähler direkt, und der alte Zeitversatz wird sichtbar.

Eine automatische Korrektur in der Integration ist nicht geplant. Betroffen sind nur Installationen von vor Version 2.3, und die Korrektur per Offset (unten) ist einmalig und dauerhaft. Neuinstallationen zählen Strom und Wärme ab demselben Zeitpunkt.

**Typisches Bild:** Im Verlauf oder in der Statistik beginnt `…_heating_thermal_energy_total` an einem Tag bei 0, während `…_heating_energy_total` an diesem Tag schon einen hohen Stand hat.

### Ursache 2: Offset beim Update von 2.8 auf 3.5 erneut angerechnet

Beim Update von Version 2.8 auf 3.5 konnten die Gesamtzähler bis Version 3.5.5 ihren Stand verlieren und neu bei 0 beginnen. Hatten Sie in `lambda_wp_config.yaml` einen Offset für einen Stromzähler eingetragen (siehe [Offsets](../Anwender/offsets.md)), wurde er dabei ein zweites Mal aufgeschlagen. Der Wärmezähler ohne Offset begann bei 0.

Seit Version 3.5.6 holt die Integration einen verlorenen Stand aus der Langzeitstatistik, und der Offset wird nicht mehr doppelt angerechnet. Die Werte aus der Zeit davor bleiben aber falsch und müssen einmal von Hand korrigiert werden.

**Typisches Bild:** Der Stromzähler springt an einem Tag genau auf den Wert des Offsets, der Wärmezähler fällt am selben Tag auf 0. Am Sensor steht das Attribut `applied_offset` mit dem Offset-Wert.

## 1. Prüfen

1. *Entwicklerwerkzeuge → Statistiken* öffnen und nach `…_thermal_energy_total` der betroffenen Betriebsart suchen. Den Tag ablesen, an dem dieser Zähler bei 0 begonnen hat (bei Ursache 1 der Tag des Updates auf 2.3 oder neuer).
2. Für denselben Tag den Stand des passenden Stromzählers `…_energy_total` ablesen, und zwar **zu Beginn** dieses Tages.
3. In `lambda_wp_config.yaml` nachsehen, ob unter `energy_consumption_offsets` schon Werte für diese Zähler stehen.

Liegt der Stromzähler am Starttag der Wärme deutlich über 0, trifft eine der beiden Ursachen zu.

## 2. Korrigieren

Der Stromzähler wird mit einem Offset auf denselben Startpunkt gesetzt wie der Wärmezähler. Offsets stehen in `/config/lambda_wp_config.yaml` und werden in **kWh** angegeben.

**Ursache 1 (kein Offset vorhanden):**

> **Offset = − Stand des Stromzählers zu Beginn des Starttags der Wärme**

Beispiel: Die Wärme beginnt am 04.03.2026 bei 0. Der Stromzähler Heizen stand zu Beginn dieses Tages bei 1.406,47 kWh, Warmwasser bei 105,35 kWh:

```yaml
energy_consumption_offsets:
  hp1:
    heating_energy_total: -1406.47
    hot_water_energy_total: -105.35
```

**Ursache 2 (Offset doppelt angerechnet):** Den vorhandenen Offset des Stromzählers so ändern, dass der Zähler nur den Verbrauch seit dem Zurücksetzen enthält. Wurde der Offset nur durch das Zurücksetzen noch einmal aufgeschlagen, ist das meist `0`. Stimmen Sie den Wert vorher mit Ihrem Verlauf ab: Ein Offset, den Sie bewusst für eine frühere Wärmepumpe eingetragen haben, gehört dann auch auf die Wärmeseite, sonst bleibt der COP falsch.

Danach Home Assistant neu starten oder die Integration neu laden (*Einstellungen → Geräte & Dienste → Lambda → ⋮ → Neu laden*). Ein Offset wird nur einmal angewendet. Ändern Sie ihn später, verschiebt sich der Zähler nur um die Differenz.

**Prüfen:** Der COP gesamt sollte jetzt in der Nähe der Monatswerte liegen. Der Gesamtzähler zeigt das Attribut `applied_offset` mit dem eingetragenen Wert.

## 3. Energie-Dashboard und Langzeitstatistik

Durch einen negativen Offset fällt der Zähler beim Neustart einmalig nach unten. Home Assistant wertet das in der Langzeitstatistik als Zählerwechsel und bucht den neuen Zählerstand in diesem Moment noch einmal als Verbrauch, in einem einzigen 5-Minuten-Abschnitt.

Das betrifft Sie nur, wenn Sie die Gesamtzähler der Integration im **Energie-Dashboard** eingebunden haben oder in Statistik-Karten nutzen. Prüfen Sie das unter *Einstellungen → Dashboards → Energie*. Ist dort ein anderer Zähler für die Wärmepumpe eingetragen, etwa ein eigener Stromzähler, ist nichts zu tun.

Sonst korrigieren Sie die Spitze nach dem Neustart so:

1. *Entwicklerwerkzeuge → Statistiken*, nach dem Sensor suchen, z. B. `…_heating_energy_total`.
2. Rechts in der Zeile auf das Symbol **Summe anpassen** klicken.
3. Datum und Uhrzeit des Neustarts wählen. Im 5-Minuten-Raster erscheint der Eintrag mit dem großen Wert.
4. Den Eintrag anklicken und den normalen Verbrauch dieser fünf Minuten eintragen: etwa den Wert der Einträge davor, bei Warmwasser ohne Ladung `0`.
5. Für jeden weiteren korrigierten Zähler wiederholen.

Die Korrektur wirkt auch auf die Stunden-, Tages- und Monatswerte. Den Zählerstand selbst ändert sie nicht.

## 4. COP jährlich

Der **COP jährlich** kann aus demselben Grund falsch sein, wenn die Wärmezähler im laufenden Jahr später angefangen haben als die Stromzähler. Offsets wirken nur auf die Gesamtzähler, nicht auf Jahres-, Monats- oder Tageszähler. Der COP jährlich stimmt wieder, sobald beide Jahreszähler am **1. Januar** neu beginnen.

## Verwandte Seiten

- [COP-Sensoren: Periodische Werte und Anzeige](cop-sensoren.md)
- [Offsets – Historische Daten übernehmen](../Anwender/offsets.md)
- [Energiezähler nach falscher Registerreihenfolge korrigieren](../Anwender/zaehler-korrigieren-registerreihenfolge.md)
