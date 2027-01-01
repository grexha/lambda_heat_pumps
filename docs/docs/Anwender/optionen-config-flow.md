---
title: "Optionen des config_flow"
---

# Optionen der Integration („Konfigurieren“)

*Zuletzt geändert am 01.01.2027*

<div style="display: flex; gap: 20px; align-items: flex-start; margin: 20px 0; flex-wrap: wrap;">
  <div style="flex: 0 0 50%; min-width: 300px;">
    <img src="../assets/options_de.png" alt="Options-Dialog „Optionen“: oben der Link zur Anleitung, darunter die Schalter für Raumthermostat, Kühlen, PV-Überschuss, Perioden-Sensoren, Lambda Cockpit sowie PV und Strombezug" style="width: 100%; height: auto; border-radius: 8px;">
  </div>
  <div style="flex: 1; min-width: 300px;">
    <p>Nach der Einrichtung passen Sie das Verhalten der Integration in den Optionen an.</p>

    <h2>Optionen öffnen</h2>

    <ol>
      <li><strong>Einstellungen</strong> → <strong>Geräte & Dienste</strong> → <strong>Lambda Heat Pumps</strong></li>
      <li>Beim Eintrag Ihrer Lambda auf <strong>Konfigurieren</strong> (Zahnrad) klicken</li>
    </ol>
    <p>Nach dem Speichern lädt sich die Integration automatisch neu.</p>
  </div>
</div>

!!! info "Firmware-Version, Adresse und Name stehen nicht hier"
    Firmware-Version, Host, Port, Modbus-Einheit und Name ändern Sie über **⋮ → Neu konfigurieren**, nicht über „Konfigurieren“. Details: [Firmware-Version ändern](firmware-wechsel.md).

## Der Dialog „Optionen“

### Raumthermostat verwenden

- **Standard:** aus.
- Schickt jedem Heizkreis die Raumtemperatur eines Sensors aus Home Assistant. Nach **Absenden** folgt der Schritt **„Raumtemperatur“**, in dem Sie pro Heizkreis einen Temperatursensor wählen.
- Zusätzlich erscheinen pro Heizkreis die Zahlen-Entitäten **Raum Temperatur Offset** und **Raum Temperatur Faktor**.
- Details: [Raumthermometer](raumthermometer.md).

### Kühlen

- **Standard:** aus.
- Legt pro Heizkreis zusätzlich die Klima-Entität **Kühlkreis** an, mit der Sie die Raum-Solltemperatur für den Kühlbetrieb einstellen.
- Auch hier folgt der Schritt **„Raumtemperatur“**: Der Kühlkreis braucht denselben Ist-Wert wie die Heizkreis-Regelung.

### PV-Überschuss nutzen

- **Standard:** aus.
- Meldet der Lambda regelmäßig (alle 9 Sekunden) den überschüssigen Solarstrom. Nach **Absenden** folgt der Schritt **„PV-Überschuss“**, in dem Sie den **PV-Leistungssensor** wählen (W oder kW, wird automatisch umgerechnet).
- Details: [PV Überschuss Steuerung](pv_ueberschuss_steuerung.md).

### Kodierung des PV-Überschusses

| Wert | Bedeutung |
|---|---|
| `pos` (Standard) | Nur Überschuss, vorzeichenlos (UINT16, 0–65535 W). Negative Werte werden als 0 gesendet. |
| `neg` | Überschuss und Defizit, vorzeichenbehaftet (INT16, −32768–32767 W). |

Die Kodierung muss zur Einstellung des E-Managers an der Lambda passen. Der Wert wird in das Lambda-Register 102 geschrieben.

### Perioden-Energiesensoren aktivieren

- **Standard:** aus.
- Schaltet für jeden Zyklus-, Energie-, Wärme- und COP-Zähler zusätzlich alle Perioden-Sensoren frei: stündlich, 2 h, 4 h, täglich, monatlich, jährlich und „gestern“. Die Lebenszeit-Summe (`total`) ist davon nicht betroffen — sie ist immer an.
- Wirkt **rückwirkend**, auch auf bereits laufende Installationen: Wenn Sie den Schalter umlegen, werden alle betroffenen, bereits existierenden Entitäten automatisch aktiviert bzw. (beim Ausschalten) wieder deaktiviert. Eine Entität, die Sie selbst einzeln über **Entitäten** deaktiviert haben, lässt der Schalter in Ruhe.
- Speichern Sie die Optionen aus einem anderen Grund und lassen den Schalter, wie er ist, bleiben einzeln aktivierte Perioden-Sensoren aktiv (ab 3.7.0).
- Praktisch, wenn Sie das [Lambda-Energy-Dashboard](../Vorlagen/Lambda_energy_dashboard.md) nutzen möchten, ohne die 65 Perioden-Sensoren je Wärmepumpe einzeln freizuschalten.

