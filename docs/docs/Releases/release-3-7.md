---
title: "Release 3.7"
---

# Release 3.7

*Zuletzt geändert am 11.12.2026*

**3.7.6 ist das aktuelle Release** (06.12.2026). Das Cockpit zeigt ein Foto der Lambda in der Farbe des Betriebszustands und eine zweite Wärmepumpe; die Schaltpunkte des Heizkreises sind korrigiert, und die Warnungen von Home Assistant 2026.12 sind beseitigt. 3.7.5 (29.11.2026) zeigte die Vorlaufwerte direkt in der Heizkurve und brachte eine helle Darstellung des Cockpits und einen Schalter für den Wärmefahrplan. 3.7.4 (29.11.2026) korrigierte die Heizzyklen nach dem Abtauen, die Anzeige des PV-Überschusses bei der Kodierung `neg` und bringt im Cockpit einen Tab **Einstellungen**. Das Cockpit folgt jetzt den Optionen der Integration, ohne neu geschrieben zu werden. 3.7.1 (14.11.2026) erweiterte das Lambda Cockpit um mehrere Heizkreise, Kompressorstarts und eine Hilfe zu jeder Kachel. 3.7.0 (09.11.2026) brachte das **Lambda Cockpit** mit: ein fertiges Dashboard für die Wärmepumpe, das die Integration auf Wunsch selbst anlegt. Dazu kommen neue Sensoren für Laufzeiten und Umschaltungen sowie einige Korrekturen. Voraussetzung bleibt **Home Assistant 2026.9.0 oder neuer**.

