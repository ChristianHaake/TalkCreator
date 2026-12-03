# TalkCreator

Planungswerkzeug fuer strukturierte Gespraeche — Interviews, Debatten, Podcasts oder Unterricht.

Live application: [https://talkcreator.haak3.de](https://talkcreator.haak3.de) (Cloudflare Workers: Produktion `talkcreator`, Stage `interviewdesigner-stage`)

## Purpose

TalkCreator ist eine React-basierte Webanwendung, mit der Schuelerinnen und Schueler sowie Lehrkraefte strukturierte Gespraeche vorbereiten koennen: Einstieg, Hauptteil und Schluss mit Zeitbudget, Checkliste und Quellen, am Ende ausgedruckt als Leitfaden.

Zielgruppen:

- Schuelerinnen und Schueler
- Lehrkraefte
- Medienschaffende

Einsatzszenarien:

- Interviews (Podcasts, Reportagen, Zeitzeugen, Expert:innen)
- Debatten und Diskussionen
- Unterrichtsgespraeche und forschendes Lernen
- Pitches und Projektpraesentationen

## Features

- Projekttitel, Zielgruppe und Zeitplanung direkt im Gesprächsplan bearbeiten
- Fragen nach Einleitung, Hauptteil und Schluss direkt im druckbaren Dokument strukturieren
- Fragen mit Notizen, Dauer und Backup-Markierung pflegen
- Vorbereitung per Checkliste planen
- Checkliste, Quellen und Referenzen im selben Dokument bearbeiten
- Lokale Autospeicherung im Browser
- JSON-Projektdateien importieren und exportieren
- Markdown exportieren
- Druck- und PDF-Ausgabe ueber die Browser-Druckfunktion

## Development

Requirements:

- Node.js `>=22.22.0`
- npm `>=10`

Setup:

```bash
npm install
npm run dev
```

Scripts:

- `npm run dev` - start development server
- `npm run build` - build editor and static, indexable content pages
- `npm run typecheck` - run TypeScript type checking
- `npm run lint` - run oxlint
- `npm test` - run automated tests
- `npm run test:e2e` - build and run Chromium, Firefox, and WebKit workflows against local HTTPS Wrangler (install browsers with `npx playwright install` first)
- `npm run verify` - run typecheck, lint, tests, and production build
- `npm run deploy:stage` - verify, run browser tests, and deploy the static build to the configured Stage Worker (requires `npx wrangler login`)

## haak3 Standard

Standard version: `1.0.0-draft`

This app follows the [haak3 Web App Standard](https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps). The private repository requires access permission. See [docs/standard-conformance.md](docs/standard-conformance.md) for local conformance notes.

## Search visibility

The editor stays at `/`. The build also writes independent HTML pages for Help, Examples, About, Support, four German planning guides, and the existing language versions of those content pages. German pages use `/hilfe`-style URLs; translations use `/en/hilfe`-style URLs. Legal drafts are available only in German and carry `noindex` until operator approval. `robots.txt`, `sitemap.xml`, and `404.html` are generated or copied into `dist`. The Stage Worker returns `X-Robots-Tag: noindex, nofollow` on every response. See [docs/seo-verification.md](docs/seo-verification.md).

## License

GNU General Public License v3.0 only. See [LICENSE](LICENSE) for details.
