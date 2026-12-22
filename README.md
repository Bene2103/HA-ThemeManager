# Theme Manager für Home Assistant

[![HACS](https://img.shields.io/badge/HACS-Custom-41BDF5)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Bene2103&repository=HA-ThemeManager&category=integration)

Bearbeite dein aktives YAML-Theme in der Seitenleiste. Probiere Farben, Transparenz und Hintergrundbilder direkt im Dashboard aus. Die Galerie zeigt, wo Bilder verwendet werden. Beim Speichern legt die Integration eine Sicherung an.

## Lizenz ab v0.7.0

Copyright 2026 Bene2103. Die [PolyForm Noncommercial License 1.0.0](LICENSE) erlaubt private Nutzung sowie Änderungen für nichtkommerzielle Zwecke. Für eine kommerzielle Nutzung ist eine gesonderte Erlaubnis erforderlich. Bei Weitergabe gelten die Bedingungen der Lizenz. Der Lizenztext liegt auch im Integrationsordner.

## Installation über HACS

Diese Integration ist ein benutzerdefiniertes Repository. Die Lizenz erfüllt die OSI-Anforderung des [HACS-Standardkatalogs](https://www.hacs.xyz/docs/publish/include/) nicht. Daher ist bei der vollständigen HACS-Validierung ein Lizenzfehler zu erwarten.

1. [Repository in HACS öffnen](https://my.home-assistant.io/redirect/hacs_repository/?owner=Bene2103&repository=HA-ThemeManager&category=integration) oder in HACS über das Drei-Punkte-Menü ein benutzerdefiniertes Repository hinzufügen. Adresse `https://github.com/Bene2103/HA-ThemeManager`, Typ **Integration**.
2. **Theme Manager** herunterladen. Alternativ das ZIP aus dem [Release](https://github.com/Bene2103/HA-ThemeManager/releases/latest) in `/config/custom_components/theme_manager/` entpacken. Dort muss direkt die Datei `manifest.json` liegen.
3. In `/config/configuration.yaml` die Integration aktivieren. Vorhandene frontend-Einstellungen beibehalten, keinen zweiten frontend-Block anlegen. Das folgende Beispiel bindet den Ordner themes ein.

```yaml
frontend:
  themes: !include_dir_merge_named themes

theme_manager: {}
```

4. Konfiguration prüfen und Home Assistant neu starten. Als Administrator **Theme Manager** in der Seitenleiste öffnen und unter **Mein Theme** ein installiertes Theme wählen. Das Panel lädt die Oberfläche automatisch.
5. Bei einem Update von Version 0.6 oder älter die bisherige Ressource /local/theme-manager.js entfernen. Nur für die optionale alte Dashboard-Karte die Moduladresse auf /theme-manager-assets/theme-manager.js ändern und den Eintrag file unter theme_manager beibehalten. Browser vollständig neu laden.

Die Integration sucht rekursiv in /config/themes/ nach einer eindeutigen .yaml-Datei mit dem ausgewählten Theme-Namen. Das eingebaute Standarddesign lässt sich nicht bearbeiten. Nur Administratoren dürfen Themes bearbeiten. Sichere vor der ersten Nutzung die Theme-Dateien. Die erste öffentliche Version wurde mit simuliertem Home Assistant getestet.

## Mein Theme

Im Hauptfenster aktiviert **Mein Theme** die Auswahl direkt für dein Benutzerprofil. **Automatisch** folgt der Servervorgabe. Das Home-Assistant-Standarddesign lässt sich auswählen, aber nicht bearbeiten. Der Name unter dem Menü zeigt das aktive Theme. Bei offenen Änderungen kannst du den Wechsel abbrechen und zuerst speichern. Der Schalter Hell/Dunkel bleibt für die Vorschau zuständig.

## Automatische Farbabstufungen

Wenn du die Hauptfarbe änderst, berechnet der Editor die vorhandenen Farbstufen im selben Bereich neu. Die Mitte entspricht der Hauptfarbe. Links werden die Farben dunkler, rechts heller. **Abstufungen erzeugen** berechnet die Palette zur bisherigen Hauptfarbe. Der Pfeil setzt Hauptfarbe und Palette gemeinsam zurück. Erst **Speichern** übernimmt die Änderung. Ohne passende Farbstufen im Theme bleibt der Regler für die Hauptfarbe unverändert.

## Karteneffekte

Unter **Karten** bedeutet 0 % Transparenz einen deckenden Hintergrund und 100 % einen vollständig durchsichtigen. Text und Symbole behalten ihre eigene Farbe. Die Unschärfe ist bei teilweise transparenten Karten vor einem Bild besonders gut sichtbar. 0 px schaltet den Filter aus. Der Regler erscheint, wenn das Theme für ha-card-backdrop-filter einen einfachen blur-Wert in Pixeln oder none definiert. Verknüpfte Kopfzeilen und Dialoge übernehmen die Änderung. Der Pfeil setzt Kartenfarbe, Transparenz und Unschärfe zusammen zurück.

## Live-Vorschau

Dashboard oben auswählen und **Live im Dashboard** drücken. Das echte Dashboard bleibt interaktiv. Änderungen an Geräten wirken normal. Der schwebende Editor lässt sich einklappen. Zurück zum Theme Manager in der Seitenleiste übernimmt den Entwurf bei unveränderter Datei. **Beenden** entfernt die Vorschau. Ein Neuladen des Browser-Tabs oder Profil-Themewechsel beendet die Live-Sitzung und verwirft offene Änderungen.

Wähle Hell oder Dunkel und tippe auf ein Farbfeld. Unter jedem Namen steht, für welche Modi die Farbe gilt. Bei Karten zeigt der Regler die Transparenz an, bei der Kopfzeile die Deckkraft. Der Pfeil setzt die Farbe zurück. Die Vorschau gilt nur im aktuellen Tab. Eigene Karten- und Ansichtsdesigns oder explizite Dashboard-Hintergründe können Vorrang haben. Die Basisfarben des HA-Standardmodus wechseln beim Umschalten der Vorschau nicht automatisch. **Speichern** ändert das Theme für alle Benutzer dieses Themes.

## Hintergrund

Im gewünschten Modus **Hintergrund** öffnen und **Bild hochladen** wählen. JPG, PNG und GIF bis 9 MiB sind möglich. Der Upload geht sofort an die Bildverwaltung von Home Assistant. Die Galerie zeigt auch vorhandene Bilder dieser Bildverwaltung. Eine Miniatur anklicken, um das Original als Hintergrund auszuwählen. Die Auswahl ist markiert. **Galerie aktualisieren** liest die Liste erneut ein.

**Speichern** übernimmt die Auswahl ins Theme. Beim Verwerfen bleibt das hochgeladene Bild in der Bildverwaltung. Wer die direkte Bildadresse kennt, kann das Original ohne Anmeldung abrufen. Nur geeignete Bilder hochladen. Dateien in /config/www werden nicht automatisch in der Galerie angezeigt.

**Verwendung anzeigen** – Beim Öffnen und über „Galerie aktualisieren“ prüft die Galerie alle Bilder gemeinsam. Unter jeder Miniatur stehen die erkannten Dashboard-Pfade, Profilnamen und Themes. Änderungen im Entwurf erscheinen sofort mit ihrem Modus. „Keine Treffer“ bedeutet, dass die Prüfung keine direkten Verweise gefunden hat. Bei „Status offen“ läuft die Prüfung noch oder sie ist fehlgeschlagen. Solange eine Verwendung bekannt ist oder der Status offen ist, bleibt Löschen gesperrt. Änderungen anderer Benutzer werden beim Aktualisieren sichtbar.

**Bilder löschen** – Unter dem gewünschten Vorschaubild auf **Löschen** klicken und die Rückfrage bestätigen. Das Original wird sofort aus der gemeinsamen Bildverwaltung von Home Assistant entfernt. Die YAML-Sicherung enthält keine Bilder. Direkte Bildverweise im geladenen Entwurf und in den geladenen Themes blockieren das Löschen. In diesem Fall zuerst das Bild in allen betroffenen Modi ersetzen oder entfernen und speichern. Nach der Bestätigung prüft der Server alle registrierten Lovelace-Dashboards (einschließlich YAML), gespeicherte Frontend-Einstellungen aller Benutzer und Personenbilder. Ein Treffer blockiert das Löschen. Die Galerie nennt den Dashboard-Pfad bzw. die Art des Profilverweises. Bei einem Prüffehler wird der Löschvorgang abgebrochen. Die Prüfung verwendet interne Home-Assistant-Schnittstellen. Bei inkompatiblen Versionen bitte das Protokoll prüfen.

Die Prüfung erkennt direkte Bild-IDs, auch in verschachtelten Einstellungen und Vorschaubild-URLs. Dynamisch zusammengesetzte Adressen, externe Systeme und ungespeicherte Änderungen anderer Sitzungen sind nicht zuverlässig erkennbar. Sie gilt nur für das Löschen über diese Galerie. Nach dem Update Home Assistant neu starten und alle geöffneten Theme-Manager-Tabs vollständig neu laden.

Unter „Eigene Bildadresse“ kannst du alternativ einen lokalen Pfad oder eine HTTPS-Adresse eintragen. Wähle Position und Größe oder klicke „Ohne Bild“, um die Hintergrundfarbe zu sehen.

Für manuelle /local/-Adressen die Bilder vorab unter /config/www/themes/ ablegen. Dateien unter /local/ sind öffentlich abrufbar. Die Vorlage enthält im hellen Modus einen /config/-Pfad, den du durch eine erreichbare Bildadresse ersetzen solltest. Das ZIP enthält keine Fotos.

## Sicherung und Einschränkungen

Speichern ersetzt geänderte Werte durch YAML-Strings, legt die vorherige Version neben der Datei als .yaml.bak ab und ruft frontend.reload_themes auf. Bei einem Konflikt offene Änderungen kopieren und Neu laden wählen. Zur Wiederherstellung die .yaml.bak über die .yaml kopieren und frontend.reload_themes ausführen. Die Integration benötigt Schreibrechte im Theme-Ordner.

Unterstützt werden einzelne Themes mit einzeiligen skalaren Werten und optionalen Modi light und dark. Keine Includes, Tags, Aliase oder Anker in der Datei. Mehrzeilige Blöcke bleiben unberührt.
