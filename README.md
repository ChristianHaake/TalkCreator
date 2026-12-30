# TalkCreator

Planungswerkzeug für strukturierte Gespräche — Interviews, Debatten, Podcasts oder Unterricht.

Live-Anwendung: [https://talkcreator.haak3.de](https://talkcreator.haak3.de) (Produktions-Worker `talkcreator`; der Stage-Worker trägt noch den alten Namen `interviewdesigner-stage`)

## Zweck

TalkCreator ist eine React-basierte Webanwendung, mit der Schülerinnen und Schüler sowie Lehrkräfte strukturierte Gespräche vorbereiten können: Einstieg, Hauptteil und Schluss mit Zeitbudget, Checkliste und Quellen, mit direktem Download als PDF oder bearbeitbare Word-Datei.

Zielgruppen:

- Schülerinnen und Schüler
- Lehrkräfte
- Medienschaffende

Einsatzszenarien:

- Interviews (Podcasts, Reportagen, Zeitzeugen, Expert:innen)
- Debatten und Diskussionen
- Unterrichtsgespräche und forschendes Lernen
- Pitches und Projektpräsentationen

## Features

- Neuer Einstieg mit Formatwahl, bewusst gewähltem Beispiel und Fortsetzen eines vorhandenen Plans
- Burgermenü und Fahnenauswahl für fünf Oberflächensprachen

- Projekttitel, Zielgruppe und Zeitplanung direkt im Gesprächsplan bearbeiten
- Fragen nach Einleitung, Hauptteil und Schluss direkt im druckbaren Dokument strukturieren
- Fragen mit Notizen, Dauer und Backup-Markierung pflegen
- Vorbereitung per Checkliste planen
- Checkliste, Quellen und Referenzen im selben Dokument bearbeiten
- Sortierung per Drag-and-drop oder per Pfeiltasten
- Lokale Autospeicherung im Browser
- JSON-Projektdateien importieren und exportieren
- Markdown exportieren
- PDF mit auswählbarem Text und bearbeitbare DOCX-Dateien direkt herunterladen, ohne Druckdialog
- Mehrseitige Leitfäden mit Fragen, Notizen, Zeiten, Checkliste und Quellen
- Oberfläche in Deutsch, Englisch, Französisch, Spanisch und Niederländisch
- Kontaktseite mit Kontaktadresse und den Profilen des Erstellers
- Indexierbare Inhaltsseiten (Hilfe, Beispiele, Über, Unterstützung, Planungsleitfäden) mit eigenem Text je Sprache, ohne JavaScript lesbar
- Sitemap und robots.txt für die Indexierung; die Rechtstexte bleiben davon ausgenommen

## Entwicklung

Voraussetzungen:

- Node.js `>=22.22.0` (siehe `.nvmrc`)
- npm `>=10`

Setup:

```bash
npm install
npm run dev
```

Scripts:

- `npm run dev` - Entwicklungsserver starten
- `npm run build` - Produktions-Build
- `npm run typecheck` - TypeScript-Typprüfung
- `npm run lint` - oxlint
- `npm test` - automatisierte Tests (Vitest)
- `npm run test:e2e` - Browser-Workflows in Chromium, Firefox und WebKit gegen das Build-Artefakt (Browser vorher mit `npx playwright install` installieren)
- `npm run verify` - Typprüfung, Lint, Tests und Produktions-Build
- `npm run deploy:stage` - prüfen, Browser-Tests ausführen und den Build auf den konfigurierten Stage-Worker ausliefern (erfordert `npx wrangler login`)

Die Abhängigkeiten und das Build-Ergebnis werden nicht versioniert. Der `prebuild`-Hook `scripts/ensure-deps.mjs` installiert die Abhängigkeiten, wenn der Checkout keine enthält, sodass ein sauberer Checkout auf dem Linux-Container des Hosting-Anbieters baut.

## haak3 Standard

Standardversion: `1.1.0-draft`

Diese App folgt dem [haak3 Web App Standard](https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps). Das private Repository erfordert eine Zugriffsberechtigung. Die lokalen Konformitätsnotizen stehen in [docs/standard-conformance.md](docs/standard-conformance.md), die Architektur in [docs/architecture.md](docs/architecture.md).

## Dokumentation

- [docs/document-exports.md](docs/document-exports.md) - direkte PDF-/DOCX-Downloads, Seitenlayout und Prüfung


- [docs/architecture.md](docs/architecture.md) - Produkt, Stack, Zustand, Datenformat und Deployment
- [docs/standard-conformance.md](docs/standard-conformance.md) - Standardversion, Ausnahmen und app-spezifische Entscheidungen
- [docs/review-checklist.md](docs/review-checklist.md) - Release-Checkliste mit den Ergebnissen der letzten Prüfung
- [docs/redesign-verification.md](docs/redesign-verification.md) - Verifikationsnachweise des Redesigns und der Deployments
- [docs/project-plan.md](docs/project-plan.md) - Umsetzungsplan mit User Stories
- [docs/audit-remediation-2026-12-08.md](docs/audit-remediation-2026-12-08.md) - Auditkorrekturen, erneute Prüfung und verbleibende manuelle Abnahmen

## Lizenz

GNU General Public License v3.0 only. Siehe [LICENSE](LICENSE) für Details.
