---
title: "FAQ – Known Issue: async_get_device-Deprecation-Warnung"
---

# Known Issue: Deprecation-Warnung zu `async_get_device()` im Log

*Zuletzt geändert am 30.12.2026*

!!! success "Behoben in Version 3.5.4"
    Wer die Warnung noch sieht, aktualisiert die Integration über HACS.

## Symptom

Auf Installationen mit **Home Assistant 2026.9 oder neuer** und einer Version
der Integration vor 3.5.4 erscheint bei jedem Setup bzw. Reload eine
Deprecation-Warnung im Log, die auf `device_registry.async_get_device()`
verweist.

## Ursache

Die Integration hat die Registry-ID des Hauptgeräts mit
`async_get_device(identifiers=...)` ermittelt. Home Assistant 2026.9 hat diese
API als veraltet markiert und ihre Entfernung für **2027.8.0** angekündigt.

## Auswirkung

Nur eine Log-Warnung, keine Funktionseinbuße.

## Lösung

Seit 3.5.4 nutzt die Integration `async_get_device_by_identifier()`.
