---
title: "Lambda Cockpit: die Kacheln"
---

# Lambda Cockpit: die Kacheln

*Zuletzt geändert am 01.01.2027*

Diese Seite erklärt jeden Teil des [Lambda Cockpits](lambda-cockpit.md). Das Symbol **?** oben an einer Kachel führt direkt zum passenden Abschnitt. Die kleinen **i** in den Kacheln klappen dagegen eine Kurzinfo direkt im Cockpit auf.

Ein Klick auf einen Wert öffnet seinen Verlauf. Was sich anklicken lässt, hebt sich beim Überfahren mit der Maus leicht an: ganze Kacheln wie Brauchwasser oder Puffer, aber auch einzelne Werte wie die Ringe der Effizienz. Kacheln, die sich nicht als Ganzes öffnen, etwa Laufzeiten oder Schaltpunkte, bleiben ruhig. Ein „–“ heißt: Die Entität hat gerade keinen Wert oder ist deaktiviert.

Die Bilder auf dieser Seite zeigen die dunkle Darstellung. Hell oder passend zu Home Assistant stellen Sie das Cockpit im Tab [Einstellungen](lambda-cockpit-einstellungen.md#darstellung) um; Aufbau und Werte bleiben gleich.

!!! note "Werte aus dem Lambda-Display von Hand übertragen"
    Einige Werte im Cockpit sind **Kopien** der Einstellungen am Lambda-Display: die Stützpunkte der Heizkurve, die Hysteresen, die Spreizung, die Heizgrenze und die maximalen Temperaturen. Sie lassen sich leider nicht automatisch auslesen, weil die Lambda sie nicht per Modbus bereitstellt. Übertragen Sie sie einmal von Hand (Gerät → **Konfiguration**). Solange sie nicht stimmen, stimmen auch Heizkurve, Schaltpunkte und Heizgrenze im Cockpit nicht. Eine Änderung dieser Kopien verstellt die Lambda nicht.

## Oberer Bereich

**Betriebszustand** der Wärmepumpe (z. B. Heizbetrieb, Warmwasser, Abtauen) und seit wann er gilt. Daneben erscheinen bei Bedarf eine Fehlermeldung mit Nummer und der Hinweis **Heizstab**, wenn der Heizstab läuft.

**Außentemperaturen** rechts daneben:

- **AT Wärmefahrplan:** die Außentemperatur, mit der die Lambda laut Wärmefahrplan gerade rechnet. Die Integration rechnet sie aus dem Soll-Vorlauf über die Heizkurve zurück; sie stimmt nur, wenn die Kopie der Heizkurve zur Lambda passt (siehe [Heizkurve](#heizkurve)). Nutzen Sie den Wärmefahrplan nicht, blenden Sie sie in den [Einstellungen](lambda-cockpit-einstellungen.md#warmefahrplan) aus.
- **AT berechnet:** die von der Lambda berechnete (gemittelte) Außentemperatur.
- **AT ist:** die gemessene Lufttemperatur am Eingang der Wärmepumpe.

**Die Grafik der Wärmepumpe:** Das Gerät leuchtet in der Farbe des Betriebszustands, z. B. orange beim Heizen, blau bei Warmwasser, eisblau beim Abtauen (alle Farben: [Lambda Cockpit technisch](../Entwickler/lambda-cockpit.md#farben-der-betriebsarten)). Der Lüfter dreht, solange der Verdichter läuft, und umso schneller, je höher die Leistung ist. Steht der Verdichter, steht auch der Lüfter. Bei einer zweiten Wärmepumpe steht diese versetzt dahinter, in ihrer eigenen Farbe. Links darüber und darunter erscheinen PV-Leistung und Hausbatterie, wenn sie in der Karte eingetragen sind (siehe [Stromquelle und Netzentgelt](#stromquelle-und-netzentgelt)).

**Die Werte der Wärmepumpe:**

| Wert | Bedeutung |
|---|---|
| Soll-VL / Soll WW | Vorlauf-Soll für den Heizbetrieb, im Warmwasserbetrieb das Warmwasser-Soll |
| VL, RL | Vorlauf und Rücklauf der Wärmepumpe |
| Verdichter | Leistung des Verdichters in Prozent |
| Abgabe, Aufnahme | Wärmeleistung und elektrische Leistung gerade jetzt |
| AZ | Arbeitszahl gerade jetzt (Abgabe ÷ Aufnahme) |
| Strom heute, AZ Tag | Strom seit Mitternacht und die Arbeitszahl des Tages |
| Laufzeit heute | Laufzeit des Verdichters seit Mitternacht; bei eingeschalteter PV-Überschuss-Steuerung steht hier stattdessen der **PV-Überschuss** |
| Abtauungen, Umschaltungen | Abtauungen und Wechsel von Heizen zu Warmwasser seit Mitternacht |
| Kompressorstarts heute | Starts des Verdichters seit Mitternacht. Zusammen mit der Laufzeit zeigt der Wert, wie stark die Wärmepumpe taktet |

**Zwei Wärmepumpen:** Jede Kachel außer Soll-VL/Soll WW und PV-Überschuss zeigt beide Werte nebeneinander, links Wärmepumpe 1, rechts Wärmepumpe 2 (z. B. „VL 1 · 2“). Die Einheit steht nach dem zweiten Wert, die Laufzeit heute steht kurz als Stunden:Minuten.

## Brauchwasser

Der Warmwasserspeicher. Oben links steht die eingestellte Solltemperatur, oben rechts der Zustand (z. B. „STBY“, „Heizen“). Im Speicher stehen die Temperaturen am oberen und am unteren Fühler; ohne unteren Fühler nur die obere in der Mitte.

**Zirkulation:** Rechts am Speicher sitzt ein Pumpensymbol für die Zirkulationspumpe, grün, solange sie läuft, sonst grau. Darunter steht „Zirku“ und, während sie läuft, „läuft“. Nach einem Lauf steht dort eine halbe Stunde lang „vor … min“, aber nur, wenn das Cockpit das Ende des Laufs selbst gesehen hat. Nach einem Neustart von Home Assistant oder dem Neuladen der Seite weiß das Cockpit nicht, wann die Pumpe zuletzt lief, und lässt die Angabe weg. Meldet die Steuerung keine Zirkulationspumpe (Zustand „unbekannt“), gibt es weder Symbol noch Text.

**Solltemperatur:** stellt die Warmwasser-Temperatur der Lambda (wird in die Lambda geschrieben).

**Zirkulation starten** und **WW jetzt aufheizen** (ab 3.8.0): Zwei Knöpfe über dem Speicher. Ein Druck schickt eine einmalige Startanforderung an die Lambda: „Zirkulation starten“ startet ein Zirkulationsintervall (Register 2006), „WW jetzt aufheizen“ startet sofort das Aufheizen des Warmwassers (Register 2007). Geschrieben wird nur der Wert 1, an den Einstellungen der Lambda ändert sich nichts. Den Rest entscheidet die Lambda selbst, z. B. wie lange die Zirkulation läuft und bis zu welcher Temperatur sie aufheizt.

Die Knöpfe gibt es nur mit dem neuen Display der Lambda und einer aktuellen Firmware, die diese Register ausliefert. Mit anderen Steuerungen fehlen sie. Antwortet die Steuerung dort nicht oder mit einem Sonderwert (kein Register, kein Fühler, keine Anforderung), legt die Integration die Knöpfe nicht an, und das Cockpit zeigt sie nicht. Kommt der Sonderwert erst später, sind die Knöpfe solange nicht verfügbar und verschwinden aus dem Cockpit. Dasselbe gilt für Pumpensymbol und Anzeige „Zirku“: Sie erscheinen nur, wenn die Steuerung den Zustand der Zirkulationspumpe meldet (Register 2005).

In Home Assistant heißen die beiden Schaltflächen **Zirkulationsintervall starten** und **Warmwasser sofort aufheizen** und gehören zum Gerät des Boilers. Sie lassen sich auch in Automationen nutzen (Aktion `button.press`), z. B. morgens vor dem Duschen.

## Puffer

Der Pufferspeicher mit den Temperaturen oben und unten. Oben links steht das Puffer-Soll. Es kommt in dieser Reihenfolge: der Sensor, den Sie unter [Einstellungen](lambda-cockpit-einstellungen.md#puffer-sollwert) gewählt haben, sonst der Puffer-Sollwert, den die Lambda meldet (Register 3004). Nur wenn beides fehlt und die [Ausweichrechnung](lambda-cockpit-einstellungen.md#ausweichrechnung) eingeschaltet ist, rechnet das Cockpit aus dem höchsten Heizkreis-Sollwert plus dem **Solltemperaturoffset Heizbetrieb** (eine Kopie vom Display, siehe Hinweis oben). Ohne Wert zeigt die Kachel „–“.

!!! tip "Puffer-Soll fehlt nach dem Update?"
    Bis 3.7.2 hat das Cockpit das Puffer-Soll immer selbst ausgerechnet. Seit 3.7.3 zeigt es den Wert, den die Lambda meldet, und die Rechnung ist seit 3.7.4 standardmäßig aus. Meldet Ihre Lambda kein Puffer-Soll, schalten Sie in den [Einstellungen](lambda-cockpit-einstellungen.md#ausweichrechnung) die **Ausweichrechnung** ein oder wählen dort einen eigenen Sensor. Die Einstellung bleibt bei Updates des Dashboards erhalten.

## Solar

Die Kachel für das Solarmodul (Solarthermie). Sie erscheint nur, wenn die Lambda ein Solarmodul hat, und zeigt nur an: Verstellt wird hier nichts.

| Wo | Bedeutung | Quelle |
|---|---|---|
| Neben dem Kollektor | **Kollektortemperatur** | Lambda, Register 4002 |
| Unten links | **Temperatur Speicher 1** | Lambda, Register 4003 |
| Oben rechts | **Zustand des Solarmoduls**, z. B. „Bereit“, „Solarbetrieb“ (Lambda: `HEATING`) oder „Störung“ | Lambda, Register 4001 |

Das Pumpensymbol ist grün, solange das Solarmodul „Solarbetrieb“ meldet, sonst grau. Es folgt dem Zustand des Moduls, denn ein eigenes Register für die Solarpumpe ist nicht bekannt.

Über dem Kollektor steht tagsüber eine Sonne. Meldet das Modul „Solarbetrieb“, drehen sich ihre Strahlen und Lichtstrahlen fallen auf den Kollektor. Nach Sonnenuntergang steht dort wie bei der PV-Anzeige ein Mond. Tag und Nacht kommen aus `sun.sun`; ohne diese Entität zeigt die Kachel immer die Sonne.

**Kein Solarertrag:** Einen Ertrag in kWh zeigt die Kachel nicht, weil das Modbus-Protokoll der Lambda dafür kein Register hat.

Bei zwei Solarmodulen zeigt die Kachel das erste. Die Temperatur von Speicher 2 und die übrigen Werte stehen in der [Sensoren-Übersicht](sensoren-uebersicht.md#solarmodul-solar).

## Heizkreis

Die Kachel für einen Heizkreis: seine Temperaturen, sein Zustand und der Raum-Soll.

<img src="../assets/cockpit_heizkreis_de.png" alt="Heizkreis-Kachel mit Soll-Vorlauf, Rücklauf, Vorlauf, Raumtemperatur und Raum-Soll" style="width: 100%; max-width: 520px; height: auto; border-radius: 8px;">

**Die Werte in der Kachel** (Beispiel im Bild):

| Wo | Wert im Bild | Bedeutung | Quelle |
|---|---|---|---|
| Oben links, **◀ 35,0°** | 35,0 | **Soll-Vorlauf**, den die Lambda für diesen Heizkreis gerade berechnet. Er enthält Heizkurve, Vorlauf-Offset und gegebenenfalls die PV-Anhebung. Ohne Anforderung des Heizkreises (z. B. Sommer, Standby) meldet die Lambda 0, dann steht hier „–“. | Lambda, Register 5007 |
| Oben rechts | Heizbetrieb | **Zustand des Heizkreises**, z. B. Heizbetrieb, Eco, Standby | Lambda, Register 5001 |
| Links, **RL** | 30,0 | **Rücklauf** des Heizkreises | Lambda, Register 5003 |
| Mitte, **VL** | 35,0 | **Vorlauf** des Heizkreises, gemessen | Lambda, Register 5002 |
| Rechts oben | 20,0 | **Raumtemperatur**, gemessen vom Raumfühler, den Sie für diesen Heizkreis gewählt haben | Fühler aus Home Assistant |
| Rechts darunter, **◀ 21,0** | 21,0 | **Raum-Soll** des Heizkreises | Lambda, Register 5051 |
| Unten, **Raum-Soll** mit − und + | 21,0° | Stellt den Raum-Soll (wird in die Lambda geschrieben) | Lambda, Register 5051 |

Die Register gelten für Heizkreis 1. Jeder weitere Heizkreis liegt 100 höher, z. B. der Rücklauf von Heizkreis 2 in Register 5103.

Die Pumpe im Bild dreht, solange der Heizkreis heizt (Heizbetrieb oder Eco).

**Was nur unter Bedingungen erscheint:**

- **Rücklauf (RL):** nur, wenn an der Lambda für diesen Heizkreis ein **Rücklauffühler aktiviert** ist. Ohne Fühler liefert die Lambda keinen Rücklaufwert, und das Feld entfällt. Dann entfällt auch der Block Heizkreis unter [Schaltpunkte](#schaltpunkte), weil die Lambda dort mit dem Rücklauf rechnet.
- **Raumtemperatur, Raum-Soll und Regler „Raum-Soll“:** nur, wenn in den Optionen der Integration die **Raumthermostat-Steuerung** eingeschaltet ist **und für diesen Heizkreis ein Raumfühler** gewählt ist. Bei mehreren Heizkreisen kann jeder Kreis einen eigenen Fühler haben oder keinen. Ein Heizkreis ohne Fühler zeigt die drei Werte nicht. Ändern Sie die Optionen, folgt die Kachel nach dem Neuladen der Integration ohne weiteren Schritt.
- **Vorlauf (VL)** steht immer da. Ohne Wert zeigt das Feld „–“.

**Heizkörper oder Fußbodenheizung:** Das Bild zeigt Heizkörper. Die Darstellung stellen Sie je Heizkreis im Tab [Einstellungen](lambda-cockpit-einstellungen.md#heizkorper-oder-fubodenheizung) um.

Bei mehreren Heizkreisen steht diese Kachel für jeden Heizkreis auf der Hauptseite, nummeriert („Heizkreis 1“, „Heizkreis 2“ …). Heizkurve, Schaltpunkt und Grenzwerte stehen dann auf dem Reiter des jeweiligen Heizkreises (siehe [Karte Lambda Heizkreis](#karte-lambda-heizkreis)).

## Heizkurve

Die Heizkurve des Heizkreises: Vorlauf-Soll abhängig von der Außentemperatur, gezeichnet durch die drei Stützpunkte bei −22 °C, 0 °C und +22 °C. Der Punkt zeigt, wo der Heizkreis gerade steht. Der **Offset Heizkurve** verschiebt die ganze Kurve nach oben oder unten (wird in die Lambda geschrieben).

!!! note "Stützpunkte von Hand übertragen"
    Die drei Stützpunkte sind Kopien der Heizkurve am Lambda-Display. Sie lassen sich leider nicht automatisch auslesen. Bitte einmal von Hand übertragen. Mehr dazu unter [Heizkurve](heizkurve.md).

**Stützpunkte direkt im Cockpit ändern:** Die drei Kästchen unter der Kurve zeigen die Stützpunkte (links +22 °C, Mitte 0 °C, rechts −22 °C Außentemperatur). Ein Klick auf ein Kästchen öffnet den Stützpunkt; dort den Wert vom Lambda-Display eintragen. Kurve, **VL berechnet**, die Abweichung und **AT Wärmefahrplan** rechnen sofort mit dem neuen Wert. Dieselben Werte stehen auch am Gerät des Heizkreises unter **Konfiguration** (Heizkurve −22 °C, 0 °C, +22 °C); es ist egal, wo Sie sie eintragen.

Eine Änderung hier verstellt die Lambda nicht. Ändern Sie die Heizkurve am Display, tragen Sie die neuen Werte auch hier ein.

**Wärmefahrplan:** Rechnet die Lambda gerade mit einer anderen Außentemperatur als der berechneten, zeigt die Kachel die Verschiebung als grüne Linie. Nutzen Sie den Wärmefahrplan nicht, schalten Sie ihn in den [Einstellungen](lambda-cockpit-einstellungen.md#warmefahrplan) aus; dann entfallen Linie und Legende. Ob die Kopie der Heizkurve zur Lambda passt, zeigt die Abweichung **Soll − berechnet** in der Werteliste.

**Linien und Punkte in der Grafik:**

| Darstellung | Bedeutung |
|---|---|
| rote Kurve | die Heizkurve aus den drei Stützpunkten |
| blaue senkrechte Linie | **AT berechnet**, die gemittelte Außentemperatur, mit der die Lambda rechnet |
| grüne senkrechte Linie mit Punkt | **AT Wärmefahrplan**, nur wenn sie von AT berechnet abweicht und der Wärmefahrplan in den Einstellungen aktiv ist |
| hellgraue, gestrichelte senkrechte Linie | **AT ist**, die gemessene Außentemperatur, zum Vergleich mit der gemittelten |
| gelbe, gestrichelte waagerechte Linie | **VL Soll**, der Soll-Vorlauf, den die Lambda vorgibt |
| orange waagerechte Linie | **VL ist**, der gemessene Vorlauf des Heizkreises |
| weißer Punkt auf der blauen Linie | **VL berechnet**, der Vorlauf, den die Integration aus der Kopie der Heizkurve berechnet |

Liegen der weiße Punkt und die gelbe Linie aufeinander, passt die Kopie der Heizkurve zur Lambda. Die Achse wächst mit, wenn VL Soll oder VL ist außerhalb der Kurve liegen. Ein ausgekühlter Vorlauf unter 15 °C, etwa wenn der Heizkreis steht, dehnt sie nicht.

**Die Werteliste unten rechts in der Grafik**, in den Farben der Linien:

- **VL berechnet:** der Vorlauf, den die Integration aus der Kopie der Heizkurve berechnet.
- **Offset:** der Offset der Heizkurve.
- **VL Soll:** der Soll-Vorlauf, den die Lambda vorgibt.
- **VL ist:** der gemessene Vorlauf des Heizkreises.
- **Soll − berechnet:** die Abweichung. Ab 1 K ist sie gelb hervorgehoben; meist passt dann die Kopie der Heizkurve nicht.

Fehlt ein Wert, steht „–“ in der Liste und die Linie entfällt. Ein Klick auf einen Wert öffnet seinen Verlauf.

## Schaltpunkte

Wann die Wärmepumpe für Warmwasser, Puffer und Heizkreis startet und stoppt. Je Block: die Temperatur, an der die Lambda schaltet, Start- und Stopp-Schwelle und der Zustand („läuft – Stopp ab …“, „wartet – Start unter …“). Das **i** am Block erklärt die Rechnung mit den eingetragenen Werten.

- **Warmwasser:** Start = Soll + Einschalthysterese, Stopp = Soll + Ausschalthysterese, verglichen mit dem oberen Fühler.
- **Puffer:** wie Warmwasser; die Einschalthysterese wird zwischen dem Wert bei 25 °C und dem bei 50 °C umgerechnet, so wie die Lambda „T-Ein“ anzeigt.
- **Heizkreis:** Rücklauf-Soll = Soll-Vorlauf − Spreizung; Start und Stopp über die Hysteresen des Heizkreises. Ohne eigenen Rücklauffühler des Heizkreises entfällt dieser Block.

Rechts oben steht, ob gerade PV-Überschuss eingerechnet ist.

!!! note "Hysteresen von Hand übertragen"
    Hysteresen, Spreizung und Solltemperaturoffset sind Kopien der Einstellungen am Lambda-Display. Sie lassen sich leider nicht automatisch auslesen und starten mit Standardwerten. Bitte von Hand übertragen (Gerät Boiler, Puffer bzw. Heizkreis → **Konfiguration**). Danach den Hinweis in der Kachel mit **ausblenden** schließen; das gilt für den jeweiligen Browser.

## Grenzwerte

Maximale Temperaturen und die Heizgrenze. Jede Zeile trägt ein Etikett:

- **Lambda:** wird direkt in die Lambda geschrieben (z. B. Puffer max.).
- **Kopie:** Für diesen Wert gibt es kein Modbus-Register. Er wird nur im Cockpit verwendet, z. B. für die Heizgrenze bei den Schaltpunkten. Eine Änderung hier verstellt die Lambda nicht.

!!! note "Kopien von Hand übertragen"
    Die Werte mit dem Etikett **Kopie** (Heizkreis max. VL, WW max. Soll, Heizgrenze AT) lassen sich leider nicht automatisch auslesen. Bitte vom Lambda-Display von Hand übertragen und bei einer Änderung in der Lambda hier mitändern.

## Laufzeiten heute

Der Ring zeigt die Laufzeit des Verdichters seit Mitternacht, oben rechts den Anteil am bisherigen Tag. Daneben die Aufteilung auf Heizen, Warmwasser, Abtauen und Heizstab; der Rest ist „Ruhe/Sonst.“.

Darunter: **Starts Heizen**, **Starts WW** und **Umschaltungen** von Heizen zu Warmwasser seit Mitternacht.

Am Tag der Installation beginnen die Zähler erst ab diesem Zeitpunkt. Die Zeit davor erscheint als „Ruhe/Sonst.“, auch wenn die Wärmepumpe lief.

## Energie heute

Strom und Wärme seit Mitternacht, getrennt für Heizen und Warmwasser, jeweils mit der Arbeitszahl (AZ). Oben rechts der Strom des Tages insgesamt.

**Herkunft heute** (PV + Speicher gegenüber Netz) erscheint nur, wenn die passenden Sensoren in der Karte eingetragen sind (`eigen_tag`, `netz_tag`).

## Effizienz

Jahresarbeitszahlen (JAZ) aus den Zählern:

- **gesamt:** aus den Energiezählern der Lambda selbst, also über die ganze Laufzeit der Wärmepumpe. Ist ein [externer Stromzähler](Energieverbrauchsberechnung.md) eingetragen (ab Version 3.9.0), zählt dessen Strom: Der Ring rechnet dann mit allen Betriebsarten samt Standby aus den Zählern der Integration („seit HA“).
- **Heizen** und **Warmwasser:** aus den Zählern der Integration, also erst seit sie in Home Assistant zählen („seit HA“).

Arbeitszahlen je Tag, Monat und Jahr zeigt die [Auswertung](#auswertung).

## Stromquelle und Netzentgelt

Beide Kacheln sind optional und erscheinen nur, wenn die Angaben in der Karten-YAML stehen (siehe [Optionale Angaben in der Karten-YAML](lambda-cockpit.md#optionale-angaben-in-der-karten-yaml)).

- **Stromquelle aktuell:** woher der Strom der Wärmepumpe gerade kommt: PV, Speicher, Netz.
- **Netzentgelt-Fenster:** die Tarifzonen des Tages mit Preis, die aktuelle Zone und wie lange sie noch gilt.

## Aktionen

**Auswertung** zeigt Energie, Arbeitszahlen, Stunden und Starts für heute bis gesamt und je Monat, siehe [Auswertung](#auswertung).

**Funktionen & Zähler** zeigt Zähler, alle Entitäten und die eingeschalteten Funktionen, siehe [Funktionen & Zähler](#funktionen-zahler).

### Funktionen & Zähler

Die Schaltfläche **Funktionen & Zähler** öffnet ein Fenster mit drei Teilen. Die Zahl auf der Schaltfläche sagt, wie viele Funktionen aktiv sind.

- **Zähler:** Abtauungen heute und gesamt, Laufzeit seit dem Start bzw. Stillstand seit.
- **Alle Lambda-Entitäten:** die Übersicht aller Entitäten der Integration mit Erklärung und Suche. Bei Werten, die die Integration aus der Lambda liest, steht unter der Entitäts-ID das Register, z. B. „Reg. 1022-1023“ für einen 32-Bit-Wert. Die Suche findet auch die Registernummer.
- **Funktionen der Integration:** welche Schalter aus dem Options-Dialog an oder aus sind, ab Version 3.10.0 alle. Das **i** erklärt jede Funktion.

| Funktion | Ist sie an … |
|---|---|
| **Raumtemperatur an Lambda** | schickt die Integration die Raumtemperatur eines Sensors an die Lambda. „an“ steht hier nur, wenn für den Heizkreis ein Sensor gewählt ist. [Raumthermostat verwenden](optionen-config-flow.md#raumthermostat-verwenden) |
| **Kühlen** | hat jeder Heizkreis zusätzlich einen Kühlkreis mit eigener Solltemperatur. [Kühlen](optionen-config-flow.md#kuhlen) |
| **PV-Überschuss an Lambda** | meldet die Integration der Lambda den überschüssigen Solarstrom. [PV-Überschuss nutzen](optionen-config-flow.md#pv-uberschuss-nutzen) |
| **Perioden-Energiesensoren** | gibt es zu jedem Zähler auch Stunden-, Tages-, Monats- und Jahreswerte als Sensoren. [Perioden-Energiesensoren aktivieren](optionen-config-flow.md#perioden-energiesensoren-aktivieren) |
| **Dashboard „Lambda Cockpit“** | legt die Integration dieses Dashboard an. [Dashboard installieren](optionen-config-flow.md#dashboard-lambda-cockpit-installieren) |
| **PV und Strombezug auswerten** | hat die Auswertung die Reiter [PV-Ertrag und Strombezug](#pv-ertrag-und-strombezug). [PV und Strombezug auswerten](optionen-config-flow.md#pv-und-strombezug-auswerten) |

Das Fenster zeigt den Zustand nur an. Geschaltet wird unter **Einstellungen** → **Geräte & Dienste** → Lambda → **Konfigurieren**, siehe [Optionen der Integration](optionen-config-flow.md).

### Auswertung

Die Schaltfläche **Auswertung** (ab Version 3.9.0) öffnet ein Fenster mit den Reitern **Übersicht** und **Monate**, auf Wunsch auch [**PV-Ertrag** und **Strombezug**](#pv-ertrag-und-strombezug). Für die ersten beiden müssen Sie nichts einrichten: Die Werte kommen aus den vorhandenen Zählern und ihrer Langzeitstatistik in Home Assistant. Sie reichen so weit zurück, wie Home Assistant die Zähler schon aufzeichnet. Die Option **Perioden-Energiesensoren aktivieren** ist dafür nicht nötig. Bei zwei Wärmepumpen schalten Sie im Fenster zwischen WP 1 und WP 2 um.

#### Übersicht

Die Übersicht zeigt für die ganze Wärmepumpe und je Betriebsart Strom, Wärme, Arbeitszahl (AZ), Stunden und Starts für heute, gestern, diesen Monat, dieses Jahr und insgesamt. Ein Klick auf einen Wert unter **Heute** oder **Gesamt** öffnet seinen Verlauf, wenn eine Entität dahintersteht. Summen wie „Wärmepumpe gesamt“ mit externem Stromzähler und die AZ haben keinen.

**Heute** und **Gesamt** sind die aktuellen Zählerstände. **Gestern**, **Monat** und **Jahr** kommen aus der Langzeitstatistik und werden stündlich ergänzt. Das gilt auch für **Heute** bei „Wärmepumpe gesamt“ ohne externen Stromzähler und bei Werten, deren Tageszähler deaktiviert ist.

#### Monate

Die Tabelle zeigt die zwölf Monate eines Jahres und ihre Summe. Mit **‹** und **›** blättern Sie zwischen den Jahren. Auf dem Handy wählen Sie über der Tabelle, welche Betriebsart Sie sehen.

| Gruppe | Werte |
|---|---|
| **Wärmepumpe gesamt** | Strom, Wärme, AZ und Kompressorstarts. Ist ein [externer Stromzähler](Energieverbrauchsberechnung.md) eingetragen, sind es alle Betriebsarten samt Standby mit dem Strom dieses Zählers; Monate davor ergänzt der Zähler der Lambda (siehe [Kennzeichen „L“](#wenn-werte-fehlen-oder-nicht-zusammenpassen)). Sonst kommen Strom und Wärme aus den Energiezählern der Lambda. |
| **Heizen**, **Brauchwasser** | Strom, Wärme, AZ, Stunden, Starts aus den Zählern der Integration |
| **Abtauen** | Strom, Stunden, Starts. Beim Abtauen liefert die Wärmepumpe keine Wärme. |
| **Kühlen** | Strom, Wärme, AZ, Starts; nur in Jahren, in denen gekühlt wurde |

<img src="../assets/auswertung_monate_de.png" alt="Auswertung, Reiter Monate, mit Außentemperatur, Wärmepumpe gesamt, Heizen, Brauchwasser und Abtauen (Beispielwerte)" style="width: 100%; max-width: 100%; height: auto; border-radius: 8px;">

**Außen** (ab Version 3.10.0) zeigt die mittlere Außentemperatur des Monats, darunter den tiefsten und den höchsten Wert. So lassen sich zwei Winter vergleichen. Grundlage ist die berechnete Außentemperatur der Lambda (`…_ambient_temperature_calculated`), ein gleitender Wert, der kurze Spitzen glättet. Das Mittel des Jahres erscheint erst, wenn alle zwölf Monate Werte haben. Ohne diesen Sensor oder seine Statistik fehlt die Spalte.

Der laufende Monat ist farbig; er wird stündlich ergänzt. Neue Werte lädt das Fenster, wenn Sie es öffnen.

#### PV-Ertrag und Strombezug

Diese beiden Reiter (ab Version 3.10.0) zeigen je Monat, was Ihre PV-Anlage geliefert hat, was Sie aus dem Netz bezogen haben und wie viel davon auf die Wärmepumpe entfällt. Sie erscheinen, wenn Sie in den Optionen [**PV und Strombezug auswerten**](optionen-config-flow.md#pv-und-strombezug-auswerten) einschalten und dort die Zähler Ihres Hauses wählen. Auch vergangene Monate erscheinen, soweit Home Assistant die Zähler aufgezeichnet hat.

| Reiter | Spalten |
|---|---|
| **PV-Ertrag** | Ertrag, eingespeist, selbst genutzt (mit Anteil am Ertrag), ≈ in die Wärmepumpe (mit Anteil am Ertrag) |
| **Strombezug** | Netzbezug, Strom der Wärmepumpe, ≈ davon aus PV und ≈ aus dem Netz (mit Anteil am Strom der Wärmepumpe), ≈ Anteil der Wärmepumpe am Netzbezug |

<img src="../assets/auswertung_pv_ertrag_de.png" alt="Auswertung, Reiter PV-Ertrag (Beispielwerte)" style="width: 100%; max-width: 100%; height: auto; border-radius: 8px;">

<img src="../assets/auswertung_strombezug_de.png" alt="Auswertung, Reiter Strombezug (Beispielwerte)" style="width: 100%; max-width: 100%; height: auto; border-radius: 8px;">

**Werte mit „≈“ sind gerechnet, nicht gemessen.** Kein Zähler weiß, welcher Strom in welches Gerät fließt. Die Auswertung rechnet so:

- Selbst genutzt = PV-Ertrag − Einspeisung
- PV-Anteil des Hauses = selbst genutzt ÷ (selbst genutzt + Netzbezug)
- Die Wärmepumpe bekommt denselben PV-Anteil wie das ganze Haus in diesem Monat.

Ein **Batteriespeicher** ist damit berücksichtigt, ohne dass Sie ihn angeben: Mit PV-Strom geladen zählt er als selbst genutzt, aus dem Netz geladen als Netzbezug. Ohne Speicher ist der PV-Anteil ungenauer, vor allem im Sommer: Läuft die Wärmepumpe überwiegend bei Sonne, ist er in Wirklichkeit höher, läuft sie nachts, niedriger.

Den Strom der Wärmepumpe nimmt die Auswertung wie im Reiter **Monate** vom [externen Stromzähler](Energieverbrauchsberechnung.md), wenn einer eingetragen ist, sonst vom Zähler der Lambda. Unter der Tabelle steht, welcher es ist.

**„!“ statt eines Werts** heißt: Die Zähler passen in diesem Monat nicht zusammen. Es wurde mehr eingespeist als erzeugt, die Wärmepumpe hat mehr verbraucht als das ganze Haus, oder die Statistik eines Zählers enthält einen negativen Wert. Prüfen Sie die gewählten Zähler. Negative Werte entstehen z. B., wenn ein Zähler ersetzt oder zurückgesetzt wurde; korrigieren lassen sie sich unter **Einstellungen** → **Werkzeuge** → **Statistik**. Solche Monate zählen nicht zur Summe. **„–“** steht, wenn einer der Zähler für den Monat keine Werte hat oder erst mitten im Monat begann.

!!! note "Nur Anzeige"
    Die Auswertung sendet nichts an die Lambda. Das ist Aufgabe der getrennten Option [PV-Überschuss nutzen](pv_ueberschuss_steuerung.md).

#### Neu laden

Ihr Browser merkt sich die vergangenen Monate, damit die Auswertung sofort erscheint. Beim Öffnen liest er nur die neuesten Werte nach und einmal am Tag alle.

**↻ Neu laden** (ab Version 3.10.0) neben **⬇ CSV** liest sofort alle Jahre neu aus Home Assistant, auch Außentemperatur, PV-Ertrag und Strombezug. Das brauchen Sie, wenn Sie die Statistik nachträglich geändert haben, z. B. nach einer Korrektur unter **Entwicklerwerkzeuge** → **Statistik**, nach dem Übernehmen historischer Daten oder nach dem Einspielen eines Backups. Es kann einige Sekunden dauern; bis dahin bleiben die bisherigen Werte stehen. Der Knopf gilt für den Browser, in dem Sie ihn drücken.

#### CSV-Datei

**⬇ CSV** im Reiter **Monate** speichert alle aufgezeichneten Jahre der gewählten Wärmepumpe als Datei, eine Zeile je Monat und ohne Summen. Auf Deutsch trennt ein Semikolon die Spalten, und die Zahlen haben ein Dezimalkomma, passend zu einem deutschen Excel. Fehlende Werte bleiben leer. Unvollständige Werte nennt die Spalte „Unvollständig“. Stammen Werte vom Zähler der Lambda statt vom externen Zähler, nennt sie eine weitere Spalte „Zähler der Lambda“. In den Reitern **PV-Ertrag** und **Strombezug** enthält die Datei die Werte beider Reiter.

#### Wenn Werte fehlen oder nicht zusammenpassen

- **„…“ statt eines Werts:** Home Assistant rechnet die Monate noch zusammen. Beim ersten Öffnen in einem Browser kann das einige Sekunden dauern. Danach merkt sich der Browser die vergangenen Monate und fragt nur noch die neuen ab. Einmal am Tag lädt er alle Monate neu, damit auch Korrekturen an der Statistik erscheinen.
- **Alte Werte oder Lücken, obwohl die Statistik in Home Assistant stimmt:** Der Browser zeigt noch die gemerkten Monate. [**↻ Neu laden**](#neu-laden) liest sie neu.
- **Die Schaltfläche fehlt:** Alle Gesamtzähler der Wärmepumpe sind deaktiviert. Aktivieren Sie sie beim Gerät, z. B. „Heizenergie Gesamt“.
- **Keine Werte gefunden:** Die Zähler sind vom Recorder ausgeschlossen, oder es gibt noch keine Statistik.
- **Stern (\*):** Die Aufzeichnung dieses Zählers begann in diesem Monat, der Wert ist unvollständig. Begann nur einer der beiden Zähler für Strom und Wärme in diesem Monat, zeigt die Tabelle keine AZ, denn sie wäre falsch. Auch in der Summe zählt der Monat dann nicht für die AZ.
- **„!“ statt eines Werts (ab Version 3.10.0):** Die Statistik dieses Zählers ist in dem Monat negativ, z. B. weil er zurückgesetzt oder über einen [Offset](offsets.md) verringert wurde. Solche Monate zählen nicht zur Summe, und in der CSV-Datei bleibt das Feld leer. Welche Monate es betrifft, steht unter der Tabelle. Bei „Wärmepumpe gesamt“ mit externem Stromzähler springt der Zähler der Lambda ein, wenn er für den Monat Werte hat. Korrigieren lässt sich die Statistik unter **Einstellungen** → **Werkzeuge** → **Statistik** beim betreffenden Zähler, danach [**↻ Neu laden**](#neu-laden). In den Reitern **PV-Ertrag** und **Strombezug** hat das „!“ [weitere Gründe](#pv-ertrag-und-strombezug).
- **L an einem Wert (ab Version 3.9.1):** Bei „Wärmepumpe gesamt“ mit externem Stromzähler stammt dieser Wert vom Zähler der Lambda, weil der externe Zähler für den Monat keine vollständigen Werte hat, z. B. vor seiner Einrichtung. Die Lambda kann weniger Strom erfassen. Die AZ ist dann höher und nicht mit den übrigen Monaten vergleichbar. Die AZ des Jahres rechnet deshalb ohne diese Monate, solange es Monate mit dem externen Zähler gibt. Die Summe des Stroms enthält sie.
- **Heizen und Brauchwasser sind leer, „Wärmepumpe gesamt“ nicht:** Die Betriebsarten zählt die Integration erst, seit es diese Zähler gibt. Strom und Wärme der ganzen Wärmepumpe zählt die Lambda selbst; sie reichen oft weiter zurück.
- **Die AZ des Jahres weicht vom Sensor „COP Jährlich“ ab:** Die Auswertung rechnet nur mit Monaten, in denen Strom und Wärme aufgezeichnet wurden. Der Sensor teilt die ganze Wärme durch den ganzen Strom. Begann der Wärmezähler erst im Lauf des Jahres, ist sein Wert zu niedrig.
- **Gesamt ist kleiner als das Jahr:** Der Zähler wurde in diesem Jahr zurückgesetzt oder über einen [Offset](offsets.md) verringert.
- **Ein Monat ist viel zu hoch:** Wahrscheinlich wurde in diesem Monat ein [Offset](offsets.md) eingetragen oder geändert. Er hebt den Zähler auf einmal an und erscheint als Verbrauch dieses Monats. Korrigieren lässt er sich unter **Einstellungen** → **Werkzeuge** → **Statistik** beim betreffenden Zähler.
- **Die Betriebsarten ergeben nicht genau „Wärmepumpe gesamt“:** Mit externem Stromzähler enthält die Summe auch den Standby-Strom. Ohne ihn stehen dort die Zähler der Lambda: Energie, die über einen Neustart von Home Assistant hinweg anfällt, ordnet die Integration keiner Betriebsart zu.

## Karte Lambda Heizkreis

Die Karte für einen einzelnen Heizkreis, im Cockpit auf dem Reiter **Heizkreis 1**, **Heizkreis 2** … bei mehreren Heizkreisen. Sie enthält die Kachel [Heizkreis](#heizkreis), die [Heizkurve](#heizkurve), den [Schaltpunkt](#schaltpunkte) des Heizkreises sowie Heizgrenze und maximalen Vorlauf (siehe [Grenzwerte](#grenzwerte)). Die Werte gelten für den Heizkreis aus `circuit:`.

Wie Sie die Karte in ein eigenes Dashboard einfügen, steht unter [Mehrere Heizkreise](lambda-cockpit.md#mehrere-heizkreise).
