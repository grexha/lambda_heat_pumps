---
title: "Release 3.8"
---

# Release 3.8

*Zuletzt geändert am 30.12.2026*

Das aktuelle Release steht unter [Release 3.9](release-3-9.md). 3.8.1 (28.12.2026) brachte im Cockpit eine Kachel für das Solarmodul und die Firmware V1.0.9-3K. 3.8.0 (22.12.2026) brachte Korrekturen bei der Außentemperatur und am Solarmodul und zeigt in der Karte „Alle Lambda-Entitäten“ die Registernummern. Voraussetzung bleibt **Home Assistant 2026.9.0 oder neuer**.

Alle Einzeländerungen stehen im [Changelog](https://github.com/grexha/lambda_heat_pumps/blob/main/CHANGELOG.md){:target="_blank" rel="noopener noreferrer"}. Die Releases davor stehen unter [Release 3.7](release-3-7.md).

!!! warning "Breaking Changes: nur mit Solarmodul"
    Register 4004 des Solarmoduls ist jetzt eine Temperatur, keine Leistung mehr. Wer kein Solarmodul hat, ist nicht betroffen.

    - **`…sol1_power_current` wechselt von kW auf °C.** Die Entitäts-ID bleibt gleich, deshalb fällt zunächst nichts auf. Prüfen Sie Automationen und Templates, die den Sensor nutzen: Ein Schwellwert (`numeric_state`) oder eine Rechnung in kW liefert ab jetzt falsche Ergebnisse.
    - **`…sol1_energy_total` entfällt.** Entfernen Sie ihn aus dem Energie-Dashboard, aus Automationen und Karten und löschen Sie danach die Entität.
    - **Statistik freigeben:** Home Assistant hält die Langzeitstatistik von `…sol1_power_current` an. Die Meldung steht **nicht** unter Reparaturen, sondern unter **Einstellungen → Werkzeuge → Statistik** („Die Maßeinheit hat sich geändert“). In der Zeile des Sensors auf **Beheben** klicken, die erste Auswahl behalten („Die Maßeinheit der historischen statistischen Werte von „kW“ auf „°C“ aktualisieren, ohne Konvertierung.“) und bestätigen. Die Zahlen waren schon immer °C.

## Neu in 3.8.1

- **Kachel „Solar“ im Cockpit:** Kollektortemperatur, Temperatur Speicher 1 und Zustand des Solarmoduls, mit Pumpensymbol. Über dem Kollektor steht eine Sonne; liefert das Modul Wärme, drehen sich ihre Strahlen und Lichtstrahlen fallen auf den Kollektor. Nach Sonnenuntergang steht dort ein Mond. Die Kachel erscheint nur mit Solarmodul und auch in vorhandenen Dashboards von selbst. Die Idee und die Kachel stammen von unnamed0ne ([#200](https://github.com/grexha/lambda_heat_pumps/pull/200){:target="_blank" rel="noopener noreferrer"}), danke dafür. Details: [Solar](../Anwender/lambda-cockpit-kacheln.md#solar).
- **Anheben beim Überfahren:** Nur noch, was sich anklicken lässt, hebt sich beim Überfahren mit der Maus leicht an, auch einzelne Werte wie die Ringe der Effizienz. Laufzeiten, Energie, Effizienz, Heizkurve, Schaltpunkte und Grenzwerte bleiben als Ganzes ruhig. Auf Touch-Bildschirmen gibt es den Effekt nicht.
- **Helles Design:** Die Schaltflächen „Zirkulation starten“ und „WW jetzt aufheizen“ sind jetzt auch im hellen Design hell und gut lesbar.
- **Firmware V1.0.9-3K:** ist wählbar und wie V1.0.8-3K eingerichtet. Wer bisher V1.0.8-3K für eine V1.0.9 gewählt hat, kann unter **Neu konfigurieren** umstellen; an den Entitäten ändert sich dadurch nichts. Details: [Firmware-Version ändern](../Anwender/firmware-wechsel.md).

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
| 3.8.1 | Cockpit-Kachel Solar; Anheben nur bei klickbaren Elementen; Schaltflächen im hellen Design; Firmware V1.0.9-3K |
| 3.8.0 | Außentemperatur ab V0.0.10-3K; Solar-Register 4004 als Temperatur Speicher 2; Registernummer in der Entitäten-Karte; Weihnachtsmütze; Diagnose ohne Namen |
