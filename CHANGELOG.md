# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Released
- The three open branches (`codex/creator-shared-source`, `codex/support-page`, `codex/seo-indexable-pages`) are merged into `main`. Stage carried commit `13125a8`, the production worker `talkcreator` runs version `e706f3c2-65ce-430d-823b-d21f000bd520`, and the live checks on stage and production are recorded in `docs/seo-verification.md`.

### Added
- Contact page on the route `/kontakt`, linked from the footer. It shows the general contact address `apps@haak3.de` and the confirmed creator profiles (LinkedIn, Instagram, Threads) as plain external links with a local icon, a visible platform name, and a target of at least 44 by 44 CSS pixels. No social embed and no third-party asset is loaded.
- Help and Support offer the assigned creator error form and creator feature form as two separate actions, in all five interface languages. The general contact address stays available for questions and privacy enquiries.
- Talk canvas as the single editable document: title, target group, time budget, questions with notes and durations, backup marker, checklist and sources are edited directly in the printable plan. The separate editor and live preview were removed.
- Keyboard alternative for the question order: each question offers "move up" and "move down" next to the drag-and-drop gesture.
- Strict schema-v1 validation for imported project files, with confirmation before existing work is replaced, and a download path for corrupt autosave data.
- Markdown export of the complete plan and JSON import/export of project files.
- Interface in German, English, French, Spanish and Dutch, including localized help and about pages and AI-assisted translations of the legal pages with a notice that names the German version as authoritative.
- Localized "Weitere Apps" footer link to the public school-app directory.
- PWA installability with an offline-capable service worker.
- Indexable public content pages: Help, Examples, About and Support are rendered statically in five languages, four German planning guides add interview, podcast, debate and classroom conversation workflows, and the examples page shows four worked scenarios. Each page has one heading, a description, a canonical URL and reciprocal language links, and stays readable without JavaScript.
- Sitemap and robots.txt for the public pages. The legal drafts stay out of the index.
- Four planning guides are also reachable in the app as content routes.

### Changed
- Header aligned with the sibling haak3 apps and the shared shell reference: the header bar uses 8 by 64 CSS pixel padding without a 1200 pixel inner container, the brand logo is shown at 164 by 72 CSS pixels, the language selector measures 58 by 44 pixels with its label available to screen readers only, and the menu trigger measures exactly 44 by 44 pixels.
- Project action bar rebuilt as a centered card below the header according to the shared standard: a project disclosure bundles load, save, and a confirmed reset, icon-only undo and redo report their state truthfully and answer to Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z, and a primary export disclosure bundles the markdown export and the print output. The bar stays out of the print output and wraps cleanly down to 320 CSS pixels.
- Undo and redo restore structural changes to the plan, such as added, removed, or reordered entries. Text edits stay in their field and keep the browser's own undo.
- Header aligned with the sibling haak3 apps: the brand logo is shown at 164 by 72 CSS pixels in an 89-pixel-tall header bar, the menu trigger shows only its icon instead of the word "Menu", and the language selection is more compact.
- Deployment split into a production Worker (`talkcreator`, `talkcreator.haak3.de`, `wrangler.jsonc`) and a separate Stage Worker (`interviewdesigner-stage`, `stage.talkcreator.haak3.de`, `wrangler.stage.jsonc`).
- Both Workers now run a small Worker script next to the static assets: the editor and the legal pages receive the app shell, unknown paths return the 404 page with HTTP 404, the stage environment answers every request with noindex, and the legal pages are marked noindex in production. The service worker no longer replaces the public pages with the app shell.
- Build and test pipeline: `npm run verify` bundles typecheck, lint, unit tests and the production build; `npm run test:e2e` builds first and runs the browser tests against the built artifact with the production header rules.
- Dependencies and the build output are no longer versioned. The `prebuild` hook `scripts/ensure-deps.mjs` installs missing dependencies, so a clean checkout builds on the hosting provider's container.
- Node is pinned to 22.22.0 via `.nvmrc`, matching `engines.node`.
- Package metadata renamed from `interviewdesigner` to `talkcreator`; the license is declared as `GPL-3.0-only`.
- Documentation brought in line with the current state: README, architecture, standard conformance, review checklist, verification record and changelog.

### Fixed
- The language label was announced twice by a screen reader, once as plain text and once as the name of the select. The label text is now hidden from the accessibility tree, so the language is announced once.
- Editor lock after a tab was closed: the lock was only released when the app unmounted, so a closed tab kept the project blocked and the next tab reported "already open in another tab". The lock is now released when the page goes away and the request retries briefly before it reports another open tab.
- Automatic focus after loading: the app moved the focus to the page heading shortly after rendering and could take it away from a control the user had already chosen. The focus is only moved when it did not change in the meantime.
- Content Security Policy: the drag-and-drop library injects style elements and sets inline styles on its screen-reader helpers. The policy now uses a static nonce plus `unsafe-hashes` with two measured hashes instead of blocking the library or allowing `style-src 'unsafe-inline'`.
- Service worker installation: `connect-src 'none'` blocked the precache and `worker-src` was missing, so the worker never installed. The policy now allows `connect-src 'self'` and `worker-src 'self'`; requests to foreign hosts stay blocked.
- Automatic Cloudflare build: the versioned dependency tree was 384 packages behind the lockfile and missing the test packages, so `tsc -b` failed. The build bootstraps its dependencies and succeeds on the hosting container.
- Footer links have a target of at least 44 x 44 CSS pixels; the attribution link to `haak3.de` opens in a new tab with `rel="noopener noreferrer"` and announces the new tab for screen readers.
