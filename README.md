# Gymtracker – Web-App (PWA)

Web-Version der iPhone-App „GymTracker“. Sie läuft im Browser, lässt sich auf den Home-Bildschirm legen und funktioniert nach dem ersten Öffnen auch ohne Internet. Xcode braucht sie nicht, und alle 7 Tage neu installieren entfällt.

## Was enthalten ist

Alles aus der iPhone-App:

- **Training:** Pläne Push, Pull und Leg, freies Training, laufendes Training minimieren und fortsetzen. Ein Tipp auf eine Plankarte zeigt den Plan mit den Gewichten fürs nächste Mal, gestartet wird nur über den Play-Button (oder „Training starten“ in der Vorschau).
- **Vorschlag „Als Nächstes“:** der Plan, der am längsten nicht abgeschlossen wurde. Nie trainierte Pläne kommen zuerst.
- **Automatisches Ende:** Ein Training, das 6 Stunden läuft, wird beendet. Als Endzeit zählt der letzte abgehakte Satz. Ist kein Satz abgehakt, wird es verworfen. Ab der 5. Stunde steht die Uhrzeit oben im Training.
- **Im Training:** Fortschritt oben, die aktuelle Übung klappt auf, großer Satz mit +/− für Gewicht und Wiederholungen, „Satz erledigt“ startet den Pausen-Timer und springt zur nächsten Übung. Einseitige Übungen mit L/R, Varianten-Umschalter (Beinpresse, Calf Raises), „Später machen“, „Übung tauschen“, „Übung entfernen“, Sätze hinzufügen und löschen.
- **Reihenfolge nach deinem Training:** Ein Tipp auf eine offene Übung zieht sie vor. Erledigte Übungen stehen oben, in der Reihenfolge, in der du sie beendet hast. So stehen sie danach auch im Verlauf. Ein Tipp auf den Namen der aktuellen Übung klappt sie ein und wieder aus.
- **Trainierte Muskeln in 3D:** bei jedem Plan, jeder Übung und jedem abgeschlossenen Training. Bei Übungen sind Hauptmuskeln und unterstützende Muskeln eingefärbt, bei Trainings die Sätze pro Muskel (als Hauptmuskel ganz, unterstützend halb gezählt). Das schätzt den Trainingsreiz und ist keine Messung der Muskelspannung. Die Ausführung (z. B. beim Deadlift) lässt sich in der Übung ändern.
- **Steigerung:** Hast du beim letzten Mal in allen Sätzen die höchste Ziel-Wiederholungszahl geschafft, schlägt die App das nächste Gewicht vor. Sonst übernimmt sie die Werte vom letzten Mal (bevorzugt aus demselben Plan).
- **Stoppuhr** für Zeitübungen wie Dead Hang, mit 3 Sekunden Vorlauf.
- **Zusammenfassung** mit Dauer, Sätzen, Volumen und neuen Bestleistungen 🏆.
- **Verlauf:** Wochenstatistik mit Sätzen pro Muskelgruppe, Monatskalender mit Plannamen, alle Trainings zum Ansehen und Nachbearbeiten.
- **Körpergewicht:** im Tab Training oder Verlauf eintragen (ein Wert pro Tag, auch nachträglich), mit Verlauf über 1 Monat, 3 Monate, 1 Jahr oder alles, Veränderung der letzten 4 Wochen und Liste aller Einträge.
- **Pläne** und **Übungen** bearbeiten, inkl. Diagramm „Höchstes Gewicht pro Training“, Bestleistung, geschätztem 1RM, Geräte-Einstellung und Variantengruppe.

**Unterschiede zur iPhone-App**

- **Pausen-Timer:** Am Ende kommt ein Signalton, solange die App geöffnet ist. Eine Mitteilung bei gesperrtem Bildschirm kann eine Web-App ohne Server nicht senden. Dafür bleibt der Bildschirm während eines Trainings an.
- **Löschen** per Wischen gibt es nicht. Sätze haben ein kleines ×, Trainings im Verlauf ein Papierkorb-Symbol, Übungen einen Button „Übung löschen“ in den Details.
- **Reihenfolge** von Plänen und Übungen im Plan änderst du mit den Pfeilen unter „Bearbeiten“ bzw. „Reihenfolge ändern“.
- **Neu:** Unter Einstellungen (Regler-Symbol im Tab Training) kannst du alle Daten als Datei sichern und wiederherstellen.

## 1. Online stellen (GitHub Pages)

Die App liegt im Repository https://github.com/twgkrueger3/Gymtracker.

1. Im Repository **Settings → Pages** öffnen.
2. Bei „Build and deployment“: Source **Deploy from a branch**, Branch **main**, Ordner **/ (root)** → Save.
3. Nach ein bis zwei Minuten ist die App erreichbar unter **https://twgkrueger3.github.io/Gymtracker/**

Öffentlich ist dabei nur der Programmcode. Deine Trainings liegen ausschließlich auf deinem iPhone.

Das App-Icon (die Hantel aus der iPhone-App) ist direkt in `index.html` eingebettet bzw. liegt als `icons/icon.svg` bei.

## 2. Auf dem iPhone installieren

1. Die Adresse in **Safari** öffnen.
2. Teilen-Symbol → **Zum Home-Bildschirm** → Hinzufügen.
3. Die App über das neue Icon starten. Deine Pläne Push, Pull und Leg mit allen Übungen und Startgewichten sind schon angelegt.

Wichtig: Nutze die App immer über das Icon auf dem Home-Bildschirm. Safari und die installierte App haben getrennte Speicher.

## 3. Sicherung

Die Daten liegen im Speicher der Web-App auf dem iPhone. Löschst du das Icon vom Home-Bildschirm, sind sie weg. Exportiere deshalb ab und zu unter Einstellungen → **Sicherung exportieren** und lege die Datei in iCloud Drive.

## 4. Updates

Wenn sich der App-Code ändert, die geänderten Dateien hochladen und in `sw.js` die Zeile `const VERSION = 'gymtracker-web-4'` erhöhen (z. B. auf `-5`). Die App holt die neue Version beim nächsten Start mit Internet.

## Lokal am Mac ansehen

Im Terminal im Projektordner:

```
python3 -m http.server 8000
```

Dann http://localhost:8000 im Browser öffnen.

## Technik

- Reines HTML, CSS und JavaScript ohne Build-Schritt. Einzige Fremdbibliothek ist three.js 0.160 (`vendor/`, MIT) für das 3D-Modell, sie wird erst bei Bedarf geladen. Schriften: Barlow (`fonts/`, OFL).
- `muscle-data.js` ordnet den Übungen die Muskeln zu, `muskelmodell.js` ist das anatomisch vereinfachte Modell, `muscles.js` rechnet und zeigt an.
- Die Logik entspricht dem Swift-Code: `store.js` = Models + SeedData + WorkoutLogic, `views-workout.js` = WorkoutViews + RestTimer, `views-main.js` = HomeView, HistoryView, PlanViews, ExerciseViews.
- `ui.js` ist das gleiche Gerüst wie in der Essenplan-Web-App (Tabs, Sheets, iOS-Stil).
- Gespeichert wird im `localStorage`. Ein Service Worker (`sw.js`) hält die App offline verfügbar.