### Dashboard „Lambda Cockpit“ installieren

- **Standard:** an, wenn die Lambda ab Version 3.10.0 neu eingerichtet wird. Früher eingerichtete Installationen behalten ihre Einstellung. Den Schalter gibt es seit Version 3.7.0.
- Legt das Dashboard **Lambda Cockpit** an: eine Übersicht der Wärmepumpe mit Warmwasser, Puffer, Heizkreis, Heizkurve, Schaltpunkten, Laufzeiten und Energie, dazu eine Liste aller Entitäten mit Erklärung.
- Nach **Absenden** erscheint unter **Einstellungen** → **Reparaturen** der Eintrag „Home Assistant neu starten, um das Lambda Cockpit anzuzeigen“. Öffnen und **OK** startet Home Assistant neu; danach steht das Dashboard in der Seitenleiste. Ist es nicht sofort zu sehen, die Seite im Browser neu laden.
- Mit dem Schalter entstehen zusätzlich die Einstellwerte für die Schaltpunkte (Hysteresen, Spreizung, Heizgrenze, maximale Temperaturen). Sie sind Kopien der Lambda-Einstellungen und werden einmal vom Display übernommen. Außerdem werden die Tageszähler eingeschaltet, die das Cockpit zeigt.
- **Ausschalten** entfernt das Dashboard und diese Einstellwerte wieder, ohne Neustart. Eigene Änderungen am Dashboard gehen dabei verloren.
- Details: [Lambda Cockpit](lambda-cockpit.md).

### PV und Strombezug auswerten

- Neu ab Version 3.10.0. Solange Sie die Optionen noch nicht gespeichert haben, richtet sich die Vorbelegung nach dem **Energie-Dashboard** von Home Assistant:
    - Sind dort **PV-Anlage und Netzbezug** eingetragen, steht der Schalter schon auf **an**. Aktiv wird die Auswertung erst, wenn Sie diesen Dialog und den folgenden Schritt mit **OK** bestätigen. Nach einem Update also einmal **Konfigurieren** öffnen.
    - Sonst steht er auf **aus**.
