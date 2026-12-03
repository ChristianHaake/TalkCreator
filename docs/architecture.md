# Architecture

## Product

- App: `TalkCreator`
- Live URL: `https://talkcreator.haak3.de` (Cloudflare Workers: production `talkcreator`, Stage `interviewdesigner-stage`)
- Repository: `https://github.com/ChristianHaake/TalkCreator` (older repository names redirect here).
- Intended users: `Schülerinnen und Schüler, Lehrkräfte`

## Stack

- React 19 with TypeScript for the editable talk-canvas workflow.
- Vite builds the static application and PWA assets.
- React Router handles editor and in-app navigation; the build generates independent HTML for direct public content URLs.
- `idb-keyval` stores the autosaved interview project in IndexedDB.
- `@hello-pangea/dnd` provides pointer and keyboard drag-and-drop behavior.
- `lucide-react` provides interface icons.
- `react-markdown` renders bundled Markdown content without enabling raw HTML.

## Source structure

- `src/domain/`: project data types, schema constants, runtime validation, and legacy migration.
- `src/features/canvas/`: the editable and printable talk document, question movement, and canvas tests.
- Mobile view adds a read-only preview of the same project state; print always uses the editable document's print layout.
- `src/shared/hooks/`: persistence and import/export hooks.
- `src/components/layout/`: app shell, header, footer, and navigation.
- `src/pages/`: editor home page and bundled Markdown content page.
- `src/i18n/`: static UI dictionaries and locale provider.
- `content/`: German source pages and EN, FR, ES, and NL translations of Help, Examples, About, and Support.
- `scripts/generate-static-pages.mjs`: renders Markdown to static HTML, canonical and language links, sitemap, and 404 page after Vite builds the editor.
- `worker/index.ts`: serves static assets and applies Stage-only indexing restrictions.

## State

- In-memory state is owned by `useSessionPersistence` and passed into the talk canvas and storage hooks.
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
- Maximum project file size: 512 KiB.
- Maximum imported questions per phase: 100.
- Maximum checklist items: 100.
- Maximum sources: 50.
- Maximum text field length: 5000 characters.
- Failed imports preserve the current project.

## Network and privacy

- Core editing, autosave, import, export, and preview run in the browser.
- User-created interview content is not sent to an application backend.
- Production network destinations are limited to static app assets from the hosting origin plus user-initiated external links.
- Hosting-provider request metadata may be processed by Cloudflare Pages and must be described in the privacy page before release.

## Content localization and search

- Help, Examples, About, and Support have stable DE, EN, FR, ES, and NL URLs. Direct requests return complete HTML without JavaScript and reciprocal `hreflang` links.
- Four planning guides and the legal pages currently exist only in German. The legal drafts carry `noindex` and are excluded from the sitemap until approved.
- Editor navigation to a public page stays in the React session, preserving pending local changes; direct requests receive the generated static page.
- The PWA navigation fallback is limited to `/` so its service worker cannot replace public pages or genuine 404 responses with the editor shell.
- The service worker script alone permits same-origin `connect-src` so Workbox can precache assets; other responses retain the stricter page CSP.
- The sitemap contains only canonical production URLs. Private project data is never included.

## Deployment

- Cloudflare Pages static assets.
- The `stage` Worker environment is configured for `stage.talkcreator.haak3.de`; its deployment requires an authenticated operator account.
- Build command: `npm run build`.
- Output directory: `dist`.
- Asset routing: `not_found_handling: 404-page`; unmatched paths return HTTP 404. Both Workers Static Assets and Pages use `dist/404.html`.
- Stage sends `X-Robots-Tag: noindex, nofollow` on every response and allows crawling so bots can observe that header; production serves the public robots file.
- Security headers are defined in `public/_headers`.
- HTML and route fallbacks revalidate. Fingerprinted assets are cached immutably for one year.

## Decisions and exceptions

- Project export remains JSON rather than a custom extension for the current MVP.
- Markdown export is one-way and not an editable project import format.
- Editing happens directly in a single printable talk canvas; the previous separate editor and live preview were removed.
- Canvas fields use controlled native inputs rather than `contentEditable`.
- See `standard-conformance.md` for local standard status.
