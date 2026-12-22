---
title: "Release 3.8"
---

# Release 3.8

*Zuletzt geändert am 22.12.2026*

**3.8.0 ist das aktuelle Release** (22.12.2026). Es bringt Schaltflächen, mit denen sich die Zirkulation und das Aufheizen des Warmwassers sofort starten lassen, sichtbar mit dem neuen Display der Lambda und einer aktuellen Firmware. Im Cockpit zeigt ein Pumpensymbol, ob die Zirkulationspumpe läuft. Dazu kommen Korrekturen bei der Außentemperatur und am Solarmodul. Voraussetzung bleibt **Home Assistant 2026.9.0 oder neuer**.

Alle Einzeländerungen stehen im [Changelog](https://github.com/grexha/lambda_heat_pumps/blob/main/CHANGELOG.md){:target="_blank" rel="noopener noreferrer"}. Die Releases davor stehen unter [Release 3.7](release-3-7.md).

!!! warning "Breaking Changes: nur mit Solarmodul"
    Register 4004 des Solarmoduls ist jetzt eine Temperatur, keine Leistung mehr. Wer kein Solarmodul hat, ist nicht betroffen.

    - **`…sol1_power_current` wechselt von kW auf °C.** Die Entitäts-ID bleibt gleich, deshalb fällt zunächst nichts auf. Prüfen Sie Automationen und Templates, die den Sensor nutzen: Ein Schwellwert (`numeric_state`) oder eine Rechnung in kW liefert ab jetzt falsche Ergebnisse.
    - **`…sol1_energy_total` entfällt.** Entfernen Sie ihn aus dem Energie-Dashboard, aus Automationen und Karten und löschen Sie danach die Entität.
    - **Statistik freigeben:** Home Assistant hält die Langzeitstatistik von `…sol1_power_current` an. Die Meldung steht **nicht** unter Reparaturen, sondern unter **Einstellungen → Werkzeuge → Statistik** („Die Maßeinheit hat sich geändert“). In der Zeile des Sensors auf **Beheben** klicken, die erste Auswahl behalten („Die Maßeinheit der historischen statistischen Werte von „kW“ auf „°C“ aktualisieren, ohne Konvertierung.“) und bestätigen. Die Zahlen waren schon immer °C.

## Neu in 3.8.0

### Warmwasser

- **Zirkulation und Warmwasser sofort starten:** Je Boiler gibt es zwei neue Schaltflächen, **Zirkulationsintervall starten** (Register 2006) und **Warmwasser sofort aufheizen** (Register 2007). Ein Druck schickt eine einmalige Startanforderung an die Lambda, geschrieben wird nur der Wert 1. Im Cockpit stehen sie als **Zirkulation starten** und **WW jetzt aufheizen** über dem Warmwasserspeicher. Details: [Brauchwasser](../Anwender/lambda-cockpit-kacheln.md#brauchwasser).
- **Nur mit neuem Display und neuer Firmware:** Die Schaltflächen gibt es nur mit dem neuen Display der Lambda und einer aktuellen Firmware, die die Register ausliefert. Antwortet die Steuerung dort mit einem Sonderwert, legt die Integration sie nicht an. Kommt der Sonderwert erst später, sind sie nicht verfügbar. Alle anderen Steuerungen bekommen keine Schaltflächen und sehen im Cockpit nichts davon.
- **Zirkulationspumpe im Cockpit:** Ein Pumpensymbol am Warmwasserspeicher zeigt die Zirkulationspumpe, grün, solange sie läuft. „Zirku vor … min“ steht nur da, wenn das Cockpit das Ende des Laufs selbst gesehen hat. Nach einem Neustart oder dem Neuladen der Seite fehlt die Angabe, statt eine falsche Zeit zu zeigen. Meldet die Steuerung keine Zirkulationspumpe, gibt es weder Symbol noch Text.

### Sensoren

- **Außentemperatur** (`ambient_temperature`, Register 2): Sie wird wieder ab Firmware V0.0.10-3K angelegt. Nur V1.0.2-3K bis V1.0.8-3K lassen sie weg, denn diese Steuerung meldet dort ohne eingespeisten Wert −30,0 °C.
- **Solarmodul:** Register 4004 ist laut Modbus-Protokoll der Lambda die Temperatur von Speicher 2 in °C, keine Leistung in kW. Die Entität `…sol1_power_current` behält ihre ID und heißt jetzt „Temperatur Speicher 2“. `…sol1_energy_total` (Register 4005–4006) steht nicht im Protokoll und wird nicht mehr angelegt. Neue Namen: „Temperatur Speicher 1“, „Temperatur Speicher 2“, „Max. Speichertemperatur“. Details: [Solarmodul](../Anwender/sensoren-uebersicht.md#solarmodul-solar).

### Cockpit und Karten

- **Weihnachtsmütze:** Vom 24. bis 26. Dezember trägt die Wärmepumpe im Bild eine Weihnachtsmütze, bei zwei Wärmepumpen nur die vordere. Abschalten lässt sie sich im Tab Einstellungen unter *Darstellung*. Details: [Weihnachtsmütze](../Anwender/lambda-cockpit-einstellungen.md#weihnachtsmutze).
- **Karte „Alle Lambda-Entitäten“:** Unter der Entitäts-ID steht das Register, aus dem der Wert kommt („Reg. 1022-1023“). Die Suche findet auch Registernummern. Aufruf: im Cockpit **Funktionen & Zähler** öffnen, dort **Alle Lambda-Entitäten**. Details: [Aktionen](../Anwender/lambda-cockpit-kacheln.md#aktionen).

### Weitere Änderungen

- **Aktion `read_modbus_register`:** Fragt man ein Register ab, das die Lambda nicht hat, steht kein Fehler mehr im Log. Die Antwort ist `{"value": null, "served": false}`. Details: [Aktionen](../Anwender/aktionen-modbus.md#read_modbus_register).
- **Diagnose ohne Namen:** Der Diagnose-Download enthält nicht mehr den Namen des Eintrags und die Entitäts-IDs der gewählten Raumthermometer und des PV-Sensors. Sie stehen dort als `**REDACTED**`, denn Diagnosedateien landen oft in öffentlichen Issues. Registerwerte, Module und Zähler bleiben für die Fehlersuche drin.
- **Meldung „Unbekannte Firmware-Version“:** nennt die Schritte nummeriert und sagt, was danach passiert.
- **Doku:** [Welche Entitäten das Puffer-Soll braucht](../Anwender/lambda-cockpit-einstellungen.md#welche-entitaten-das-puffer-soll-braucht), mit dem Hinweis, warum es ohne Wärmebedarf leer bleibt. Die beiden Schaltflächen stehen in der [Sensoren-Übersicht](../Anwender/sensoren-uebersicht.md#warmwasserspeicher-boiler) und haben in der Karte „Alle Lambda-Entitäten“ einen Erklärtext.

!!! info "Nach dem Update"
    1. **Home Assistant neu starten**, wie nach jedem Update der Integration.
    2. **Im Browser die Seite einmal neu laden (F5).** In der Companion-App die App ganz schließen und neu öffnen.
    3. **Nur mit Solarmodul:** die Schritte aus dem Kasten **Breaking Changes** oben erledigen.

    Das Dashboard „Lambda Cockpit“ muss nicht neu geschrieben werden. Ein vorhandenes Cockpit findet die beiden Schaltflächen selbst, sobald die Steuerung sie anbietet (neues Display, aktuelle Firmware).

## Versionen 3.8

| Version | Wichtigste Änderung |
|---|---|
| 3.8.0 | Zirkulation und Warmwasser sofort starten (Register 2006/2007); Pumpensymbol für die Zirkulation im Cockpit; Außentemperatur ab V0.0.10-3K; Solar-Register 4004 als Temperatur Speicher 2; Registernummer in der Entitäten-Karte; Weihnachtsmütze; Diagnose ohne Namen |
