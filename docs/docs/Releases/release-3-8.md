---
title: "Release 3.8"
---

# Release 3.8

*Zuletzt geändert am 22.12.2026*

**3.8.0 ist das aktuelle Release** (22.12.2026). Es bringt Korrekturen bei der Außentemperatur und am Solarmodul und zeigt in der Karte „Alle Lambda-Entitäten“ die Registernummern. Voraussetzung bleibt **Home Assistant 2026.9.0 oder neuer**.

Alle Einzeländerungen stehen im [Changelog](https://github.com/grexha/lambda_heat_pumps/blob/main/CHANGELOG.md){:target="_blank" rel="noopener noreferrer"}. Die Releases davor stehen unter [Release 3.7](release-3-7.md).

!!! warning "Breaking Changes: nur mit Solarmodul"
    Register 4004 des Solarmoduls ist jetzt eine Temperatur, keine Leistung mehr. Wer kein Solarmodul hat, ist nicht betroffen.

    - **`…sol1_power_current` wechselt von kW auf °C.** Die Entitäts-ID bleibt gleich, deshalb fällt zunächst nichts auf. Prüfen Sie Automationen und Templates, die den Sensor nutzen: Ein Schwellwert (`numeric_state`) oder eine Rechnung in kW liefert ab jetzt falsche Ergebnisse.
    - **`…sol1_energy_total` entfällt.** Entfernen Sie ihn aus dem Energie-Dashboard, aus Automationen und Karten und löschen Sie danach die Entität.
    - **Statistik freigeben:** Home Assistant hält die Langzeitstatistik von `…sol1_power_current` an. Die Meldung steht **nicht** unter Reparaturen, sondern unter **Einstellungen → Werkzeuge → Statistik** („Die Maßeinheit hat sich geändert“). In der Zeile des Sensors auf **Beheben** klicken, die erste Auswahl behalten („Die Maßeinheit der historischen statistischen Werte von „kW“ auf „°C“ aktualisieren, ohne Konvertierung.“) und bestätigen. Die Zahlen waren schon immer °C.

## Neu in 3.8.0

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
- **Doku:** [Welche Entitäten das Puffer-Soll braucht](../Anwender/lambda-cockpit-einstellungen.md#welche-entitaten-das-puffer-soll-braucht), mit dem Hinweis, warum es ohne Wärmebedarf leer bleibt.

!!! info "Nach dem Update"
    1. **Home Assistant neu starten**, wie nach jedem Update der Integration.
    2. **Im Browser die Seite einmal neu laden (F5).** In der Companion-App die App ganz schließen und neu öffnen.
    3. **Nur mit Solarmodul:** die Schritte aus dem Kasten **Breaking Changes** oben erledigen.

    Das Dashboard „Lambda Cockpit“ muss nicht neu geschrieben werden.

## Versionen 3.8

| Version | Wichtigste Änderung |
|---|---|
| 3.8.0 | Außentemperatur ab V0.0.10-3K; Solar-Register 4004 als Temperatur Speicher 2; Registernummer in der Entitäten-Karte; Weihnachtsmütze; Diagnose ohne Namen |
