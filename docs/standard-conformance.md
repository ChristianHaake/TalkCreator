# haak3 Standard Conformance

Operator acceptance recorded on **2026-12-10**: the user explicitly confirmed
real-device operation, screenreader use, actual 200% zoom, all five interface
languages and the legal texts including translations. Earlier pending manual
or operator gates below are superseded by this confirmation; this is user
acceptance, not a claim that automation performed those checks. The legal
pages now show the approval date; AI provenance and German authority remain.

Current export contract: [direct PDF and DOCX downloads](document-exports.md).
The browser-print action was replaced on 2026-12-10; older dated print checks
below describe the previous implementation. Physical printing is no longer
an application export or an outstanding acceptance gate.

Standard:
https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps

Standard version: `1.2.0-draft`

The current adoption uses the Agent-Memory copy of the standard.

Last reviewed: `2026-12-09` (header measurement alignment and project action bar rebuild; Stage verification pending)

## Exceptions

Rule: Required content pages should be available in the selected language.

Reason: The operator selected German as the authoritative language for all legal pages. Non-German legal pages exist as AI-assisted translations and must not appear authoritative or legally reviewed.

Scope: `/agb`, `/datenschutz`, and `/impressum` for EN, FR, ES, and NL render the translated text with a localized notice stating the translation was produced with AI assistance, that the German version is authoritative, and the German authority. Each notice links directly to the German version of the same page (`?lang=de`).

Temporary or permanent: Product language policy until the operator explicitly changes it.
Review date: 2026-12-08.

Open release content:

- Help, Examples, About, and Support are available in DE, EN, FR, ES, and NL.
- Contact, Help, and Support are available in DE, EN, FR, ES, and NL. The contact page is a localized route rather than a Markdown content page, because it renders local brand icons with 44 x 44 CSS pixel targets.
- All three legal routes work in each interface language, with translated text and a localized AI-translation notice outside the German locale.
- The German terms, privacy notice, imprint and their translations were approved by the operator on 2026-12-10.
- A change to the German original requires the translations and their review status to be checked again.

Use this format for every exception:

```text
Rule:
Reason:
Scope:
Temporary or permanent:
Review date:
```

### User-approved flag selection

Rule: The shared standard specifies language names without flags.
Reason: The operator explicitly requested and approved the mockup with flags.
Scope: The header uses a native select with country flags for DE/EN/FR/ES/NL. Full language names remain accessible option labels and options carry their language attributes. Flags represent the offered interface choices, not all countries where a language is spoken.
Temporary or permanent: Deliberate product exception until the operator changes it.
Review date: 2026-12-08.

## App-specific decisions

- The header follows the shared shell reference: 8 by 64 CSS pixel padding without an inner maximum-width container, brand logo at 164 by 72 CSS pixels, language selector at 58 by 44 pixels with the label available to screen readers only, and menu trigger at exactly 44 by 44 pixels. WebKit ignores `min-height` on a native select, so the selector height is fixed instead of only minimized.
- The project action bar follows the "Project action bar" section of the standard: a centered card below the header, hidden in print, with a project disclosure (load, save, separated and confirmed reset), icon-only undo and redo with truthful disabled state, and a primary export disclosure that bundles the markdown export and the print output. Menus close on Escape with focus on the trigger, on outside pointer press, and when the focus leaves.
- The language label is rendered for screen readers only and marked with aria-hidden, so the combobox is announced exactly once. The accessible name of the select stays the localized language label.
- Undo and redo cover structural changes to the plan. Text edits remain in their field and use the browser's own undo, which the app does not intercept.
- The reset entry in the project menu keeps the truthful app-specific label "Podcastbeispiel wiederherstellen" ("Restore podcast example") instead of the generic "Zurücksetzen", because the confirmed action replaces the current plan with the filled podcast example. The entry still sits last, separated by a divider, and uses danger styling with the trash icon.

