# Architecture

## Product

- App: `TalkCreator`
- Live URL: `https://talkcreator.haak3.de` (production Worker `talkcreator`; the Stage Worker still carries the old name `interviewdesigner-stage`).
- Repository: `https://github.com/ChristianHaake/TalkCreator` (older repository names redirect here).
- Intended users: `Schülerinnen und Schüler, Lehrkräfte`

## Stack

- React 19 with TypeScript for the editable talk-canvas workflow.
- Vite builds the static application and PWA assets.
- React Router provides direct routes for the editor, the contact page, and the bundled content pages.
- `idb-keyval` stores the autosaved interview project in IndexedDB.
- `@hello-pangea/dnd` provides pointer and keyboard drag-and-drop behavior.
- `lucide-react` provides interface icons.
- `react-markdown` renders bundled Markdown content without enabling raw HTML.

## Source structure

- `src/domain/`: project data types, schema constants, runtime validation, and legacy migration.
- `src/features/canvas/`: the editable and printable talk document, question movement, and canvas tests.
- Mobile view adds a read-only preview of the same project state; document downloads use a literal-text snapshot of that state.
- `src/shared/hooks/`: persistence and import/export hooks.
- `src/features/export/`: one shared plan-document model plus lazy PDF (`pdfmake`, embedded Roboto) and DOCX (`docx`) renderers. They run locally without a print dialog, remote fonts or editor DOM capture. See `document-exports.md`.
- `src/components/layout/`: app shell, compact header menu (including legal routes), and compact footer identity/actions.
- `src/pages/`: editor home page, the contact page, and the bundled Markdown content page.
- `src/i18n/`: static UI dictionaries and locale provider.
- `content/`: German source pages plus lazy-loaded EN, FR, ES, and NL Help/About translations.
- `scripts/`: build helpers. `ensure-deps.mjs` installs the dependencies when the checkout has none, `serve-dist.mjs` serves the built application with the production header rules for the end-to-end tests.

## State

- `SessionProvider` owns `useSessionPersistence` above the routes. It starts when `/` (start) or `/plan` (editor) is first opened and retains temporary work while visiting internal content pages. Content-only tabs do not acquire an editor lock.
- One editor per origin holds the exclusive Web Lock `talkcreator-project-editor`. A second editor explains the lock and offers reopening after the owner closes. Without Web Locks, editing remains temporary and never writes or deletes the shared project. Queued writes finish before the lock is released on React unmount.
- A fresh visit keeps project state null and writes nothing. Format selection creates a blank plan with a localized preparation checklist; samples require explicit selection. The first explicit project is autosaved. `/` offers resume; `/plan` redirects to `/` when no plan exists. Logo and internal navigation retain provider state. Replacement requires confirmation.
- The exclusive lock also covers the start page to keep its resume state and replacement decisions consistent with the single autosave slot; the lock message therefore names the app rather than claiming a plan exists.
- The canvas owns one transient editing target. It is not persisted and resets after import, reset, or template selection.
- Project autosave is stored in IndexedDB under `interview-creator-session`.
- Failed writes are shown to the user. Invalid saved data is retained for download until a fresh project or valid import is explicitly confirmed.
- Locale preference is stored in `localStorage` under `interview-creator-locale`.
- Current project schema version: `1`.
- Legacy migration accepts older `icebreakers`, `questions`, `question`, and `interviewee` fields and normalizes them to `phases`, `text`, and `partner`.
- Reset deletes the IndexedDB project entry and legacy localStorage entry before creating a fresh default project.

## Project files

- File extension: `.json`.
- Media type: `application/json`.
- Schema version: `schemaVersion: 1`.
- Schema-v1 imports are validated strictly; malformed versions, fields, entries,
  timestamps, durations, and oversized collections reject the complete file.
- Valid imports are normalized first and replace state only after confirmation.
- Duplicate or empty question, checklist, and source IDs receive deterministic,
  collision-safe replacements.
- Unsupported future schema versions are rejected with a localized inline
  message.
- Maximum project file size: 40 MiB, covering all allowed strings including imported IDs and worst-case JSON escaping.
- Maximum imported questions per phase: 100.
- Maximum checklist items: 100.
- Maximum sources: 50.
- Maximum text field length: 5000 characters.
- Failed imports preserve the current project.