Alle Einzeländerungen stehen im [Changelog](https://github.com/grexha/lambda_heat_pumps/blob/main/CHANGELOG.md){:target="_blank" rel="noopener noreferrer"}. Wer von 2.x kommt, liest zuerst [Release 3.6](release-3-6.md).

## Neu in 3.7.7 (noch nicht veröffentlicht)

- **Zirkulation und Warmwasser sofort starten:** Je Boiler zwei neue Schaltflächen, **Zirkulationsintervall starten** (Register 2006) und **Warmwasser sofort aufheizen** (Register 2007). Ein Druck schickt eine einmalige Startanforderung an die Lambda; geschrieben wird nur der Wert 1. Im Cockpit stehen sie als **Zirkulation starten** und **WW jetzt aufheizen** unter dem Warmwasserspeicher, dazu der Zustand der Zirkulationspumpe. Details: [Brauchwasser](../Anwender/lambda-cockpit-kacheln.md#brauchwasser).
- **Nur wenn die Steuerung es kann:** Die Schaltflächen gibt es nur, wenn die Firmware die Register ausliefert. Antwortet die Steuerung dort mit einem Sonderwert, legt die Integration sie nicht an; kommt der Sonderwert später, sind sie nicht verfügbar. Ältere Firmware bekommt keine Schaltflächen und sieht im Cockpit nichts davon.
- **Aktion `read_modbus_register`:** Fragt man ein Register ab, das die Lambda nicht hat, steht kein Fehler mehr im Log. Die Antwort ist `{"value": null, "served": false}`. Details: [Aktionen](../Anwender/aktionen-modbus.md#read_modbus_register).
- **Diagnose ohne Namen:** Der Diagnose-Download enthält nicht mehr den Namen des Eintrags und die Entitäts-IDs der gewählten Raumthermometer und des PV-Sensors; sie stehen dort als `**REDACTED**`. Diagnosedateien landen oft in öffentlichen Issues. Registerwerte, Module und Zähler bleiben für die Fehlersuche drin.
- **Meldung „Unbekannte Firmware-Version“:** nennt die Schritte nummeriert und sagt, was danach passiert.
- **Doku:** [Welche Entitäten das Puffer-Soll braucht](../Anwender/lambda-cockpit-einstellungen.md#welche-entitaten-das-puffer-soll-braucht), mit dem Hinweis, warum es ohne Wärmebedarf leer bleibt. Die beiden Schaltflächen stehen in der [Sensoren-Übersicht](../Anwender/sensoren-uebersicht.md#warmwasserspeicher-boiler) und haben in der Karte „Alle Lambda-Entitäten“ einen Erklärtext.

!!! info "Nach dem Update"
    1. **Home Assistant neu starten**, wie nach jedem Update der Integration.
    2. **Im Browser die Seite einmal neu laden (F5).** In der Companion-App die App ganz schließen und neu öffnen.

    Das Dashboard „Lambda Cockpit“ muss nicht neu geschrieben werden. Ein vorhandenes Cockpit findet die beiden Schaltflächen selbst, sobald die Steuerung sie anbietet.

## Neu in 3.7.6

- **Foto der Lambda im Cockpit:** Statt der Zeichnung zeigt der obere Bereich ein Foto der Wärmepumpe. Es leuchtet in der Farbe des Betriebszustands, z. B. orange beim Heizen, blau bei Warmwasser, eisblau beim Abtauen, rot bei einem Fehler. Hinter dem Gitter dreht der Lüfter, solange der Verdichter läuft. Alle Farben: [Lambda Cockpit (technisch)](../Entwickler/lambda-cockpit.md#farben-der-betriebsarten).
- **Zweite Wärmepumpe im Cockpit:** Sie steht im Bild versetzt hinter der ersten, in ihrer eigenen Farbe. Ihr Betriebszustand, ihre Fehler und ihr Heizstab erscheinen oben mit „WP 2“. Die Kacheln der Wärmepumpe im oberen Bereich zeigen beide Werte nebeneinander („VL 1 · 2“). Laufzeiten heute, Energie heute und Effizienz haben einen Umschalter **WP 1 | WP 2**. Mit einer Wärmepumpe bleibt alles wie bisher. Details: [Mehrere Wärmepumpen](../Anwender/lambda-cockpit.md#mehrere-warmepumpen).
- **Schaltpunkte:** Die Beschriftung unter jedem Balken steht in der Reihenfolge der Werte. Der Block des Heizkreises zeigt „läuft“ im Heiz- und Eco-Betrieb und ist als „geschätzt“ gekennzeichnet. Die Kopie der maximalen Vorlauftemperatur des Heizkreises nimmt Werte bis 70 °C.
- **Home Assistant 2026.12:** Keine Abkündigungs-Warnungen der Integration mehr im Log. Die Integration läuft weiter ab Home Assistant 2026.9.

!!! info "Nach dem Update"
    1. **Home Assistant neu starten**, wie nach jedem Update der Integration.
    2. **Im Browser die Seite einmal neu laden (F5).** Ein offener Tab behält sonst die alte Cockpit-Karte. Den Browser neu zu starten oder den Cache zu leeren ist nicht nötig: Nach dem Neustart lädt der Browser die Karte unter einer neuen Adresse.
    3. **Companion-App:** Die App ganz schließen (auch aus der App-Übersicht) und neu öffnen. Zeigt sie danach noch das alte Cockpit, in den Einstellungen der App unter *Companion App* den Frontend-Cache zurücksetzen.

    Das Dashboard „Lambda Cockpit“ muss nicht neu geschrieben werden. Ein vorhandenes Cockpit findet die Entitäten einer zweiten Wärmepumpe selbst. Wer sie fest im Dashboard haben möchte, ruft die Aktion `lambda_heat_pumps.generate_dashboard` auf; eigene Änderungen am Cockpit-Dashboard gehen dabei verloren.

## Neu in 3.7.5

- **Vorlaufwerte in der Heizkurve** ([#156](https://github.com/grexha/lambda_heat_pumps/issues/156)): VL Soll (gelb, gestrichelt) und VL ist (orange) als waagerechte Linien, VL berechnet als Punkt auf der Linie „AT berechnet“, AT ist als gestrichelte senkrechte Linie. Eine Werteliste unten rechts in der Grafik (VL berechnet, Offset, VL Soll, VL ist, Soll − berechnet) ersetzt die Zeile unter der Kurve. Liegen der weiße Punkt und die gelbe Linie aufeinander, passt die Kopie der Heizkurve zur Lambda. Details: [Heizkurve](../Anwender/lambda-cockpit-kacheln.md#heizkurve).
- **Hell oder dunkel:** Im Tab Einstellungen unter **Darstellung**: Dunkel (Standard, wie bisher), Hell oder Automatisch (wie Home Assistant und damit wie das Gerät). Gilt für Cockpit, Heizkreis-Reiter und Entitäten-Übersicht. Details: [Darstellung](../Anwender/lambda-cockpit-einstellungen.md#darstellung).
- **Schalter „Wärmefahrplan ist in der Lambda aktiviert“** (Standard an): Wer den Wärmefahrplan nicht nutzt, blendet damit alles dazu aus. Der Schalter steuert nur die Anzeige. Details: [Wärmefahrplan](../Anwender/lambda-cockpit-einstellungen.md#warmefahrplan).
- **Einstellungen wirken sofort** auf allen Lambda-Karten der Seite, auch auf den Heizkreis-Reitern.
- **Doku:** Screenshots für die Optionen und die [Attribute](../Anwender/attribute-sensoren-de.md), mit allen eigenen Attributen der Integration.

## Neu in 3.7.4

- **Tab „Einstellungen“ im Cockpit** ([#179](https://github.com/grexha/lambda_heat_pumps/issues/179), [#181](https://github.com/grexha/lambda_heat_pumps/issues/181)): Schaltfläche *Einstellungen* im Bereich *Aktionen*. Dort lassen sich einstellen:
    - der **Puffer-Sollwert** aus einem beliebigen Temperatursensor, sonst gilt der Wert der Lambda (Register 3004),
    - die **Ausweichrechnung** für den Puffer-Sollwert (höchster Heizkreis-Soll + Puffer-Offset), standardmäßig aus. Sie hilft bei Steuerungen, die Register 3004 nicht liefern,
    - **Heizkörper oder Fußbodenheizung** je Heizkreis.

    Die Einstellungen liegen in Home Assistant und überstehen das Neuschreiben des Dashboards. Details: [Lambda Cockpit: Einstellungen](../Anwender/lambda-cockpit-einstellungen.md).
- **Das Cockpit folgt den Optionen** ([#162](https://github.com/grexha/lambda_heat_pumps/issues/162)): Raumthermostat-Steuerung, Raumfühler je Heizkreis, PV-Überschuss, PV-Quelle und Kodierung übernimmt das Cockpit sofort. Nach einer Änderung der Optionen muss es nicht mehr aus- und eingeschaltet werden. Raumwert, Raum-Soll und Regler zeigt ein Heizkreis nur, wenn für ihn ein Raumfühler gewählt ist.
- **Neue Attribute** für eigene Dashboards und Automationen:
    - `hcN_operating_state`: `room_thermostat`, `room_sensor`
    - `emgr_actual_power`: `pv_surplus`, `pv_surplus_mode`, `pv_source`
- **Doku:** Die [Heizkreis-Kachel](../Anwender/lambda-cockpit-kacheln.md#heizkreis) mit Bild und Erklärung aller Werte, der [PV-Überschuss](../Anwender/pv_ueberschuss_steuerung.md) bei `pos` und `neg` und eine Anleitung, [Energiezähler nach falscher Registerreihenfolge zu korrigieren](../Anwender/zaehler-korrigieren-registerreihenfolge.md).

### Korrekturen in 3.7.4

- **Heizzyklen zu hoch** ([#183](https://github.com/grexha/lambda_heat_pumps/issues/183)): Die Rückkehr in die Betriebsart, die ein Abtauen unterbrochen hat, zählt nicht mehr als neuer Heiz- oder Warmwasser-Zyklus. Geprüft gegen das Lambda-Display: Es zählt Warmwasser → Heizen als Heizstart, die Rückkehr nach dem Abtauen nicht. Der Abtauzähler bleibt unverändert.
- **PV-Überschuss mit Kodierung `neg`** ([#169](https://github.com/grexha/lambda_heat_pumps/issues/169)): Das Cockpit zeigt einen Netzbezug nicht mehr als PV-Überschuss. Bei `neg` gehört der Wert des Zweirichtungs-Netzzählers dorthin (Bezug positiv, Einspeisung negativ).
- **Kodierung `pos`:** Ein Überschuss über 32.767 W erscheint nicht mehr negativ (Idee aus PR #158).
- **Soll-Vorlauf fehlt im Heizbetrieb:** Ein übrig gebliebener Sensor aus einer früheren Firmware-Auswahl verdeckt nicht mehr den gültigen Soll-Vorlauf.

!!! warning "Heizzyklen steigen langsamer"
    Ab 3.7.4 zählen die Heizzyklen deutlich weniger, bei vielen Abtauungen etwa die Hälfte. Bisherige Werte bleiben stehen. Wer Automationen mit Schwellen auf Zyklen pro Tag hat, muss sie eventuell anpassen.

## Korrekturen in 3.7.3 und 3.7.2

- **Tageszähler** ([#176](https://github.com/grexha/lambda_heat_pumps/issues/176), 3.7.3): Die Tageszähler für Zyklen gehen um Mitternacht wieder auf 0, auch wenn der Vortagessensor deaktiviert ist.
- **Version** ([#173](https://github.com/grexha/lambda_heat_pumps/issues/173), 3.7.3): Manifest und Karten zeigen die richtige Versionsnummer.
- **Register-Attribut** (3.7.3): Jeder Registersensor nennt sein Modbus-Register im Attribut `modbus_register`, bei 32-Bit-Werten als Bereich (z. B. `1020-1021`).
- **Werte in kW, Wh, MWh oder Minuten** ([#168](https://github.com/grexha/lambda_heat_pumps/issues/168), 3.7.2): Stellen Sie die Einheit eines Sensors um, rechnet das Cockpit um, statt 0,00 kW zu zeigen.
- **Warmwasser unten** ([#170](https://github.com/grexha/lambda_heat_pumps/issues/170), 3.7.2): Die Warmwasser-Kachel zeigt auch den unteren Fühler.

## Neu in 3.7.1

- **Mehrere Heizkreise** ([#157](https://github.com/grexha/lambda_heat_pumps/issues/157)): Das Cockpit zeigt auf der Hauptseite die Kachel Heizbetrieb für jeden Heizkreis. Jeder Heizkreis bekommt einen eigenen Reiter mit Kachel, Heizkurve, Schaltpunkt und Grenzwerten. Mit einem Heizkreis bleibt alles wie bisher. Ein bestehendes Cockpit wird nicht von selbst neu geschrieben: Unter **Reparaturen** erscheint eine Meldung, die das anbietet und warnt, dass eigene Änderungen am Dashboard verloren gehen. Details: [Mehrere Heizkreise](../Anwender/lambda-cockpit.md#mehrere-heizkreise).
- **Neue Karte „Lambda Heizkreis“** (`custom:lambda-heating-circuit-card`) für eigene Dashboards, mit `circuit:` für den Heizkreis und `heating_type: radiator` für Heizkörper.
- **Kompressorstarts heute** im oberen Bereich ([#167](https://github.com/grexha/lambda_heat_pumps/issues/167)). Die drei Außentemperaturen stehen dafür neben dem Betriebszustand.
- **Vorlauf-Werte unter der Heizkurve** ([#156](https://github.com/grexha/lambda_heat_pumps/issues/156), [#128](https://github.com/grexha/lambda_heat_pumps/issues/128)): VL berechnet, VL Soll, VL ist und die Abweichung zwischen dem Soll der Lambda und dem berechneten Wert.
- **Hilfe zu jeder Kachel:** Ein kleines **?** öffnet den passenden Abschnitt der neuen Seite [Lambda Cockpit: die Kacheln](../Anwender/lambda-cockpit-kacheln.md) in einem neuen Tab. Dort steht auch, welche Werte vom Lambda-Display von Hand übertragen werden müssen.
- **Hinweise im Cockpit** ([#163](https://github.com/grexha/lambda_heat_pumps/issues/163)): Die Schaltpunkte erinnern daran, die kopierten Einstellwerte mit dem Display abzugleichen; die Heizkurve weist auf eine nicht passende Kopie der Heizkurve hin.

### Korrekturen in 3.7.1

- **Home Assistant 2026.11:** keine Veraltet-Warnungen mehr zu den Thermostaten für Warmwasser und Raum.
- **Suche in der Entitäten-Übersicht** ([#160](https://github.com/grexha/lambda_heat_pumps/issues/160)): Das Suchfeld verliert nach jedem Buchstaben nicht mehr den Fokus.
- **Heizkreis ohne eigenen Rücklauffühler:** kein leeres Rücklauf-Feld und kein leerer Schaltpunkt mehr.
- **Dashboard entfernen:** Ausschalten der Option entfernt das Dashboard auch dann, wenn die Integration früher gelöscht und neu eingerichtet wurde.

## Was neu ist in 3.7.0

- **Lambda Cockpit:** Unter **Konfigurieren** → **Dashboard „Lambda Cockpit“ installieren** legt die Integration ein Dashboard an: Wärmepumpe mit Betriebszustand, Warmwasser, Heizkreis, Heizkurve mit Wärmefahrplan, Schaltpunkte, Laufzeiten, Energie und Arbeitszahlen, dazu eine Übersicht aller Entitäten mit Erklärung. Nach dem Einschalten erscheint eine Reparaturmeldung, über die Home Assistant neu startet. Ausschalten entfernt das Dashboard wieder. Anleitung: [Lambda Cockpit](../Anwender/lambda-cockpit.md).
- **Bedienung im Cockpit:** Warmwasser-Solltemperatur, Offset der Heizkurve, Raum-Soll und maximale Puffertemperatur lassen sich direkt einstellen; die Werte gehen per Modbus an die Lambda.
- **Neue Sensoren** (für alle, auch ohne Dashboard):
    - Laufzeit Heizen, Warmwasser, Abtauen und Heizstab, gesamt und täglich.
    - Umschaltungen Heizen → Warmwasser, gesamt und täglich.
    - Außentemperatur, mit der die Lambda laut Wärmefahrplan rechnet (aus Soll-Vorlauf und Heizkurve zurückgerechnet).
- **Neue Regler:** Raum-Soll (Register 5051) auch ohne Raumthermostat-Steuerung, maximale Puffertemperatur (Register 3050).
- **Karten für eigene Dashboards:** `custom:lambda-cockpit-card` und `custom:lambda-entities-card` stehen nach der Installation immer zur Verfügung, auch ohne die Option.
- **Aktion** `lambda_heat_pumps.generate_dashboard` stellt ein von Hand gelöschtes Cockpit wieder her.

## Korrekturen in 3.7.0

- **Einzeln aktivierte Perioden-Sensoren bleiben aktiv.** Seit 3.6.1 hat das Speichern der Optionen aus einem beliebigen Grund (z. B. für das Cockpit) alle Perioden-Sensoren deaktiviert, wenn **Perioden-Energiesensoren aktivieren** aus war, auch einzeln eingeschaltete wie `hp1_compressor_start_cycling_daily`. Jetzt greift der Schalter nur noch, wenn Sie ihn tatsächlich umlegen.
- **Außentemperatur bei −0,1 °C** ([#153](https://github.com/grexha/lambda_heat_pumps/issues/153)): Der Wert wurde für einen Sonderwert gehalten, der Sensor sprang um den Gefrierpunkt ständig auf „unbekannt“.
- **Docker und ältere Installationen** ([#149](https://github.com/grexha/lambda_heat_pumps/issues/149)): `tmodbus` ab 0.6.1 ist jetzt eine eigene Anforderung.
- **Firefox:** Das Cockpit zeigte statt der Karten einen Konfigurationsfehler.

## Update

1. Integration in HACS aktualisieren und Home Assistant neu starten.
1. **Nach jedem Update** die Cockpit-Seite im Browser einmal neu laden (Strg+F5; in der Companion App den Frontend-Cache zurücksetzen). Bei mehreren Heizkreisen die Reparaturmeldung **„Weitere Heizkreise zum Lambda Cockpit hinzufügen“** absenden, wenn Sie die neuen Reiter möchten.
2. Wer das Cockpit möchte: Option einschalten und der Anleitung [Lambda Cockpit](../Anwender/lambda-cockpit.md) folgen. Danach die Seite im Browser einmal neu laden.
3. **Perioden-Sensoren prüfen**, falls Sie unter 3.6.1 die Optionen gespeichert und danach einzelne Tages- oder Monatszähler vermisst haben: Diese wurden damals deaktiviert. Unter **Einstellungen** → **Entitäten** wieder aktivieren; das Update holt sie nicht von selbst zurück.

## Versionen 3.7

| Version | Wichtigste Änderung |
|---|---|
| 3.7.7 (noch nicht veröffentlicht) | Zirkulation und Warmwasser sofort starten (Register 2006/2007), nur wenn die Firmware sie ausliefert; Diagnose ohne Namen; `read_modbus_register` ohne Fehler bei fehlendem Register |
| 3.7.6 | Foto der Lambda im Cockpit; zweite Wärmepumpe im Cockpit; Schaltpunkt Heizkreis korrigiert; keine Warnungen unter Home Assistant 2026.12 |
| 3.7.5 | Vorlaufwerte in der Heizkurve (#156); Darstellung hell oder dunkel; Schalter Wärmefahrplan; Einstellungen wirken sofort |
| 3.7.4 | Tab „Einstellungen“ (Puffer-Sollwert, Ausweichrechnung, Heizkörper/Fußbodenheizung); Cockpit folgt den Optionen; Heizzyklen nach Abtauen (#183); PV-Kodierung `neg` im Cockpit (#169); Soll-Vorlauf bei verwaistem Sensor |
| 3.7.3 | Tageszähler gehen um Mitternacht auf 0 (#176); Puffer-Sollwert aus Register 3004 (#179); Attribut `modbus_register`; Versionsnummer (#173) |
| 3.7.2 | Einheiten kW/Wh/MWh/min im Cockpit (#168); Warmwasser unten (#170) |
| 3.7.1 | Mehrere Heizkreise im Cockpit, Karte „Lambda Heizkreis“, Kompressorstarts heute, Vorlauf-Werte unter der Heizkurve, Hilfeseite je Kachel; Thermostate ohne Veraltet-Warnung in HA 2026.11 |
| 3.7.0 | Lambda Cockpit; Sensoren für Laufzeiten und Umschaltungen; Außentemperatur Wärmefahrplan; Regler Raum-Soll und maximale Puffertemperatur; Perioden-Schalter greift nur noch beim Umlegen |
| 3.6.3 (nicht einzeln veröffentlicht, in 3.7.0 enthalten) | Außentemperatur −0,1 °C nicht mehr „unbekannt“ (#153); `tmodbus>=0.6.1` als eigene Anforderung (#149) |
