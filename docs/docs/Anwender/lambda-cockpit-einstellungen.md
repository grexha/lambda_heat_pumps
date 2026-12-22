---
title: "Lambda Cockpit: Einstellungen"
---

# Lambda Cockpit: Einstellungen

*Zuletzt geändert am 22.12.2026*

Der Tab **Einstellungen** im [Lambda Cockpit](lambda-cockpit.md) (Schaltfläche *Einstellungen* im Bereich *Aktionen*) enthält Einstellungen, die das Cockpit selbst betreffen: Puffer-Sollwert, Darstellung (hell oder dunkel, Weihnachtsmütze), Wärmefahrplan und Heizkörper oder Fußbodenheizung. Sie werden in Home Assistant gespeichert und bleiben beim Neustart und bei einer Aktualisierung des Dashboards erhalten. Die Erklärungen einzelner Kacheln stehen auf [Lambda Cockpit: die Kacheln](lambda-cockpit-kacheln.md).

Das Symbol **?** oben im Fenster führt direkt zu dieser Seite.

## Puffer-Sollwert

Der Puffer-Sollwert ist die Temperatur, auf die die Lambda den Pufferspeicher heizt. Das Cockpit bezieht ihn in dieser Reihenfolge:

1. **Ausgewählter Sensor:** Wenn Sie unter *Puffer-Sollwert* einen Temperatursensor auswählen, zeigt das Cockpit dessen Wert.
2. **Wert der Lambda:** Ohne Auswahl nimmt das Cockpit den Sollwert, den die Lambda für den Puffer meldet (Register 3004, Sensor `buff1_buffer_temperature_high_setpoint`).
3. **Ausweichrechnung:** Nur wenn Sie sie einschalten und beides fehlt (siehe unten).

Im Auswahlfeld stehen alle Temperatursensoren, die Home Assistant kennt, unabhängig von der Integration, aus der sie stammen. Das ist nützlich, wenn der Puffer über einen eigenen Fühler oder ein Thermometer gemessen wird.

## Ausweichrechnung

Die Ausweichrechnung füllt den Puffer-Sollwert aus, wenn die Lambda keinen Wert liefert und kein Sensor gewählt ist. Sie ist **standardmäßig aus**: Ein falscher Wert ist schlechter als gar keiner.

Ist sie eingeschaltet, rechnet das Cockpit:

> **Puffer-Sollwert = höchster Heizkreis-Sollwert + Puffer-Offset + PV-Zuschlag**

- **Höchster Heizkreis-Sollwert:** Bei mehreren Heizkreisen zählt der höchste Vorlauf-Sollwert aller Heizkreise. Der Puffer folgt dem wärmsten Kreis.
- **Puffer-Offset:** die Einstellung *Solltemperaturoffset Heizbetrieb* am Lambda-Display (als Kopie in der Entität `buffer_setpoint_offset`, Standard 1,0 K).
- **PV-Zuschlag:** nur wenn PV-Überschuss gerade aktiv ist.

Das Ergebnis wird nur angezeigt, wenn es zwischen 0 und 90 °C liegt. Sonst bleibt die Anzeige leer („–“), und die Schaltpunkte des Puffers gelten als nicht berechenbar.

!!! note "Die Ausweichrechnung ist eine Näherung"
    Sie nimmt an, dass der Puffer genau so viel über dem Heizkreis-Sollwert liegt, wie der Offset angibt. Ob das bei Ihrer Anlage stimmt, prüfen Sie am Display. Stimmt der Wert der Lambda, brauchen Sie die Ausweichrechnung nicht.

## Welche Entitäten das Puffer-Soll braucht

Steht oben links im Puffer „–“, prüfen Sie unter **Einstellungen → Entitäten**, ob diese Entitäten da sind und einen Zahlenwert haben (`<name>` ist der Name Ihrer Lambda, z. B. `eu08l`):

