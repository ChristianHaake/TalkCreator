# Release Review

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

Copy the current checklist from:
https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps/docs/review-checklist.md

Record release-specific results below.

## Release

- Version: `0.1.0`
- Review date: `2026-12-10` (header and action bar acceptance review)
- Reviewer: `Codex` (automated checks and code review; no operator/manual approval)
- Standard version: `1.2.0-draft`
- Deployment: Stage Worker `interviewdesigner-stage`, version `43352970-bb2c-4432-adbb-4a1bab2a3b39`, code commit `af41057`; no production deployment of these corrections.
- Evidence: `docs/audit-remediation-2026-12-08.md`; previous deployment evidence in `docs/redesign-verification.md`.

## Results

- [ ] Shared checklist reviewed. PASS covers only the evidence named in each row; PARTIAL/OPEN acceptance gates remain under "Still open".
- [x] Automated verification passed.
- [ ] Mobile and tablet workflow tested on a real device.
- [x] Import, export, reset, and recovery tested.
- [ ] Legal and privacy content reviewed by the operator.
- [x] Exceptions documented.

## Notes

The dated 2026-12-07 results below describe the previous build. Current local correction evidence is in `audit-remediation-2026-12-08.md`; it supersedes the earlier blanket conformance claim without approving a deployment.