- Danach gilt, was Sie gespeichert haben. Richten Sie das Energie-Dashboard erst später ein, schalten Sie die Auswertung hier selbst ein.
- Ergänzt im Lambda Cockpit das Fenster [Auswertung](lambda-cockpit-kacheln.md#pv-ertrag-und-strombezug) um die Reiter **PV-Ertrag** und **Strombezug**. Reine Anzeige: An die Lambda wird nichts gesendet.
- Nach **Absenden** folgt der Schritt **„PV und Strombezug“** mit den Zählern Ihres Hauses. Ist das **Energie-Dashboard** von Home Assistant eingerichtet, sind die Felder daraus vorausgefüllt. Zur Auswahl stehen nur Energiezähler mit Statistik: Sensoren der Geräteklasse Energie (Wh, kWh, MWh …) und Statistiken, die andere Integrationen importieren, z. B. die eines Stromanbieters. Leistungssensoren (W), Wasserzähler, die Sensoren dieser Integration und die Zähler der Wärmepumpe aus `lambda_wp_config.yaml` fehlen in der Liste. Prüfen Sie die Auswahl und speichern Sie. Spätere Änderungen im Energie-Dashboard wirken hier nicht automatisch.

| Feld | Was hineingehört |
|---|---|
| **PV-Ertrag** (nötig) | alles, was Ihre PV-Anlage erzeugt, z. B. ein Zähler je Wechselrichter |
| **Netzbezug** (nötig) | der Netzzähler des Hauses, bei mehreren Tarifen alle Zählwerke |
| **Netzeinspeisung** | der Zähler der Einspeisung. Ohne ihn gilt der ganze PV-Strom als selbst genutzt, die Werte sind dann Höchstwerte. |
| **Wärmepumpe hat einen eigenen Netzanschlusszähler** | nur einschalten, wenn die Wärmepumpe über einen eigenen Zähler am Netz hängt (Wärmepumpentarif) und der PV-Strom sie deshalb nicht erreicht. Ihr Strom zählt dann ganz als Netzbezug. Ein Messgerät in der Zuleitung, z. B. ein Shelly, ist kein Netzanschlusszähler. |

<div style="display: flex; gap: 20px; align-items: flex-start; margin: 20px 0; flex-wrap: wrap;">
<img src="../assets/options_pv_strombezug_de.png" alt="Options-Schritt PV und Strombezug mit vorausgefüllten Zählern" style="width: 100%; max-width: 480px; height: auto; border-radius: 8px;">
<img src="../assets/options_pv_strombezug_liste_de.png" alt="Geöffnete Auswahlliste PV-Ertrag: nur Energiezähler mit Statistik" style="width: 100%; max-width: 460px; height: auto; border-radius: 8px;">
</div>

- Mehrere Zähler in einem Feld werden addiert. Ein Batteriespeicher braucht keinen Zähler.
- Geeignet sind Zähler für **Energie** (Wh, kWh, MWh) mit Langzeitstatistik, auch solche, die täglich auf 0 springen. Die Hardware spielt keine Rolle.
- **Nur ein Leistungssensor in W vorhanden?** Legen Sie unter **Einstellungen** → **Geräte & Dienste** → **Helfer** einen Helfer vom Typ **Integral** an. Er macht daraus einen Energiezähler und beginnt ab dann zu zählen.
- **Ein Zähler mit Vorzeichen** für Bezug und Einspeisung eignet sich nicht. Es braucht zwei getrennte Zähler.

Der Dialog lehnt ab: doppelt gewählte Zähler, Sensoren ohne Energiestatistik und den externen Stromzähler der Wärmepumpe aus der `lambda_wp_config.yaml`.

<img src="../assets/options_unten_de.png" alt="Unterer Teil des Options-Dialogs: 32-Bit-Registerreihenfolge, Temperaturgrenzen und Abfrageintervall" style="max-width: 480px; width: 100%; height: auto; border-radius: 8px;">

### 32-Bit-Registerreihenfolge

- **Auswahl:** `high_first` (höherwertiges Register zuerst) oder `low_first` (niederwertiges Register zuerst).
- **Vorauswahl:** die Reihenfolge der eingestellten Firmware (`high_first` bis V0.0.9-3K, `low_first` ab V0.0.10-3K).
- **Ändern** nur, wenn die akkumulierten Energiezähler trotz richtiger Firmware-Version unsinnige Werte zeigen, siehe [Falsche / keine Sensorwerte](../FAQ/falsche-keine-sensorwerte.md).
- Bei einem Firmwarewechsel über „Neu konfigurieren“ wird eine hier gewählte Reihenfolge zurückgesetzt; danach gilt die der neuen Firmware.
- War die Reihenfolge eine Zeit lang falsch, enthalten die Energiezähler überhöhte Werte. Wie Sie sie bereinigen: [Energiezähler nach falscher Registerreihenfolge korrigieren](zaehler-korrigieren-registerreihenfolge.md).

### Minimale / Maximale Warmwassertemperatur

- **Standard:** 25 °C / 65 °C, einstellbar von 25 bis 65 °C.
- Legt fest, welchen Bereich die Klima-Entität **Warmwasser** für die Solltemperatur anbietet. Siehe [Warmwasser Solltemperatur Steuerung](warmwasser-solltemperatur.md).

### Minimale / Maximale Heizkreistemperatur

- **Standard:** 15 °C / 35 °C, einstellbar von 10 bis 40 °C.
- Legt fest, welchen Bereich die Klima-Entitäten **Heizkreis** und **Kühlkreis** für die Raum-Solltemperatur anbieten.

### Schrittweite Heizkreistemperatur

- **Standard:** 0,5 °C, einstellbar von 0,1 bis 2,0 °C.
- Schrittweite, in der die Solltemperatur an den Klima-Entitäten verstellt wird.

Ist ein Minimum nicht kleiner als das Maximum, lehnt der Dialog das Speichern ab: „Die minimale Temperatur muss unter der maximalen liegen.“

### Abfrageintervall

- **Standard:** 30 Sekunden, einstellbar von 10 bis 300 Sekunden.
- So oft liest die Integration die ganze Lambda aus. Unabhängig davon fragt sie alle 2 Sekunden den Betriebszustand der Wärmepumpen ab, damit kurze Kompressorstarts für die Taktungszähler nicht verloren gehen.

## Nächste Schritte

- [Raumthermometer](raumthermometer.md) einrichten
- [PV Überschuss Steuerung](pv_ueberschuss_steuerung.md) einrichten
- [Warmwasser Solltemperatur Steuerung](warmwasser-solltemperatur.md)
- [Energie- und Wärmeverbrauchsberechnung](Energieverbrauchsberechnung.md)
- [Lambda Cockpit](lambda-cockpit.md) installieren