| Quelle | Entität | Hinweis |
|---|---|---|
| Ausgewählter Sensor | der Sensor unter *Puffer-Sollwert* | Hat Vorrang, solange er eine Zahl liefert. |
| Wert der Lambda | `sensor.<name>_buff1_buffer_temperature_high_setpoint` | Register 3004. Gibt es nur mit Puffermodul. Steht er auf „Unbekannt“ oder „Nicht verfügbar“, meldet Ihre Lambda keinen Wert; dann hilft die Ausweichrechnung. |
| Ausweichrechnung: Heizkreis-Sollwert | `sensor.<name>_hc1_target_temp_flow_line` | Register 5007, Soll-Vorlauf. Bei Firmware V0.0.3-3K und V0.0.4-3K nimmt das Cockpit stattdessen `sensor.<name>_hc1_flow_line_temperature_setpoint`. Bei mehreren Heizkreisen zählt der höchste. |
| Ausweichrechnung: Puffer-Offset | `number.<name>_buff1_buffer_setpoint_offset_number` | *Solltemperaturoffset Heizbetrieb*. Entsteht nur mit der Cockpit-Option der Integration. Fehlt sie, rechnet das Cockpit mit 1 K. |

Auch mit eingeschalteter Ausweichrechnung bleibt die Anzeige leer, solange der Heizkreis keine Wärme anfordert, z. B. im Sommer oder im Standby. Die Lambda meldet dann als Soll-Vorlauf 0, und ohne Heizkreis-Sollwert gibt es nichts zu rechnen.

## Darstellung

Unter **Darstellung → Farben** wählen Sie, wie das Cockpit aussieht:

| Auswahl | Wirkung |
|---|---|
| **Dunkel** | Standard. Immer dunkel, mit den bisherigen Farben des Cockpits. |
| **Hell** | immer hell |
| **Automatisch (wie Home Assistant)** | Das Cockpit ist hell, wenn Home Assistant hell ist, und dunkel, wenn es dunkel ist. Ist Home Assistant auf „Automatisch“ gestellt, folgt das Cockpit damit auch dem Gerät, z. B. dem Hell- oder Dunkelmodus des Handys. |

Die Einstellung gilt für das Cockpit, die Heizkreis-Reiter und die Entitäten-Übersicht und wirkt sofort.

### Weihnachtsmütze

Vom 24. bis 26. Dezember trägt die Wärmepumpe im Bild des Cockpits eine Weihnachtsmütze, bei zwei Wärmepumpen nur die vordere. Der Schalter **Weihnachtsmütze vom 24. bis 26. Dezember** unter **Darstellung** ist standardmäßig an. Ausgeschaltet bleibt die Mütze weg. Das Datum richtet sich nach der Uhr des Geräts, auf dem das Cockpit angezeigt wird.

## Wärmefahrplan

Der Schalter **Wärmefahrplan ist in der Lambda aktiviert** ist standardmäßig an. Ist der Wärmefahrplan an Ihrer Lambda nicht eingeschaltet, schalten Sie ihn hier aus. Das Cockpit blendet dann alles zum Wärmefahrplan aus:

- die Angabe **AT Wärmefahrplan** im oberen Bereich,
- die grüne Linie und den Eintrag in der Legende der [Heizkurve](lambda-cockpit-kacheln.md#heizkurve).

Ob die Kopie der Heizkurve zur Lambda passt, zeigt weiterhin die Abweichung **Soll − berechnet** in der Werteliste der Heizkurve.

!!! warning "Der Schalter steuert nur die Anzeige"
    Mit diesem Schalter lässt sich der Wärmefahrplan **nicht** ein- oder ausschalten. Er sagt dem Cockpit nur, ob er an der Lambda eingeschaltet ist. Den Wärmefahrplan selbst schalten Sie an der Lambda (Display oder Webseite der Lambda). Stellen Sie den Schalter hier so ein, wie es an der Lambda eingestellt ist.

## Heizkörper oder Fußbodenheizung

Die Kachel des Heizkreises zeichnet je nach Einstellung Heizkörper oder Fußbodenheizung. Die Auswahl gilt je Heizkreis. Bei einem Heizkreis steht sie auf der Hauptseite, bei weiteren Heizkreisen in deren Reiter.

Die Einstellung hat Vorrang vor `heating_type` in der YAML-Konfiguration einer Karte.

## Wo die Werte gespeichert werden

Die Einstellungen liegen in Home Assistant, nicht im Browser und nicht im Dashboard. Sie überstehen daher:

- das Neuschreiben des Dashboards, etwa nach einer Änderung des Layouts,
- Neustarts von Home Assistant,
- Aktualisierungen der Integration.

Sie gelten für alle Browser und Geräte, die das Cockpit anzeigen.
