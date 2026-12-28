# Lambda Heat Pumps for Home Assistant

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://github.com/custom-components/hacs)
[![Release](https://img.shields.io/github/v/release/grexha/lambda_heat_pumps)](https://github.com/grexha/lambda_heat_pumps/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/grexha/lambda_heat_pumps/total?label=downloads)](https://github.com/grexha/lambda_heat_pumps/releases)
![Usage](https://img.shields.io/badge/dynamic/json?color=9932CC&logo=home-assistant&label=usage&suffix=%20installs&cacheSeconds=15600&url=https://analytics.home-assistant.io/custom_integrations.json&query=$.lambda_heat_pumps.total)
[![Stars](https://img.shields.io/github/stars/grexha/lambda_heat_pumps?style=flat)](https://github.com/grexha/lambda_heat_pumps/stargazers)
[![license](https://img.shields.io/github/license/grexha/lambda_heat_pumps.svg)](LICENSE)

[![Open your Home Assistant instance and open this repository inside HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=grexha&repository=lambda_heat_pumps&category=integration)

<a href="https://www.paypal.com/donate/?hosted_button_id=P3N7RRC2SNQ48">
  <img src="https://www.paypalobjects.com/en_US/i/btn/btn_donate_LG.gif" alt="Donate with PayPal" />
</a>

Home Assistant integration for **Lambda heat pumps** over Modbus/TCP. It reads the controller, writes its settings, counts cycles and energy per operating mode, and brings a ready-made dashboard, the **Lambda Cockpit**.

**Documentation (German): [grexha.github.io/lambda_heat_pumps](https://grexha.github.io/lambda_heat_pumps/)** · [Deutsche Kurzanleitung weiter unten](#deutsch)

<img src="docs/docs/assets/cockpit_overview.webp" alt="Lambda Cockpit: operating state, hot water and heating circuit" width="800">

## Features

- **Automatic setup:** finds the heat pumps, hot water, buffer, solar and heating circuit modules the controller has, and creates their entities.
- **Sensors and controls** for every module: temperatures, states, power, energy counters, setpoints; numbers and climate entities to change them on the Lambda.
- **Counters per operating mode:** cycles, runtimes and energy (electrical and thermal) for heating, hot water, cooling and defrost, as total, yearly, monthly, daily and more; COP per mode. Each sensor names its Modbus register in the attribute `modbus_register`.
- **Lambda Cockpit:** a dashboard the integration installs on request, with operating state, hot water, buffer, heating circuits, solar thermal, heating curve, switching points, runtimes, energy and efficiency. Light or dark, follows the integration's options without being rewritten.
- **Heating curve:** the flow setpoint the integration calculates from your copy of the curve, compared with the Lambda's own setpoint and the heating schedule (Wärmefahrplan).
- **Room thermostat:** sends a room temperature from any Home Assistant sensor to each heating circuit.
- **PV surplus:** sends the solar surplus from a Home Assistant sensor to the Lambda's energy manager.

## Requirements

- Home Assistant **2026.9** or newer
- A Lambda heat pump controller reachable over the network, Modbus/TCP enabled

## Installation

**HACS (recommended):** open HACS, search for **Lambda Heat Pumps**, download it and restart Home Assistant. Or use the button above.

**Manual:** copy the folder `custom_components/lambda_heat_pumps` from the [latest release](https://github.com/grexha/lambda_heat_pumps/releases/latest) to `/config/custom_components/` and restart Home Assistant. Check your Home Assistant version yourself: an older core fails at setup without a clear message.

## Setup

*Settings → Devices & services → Add integration → Lambda Heat Pumps*, then enter:

| Field | Meaning |
|---|---|
| Name | a name for the installation, e.g. `EU08L`; it prefixes every entity |
| Host, port | IP address of the Lambda controller, Modbus port (default 502) |
| Modbus unit | the controller's Modbus address (default 1) |
| Firmware version | the controller's firmware; decides which registers are read |

Everything else is found automatically. Later changes (temperature ranges, room thermostat, PV surplus, 32-bit register order, the Lambda Cockpit) are under *Configure*. Details: [Options](https://grexha.github.io/lambda_heat_pumps/Anwender/optionen-config-flow/).

## Help

- [Documentation](https://grexha.github.io/lambda_heat_pumps/) with FAQ and [wrong or missing sensor values](https://grexha.github.io/lambda_heat_pumps/FAQ/falsche-keine-sensorwerte/)
- [Issues](https://github.com/grexha/lambda_heat_pumps/issues): please include the integration version, the firmware version and a debug log
- [Changelog](CHANGELOG.md) and [releases](https://github.com/grexha/lambda_heat_pumps/releases)

---

<a id="deutsch"></a>

## Deutsch

Home-Assistant-Integration für **Lambda-Wärmepumpen** über Modbus/TCP. Sie liest die Steuerung aus, schreibt ihre Einstellungen, zählt Zyklen und Energie je Betriebsart und bringt ein fertiges Dashboard mit, das **Lambda Cockpit**.

**Ausführliche Doku: [grexha.github.io/lambda_heat_pumps](https://grexha.github.io/lambda_heat_pumps/)**

### Funktionen

- **Automatische Einrichtung:** erkennt Wärmepumpen, Warmwasser, Puffer, Solar und Heizkreise der Steuerung und legt deren Entitäten an.
- **Sensoren und Regler** für jedes Modul: Temperaturen, Zustände, Leistung, Energiezähler, Sollwerte; Nummern und Thermostate zum Verstellen an der Lambda.
- **Zähler je Betriebsart:** Zyklen, Laufzeiten und Energie (elektrisch und thermisch) für Heizen, Warmwasser, Kühlen und Abtauen, gesamt, jährlich, monatlich, täglich und mehr; COP je Betriebsart. Jeder Sensor nennt sein Modbus-Register im Attribut `modbus_register`.
- **Lambda Cockpit:** Dashboard, das die Integration auf Wunsch anlegt, mit Betriebszustand, Warmwasser, Puffer, Heizkreisen, Solarthermie, Heizkurve, Schaltpunkten, Laufzeiten, Energie und Effizienz. Hell oder dunkel, folgt den Optionen der Integration ohne Neuschreiben. [Zur Anleitung](https://grexha.github.io/lambda_heat_pumps/Anwender/lambda-cockpit/)
- **Heizkurve:** der Vorlauf, den die Integration aus Ihrer Kopie der Heizkurve berechnet, im Vergleich mit dem Soll der Lambda und dem Wärmefahrplan.
- **Raumthermostat:** sendet jedem Heizkreis die Raumtemperatur eines beliebigen Sensors aus Home Assistant.
- **PV-Überschuss:** meldet dem E-Manager der Lambda den Solarüberschuss aus einem Sensor in Home Assistant.

### Voraussetzungen

- Home Assistant **2026.9** oder neuer
- Lambda-Steuerung im Netz erreichbar, Modbus/TCP aktiviert

### Installation

**HACS (empfohlen):** HACS öffnen, nach **Lambda Heat Pumps** suchen, herunterladen und Home Assistant neu starten. Oder den Knopf oben nutzen.

**Von Hand:** den Ordner `custom_components/lambda_heat_pumps` aus dem [aktuellen Release](https://github.com/grexha/lambda_heat_pumps/releases/latest) nach `/config/custom_components/` kopieren und Home Assistant neu starten. Die Home-Assistant-Version selbst prüfen: Ein älterer Core bricht sonst bei der Einrichtung ohne klare Meldung ab.

### Einrichtung

*Einstellungen → Geräte & Dienste → Integration hinzufügen → Lambda Heat Pumps*, dann eintragen:

| Feld | Bedeutung |
|---|---|
| Name | Name der Anlage, z. B. `EU08L`; steht vor jeder Entität |
| Host, Port | IP-Adresse der Lambda-Steuerung, Modbus-Port (Standard 502) |
| Modbus-Einheit | Modbus-Adresse der Steuerung (Standard 1) |
| Firmware-Version | Firmware der Steuerung; entscheidet, welche Register gelesen werden |

Alles andere erkennt die Integration selbst. Spätere Änderungen (Temperaturbereiche, Raumthermostat, PV-Überschuss, 32-Bit-Registerreihenfolge, Lambda Cockpit) stehen unter *Konfigurieren*. Details: [Optionen](https://grexha.github.io/lambda_heat_pumps/Anwender/optionen-config-flow/).

### Hilfe

- [Dokumentation](https://grexha.github.io/lambda_heat_pumps/) mit FAQ und [falschen oder fehlenden Sensorwerten](https://grexha.github.io/lambda_heat_pumps/FAQ/falsche-keine-sensorwerte/)
- [Issues](https://github.com/grexha/lambda_heat_pumps/issues): bitte Version der Integration, Firmware-Version und ein Debug-Log angeben
- [Changelog](CHANGELOG.md) und [Releases](https://github.com/grexha/lambda_heat_pumps/releases)

---

MIT License, use at your own risk / Nutzung auf eigene Gefahr. See [LICENSE](LICENSE).
