---
title: "FAQ – Bekannte Fehler"
---

# Bekannte Fehler

*Zuletzt geändert am 30.12.2026*

Diese Seite listet Fehler, die mehrere Anwender betreffen und für die es einen Umweg gibt. Die Einzelheiten stehen jeweils auf einer eigenen Seite. Behobene Fehler bleiben nach dem Release noch ein bis zwei Versionen in der Liste und werden dann entfernt.

Ihr Problem steht nicht in der Liste? Dann sehen Sie bitte in den [offenen Issues](https://github.com/grexha/lambda_heat_pumps/issues) nach oder legen ein neues an, mit Version der Integration, Firmware-Version und Debug-Log.

| Problem | Betroffen | Umweg | Behoben in |
|---|---|---|---|
| **COP gesamt** deutlich niedriger als Tages- und Monatswerte | Installation vor Version 2.3, aktualisiert auf 3.5 oder neuer | Stromzähler per Offset auf den Start der Wärmezähler setzen: [COP gesamt zu niedrig](cop-gesamt-zu-niedrig.md) | kein Fix geplant, Umweg per Offset |
| **COP gesamt** zu niedrig, teils unter 1, nach dem Update von 2.8 auf 3.5 | Anlagen mit Offset für einen Stromzähler, aktualisiert vor 3.5.6 | Offset korrigieren: [COP gesamt zu niedrig](cop-gesamt-zu-niedrig.md) | 3.5.6 (Werte von vorher: Umweg per Offset) |
| Schaltflächen **„Zirkulation starten“** und **„WW jetzt aufheizen“** im hellen Design kaum lesbar | 3.8.0 mit hellem Design (nur mit neuem Display der Lambda, das die Schaltflächen zeigt) | Im Cockpit unter Einstellungen → *Darstellung* das dunkle Design wählen | 3.8.1 |

## Verwandte Seiten

- [Falsche / keine Sensorwerte](falsche-keine-sensorwerte.md)
- [COP-Sensoren](cop-sensoren.md)
