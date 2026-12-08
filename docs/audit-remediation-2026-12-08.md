# Auditkorrekturen und Nachprüfung vom 2026-12-08

Ausgangspunkt: [Audit mit 16 Befunden](audit-2026-12-08.md) am Commit `2ae6163`.
Die ursprüngliche Korrekturprüfung betrifft den lokalen Arbeitsstand. Anschließend wurde Commit `af41057` auf Stage veröffentlicht und direkt dort geprüft; der [Stage-Nachweis](redesign-verification.md#stage-deployment-of-the-audit-corrections-on-2026-12-08) dokumentiert Version und Ergebnisse. Eine Produktions- oder Betreiberfreigabe erfolgte nicht.

## Code

Die drei Datenverlustrisiken wurden zuerst bearbeitet:

1. **Temporäre Sitzungen:** `SessionProvider` hält den Projektzustand oberhalb der wechselnden Routen. Hilfe und Kontakt hängen den Zustand nicht mehr aus. Die Persistenz startet erst beim ersten Editorbesuch; reine Inhaltsseiten belegen keinen Editor.
2. **Parallele Tabs:** Ein exklusiver Web Lock erlaubt nur einem Tab Zugriff auf den Autosave-Slot. Der zweite Tab zeigt eine Erklärung und kann nach Schließen des ersten erneut geöffnet werden. Fehlt die Koordination oder wird sie abgewiesen, bleibt Bearbeiten/Import/Reset ausdrücklich temporär und schreibt oder löscht keine gemeinsame Sicherung. StrictMode und verzögerte Schreibabschlüsse sind gesondert getestet.
3. **Einzellöschungen:** Fragen, Checklistenpunkte und Quellen verlangen die bestehende Löschbestätigung. Abbrechen erhält Inhalt und Fokus. Bestätigen löscht und fokussiert den Nachbarn oder „Hinzufügen“. Diese Lösung erfüllt den Schutz vor versehentlichem Verlust; die umfassendere Undo-Story US-08 bleibt Backlog.

### Status aller Auditbefunde

| Audit | Status | Umsetzung und Nachweis |
| --- | --- | --- |
| 1 Temporärer Plan bei Navigation verloren | behoben | Provider über den Routen; Browserstrecke mit blockiertem IndexedDB über Kontakt und Hilfe |
| 2 Tabs überschreiben sich | behoben | Native exklusive Sperre; echter Zweitabtest mit Sperre, Speichern, Schließen und Übergabe |
| 3 Sofort endgültige Einzellöschung | behoben durch Bestätigung | Abbruch/Bestätigung aller Sammlungen, Nachbar-/Add-Fokus und Speicherung getestet; kein vorgetäuschtes Undo |
| 4 Lange Wörter verursachen Überlauf | behoben | Schrumpfbare Flextexte und Wortumbruch im Canvas; reale Langtexte bei 320/390/600/601/768/900/901/1440 px |
| 5 Absätze gehen in der Ausgabe verloren | behoben | `pre-wrap` in Canvas und Vorschau; Druck übernimmt dieselbe Ausgabe |
| 6 Pfeilsortierung verliert Fokus/Ansage | behoben | Verschobener Editierknopf erhält Fokus; höfliche Ansage nennt Abschnitt und Position |
| 7 Markdown verändert Struktur/Linkregeln | behoben | Nutzersyntax/HTML/Entities werden als Text ausgegeben; Fragen stehen als Textkörper unter ihrer Elementüberschrift; nur HTTPS wird verlinkt; Entity-Sequenzen im Linkziel erhalten ihre URL-Bedeutung |
| 8 Eigener Unicode-Export zu groß für Import | behoben | 40 MiB statt unzureichender Formel; vollständige Projekte mit maximalen IDs/Textfeldern und UTF-8/JSON-Escaping werden tatsächlich serialisiert und wieder geparst |
| 9 Zieldauer fehlt im Markdown | behoben | Lokalisierte Ziel- und Gesamtdauer; Tests in allen fünf Sprachen und Browser-Roundtrip |
| 10 Hilfe beschreibt alte Oberfläche | behoben | Alle fünf Hilfen beschreiben Dokumentbearbeitung, mobile Vorschau, Sortierung, gefülltes Resetbeispiel, Dateigrenze und Speicherschutz |
| 11 Unsichtbares Checklistenlabel | behoben | Persistentes sichtbares Label während der Bearbeitung |
| 12 Dateinamen verlieren Unicode | behoben | Unicode-Buchstaben/Zeichen und normalisierte Akzente bleiben erhalten; Fallback `talkcreator` |
| 13 Markenorange als Supportaktion | behoben | Aktionsorange mit weißem Text in Footer und Supportseite |
| 14 Quellen öffnen neue Tabs ohne Hinweis | behoben | Lokales External-Link-Symbol und vorhandener übersetzter Screenreaderhinweis; keine Fremdassets |
| 15 Konformitätsprotokoll überschätzt Abnahme | korrigiert | Konkrete Evidenz und PARTIAL/OPEN statt pauschaler Freigabe; lokale Prüfung und historische Deployments getrennt |
| 16 Verwundbare Entwicklungsabhängigkeiten | behoben im geprüften Lockfile | Wrangler aktualisiert; Workbox-Glob begrenzt überschrieben; vollständiger npm-Audit ohne Befunde |

### Zusätzliche Fehler aus der Nachprüfung

- Ein offener Bestätigungsdialog konnte beim nativen Drucken den Plan überlagern. Alle Modal-Overlays sind nun im Druck ausgeblendet; der Body darf trotz Dialog-Scrollsperre vollständig drucken. Der Dialog bleibt beim Zurückkehren in die Bildschirmansicht unbestätigt, Abbrechen verliert weiterhin keine Daten.
- Die erste Sperrimplementierung konnte beim StrictMode-Probelauf den eigenen Editor sperren. Die Anforderung prüft ihre Lebensdauer jetzt vor dem Erwerb in einem Microtask; ein asynchroner Manager-Test deckt die echte Reihenfolge ab.
- Der erste korrigierte Markdownexport behandelte Entity-Sequenzen im URL-Ziel noch als Entities. Exakte `href`-Tests für `&copy;` und numerische Entities sichern die zusätzliche Korrektur ab.

## Konformität

Der direkte Canvas, die bestehende React-/Vite-Architektur, Schema v1 und der IndexedDB-Schlüssel bleiben erhalten. Die Korrekturen übernehmen die vorhandenen Komponenten statt einer weiteren UI-Bibliothek. Bestehende Projektdateien und Legacy-Migration bleiben unterstützt.

Die relevante [Review-Checkliste](review-checklist.md) ist aktualisiert. Technische Abnahmen und verbleibende manuelle Nachweise werden getrennt geführt. Das Ergebnis ist **technisch korrigiert im geprüften Umfang**, keine vollständige WCAG-Zertifizierung und keine Produktionsfreigabe.

Die einzige neue technische Ausnahme ist der auf `workbox-build` begrenzte Glob-Override in [standard-conformance.md](standard-conformance.md):

- Wrangler `4.171.1`, Miniflare `5.20261203.0-beta`, `ws` in beiden betroffenen Ketten `8.23.1`.
- PWA `1.3.0` und Workbox `7.4.1` bleiben. Nur Workbox erhält `glob@14.0.6`, darüber `minimatch@11.0.11`.
- Die Engines unterstützen die dokumentierte Node-Version `22.22.0`. Alte und neue Glob-Auswertung finden dieselben 39 Assetdateien; sie sind im erzeugten Precache mit 44 Einträgen enthalten.
- Die Browserprüfung lädt den Editor nach Offline-Schaltung neu und öffnet anschließend die französische Hilfe offline. Damit werden sowohl Hauptbundle als auch nachgeladene Inhalte geprüft.
- Den Override entfernen, sobald Workbox selbst eine sichere Glob-Version bindet. Ein blindes `npm audit fix --force` oder PWA-Downgrade wurde nicht verwendet.

Die neue Sperre koordiniert Instanzen des korrigierten Builds. Bereits offene ältere Versionen kennen sie nicht; beim Wechsel zur korrigierten Version müssen alte Tabs geschlossen oder neu geladen werden. Die anschließende Stage-Auslieferung ist im verlinkten Stage-Nachweis erfasst; Produktion wurde nicht verändert.

## Usability

Zusätzlich zu den Fehlerkorrekturen wurden die drei kleinen Verbesserungen aus dem Audit umgesetzt:

- Projekt- und Exportaktionen stehen vor dem Dokument. In der Chromium-Nachmessung bei 390 px liegt „Speichern“ ungefähr **236 px** unter dem Seitenanfang statt zuvor ungefähr **2834 px**. Keine fixierte Leiste verdeckt Eingabefelder oder Fokus.
- Zielzeit und geplante Dauer zeigen jetzt die verbleibenden beziehungsweise überschrittenen Minuten.
- Reset heißt ausdrücklich „Podcastbeispiel wiederherstellen“ und erklärt vor der Bestätigung, dass der vorhandene Plan ersetzt wird.

Desktopansicht mit 1440 px und Mobilansicht mit 390 px wurden visuell am lokalen Build geprüft. Die lange, zuvor fehlerhafte 200-Zeichen-Titelprobe ergibt bei **320 px nun 320 px Seitenbreite** statt 3536 px. Die Browserregression prüft zusätzlich lange Beteiligten-, Fragen-, Checklisten- und Quellenfelder sowie mehrzeilige Notizen. Bearbeiten, Vorschau, Löschabbruch und Sortierung bleiben bedienbar.

## Verifikation

Umgebung: macOS, Node `v26.8.1`; die exakte CI-Runtime Node `22.22.0` wurde nicht zusätzlich installiert. Die Paket-Engines sind damit kompatibel, ein frischer CI-Installationslauf wird hier nicht behauptet.

| Prüfung am endgültigen Arbeitsstand | Ergebnis |
| --- | --- |
| `npm run verify` | PASS: Typprüfung, Lint ohne Projektwarnungen, **145 Tests in 11 Dateien**, Produktionsbuild |
| `npm run test:e2e -- --workers=2` | PASS: **109 bestanden, 2 übersprungen**, insgesamt 111 Fälle in Chromium, Firefox und WebKit; die Skips betreffen die dort nicht verfügbare PDF-Erzeugung |
| `npm audit --json` | PASS: **0 bekannte Schwachstellen** einschließlich Entwicklungsabhängigkeiten |
| `git diff --check` | PASS |
| Lokale Dokumentlinks und neue Inbox-Frontmatter/Quellreferenz | geprüft |
| Unabhängige Reviews | Persistenzreview ohne verbleibenden konkreten Befund; UI-/Exportreview fand die oben beschriebenen zusätzlichen, anschließend korrigierten Fälle |

Lokales Build-Artefakt: `dist/assets/index-DShbhcdj.js`, SHA-256
`817376e4a3d6c431109b49ccd0fb7c9675a089ab020765ef8c7fbf71f7fa0915`.
Der Build meldet weiterhin den bereits bekannten Hauptchunk über 500 kB;
ohne Messung auf einem schwachen Gerät wird daraus keine Performancefreigabe
oder ein neuer Geschwindigkeitsfehler abgeleitet.

Frühere Zwischenläufe fanden und korrigierten einen asynchronen Test-Wartefehler, veraltete Markdown-Erwartungen und eine zu frühe Offline-Routenassertion. Der bestehende Maximalmengen-Guardtest vermeidet jetzt redundante Sichtbarkeitsberechnungen für Hunderte Elemente; er prüft weiterhin alle gesperrten Erzeugungswege. Sichtbarkeit und Reflow sind Gegenstand der Browserprüfungen. Diese Zwischenfehler sind keine verbleibenden Produktbefunde.

## Offene Abnahmen und Grenzen

- Echtes Smartphone/Tablet einschließlich Touchgesten.
- Ein Screenreader, vollständiger manueller Fokusdurchlauf und tatsächlicher Browserzoom von 200 %.
- Physischer Druck und manuelle Kontrolle aller maximal langen Druckfälle. Chromium-PDF-/Print-CSS-Prüfungen ersetzen dies nicht; PDF-Erzeugung in Firefox/WebKit bleibt werkzeugbedingt übersprungen.
- Betreiberfreigabe der Rechtstexte und menschliche Sprachprüfung der Übersetzungen. Neue technische Übersetzungen sind nicht als menschlich abgenommen markiert.
- Produktionsdeployment und Live-Nachprüfung dort sowie ein praktisch ausgeführter Rollback. Stage wurde anschließend erfolgreich geprüft: 33 direkte Browsertests plus zusätzlicher Smoke-Test; der Rücksetzpunkt ist dokumentiert.

In der unabhängigen Nachprüfung wurden keine weiteren konkreten Persistenzfehler gefunden. Die zusätzlichen UI-/Exportbefunde wurden ebenfalls korrigiert und mit Regressionstests versehen. Offene manuelle Abnahmen sind weiterhin als OPEN/PARTIAL dokumentiert.