## Network and privacy

- Core editing, autosave, import, export, and preview run in the browser.
- User-created interview content is not sent to an application backend.
- Production network destinations are limited to static app assets from the hosting origin plus user-initiated external links.
- Hosting-provider request metadata may be processed by Cloudflare Workers and must be described in the privacy page before release.

## Content localization

- Contact is a localized route (`/kontakt`) with the general contact address `apps@haak3.de` and the confirmed creator profiles. The page renders local icons and loads no third-party asset.
- Help and About are bundled in DE, EN, FR, ES, and NL and loaded lazily for the selected locale.
- Terms, Privacy, and Imprint use the German source as the operator-selected authoritative version.
- Non-German legal routes display the selected translation with its article language, identify the AI assistance and the operator approval date, and link to the authoritative German version.
- Help and Support offer the assigned creator error form and creator feature form as two separate actions, plus `apps@haak3.de` for general and privacy enquiries.
- The public content pages are additionally rendered statically at build time (scripts/generate-static-pages.mjs): Help, Examples, About and Support in five languages under the locale prefix, the four German planning guides without one, plus sitemap.xml and 404.html. The pages carry a canonical URL, reciprocal hreflang links and a description, and external links open safely in a new tab. The legal pages stay client routes and are marked noindex.

## Deployment

- Cloudflare Workers static assets.
- Production is the `talkcreator` Worker on `talkcreator.haak3.de`; its configuration lives in `wrangler.jsonc`.
- The `stage` Worker is the separate `interviewdesigner-stage` Worker on `stage.talkcreator.haak3.de`; its configuration lives in `wrangler.stage.jsonc` and its deployment requires an authenticated operator account.
- Build command: `npm run build`. The `prebuild` hook installs the dependencies when the checkout has none, so the build works from a clean checkout.
- Dependencies and the build output are not versioned; the build container installs the dependencies and writes `dist` itself.
- Output directory: `dist`.
- SPA fallback: the Worker worker/index.ts sends the app shell for the client routes (/plan, /kontakt and the legal pages) and lets every other path reach the static assets; unknown paths return the 404 page with HTTP 404.
- Asset handling in wrangler.jsonc and wrangler.stage.jsonc: not_found_handling 404-page, html_handling auto-trailing-slash and run_worker_first true, so the Worker can mark the stage environment as not indexable and the legal pages as noindex.
- The build writes the static content pages after the app build; npm run build runs scripts/generate-static-pages.mjs last.
- Security headers are defined in `public/_headers`. The policy allows `connect-src 'self'` and `worker-src 'self'` so the service worker can precache the app's own files; requests to foreign hosts stay blocked.
- The end-to-end tests run against the built artifact: `scripts/serve-dist.mjs` serves `dist/` with the header rules from `dist/_headers`, so the production policy is part of the test run.
- HTML and route fallbacks revalidate. Fingerprinted assets are cached immutably for one year.

## Decisions and exceptions

- Project export remains JSON rather than a custom extension for the current MVP.
- Markdown export is one-way and not an editable project import format.
- Editing happens directly in a single printable talk canvas; the previous separate editor and live preview were removed.
- Canvas fields use controlled native inputs rather than `contentEditable`.
- See `standard-conformance.md` for local standard status.

## Audit corrections (2026-12-08)

- Individual deletions require confirmation. A canceled deletion preserves content; a confirmed deletion restores focus to a neighboring item or Add. Timed Undo from US-08 remains a separate backlog item.
- Arrow reordering announces the resulting position and focuses the moved entry. Long words and multiline question/notes text wrap in the canvas, mobile preview and print.
- Project and export actions precede the document. Target and planned time show the remaining/exceeded minutes.
- Markdown treats user text as literal text, retains target time and only links HTTPS sources. Other URLs remain text. JSON and Markdown use Unicode filenames.
- Build tooling temporarily overrides only `workbox-build` → `glob` to `14.0.6`; the upstream Workbox range still uses vulnerable Glob 11. The generated precache asset set matches the old implementation. Remove the override when Workbox adopts a fixed version; see standard-conformance.md.
