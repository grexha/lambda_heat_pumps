---
title: "Release 3.9"
---

# Release 3.9

*Zuletzt geändert am 30.12.2026*

**3.9.1 ist das aktuelle Release** (30.12.2026). Es ergänzt in der Auswertung Monate, die mit externem Stromzähler leer blieben. 3.9.0 (30.12.2026) brachte im Cockpit das Fenster **Auswertung**: Strom, Wärme, Arbeitszahl, Stunden und Starts von heute bis gesamt und je Monat. Arbeitszahlen der ganzen Wärmepumpe nutzen im Cockpit jetzt den externen Stromzähler, wenn einer eingetragen ist. Voraussetzung bleibt **Home Assistant 2026.9.0 oder neuer**.

Alle Einzeländerungen stehen im [Changelog](https://github.com/grexha/lambda_heat_pumps/blob/main/CHANGELOG.md){:target="_blank" rel="noopener noreferrer"}. Die Releases davor stehen unter [Release 3.8](release-3-8.md).

## Neu in 3.9.1

- **Auswertung mit externem Stromzähler:** „Wärmepumpe gesamt“ blieb für Monate leer, in denen es die Zähler je Betriebsart noch nicht gab. Diese Lücken füllen jetzt die Zähler der Lambda, die oft weiter zurückreichen.
    - Fehlte nur die Wärme, bleibt der Strom des externen Zählers stehen, und der Monat bekommt eine Arbeitszahl.
    - Fehlte auch der Strom, kommt er vom Zähler der Lambda und ist mit **L** gekennzeichnet. Er kann niedriger sein, die Arbeitszahl ist dann höher. In der CSV-Datei nennt eine eigene Spalte diese Werte.
    - Die Arbeitszahl des Jahres umfasst jetzt mehr Monate und kann von der in 3.9.0 abweichen. Mit **L** gekennzeichnete Monate zählen nicht mit, solange es andere gibt.
    - Ohne externen Stromzähler ändert sich nichts. Details: [Wenn Werte fehlen](../Anwender/lambda-cockpit-kacheln.md#wenn-werte-fehlen-oder-nicht-zusammenpassen).

## Neu in 3.9.0

- **Fenster „Auswertung“ im Cockpit:** Die erste Schaltfläche unter **Aktionen** öffnet es. Einzurichten ist nichts, und neue Sensoren gibt es nicht: Die Werte kommen aus den vorhandenen Zählern und ihrer Langzeitstatistik in Home Assistant. Vergangene Monate sind dabei, soweit Home Assistant sie aufgezeichnet hat. Bei zwei Wärmepumpen gibt es einen Umschalter. Details: [Auswertung](../Anwender/lambda-cockpit-kacheln.md#auswertung).
    - **Übersicht:** heute, gestern, dieser Monat, dieses Jahr und insgesamt, für die ganze Wärmepumpe und je Betriebsart.
    - **Monate:** die zwölf Monate eines Jahres mit Summe, getrennt nach Wärmepumpe gesamt, Heizen, Brauchwasser, Abtauen und Kühlen. Zwischen den Jahren lässt sich blättern.
    - **CSV-Datei:** alle aufgezeichneten Monate der gewählten Wärmepumpe, passend für ein deutsches Excel.
- **Effizienz „gesamt“ mit externem Stromzähler:** Ist ein [externer Stromzähler](../Anwender/Energieverbrauchsberechnung.md) eingetragen, rechnet der Ring **gesamt** der Kachel Effizienz mit ihm. Bisher nahm er immer den Zähler der Lambda, der weniger Strom erfassen kann; die Arbeitszahl war dann zu hoch. Sie kann nach dem Update deshalb niedriger sein.
- **Scrollposition bleibt erhalten:** Die Fenster des Cockpits sprangen an den Anfang zurück, wenn sich ein Wert änderte. Das ist behoben.

!!! note "Arbeitszahl des Jahres und „COP Jährlich“"
    Die Auswertung rechnet nur mit Monaten, in denen Strom und Wärme aufgezeichnet wurden. Der Sensor „COP Jährlich“ teilt die ganze Wärme durch den ganzen Strom. Begann der Wärmezähler erst im Lauf des Jahres, weichen die beiden Werte voneinander ab.

!!! info "Nach dem Update"
    1. **Home Assistant neu starten**, wie nach jedem Update der Integration.
    2. **Im Browser die Seite einmal neu laden (F5).** In der Companion-App die App ganz schließen und neu öffnen.

    Das Dashboard „Lambda Cockpit“ muss nicht neu geschrieben werden.

## Versionen 3.9

| Version | Wichtigste Änderung |
|---|---|
| 3.9.1 | Auswertung mit externem Stromzähler: ältere Monate aus den Zählern der Lambda ergänzt |
| 3.9.0 | Cockpit-Fenster Auswertung mit Übersicht, Monatstabelle und CSV-Datei; Effizienz „gesamt“ mit externem Stromzähler; Fenster behalten ihre Scrollposition |
