---
title: "Attribute eines Sensors auslesen"
---

# Attribute auslesen

*Zuletzt geändert am 30.12.2026*

Attribute sind Zusatzinformationen einer Entität neben ihrem Wert, z. B. Einheit, Geräteklasse oder Anzeigename.

!!! info "Eigene Attribute der Integration"
    - **`modbus_register`** (ab 3.7.3): an jedem Sensor, der ein Register der Lambda liest, die Modbus-Adresse, z. B. `1026`. Bei 32-Bit-Werten steht der Bereich da, z. B. `1020-1021`. Bis Version 2.x hieß das Attribut `register`; in 3.5 bis 3.7.2 gab es keines.
    - **`applied_offset`** an den Gesamtzählern: der Offset aus der `lambda_wp_config.yaml`, der im Wert bereits enthalten ist (siehe [Offsets](offsets.md)).
    - **`meter`** (ab 3.9.0) an den Energie-Gesamtzählern (`…_energy_total`): der externe Zähler aus `energy_consumption_sensors`, wenn einer eingetragen ist (siehe [Energieverbrauchsberechnung](Energieverbrauchsberechnung.md)).
    - **`room_thermostat`, `room_sensor`** (ab 3.7.4) am Betriebsstatus jedes Heizkreises (`…_hcN_operating_state`): ob der Heizkreis einen Raumfühler hat, und welchen.
    - **`pv_surplus`, `pv_surplus_mode`, `pv_source`** (ab 3.7.4) an der E-Manager-Leistung (`…_emgr_actual_power`): ob die PV-Überschuss-Steuerung an ist, mit welcher Kodierung und aus welchem Sensor.

    Die Einstellungen kommen aus den Optionen der Integration. Das Lambda Cockpit liest sie dort.

## Über den Sensor

<div style="display: flex; gap: 20px; align-items: flex-start; margin: 20px 0; flex-wrap: wrap;">
  <div style="flex: 0 0 50%; min-width: 300px;">
    <img src="../assets/find_register_de.png" alt="Detailansicht eines Sensors mit geöffnetem Menü und dem Eintrag „Attribute“" style="width: 100%; height: auto; border-radius: 8px;">
  </div>
  <div style="flex: 1; min-width: 300px;">
    <p>Die Detailansicht des Sensors öffnen und über die „⋮“ auf <strong>Attribute</strong> klicken.</p>
    <p>Dann werden die Attribute sichtbar, darunter das Modbus-Register des Sensors.</p>
    <img src="../assets/attribute_details_de.png" alt="Detailansicht des Sensors Heißgas mit den Attributen Anzeigename, Geräteklasse, Maßeinheit, Modbus register 1026 und Zustandsklasse" style="width: 100%; height: auto; border-radius: 8px; margin-top: 20px;">
  </div>
</div>

## Über die Entwicklerwerkzeuge

Unter **Entwicklerwerkzeuge** → **Zustände** den Sensor über seinen Namen suchen. In der rechten Spalte stehen alle Attribute.

<img src="../assets/attribute_devtools_de.png" alt="Entwicklerwerkzeuge, Spalte Attribute eines Sensors mit modbus_register: 1026" style="width:100%;max-width:480px;margin:20px 0;border-radius:8px;">

## Über ein Jinja2 Template

Unter **Entwicklerwerkzeuge** → **Template** eingeben:

```jinja2
{% set entity_id = 'sensor.eu08l_hc1_flow_line_temperature' %}
{% if states[entity_id] is defined %}
Zustand: {{ states[entity_id].state }}
{% for k in states[entity_id].attributes.keys() %}
- {{ k }}: {{ states[entity_id].attributes[k] }}
{% endfor %}
{% else %}
Sensor nicht verfügbar.
{% endif %}
```