- `npm run verify` passed on 2026-12-07: typecheck, lint, 117 unit tests, production build.
- `npm run test:e2e` passed on 2026-12-07: 96 Playwright tests in Chromium, Firefox, and WebKit, of which 2 are skipped because Playwright generates PDFs only in Chromium.
- The production security headers are covered by the browser tests, because the suite runs against the built artifact with the header rules from `public/_headers`.
- The German legal texts and the AI-assisted translations remain editorial drafts pending operator approval (issues #21 to #24).

## Shared checklist

The items below are the shared standard checklist of version `1.1.0-draft`; the action bar and header rows were updated for the `1.2.0-draft` shell refinement. The result column records the state as of 2026-12-07.

## Product

- [ ] Intended users and educational purpose are explicit.
- [ ] Core workflow works without login.
- [ ] Empty states and recovery paths are clear.
- [ ] Destructive actions protect existing work.

## Design and responsive behavior

- [ ] Semantic design tokens are used.
- [ ] Orange action/brand roles have safe foreground contrast; any staged legacy palette is documented.
- [ ] App logo/name lead in the header; original logos are unchanged, and the identity link preserves work.
- [ ] Header, footer, and content pages follow the shared patterns.
- [ ] Primary workflow works at 320px, 390px, tablet portrait, and desktop.
- [ ] Editor and preview remain readable without horizontal page scrolling.
- [ ] If a document canvas is used for editing, its changes share the export state, editing controls stay out of print output, and drag-and-drop has a keyboard alternative.
- [ ] If a multi-column catalog picker is used, its columns stack on narrow screens, matches are directly reachable, and Add/Done actions remain accessible while scrolling.
- [ ] Appearance modes, when offered, preserve contrast and visible focus.
- [ ] Required footer links remain visible at 320px; support is a labeled orange coffee action with a 44×44px target.
- [ ] The localized „Weitere Apps“ footer link opens the public school-app directory, has visible focus and a 44×44px target, and stays readable at 320/360px.
- [ ] Footer includes examples when shipped, terms (AGB), privacy, imprint, help, contact, about, and internal support; no essential legal link is hidden in a menu.
- [ ] Multiple languages use one labeled menu with full names, no flags/code-only labels and implemented translations only; missing Deutsch/English/Français/Español/Nederlands target locales are recorded as migration issues; single-language apps omit it.
- [ ] Language selection has a 44×44px target, preserves content, updates document language, and works with blocked storage.

## Accessibility

- [ ] Primary workflow is keyboard operable.
- [ ] Focus is visible and correctly restored after dialogs.
- [ ] Controls have names, labels, and associated errors.
- [ ] Status changes are announced.
- [ ] Contrast, 200% zoom, and reduced motion are checked.
- [ ] Drag-and-drop has a keyboard alternative.
- [ ] Central action targets are at least 44×44px; buttons/links use native keyboard behavior and async actions prevent duplicate submission and expose truthful busy/result states; disabled controls retain a name and semantic disabled state.
- [ ] Form fields have persistent visible labels and programmatically associated help/errors; rejected submission focuses the first blocking field; entered values survive validation errors; errors explain recovery without relying on color.
- [ ] Disclosure summaries describe their content and are keyboard operable; collapsed content is absent from keyboard navigation; essential recovery/legal information is not hidden inside a disclosure.
- [ ] Dialogs have an accessible name and visible cancel/close action, move and contain focus while open, close with Escape when safe, restore focus to the trigger, and leave work intact on cancel.
- [ ] Status announcements do not move focus, distinguish saved/temporary/exported/loading/stale/failed states accurately, announce routine completion politely, reserve alerts for urgent errors, and avoid noisy repeated or per-keystroke announcements.
- [ ] Editor/preview switches expose the active selection, use one project state, preserve edits, keep focus on the switch, and remove inactive view content from keyboard navigation.
- [ ] Adopted header/footer and language controls meet the complete [component contracts](component-contracts.md) and [UI patterns](ui-patterns.md), including mobile wrapping and reachable links.

## Data and privacy

- [ ] Storage keys and schemas are versioned.
- [ ] Imported data is validated before state replacement.
- [ ] File and archive resource limits exist.
- [ ] Failed imports preserve current work.
- [ ] Reset and local-data behavior are documented.
- [ ] Privacy claims match network requests and hosting analytics.

## Content and legal

- [ ] Help, contact, examples when shipped, about, support, terms, privacy, and imprint routes work on direct navigation.
- [ ] Footer includes haak3 attribution and links to help, contact, examples when shipped, about, internal support, terms, privacy, and imprint.
- [ ] Contact remains reachable at 320/360 px; navigating there and back preserves the latest edit.
- [ ] Contact uses the correct brand profiles, visible platform labels, local icons, focus and 44×44 px targets.
- [ ] Repository icon is present only for a confirmed public repository, with app-specific accessible name, focus/hover tooltip, 44×44px target and safe new-tab attributes.
- [ ] Private/unverified repository URLs are omitted; shell links introduce no third-party scripts, embeds, or tracking.
- [ ] Internal pages, return links and browser history preserve work and move/restore focus meaningfully.
- [ ] The support page has direct navigation, a localized outbound link, and a privacy notice.
- [ ] Support explains voluntary contributions and actual maintenance; its 44×44 px coffee action precedes non-payment feedback and identifies the external destination.
- [ ] Donation and other external links use target="_blank" and rel="noopener noreferrer" without embeds or tracking.
- [ ] Help and support use the assigned error/feature forms where available, plus `apps@haak3.de` for general enquiries; mail links contain no project content.
- [ ] If Cloudflare Web Analytics is enabled, the deployed script and same-origin beacon work with the selected CSP, and every privacy translation matches production behavior.
- [ ] Examples are identified as local samples and cannot replace recoverable work without confirmation.
- [ ] Markdown does not render unsafe raw HTML.
- [ ] Legal text has been reviewed by the operator.
- [ ] Every non-German AGB, privacy and imprint page visibly identifies its AI-assisted translation, links to the authoritative German page, and has been checked against the current original and actual app behavior.

## Engineering and release

- [ ] Node and package-manager requirements are documented.
- [ ] Build, test, lint, and typecheck pass.
- [ ] Persistence, migration, invalid import, and core domain behavior are tested.
- [ ] Multi-language apps validate translation completeness and pin locales in browser tests.
- [ ] Primary browser workflow has automated coverage where practical.
- [ ] Production security headers match actual runtime behavior.
- [ ] HTML revalidates and fingerprinted assets use immutable caching.
- [ ] README, package metadata, and the license file name the same license.
- [ ] License and dependency licenses are compatible.
- [ ] Standard exceptions are documented.
- [ ] The app's conformance record names the standard version, each exception and scope, and the exact rollback build/artifact identifier with its compatible data path before release.
- [ ] UI-only rollout retains the current persistence keys, schemas, and file formats; restore was checked against the prior compatible data path.

## Creator source adoption

- Verify the source revision, manifest and destination checksums. Repeat the sync and confirm an empty diff.
- Verify local conflicts abort the entire update. Build and test from the app checkout alone.
- Record the deployed Stage revision, app-specific acceptance checks and compatible rollback build before production.

## Results per item

Legend: **PASS** = verified in the repository, **PARTIAL** = partly met, **FAIL** = defect found, **N/A** = the feature does not exist in this app, **OPEN** = manual check still missing.

### Product

| # | Item | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Intended users and educational purpose are explicit. | PASS | `README.md` (Zweck, Zielgruppen, Einsatzszenarien); `docs/architecture.md` (Product, Intended users) |
| 2 | Core workflow works without login. | PASS | Editor, contact and content routes require no account; workflow E2E passes. |
| 3 | Empty states and recovery paths are clear. | PASS | `src/pages/Home.tsx:52` loading state; `src/pages/Home.tsx:113` recovery actions; E2E `corrupt saved data can be downloaded and explicitly replaced` |
| 4 | Destructive actions protect existing work. | PASS | Individual question/checklist/source deletion requires ConfirmDialog; cancel preserves data and focus. Reset now sits last in the project menu, separated by a divider and confirmed. Undo and redo restore structural changes; text edits stay in their field. Canvas and audit regression tests cover cancel/confirm. |

### Design and responsive behavior

| # | Item | Result | Evidence |
| --- | --- | --- | --- |
| 5 | Semantic design tokens are used. | PASS | `src/index.css:2-28` defines the tokens; components reference `var(--…)` only |
| 6 | Orange action/brand roles have safe foreground contrast. | PASS | Measured on the token values: `--brand` #ff9000 with `--on-brand` #24211e = 7.05:1, `--primary` #b84a00 on white = 5.23:1, on `--primary-soft` = 4.67:1, `--link` = 5.23:1, `--text-muted` = 6.57:1, `--focus` = 7.38:1, success 6.15:1, danger 6.05:1, warning 8.31:1 |
| 7 | App logo/name lead in the header; the identity link preserves work. | PASS | `src/components/layout/Header.tsx:21-25` logo link to `/` with `id="app-home-link"`; the project state is not reset on navigation |
| 8 | Header, footer, and content pages follow the shared patterns. | PASS | Header measured against the shared shell reference: 8 by 64 CSS pixel padding, logo 164 by 72, language selector 58 by 44, menu trigger 44 by 44, label for screen readers only. Project action bar follows the standard's project action bar section. Support uses action-orange, external source links include new-tab cues. Legal/manual acceptance is separate. |
| 9 | Primary workflow works at 320px, 390px, tablet portrait, and desktop. | PARTIAL | Automated short/long-content tests cover 320, 390, 600, 601, 768, 900, 901 and 1440 CSS pixels, the emulated iPhone 13 viewport of 390 by 664 CSS pixels with touch, and 200 percent zoom at a 640 by 400 CSS pixel viewport. Real touch-device acceptance remains open. |
| 10 | Editor and preview remain readable without horizontal page scrolling. | PASS | Audit regression imports 200-character unbroken titles, participants, question, checklist and source fields; editor and preview reflow at the tested widths. |
| 11 | Document canvas: shared export state, print without UI controls, keyboard reordering. | PARTIAL | Shared state retained; arrow focus/announcement and multiline output tested. Modal overlays are hidden for print. Chromium PDF generation passes; physical print/manual maximum-page acceptance remains open. |
| 12 | Multi-column catalog picker. | N/A | The app has no catalog picker |
| 13 | Appearance modes preserve contrast and visible focus. | N/A | The app offers one appearance |
| 14 | Required footer links visible at 320px; support is a labeled action-orange coffee action with a 44×44px target. | PASS | Footer target-size regressions retained; --primary/#fff replaces brand-orange fill in footer and support page. |
| 15 | Localized „Weitere Apps“ link opens the public directory, has visible focus and a 44×44px target, readable at 320/360px. | PASS | `Footer.tsx:20-29` with `rel="noopener noreferrer"` and `target="_blank"`; measured 104×44 CSS pixels on the deployment; E2E `the other school apps link is localized in every offered language` |
| 16 | Footer includes examples, terms, privacy, imprint, help, contact, about, and internal support. | PASS | `Footer.tsx:16-45` links help, contact, examples, about, terms, privacy, imprint, support, and the repository. The contact link leads to the internal route `/kontakt` |
| 17 | One labeled language menu with full names, no flags or code-only labels. | PASS | `Header.tsx:41-50` label plus `localeNames` with full names; `src/i18n/translationCompleteness.test.ts` pins all five locales |
| 18 | Language selection has a 44×44px target, preserves content, updates document language, and works with blocked storage. | PASS | Five-locale workflows retained; audit regression blocks localStorage and verifies an in-memory French switch and localized export controls. |
| 18a | Project action bar groups project, history, and output actions. | PASS | `src/components/ui/ActionMenu.tsx` disclosure with `aria-expanded`/`aria-controls`, Escape and outside-click dismissal with focus return; `src/pages/Home.tsx` project menu (load, save, confirmed reset), icon-only undo/redo with truthful disabled state, primary export menu. E2E `tests/e2e/action-bar.spec.ts`; bar is hidden in print and wraps at 320 CSS pixels. |
| 18b | Header and action bar on smartphone, with a screen reader, and at 200 percent zoom. | PARTIAL | Measured on the production deployment at a 390 by 664 CSS pixel smartphone viewport: header 61 pixels high, action bar controls 44 by 44, menu inside the viewport, no horizontal overflow. Chromium accessibility tree: combobox with the localized language name and full language names per option, disclosure triangle for the header menu, region for the action bar with truthful expanded states and disabled undo/redo. At 200 percent zoom (CSS viewport 640 by 400) the header and action bar keep their measures without overflow. A WCAG A/AA scan on the smartphone viewport reports no violations. The review corrected a double announcement of the language label. Reading the app with a real screen reader on a physical device and printing on a physical printer remain open manual checks. |

### Accessibility

| # | Item | Result | Evidence |
| --- | --- | --- | --- |
| 19 | Primary workflow is keyboard operable. | PASS | Dialog, edit, arrow reordering and internal navigation tested. Arrow movement focuses the moved entry and announces position. |
| 20 | Focus is visible and correctly restored after dialogs. | PARTIAL | Automated reset/delete dialog and reorder focus tests pass; complete manual visible-focus and assistive-technology walkthrough remains open. |
| 21 | Controls have names, labels, and associated errors. | PASS | `aria-label` on every icon control in `TalkCanvas.tsx`; E2E `${route} has no automated WCAG A/AA violations` |
| 22 | Status changes are announced. | PASS | Autosave uses status/alert; exclusive-tab conflict uses a visible status message; arrow reordering has a polite position announcement. |
| 23 | Contrast, 200% zoom, and reduced motion are checked. | PARTIAL | Contrast measured per item 6 and covered by the automated WCAG checks; reduced motion covered by E2E `reduced motion shortens interface transitions` (`src/index.css:106`); actual 200% browser zoom is still a manual check |
| 24 | Drag-and-drop has a keyboard alternative. | PASS | `TalkCanvas.tsx:283-301` move up/down buttons with accessible names |
| 25 | Central targets are at least 44×44px; async actions expose truthful status. | PASS | Existing target rules retained; second editor cannot read/edit/write the shared slot and offers reopening; missing coordination uses explicitly temporary state. |
| 26 | Form fields have persistent visible labels and associated help/errors. | PASS | The inline checklist label is now visible; metadata/question/source labels and import error associations retained. |
| 27 | Disclosure summaries. | N/A | The app has no disclosure elements |
| 28 | Dialogs have an accessible name, visible cancel action, focus trap, Escape, and focus restore. | PASS | E2E `reset dialog traps focus and restores its trigger` |
| 29 | Status announcements preserve focus and distinguish states accurately. | PASS | Saved, pending, failed, temporary and locked states are separate; late tab ownership is not reported as saved. |
| 30 | Editor/preview switches expose the active selection and preserve edits. | PASS | `src/pages/Home.tsx:156` `role="group"` for the mobile view switch; the preview reads the same in-memory project state |
| 31 | Header/footer and language controls meet the component contracts. | PASS | `docs/standard-conformance.md`; 44×44 measurement of every footer link on the deployment (2026-12-07) |

### Data and privacy

| # | Item | Result | Evidence |
| --- | --- | --- | --- |
| 32 | Storage keys and schemas are versioned. | PASS | `src/domain/projectSchema.ts:10-11` `PROJECT_SCHEMA_VERSION = 1`, `STORAGE_KEY = "interview-creator-session"`; legacy migration at `projectSchema.ts:426-452` |
| 33 | Imported data is validated before state replacement. | PASS | `src/domain/projectSchema.ts:330-410`; `src/domain/projectSchema.test.ts`; E2E `schema-v1 project keeps all planning fields through import, autosave, and exports` |
| 34 | File and archive resource limits exist. | PASS | 40 MiB file limit, 100 questions/phase, 100 checklist items, 50 sources and 5000 UTF-16 units/string. Real full-content UTF-8/JSON-escaping roundtrips include maximal imported IDs. |
| 35 | Failed imports preserve current work. | PASS | E2E `invalid import preserves work and valid import requires confirmation` |
| 36 | Reset and local-data behavior are documented. | PASS | All five Help texts describe direct editing, populated podcast reset, confirmed permanent single deletion, tabs and temporary sessions; architecture matches. |
| 37 | Privacy claims match network requests and hosting analytics. | PASS | The application loads no analytics script and makes no request to a foreign host; E2E `loads without CSP violations and without third-party requests`; `public/_headers` limits `connect-src` and `img-src` to the own origin |

### Content and legal

| # | Item | Result | Evidence |
| --- | --- | --- | --- |
| 38 | Help, examples, about, support, terms, privacy, and imprint routes work on direct navigation. | PASS | `src/main.tsx:17` route `/:pageId`; `content/` holds the German pages and `content/en|fr|es|nl` the translations; E2E `direct content routes retain the plan` |
| 39 | Footer includes the haak3 attribution and the legal links. | PASS | `Footer.tsx:75` attribution to `haak3.de` with `rel="noopener noreferrer"`; legal links at `Footer.tsx:33-35` |
| 40 | Contact is reachable at small widths and preserves the latest edit. | PARTIAL | Footer targets at 320/360 and ordinary roundtrip pass; blocked-IndexedDB contact/help roundtrip now tested. Real-device acceptance remains open. |
| 41 | Contact uses the correct brand profiles, visible platform labels, local icons, focus and 44×44px targets. | PASS | `src/pages/ContactPage.tsx` renders the three confirmed creator profiles (LinkedIn `/in/christianhaake/`, Instagram `@_haake`, Threads `@_haake`) with the visible platform name, a local inline SVG or Lucide icon, `target="_blank"` and `rel="noopener noreferrer"`, and a measured target of at least 44 CSS pixels in height. No social embed and no third-party asset |
| 42 | Repository icon only for a confirmed public repository, with accessible name, tooltip, 44×44px target, safe new-tab attributes. | PASS | The repository is public (`gh repo view` reports `visibility: PUBLIC`); `Footer.tsx:50-56` `aria-label`, tooltip, `rel="noopener noreferrer"`; `Footer.module.css` `.githubLink` 44×44px |
| 43 | Private or unverified repository URLs are omitted; no third-party scripts, embeds, or tracking. | PASS | The footer and the pages contain only the confirmed public URL; E2E asserts no request to a foreign host |
| 44 | Internal pages, return links, and browser history preserve work and focus. | PASS | Route-level SessionProvider retains in-memory edits; tests cover normal and blocked-IndexedDB contact/help navigation. Content-only tabs do not acquire editor ownership. |
| 45 | The support page has direct navigation, a localized outbound link, and a privacy notice. | PASS | `content/unterstuetzung.md` plus the localized variants; E2E language test covers `/unterstuetzung` |
| 46 | Support explains voluntary contributions and actual maintenance, and the coffee action precedes non-payment feedback. | PASS | `Footer.tsx:41` coffee action before the feedback link; `content/unterstuetzung.md` |
| 47 | Donation and other external links use `target="_blank"` and `rel="noopener noreferrer"`. | PASS | `Footer.tsx:21-27,75` |
| 48 | Help and support use the assigned error/feature forms where available, plus `apps@haak3.de`. | PASS | Both `content/hilfe.md` and `content/unterstuetzung.md` in all five interface languages offer the assigned creator error form and creator feature form as two separate actions, plus `apps@haak3.de` for general and privacy enquiries. The form links open in a new tab with `rel="noopener noreferrer"`; the mail link stays local. E2E `help and support offer separate error and feature forms` |
| 49 | Cloudflare Web Analytics beacon works with the CSP and every privacy translation matches production behavior. | N/A | No analytics beacon is loaded; the policy in `public/_headers` blocks foreign origins |
| 50 | Examples are identified as local samples and cannot replace recoverable work without confirmation. | PASS | `content/beispiele.md:3` names them as local templates; the template and reset dialogs ask for confirmation |
| 51 | Markdown does not render unsafe raw HTML. | PASS | `src/pages/ContentPage.tsx:4` uses `react-markdown` without a raw-HTML plugin; `src/pages/ContentPage.test.tsx` covers it |
| 52 | Legal text has been reviewed by the operator. | OPEN | The German AGB, privacy notice, and imprint are marked as editorial drafts (`content/agb.md:3`, `content/datenschutz.md:3`, `content/impressum.md:3`). Operator approval is pending in issues #21 to #24 |
| 53 | Non-German legal pages identify AI translation, link German, and are checked against the original. | PARTIAL | Notice, article language and German link verified automatically. Human comparison against the current German original and operator approval remain open. |

### Engineering and release

| # | Item | Result | Evidence |
| --- | --- | --- | --- |
| 54 | Node and package-manager requirements are documented. | PASS | `README.md` (Node >=22.22.0, npm >=10), `.nvmrc` (22.22.0), `package.json` `engines.node` |
| 55 | Build, test, lint, and typecheck pass. | PASS | npm run verify on 2026-12-08; exact correction counts and runtime in audit-remediation-2026-12-08.md. |
| 56 | Persistence, migration, invalid import, and core domain behavior are tested. | PASS | `src/domain/projectSchema.test.ts`, `src/features/canvas/questionMove.test.ts`, `src/shared/hooks/useProjectStorage.test.tsx`, `useSessionPersistence.test.tsx` |
| 57 | Translations are complete and browser tests pin locales. | PASS | Translation completeness checks all current dictionary keys in five locales; E2E pins locale. |
| 58 | Primary browser workflow has automated coverage. | PASS | Chromium, Firefox and WebKit suites include new data-safety, audit regressions and offline behavior. Exact counts and skips in the correction report. |
| 59 | Production security headers match actual runtime behavior. | PASS | `tests/e2e/security.spec.ts` runs against the built artifact with the header rules from `public/_headers` and asserts exactly one policy with `connect-src 'self'`, `worker-src 'self'`, and `X-Frame-Options: DENY` |
| 60 | HTML revalidates and fingerprinted assets use immutable caching. | PASS | `public/_headers`: `/` and `/:page` with `max-age=0, must-revalidate`, `/assets/*` with `max-age=31536000, immutable` |
| 61 | README, package metadata, and the license file name the same license. | PASS | `README.md` (GNU GPL v3.0 only), `package.json` `"license": "GPL-3.0-only"`, `LICENSE` file |
| 62 | License and dependency licenses are compatible. | PASS | Every runtime dependency is permissive: Apache-2.0 (@hello-pangea/dnd, idb-keyval), ISC (lucide-react), MIT (react, react-dom, react-markdown, react-router, workbox-window). The copyleft packages in the lockfile (MPL-2.0 for axe-core and lightningcss, LGPL-3.0-or-later for sharp-libvips via wrangler, CC-BY-4.0 for caniuse-lite) are build and test tooling and are not part of the delivered application |
| 63 | Standard exceptions are documented. | PASS | `docs/standard-conformance.md` (exceptions and app-specific decisions) |
| 64 | The conformance record names the standard version, each exception and scope, and the exact rollback build with its compatible data path. | PASS | `docs/standard-conformance.md` names version `1.1.0-draft`, the exception with scope, and the rollback source `ddaa6b40fdc952406386cdafff46f6d39f95c80b` with the unchanged IndexedDB key and schema-v1 format; `docs/redesign-verification.md` records the deployed Worker versions |
| 65 | UI-only rollout retains the current persistence keys, schemas, and file formats. | PASS | The redesign changed no storage key, schema version, or file format; `docs/standard-conformance.md` records this |

### Creator source adoption

| # | Item | Result | Evidence |
| --- | --- | --- | --- |
| 66 | Creator source revision and manifest adoption. | N/A | This app has not adopted the Creator source package; an unrelated green build is not source-adoption evidence. |
| 67 | Record Stage revision, acceptance checks and compatible rollback before production. | PARTIAL | Latest Stage code commit `62c78db`, version `b40c4c42-e36e-4d24-9fe4-9286cbd0431a`: 127 direct Stage tests passed, 2 PDF skips, plus a clean smoke session. Immediate rollback `43352970-bb2c-4432-adbb-4a1bab2a3b39`; complete evidence in redesign-verification.md. Production and manual/operator acceptance remain pending. |

## Still open

- **Manual device check (#9, #40).** One real smartphone or tablet has to repeat create, edit, language change, preview, and export. Not done.
- **Manual assistive-technology check (#20, #23, #24).** One screen reader, visible focus through the core workflow, and actual 200% browser zoom. The automated keyboard, contrast, and reduced-motion checks do not replace this.
- **Manual print check (#11).** Browser print dialog and physical printer. The generated A4 PDF was inspected for reading order and clipping; the physical output is not confirmed.
- **Operator legal approval (#52).** The German AGB, privacy notice, and imprint, including the Cloudflare logging details, and the AI-assisted translations. Tracked in issues #21 to #24.
- **Human translation acceptance (#53).** Technical notices and route behavior pass; this is not a linguistic or legal approval.
- **Production correction deployment (#67).** Stage verification passed; production and operator release gates remain pending. Older open app versions do not participate in the new lock; close or reload old tabs when switching to the corrected build.

## New start/header review (2026-12-08)

Relevant sections were rechecked for the new entry flow: header identity/navigation, language accessibility, destructive replacement, first-visit persistence, retained internal navigation, imported files, narrow-screen reflow, keyboard focus and complete translations. The user-requested flag selection is an explicit exception to the language-name-only standard. No storage key, schema or dependency changed. Current automated counts and Stage evidence are in `redesign-verification.md`, under “New start, menu and language selection”. The manual/operator items above remain open.