- The public content pages are also rendered statically at build time, so they are readable without JavaScript and can be indexed. The editor keeps its client routes for the same pages, and the static pages are served for direct requests. Legal pages stay client routes and remain marked noindex.
- Editable project files use `.json` with `schemaVersion: 1`.
- Autosave uses IndexedDB and is treated as recovery, not as a replacement for explicit export.
- Markdown export is one-way and intended for handout/print workflows.
- The direct document editor remains the source of truth. Mobile preview is read-only and uses the same in-memory project state.
- The Content Security Policy allows one static nonce for the style elements injected by the drag-and-drop library and one hash per inline style attribute of its screen-reader helpers. Inline styles stay blocked otherwise; no `unsafe-inline` is used.
- The policy allows `connect-src 'self'` and `worker-src 'self'`. The service worker needs both to precache the app's own files; requests to foreign hosts stay blocked and the application itself makes no network requests.
- The end-to-end tests run against the built artifact with the production header rules, so the policy and the service worker are covered by the test run.
- Dependencies and the build output are not versioned. The build command installs the missing dependencies itself, so a clean checkout builds on the hosting provider's Linux container.
- Every remaining footer action has a target of at least 44 × 44 CSS pixels. External links, including `haak3.de`, open in a new tab with `rel="noopener noreferrer"` and announce it for screen readers. Help, Contact, Examples, About and legal routes remain accessible from the header menu.
- The compatible rollback artifact of the shell alignment of 2026-12-09 is production version `bd0c021e-f695-4fb8-9ed9-e87fd567531a` and Stage version `59beab69-2e4c-40e5-82ee-49118fec8aa7`. Both keep the same IndexedDB key and the schema-v1 JSON project format.
- The compatible rollback artifact of the acceptance review of 2026-12-10 is production version `fa5b4ae3-927b-43b2-b8df-7fd55454e97c` and Stage version `3477ab13-6cf3-473d-8c86-c187f5549650`. The data path is unchanged.
- The pre-redesign compatible rollback source is `ddaa6b40fdc952406386cdafff46f6d39f95c80b` on `stage`; it uses the same IndexedDB key and schema-v1 JSON project format.
- The original brand images stay outside the deployment and outside the repository root. They live in the gitignored `brand-local/` folder; the deployed logo is `public/brand/talkcreator-logo-wide.png`.
- The contact page is its own route `/kontakt`, linked from the header menu. It shows the general contact address `apps@haak3.de` and the three confirmed creator profiles (LinkedIn, Instagram, Threads) as plain external links with a local icon and a visible platform name. No social embed and no third-party asset is loaded.
- Help and support offer the assigned creator error form and creator feature form as two separate actions, plus `apps@haak3.de` for general and privacy enquiries. The form links open in a new tab; the mail link stays local and carries no project content.
- The package name is `talkcreator` and the declared license is `GPL-3.0-only`, matching the `LICENSE` file and the README.

## Audit correction decisions (2026-12-08)

- Persistence keys, JSON schema and the legacy migration remain unchanged. The new route-level provider preserves temporary edits; an exclusive Web Lock protects the single autosave slot against concurrent tabs. Unsupported coordination falls back to explicitly temporary editing, including import/reset, rather than uncoordinated storage writes. Content-only tabs do not acquire the editor lock.
- Individual deletions use the existing destructive confirmation dialog. This resolves the standard data-loss requirement; it does not claim completion of the more extensive US-08 Undo story.
- Source links and Markdown exports accept only HTTPS destinations. Non-HTTPS values stay visible as text. External source links announce opening a new tab.
- Support surfaces now use action orange (`--primary`) with white text.
- The 40 MiB import limit has a real maximum-content Unicode/JSON-escaping roundtrip test. This replaces the obsolete 512 KiB documentation.

### Temporary build dependency override

Rule: Reuse the current stack and dependency contracts; record deliberate deviations.
Reason: `workbox-build@7.4.1` still depends on vulnerable Glob 11. The npm audit force recommendation downgrades the PWA plugin and is not used.
Scope: `package.json` overrides only `workbox-build` → `glob` to `14.0.6`. Workbox/PWA versions are retained; Wrangler is updated within its existing major. Glob 14 supports the documented Node 22.22.0 runtime. Old and new globs enumerate the same 39 generated JS/CSS/HTML/WASM assets, all present in the 44-entry precache. Browser offline behavior is part of the correction verification.
Temporary or permanent: Temporary; remove when Workbox itself requires a safe Glob version.
Review date: 2026-12-08; recheck on the next Workbox update.

Current correction evidence is recorded in `docs/audit-remediation-2026-12-08.md`. The subsequent Stage deployment of code commit `af41057` and 33 passing direct Stage tests are recorded in `docs/redesign-verification.md`. The earlier real-device, screenreader, actual zoom, operator legal and human translation gates were accepted by the user on 2026-12-10; direct PDF/DOCX downloads replace physical printing.

The later new-start/header implementation is code commit `62c78db`. Its Stage deployment (`b40c4c42-e36e-4d24-9fe4-9286cbd0431a`), 127 passing direct Stage tests with 2 PDF skips, clean smoke check and compatible rollback to `43352970-bb2c-4432-adbb-4a1bab2a3b39` are recorded in `docs/redesign-verification.md`. The flags exception above is deliberate; no broader claim of full manual/operator acceptance is made.


## Shell alignment — 2026-12-10

Header, footer, information-menu order, contact and support layouts now follow
SocialMediaCreator's rendered support-page reference. The header measures 92px
on desktop and 65px on mobile. Reading cards are 800px wide on desktop with
16px outer gutters at 320px. Contact headings use 32px/20px; the support page
preserves the operator-selected 32px title, large invitation, warm hero,
coffee action and separate non-financial feedback section. This visible title
size intentionally follows the requested live reference over the draft's
small-title example. App logos, existing routes and product-specific text remain.

Information routes are ordered Help, Examples where available, About,
Educator guidance where applicable, Contact, Support, followed by separated
legal routes and secondary tools. The compact footer groups haak3/local
processing, Support, More apps, then the existing public-repository link.

These are local implementation and browser-verification changes, not a
production deployment or a claim of full accessibility conformance.

Static reading pages render the app header, footer and support component at build time. Native disclosure and a small same-origin script provide menu dismissal and localized navigation without mounting the editor. German-only guides keep language selection disabled.
