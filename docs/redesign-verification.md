# Redesign verification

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

Correction review on 2026-12-08: see [audit-remediation-2026-12-08.md](audit-remediation-2026-12-08.md). The subsequent Stage deployment and direct Stage checks are recorded in the final section below; earlier Worker records describe their dated builds.

Scope: issue #20 and the following redesign and deployment work. Production is `https://talkcreator.haak3.de` (Worker `talkcreator`); the separate Stage Worker `interviewdesigner-stage` serves `https://stage.talkcreator.haak3.de`. The sections below are dated records; each one names the commit, Worker version, and measurement it refers to.

Current verification status (2026-12-07): `npm run verify` passes with 113 unit tests, and the Playwright suite passes with 84 tests across Chromium, Firefox, and WebKit, of which 2 are skipped because Playwright does not generate PDFs outside Chromium.

## Automated checks

- `npm run verify` on 2026-12-07: typecheck, lint, 113 unit/component tests, and production build passed. Vite still warns that the main JavaScript chunk exceeds 500 kB after minification.
- `npm run test:e2e` on 2026-12-07: 84 tests across Chromium, Firefox, and WebKit, 2 PDF cases skipped because Playwright generates PDFs only in Chromium. The suite covers edit, autosave reload, all five language workflows, JSON/Markdown export, valid/invalid import, corrupt-data recovery, direct content routes, keyboard dialog focus, reduced motion, the production security headers, the service-worker precache, a drag gesture without a policy violation, automated WCAG A/AA checks on `/`, `/hilfe`, `/agb`, and widths 320, 360, 390, 768, and 1440 CSS pixels. The `/agb` route also reflows at 320 CSS pixels.
- Earlier runs on 2026-11-26 passed with 107 unit tests and 64 browser tests; the counts above reflect the current suites.
- A schema-v1 project containing title, partner, target time, all three question phases with notes and durations, checklist states, and a source retained those fields through JSON import, IndexedDB autosave/reload, JSON export, and Markdown export in all three browser engines.
- CSS `zoom` emulation was inspected but is not treated as evidence of actual 200% browser zoom; that manual check remains open.
- Chromium print test checks that the document is visible, UI actions are hidden, and A4 PDF generation succeeds. Playwright does not generate PDF in Firefox or WebKit; those two PDF assertions are skipped.
- A generated two-page A4 PDF was inspected for reading order and clipping. Browser print dialogs and physical printers still need manual checks.

## Remaining acceptance

These gates apply to the production deployment as well; they are not Stage-only.

- Use one real smartphone or tablet to repeat create, edit, language change, preview, and export. Record device, browser, and result.
- Manually check one screenreader, visible focus throughout the core workflow, and actual 200% browser zoom. Automated keyboard dialog focus, contrast/WCAG rules, and reduced-motion checks passed; they do not replace the manual checks. Record browser and result.
- Have the operator review and approve the German AGB, privacy notice, and imprint, including Cloudflare logging details, and review the AI-assisted EN/FR/ES/NL translations against the German original. Each legal text is visibly marked as an editorial draft on Stage and in production. German remains the operator-selected authoritative language; the EN/FR/ES/NL legal routes show AI-assisted translations with a localized notice that names the AI assistance, states the German version as authoritative, and links to it.
- Track the incomplete EN/FR/ES/NL legal and language acceptance separately in TalkCreator issues #21, #22, #23, and #24. Automated language paths pass in all three browser engines; operator legal approval and real-device acceptance are pending.
- PR #19 has a documented independent Cavecrew subagent review of the `main...stage` diff: one high finding (AGB placeholder) and one low finding (40 px repository link). A product-specific AGB draft replaces the placeholder; the link is now 44 px. CI and CodeQL passed for commit `14ddcc8`. Final release still requires operator approval of the legal draft.

### Language acceptance record

Automated checks passed in Chromium, Firefox, and WebKit for language switching without lost input; localized Help, Examples, Support, template dialog, save status, import error, and export labels; JSON/Markdown download; and direct legal routes in the selected language with a localized AI-translation notice and a link to the German version. Human review of translation quality and operator approval of legal content remain pending.

| Interface language | Technical Stage result | Legal policy | Fully accepted |
| --- | --- | --- | --- |
| Deutsch (`de`) | Passed | German drafts pending operator approval | No |
| English (`en`) | Passed | AI-assisted translation with English AI notice and link to the German version; approval pending | No |
| Français (`fr`) | Passed | AI-assisted translation with French AI notice and link to the German version; approval pending | No |
| Español (`es`) | Passed | AI-assisted translation with Spanish AI notice and link to the German version; approval pending | No |
| Nederlands (`nl`) | Passed | AI-assisted translation with Dutch AI notice and link to the German version; approval pending | No |

Fully accepted languages: **0 of 5** until the operator and manual-device gates are complete.

## Stage deployment and smoke test

- Deployed on 2026-11-26 with Wrangler 4.168.0. Worker: `interviewdesigner-stage`; version ID: `e726e901-5040-4434-a775-c53a90ddfa37`. The custom domain `stage.talkcreator.haak3.de` was reassigned from the existing `talkcreator` Worker to this Stage Worker. The previous Worker remains available as the immediate domain rollback target.
- Updated Stage deployment on 2026-11-26: version ID `10dcf059-a063-4984-b523-daa0938ac037`. The prior Stage version `e726e901-5040-4434-a775-c53a90ddfa37` is the immediate Worker version rollback target for this update.
- Latest Stage deployment on 2026-11-26: version ID `069c4d55-42b8-4227-846c-e6836b026f90`. The prior version `10dcf059-a063-4984-b523-daa0938ac037` is the immediate Worker version rollback target. A fresh Chromium session confirmed the visible external-link icon and localized new-tab announcement on `/unterstuetzung`.
- `wrangler.jsonc` now pins the Cloudflare account ID because the authenticated OAuth token lacks `account:read`; automatic account discovery made the first scripted deploy stop after tests passed. The deployment succeeded with that account ID supplied explicitly. The `deploy:stage` script now reads the same ID from the configuration.
- HTTPS returned 200 for `/`, `/beispiele`, and `/agb`. A headless Chromium smoke test on the live Stage site covered editing, autosave after reload, mobile preview at 320 px, JSON and Markdown downloads, direct content routes, schema-v1 JSON import, and A4 PDF creation. Imported state remained present after reload.
- After the Stage update, a fresh Chromium session confirmed the editor, English legal notice, German AGB draft, corrected Cloudflare Workers privacy text, and marked imprint draft over HTTPS.
- Rollback source SHA before this work: `ddaa6b40fdc952406386cdafff46f6d39f95c80b`. Reassign the Stage custom domain to the previous `talkcreator` Worker for immediate rollback. Issue #20 stays open pending the manual acceptance above.

## Stage deployment and smoke test on 2026-12-06

- PR #19 was merged into `main` (`080d0ca`); issues #26 and #27 were implemented on `main` (`1142bfb`).
- `npm run deploy:stage` on 2026-12-06 ran verify, Playwright E2E in Chromium, Firefox, and WebKit (all passed, 2 PDF cases skipped as before), and the Wrangler upload. Two follow-up deployments published the accessible-name fix: version `5525dc3c-b92a-47f0-933c-39ecbb51138c` and the current version `9d5c4af6-1f9f-4d40-ab04-7ee858d0e105`. The previous version `5525dc3c-b92a-47f0-933c-39ecbb51138c` is the immediate rollback target.
- A headless Chromium smoke test on the live Stage site confirmed the "Weitere Apps" footer link: correct target `https://haak3.de/apps-fur-die-schule/`, `target="_blank"`, `rel="noopener noreferrer"`, a 104 x 44 CSS pixel hit area, and no horizontal overflow at 320 CSS pixels.
- The link opened the public directory in a separate tab on host `haak3.de`. The app tab issued no request to any foreign host, so no third-party content, script, image, or analytics was loaded into the app.
- State preservation on return: the project title `Smoke-Test Zustand` was still present after closing the directory tab and returning to the app, the save status still showed "Lokal gespeichert", and a full reload of the editor restored the same title from the IndexedDB autosave.
- The localized legal routes were checked in the same session: `/agb` in German renders `lang="de"` with heading "Nutzungsbedingungen" and no translation notice; `/agb` in English renders `lang="en"` with the notice "This text was translated with AI assistance. The German version is authoritative and has not been approved yet." and the link `/agb?lang=de`; following that link shows the German version with `lang="de"`.
- The German legal pages and the non-German legal pages are editorial drafts. Operator approval is still missing, so production release stays blocked.

## Production deployment and smoke test on 2026-12-06

- `wrangler.jsonc` named the worker `interviewdesigner`, while the production worker on the account is `talkcreator`. The production configuration now names `talkcreator` and binds the custom domain `talkcreator.haak3.de`; the stage configuration moved to `wrangler.stage.jsonc` and keeps the worker `interviewdesigner-stage` with `stage.talkcreator.haak3.de` as the domain rollback target. `deploy:stage` points at the new stage configuration file.
- `npm run build` produced `dist/assets/index--hMQ_fQN.js`. `npx wrangler deploy` published version `1d00e47b-1fb9-4aeb-88e6-217c94fc946c` to the `talkcreator` worker with 100 percent traffic. The previous production version `23e7c9eb-6633-4056-81f4-b64ee9eba2fc` remains the immediate rollback target.
- Live check over HTTPS: the root document references `assets/index--hMQ_fQN.js`, and `/`, `/hilfe`, `/beispiele`, `/ueber`, `/unterstuetzung`, `/agb`, `/datenschutz` and `/impressum` each returned 200.
- A fresh Chromium session on the live production site confirmed the editor, the localized legal routes with the AI-translation notice and the link to the German version, the "Weitere Apps" footer link with its correct target, `target="_blank"`, `rel="noopener noreferrer"`, a 104 x 44 CSS pixel hit area, no horizontal overflow at 320 CSS pixels, and no request to any foreign host inside the app tab. The title set in the editor survived the round trip through the opened directory tab and a full reload through the IndexedDB autosave.
- The German legal pages and the non-German legal pages are editorial drafts. Operator approval is still missing, so the release of the legal texts stays open in issues #21 to #24 even though the production deployment now carries the current bundle.

## Content Security Policy fix on 2026-12-06

- Issue #42 reported four CSP violations in the browser console on production and stage. They came from `@hello-pangea/dnd` 18.0.1: the library injects two `<style>` elements into the document head and sets inline styles on its screen-reader helpers (announcement and hidden text). The drag-and-drop itself stayed functional because the library animates through CSSOM transforms.
- Chosen solution: one static nonce for the injected style elements plus `unsafe-hashes` with one hash per inline style attribute. `style-src 'unsafe-inline'` was rejected because it would remove the protection entirely, and replacing the library was out of proportion.
- The library supports the nonce natively (`createStyleEl` sets the `nonce` attribute), so `<DragDropContext nonce={STYLE_NONCE}>` in `src/pages/Home.tsx` is the only application change. The nonce value and the two hashes live in `src/shared/csp.ts`; `src/shared/csp.test.ts` fails if `public/_headers` and the constants drift apart.
- Measured inline style attributes, identical in Chromium, Firefox and WebKit: the visually hidden announcement element (`position: absolute; width: 1px; ... clip-path: inset(100%)`) and the hidden text element (`display: none;`).
- Verification on stage and production with a headless browser in Chromium, Firefox and WebKit: zero Content Security Policy violations in the console, both injected style elements carry the nonce, the announcement element stays visually hidden, the hidden text element stays `display: none`, and a real drag gesture lifts a card, announces "You have lifted an item in position 1" to screen readers and drops it again.
- Deployment: stage version `b453021c-004c-4bca-b483-6428262a30e8`, production version `8bbbda70-e2ed-4c95-866c-8ff3a11f3312`. The previous production version `1d00e47b-1fb9-4aeb-88e6-217c94fc946c` remains the immediate rollback target. All public routes returned 200 over HTTPS.
## Service worker and end-to-end coverage on 2026-12-07

- The code review and the click test found that the service worker never installed on production and stage. The policy in `public/_headers` sent `connect-src 'none'`; the worker inherits that policy from its own response, so the Workbox precache of the 44 bundled files was blocked, the installation failed, and `navigator.serviceWorker.getRegistrations()` stayed empty. Safari did not load `/sw.js` at all because `worker-src` was missing from the policy.
- Fix: `connect-src 'self'` and `worker-src 'self'` in the policy. `connect-src 'self'` still rules out every request to a foreign host, and the application itself makes no network requests. A separate rule for `/sw.js` was tried first and removed again: Cloudflare sends the `/*` policy and the path policy as two separate `Content-Security-Policy` headers, and browsers enforce both as an intersection, so the strict policy still blocked the worker. The new test asserts that exactly one policy is sent.
- Coverage: `playwright.config.ts` now starts `scripts/serve-dist.mjs` instead of the dev server. The server serves `dist/` and applies the header rules from `dist/_headers`, so the tests run against the artifact that reaches production. `npm run test:e2e` builds first.
- New tests in `tests/e2e/security.spec.ts`: the production headers (one policy with `connect-src 'self'` and `worker-src 'self'`, `X-Frame-Options: DENY`), no policy violation and no request to a foreign host while loading, and a service worker that registers and fills the precache with more than ten entries.
- Verification on production and stage on 2026-12-07: the worker registers in Chromium, Firefox and WebKit with 12 to 19 cache entries and no console violation. Production version `568fadb8-892f-4937-b6e1-18a4eeb258f7`, stage version `95778b25-e479-48b8-9659-518304fa13f3`; the previous production version `8bbbda70-e2ed-4c95-866c-8ff3a11f3312` remains the rollback target.
- Still open: in Safari the drag-and-drop library reports a policy violation when it updates its dynamic styles during a drag or when the impulse list opens. Chromium and Firefox stay clean and the drag works in all three browsers. The finding is tracked separately.
## Automatic Cloudflare build on 2026-12-07

- The automatic build ("Workers Builds: talkcreator") had failed for every commit since `245ac38` (2026-11-26). The build log was not readable with the Wrangler OAuth token: the token holds no build read scope, and the Cloudflare API answers the build endpoints with 401 (authentication error) or 429 (rate limited). The cause was therefore reproduced locally instead.
- Root cause: the repository versioned `node_modules` and `dist` (16 241 files). The checked-in dependency tree is a snapshot from 2026-06-30 and is 384 packages behind the lockfile; `vitest`, `@testing-library/react`, `@testing-library/jest-dom` and `@testing-library/user-event` are missing entirely. The build command `npm run build` starts with `tsc -b`, which type-checks the test files inside `src/`, so the build fails with TS2307/TS2882 ("Cannot find module 'vitest'") as soon as the redesign placed test files in `src/`. The build container installs no dependencies, so the incomplete tree was used unchanged.
- Fix: `node_modules` and `dist` are no longer versioned, the `prebuild` hook `scripts/ensure-deps.mjs` installs the dependencies when the checkout has none, `.nvmrc` pins Node 22.22.0 (matching `engines.node`), and `wrangler.jsonc` carries a `build` section so that a `wrangler deploy` builds first.
- Result: commit `5f6a641` built green within 48 seconds and published version `64618a77-7dab-446c-852c-b6e959fe6d31` with 100 percent traffic. The live site serves `assets/index-ChBiKM6v.js`. The previous version `568fadb8-892f-4937-b6e1-18a4eeb258f7` remains the rollback target.
- Live verification on 2026-12-07 in Chromium, Firefox and WebKit: the editor renders, the autosave status shows "Lokal gespeichert", the language switch to English works, the service worker registers with 24 to 41 cache entries, the JSON export downloads, the legal route renders, and there is no console error, no policy violation and no request to a foreign host.
- Still manual: the stage worker `interviewdesigner-stage` is deployed with `npm run deploy:stage`; the git integration only builds the production service.
## Footer links and repository cleanup on 2026-12-07

- The attribution link "haak3" in the footer now opens in a new tab with `rel="noopener noreferrer"` and announces the new tab for screen readers, like every other external link. The navigation, legal, and attribution links in the footer have a target of at least 44 × 44 CSS pixels; before, the text links measured 40 × 40.
- Measured on the stage deployment (version `543b38a9-e985-4f59-a03d-2c60c6fe22fd`) in Chromium: every link in the footer is at least 44 × 44 CSS pixels, and there is no horizontal overflow at 320 CSS pixels.
- Repository cleanup: the three unreferenced logo images in the repository root (`TalkCreator.png`, `TalkCreator - Logo auf Blau.png`, `TalkCreator - Logo auf Weiß.png`, about 3.7 MB) and the `.playwright-mcp` directory with a 9.1 MB browser extension and two page snapshots are no longer versioned. `.playwright-mcp` is listed in `.gitignore`; the logo files remain available locally as brand material.
- `npm run verify` (113 unit tests) and the Playwright suite (79 passed, 2 skipped) are green after the change.
## Drag-and-drop styles under the policy (2026-12-07)

- Issue #43 reported that Safari logged "Refused to apply a stylesheet because its hash, its nonce, or 'unsafe-inline' does not appear in the style-src directive" while a card was dragged or the impulse list was opened. The report came from the click test of the review phase, which ran against the state before the policy change of commit `6ae1a7b`. At that time the policy allowed `style-src 'self'` without a nonce, so the style elements that the drag-and-drop library injects were blocked.
- With the nonce in place the report does not occur. Measured on production and stage on 2026-12-07 in Chromium, Firefox and WebKit: the injected style elements carry the nonce, their rules are parsed (one rule while idle, three rules during a drag), the dragged element receives its position and transform, and the console stays free of policy messages. A full session over all routes with editing, moving, deleting, dragging, the impulse list, the template dialog, both exports, both import paths, a reload and the mobile view produced no policy violation in any browser.
- The behaviour is now covered by a test: `tests/e2e/security.spec.ts` performs a real drag gesture and asserts that no policy violation is logged, that the dynamic style element of the library has been updated, and that the dragged element received its transform. The test runs in Chromium, Firefox and WebKit.
## Contact route and feedback forms on 2026-12-07

- The open checklist points from the standard review were the missing contact route and the missing error and feature forms. Both were closed against the standard documents `contact-and-feedback.md` and `content-and-legal-pages.md` in Agent-Memory.
- The contact page is its own route `/kontakt` and is linked from the footer in all five interface languages. It shows the general contact address `apps@haak3.de` for general and privacy enquiries, plus the three confirmed creator profiles as plain external links: LinkedIn `https://www.linkedin.com/in/christianhaake/`, Instagram `https://www.instagram.com/_haake/`, Threads `https://www.threads.com/@_haake`. Each link carries a local decorative icon and the visible platform name, opens in a new tab with `rel="noopener noreferrer"`, and has a target of at least 44 CSS pixels in height.
- The brand glyphs are local inline SVG and a Lucide icon. The contact page loads no third-party asset, no embed, and no tracking pixel. The policy in `public/_headers` still blocks every foreign origin.
- Help and Support now offer the two assigned creator destinations as separate actions: the creator error form and the creator feature form. The general address `apps@haak3.de` stays available for questions and privacy enquiries. Both form URLs were confirmed reachable with HTTP 200 before they were linked. All five interface languages carry the same two actions.
- The Markdown pages stay free of raw HTML. The support page coffee action is marked as the visually primary action by a CSS rule that selects the link by destination.
- Measured in Chromium, Firefox, and WebKit against the built artifact: the contact route keeps the current plan across the round trip, the footer contact link stays visible with a target of at least 44 by 44 CSS pixels at 320 and 360 CSS pixels without horizontal overflow, the form links carry `target="_blank"` and `rel="noopener noreferrer"`, and the mail link stays local. The automated WCAG A/AA check passes on `/kontakt`.
- Test coverage after the change: 117 unit tests and 96 browser tests, of which 2 are skipped because Playwright generates PDFs only in Chromium.

## Stage deployment of the audit corrections on 2026-12-08

- Code commit: `af41057d63140d11f6f11644f763b94c7f404263` (`fix: address audit data-loss and redesign findings`). The code commit is local; no push to `main` and no production deployment was performed. A separate documentation commit records these results without changing the deployed code.
- Command: `npm run deploy:stage`. Its gate passed typecheck, lint, **145 unit/component tests**, the production build and **109 browser tests with 2 PDF skips** across Chromium, Firefox and WebKit. The browser suite in this deployment gate used the normal repository configuration (7 workers).
- Worker: `interviewdesigner-stage`; custom domain: `https://stage.talkcreator.haak3.de`. Version **`43352970-bb2c-4432-adbb-4a1bab2a3b39`**, created `2026-12-08T16:11:49.129Z` (17:11 CET), was confirmed active with **100% traffic**. Immediate Stage rollback target: **`543b38a9-e985-4f59-a03d-2c60c6fe22fd`**. Rollback was recorded, not executed.
- The live root references `/assets/index-DShbhcdj.js`. Its downloaded SHA-256 is `817376e4a3d6c431109b49ccd0fb7c9675a089ab020765ef8c7fbf71f7fa0915`, matching the tested local artifact exactly. The live response returns HTTP 200, exactly one Content Security Policy, and `X-Frame-Options: DENY`.

### Direct Stage user-flow checks

The existing checked-in tests were run using a temporary Playwright configuration with the Stage URL as `baseURL`, no local web server, two workers, fresh isolated browser contexts, and a 60-second timeout for network-based tests. Result: **33 passed, no skips or retries**, in Chromium, Firefox and WebKit. The selection covered:

- Edit a plan, autosave, reload, language switch and JSON download.
- English interface/help/legal routes, translated legal notice and German-original link, plus Markdown download and invalid-import feedback.
- Valid import with confirmation, invalid import preserving work, and full schema-v1 planning fields through import/autosave/JSON/Markdown.
- Temporary edits with blocked IndexedDB surviving visits to Contact and Help.
- A second editor tab being blocked, followed by successful handover after the first closes.
- Content-only tabs not blocking an editor, and language switching with blocked localStorage.
- Mobile preview, long words and multiline notes at the tested viewport widths, plus Chromium PDF creation.
- Deletion cancellation preserving content, confirmed deletion surviving reload, and keyboard reordering preserving focus and announcing position. Print media hides the open confirmation overlay.
- Direct content routes preserving the current plan.

The selected files were `talk-workflow.spec.ts`, `data-safety.spec.ts` and `audit-regressions.spec.ts`; eleven selected cases ran in each engine. This is a Stage subset, separate from the complete local pre-deployment gate above.

An additional isolated Chromium smoke session directly on Stage confirmed:

- Creating a question with multiline notes, a checklist item and an HTTPS source, then recovering all of them after reload.
- Template selection cancel/confirm and podcast reset cancel/confirm.
- A real pointer drag updating the library's dynamic style rules without a policy violation.
- The service worker controlling the page and a populated precache with **44 entries**.
- No horizontal overflow at **320, 390, 768 and 1440 CSS pixels**; desktop/mobile screenshots were visually inspected.
- **No observed JavaScript errors, CSP violations or foreign-host requests** during that normal workflow. The deliberate blocked-storage tests above intentionally exercise storage failures and are not represented as a clean-console baseline.

No source fix was needed after the live checks. Production remains unchanged. Real-device touch, screenreader, actual 200% zoom, physical printing, human translation review and operator legal approval remain open; browser automation does not replace those gates.

## New start, menu and language selection (2026-12-08)

### Implementation and code review

The approved start mockup is implemented as the root route. Four formats create blank plans with a localized preparation checklist. A sample is loaded only through an explicit example action. Existing browser projects appear as a resume card. `/plan` is the editor route; an empty editor visit returns to the start screen. Logo, content pages and start navigation keep the session provider and its pending autosave alive. Opening a file, selecting a new format or loading a sample cannot replace existing work without confirmation.

The header keeps the existing logo and adds a native disclosure menu and native flag selection. Menu dismissal covers Escape, outside pointer interaction, focus leaving and route changes. Full language names remain accessible and each option declares its language. The operator-requested flags are a documented exception in `standard-conformance.md`.

A focused persistence review confirmed the first explicit save and the unavailable-storage write guard. The start page deliberately shares the single-app-tab lock so its resume/replacement decision stays consistent. The message now names TalkCreator, including an empty first tab. Corrupt storage without tab coordination retains its temporary-session warning after explicit recovery. A UI review found and resolved missing route focus and the destructive style for replacement confirmation. Focused blank-title editing is preserved; returning content pages can restore their original navigation link.

### Conformance and usability review

The implementation uses the existing stack, tokens, logo, editor, import validation and confirmation dialog, with no added dependency or data-format change. Help describes the new entry flow in all five languages. Desktop and 320px mobile screenshots were inspected against the mockup: readable entry explanation, four format actions, separate file/example actions and the compact menu. Automated keyboard, language, contrast and reflow checks supplement this inspection. The earlier manual-device, screenreader, actual zoom, physical printing and operator-content approvals remain open.

### Local verification

Typecheck and lint pass. The final unit run passes **150 tests** across 12 files, including blank format creation, no first-visit autosave, explicit first save and temporary recovery. Production build passes; existing bundle-size and Browserslist age notices remain. Complete browser and deployment evidence follows below.

### Stage deployment

- Code commit: `62c78dbe9506be9fe3eb2a4ecda627730dad7a7b` (`feat: add guided start, header menu and flag selection`), committed locally without pushing `main`.
- `npm run deploy:stage` passed typecheck, lint, **150 unit tests**, build, and the complete **139 passing browser tests plus 2 Chromium-only PDF skips** (141 cases, 7 workers, Chromium/Firefox/WebKit). Earlier testing found Safari's null-target menu blur; the committed handler preserves pointer link activation and the complete deployment gate passes with that fix.
- Worker: `interviewdesigner-stage`; domain: `https://stage.talkcreator.haak3.de`. Active version: **`b40c4c42-e36e-4d24-9fe4-9286cbd0431a`**, created `2026-12-08T21:13:44.891Z` (22:13 CET), confirmed at **100% traffic**. Immediate compatible Stage rollback: **`43352970-bb2c-4432-adbb-4a1bab2a3b39`**. Rollback was recorded, not performed.
- Live bundle `/assets/index-Bjd_8ICo.js` SHA-256: **`5a4eeea46ef5160ff3663e7fd5f315f66b15fdc564fdcbb20763c1be1c1304df`**, matching the tested local artifact. HTTP 200, exactly one CSP and `X-Frame-Options: DENY` were verified directly.

### Direct Stage verification

A fresh isolated Chromium smoke session completed the new blank-format entry, title and question editing with multiline notes, checklist/source creation, autosave and reload, sample replacement and podcast reset cancellation/confirmation. A real pointer drag updated the library styles. Reflow was checked after the drop animation settled, at 320/390/768/1440 CSS pixels. The service worker controlled the page with **44 precache entries**. No JavaScript error, CSP violation or foreign-host request was observed in this normal flow. Desktop and mobile start/menu/editor screenshots were inspected; the screenshots of the start wait for logo decoding.

The checked-in workflow, start, accessibility, data-safety and audit-regression suites then ran directly against Stage with a temporary configuration (`baseURL` Stage, no local server, two workers, fresh contexts). Result: **127 passed, 2 expected PDF skips, no failures or retries**, in **2.2 minutes** across Chromium, Firefox and WebKit. Covered flows include:

- Fresh `/plan` redirect, language changes without creating a project, all four blank formats, title focus, resume/reload and replacement cancellation/confirmation.
- File opening from the start, safe import of valid files, rejection of invalid files and JSON/Markdown roundtrips with all planning fields.
- Pointer menu navigation including Safari, Escape/focus return, outside-click dismissal and accessible flag choices in all five languages.
- Editor and start reflow, mobile preview, long and multiline content, print layout/PDF, deletion confirmation and keyboard reordering.
- Temporary work with blocked IndexedDB, blocked locale storage, content navigation and exclusive-tab handover.
- Automated WCAG A/AA checks on the start, editor, content and confirmation dialog, plus reduced motion and legal-route behavior.

This selection excludes only `security.spec.ts`, whose raw-header checks require the local test server; the full local deployment gate covers that suite. The Stage smoke independently checks the live headers, exact bundle, CSP events, network destinations and service-worker behavior. No production deployment or `main` push occurred. No source fix was needed after the Stage checks. A separate documentation commit records these results; the deployed code remains `62c78db`.

## Compact header and footer alignment

The Feedbackbogen-Generator reference uses a compact header and one-line desktop footer. TalkCreator now omits the header subtitle and places its haak3 identity, local-processing notice, support action, apps link and repository icon in one footer group. Help, Contact, Examples, About and all three legal routes remain in the accessible header menu. The five-language flag selector and the existing start/editor workflows remain intact. At narrow widths the footer wraps its actions without horizontal scrolling. The old two-row footer navigation was intentionally removed to match the sibling app's information hierarchy; this is a deliberate navigation change, not a removal of content routes.

The compact shell update passed typecheck, lint, 150 unit tests, production build and 139 browser tests across Chromium, Firefox and WebKit (2 planned PDF skips). Header/menu routes and offline help navigation were updated in the browser tests. Local visual checks at 1440, 390 and 320 CSS pixels found no horizontal overflow; at 320 pixels the final footer is 109px tall with a single 44px action row. Stage result is recorded in the next deployment note.

Compact shell Stage deployment: code commit `ae6f12e` was deployed to `interviewdesigner-stage`, version `55ec90cc-4975-4345-b479-360a18ac04aa`, at `stage.talkcreator.haak3.de`. The preceding compatible Stage version was `b40c4c42-e36e-4d24-9fe4-9286cbd0431a`. A direct isolated Chromium check confirmed that the live main bundle matches local `dist` byte for byte, the 320px footer measures 109px without horizontal overflow, Support and More Apps are visible, and Help, Contact, Terms, Privacy and Legal are reachable from the burger menu. No JavaScript page error was observed. Production was not changed.

## Stage deployment after the merge from `main`

- Code commit: `8dfaed9af6fadb6e395b2c71eaa20bbcbad9e6be` (`fix(editor): release the project lock when a tab goes away and stop stealing focus`) on branch `stage`. The branch was fast-forwarded onto the previous local `main` state `c825a54`, which carried six commits that were never pushed. `main` itself stays at `origin/main` (`2ae6163`); production was not touched.
- Two CI failures on Linux WebKit were diagnosed and fixed before the deployment:
  - The editor lock was released only when the app unmounted. A closed tab therefore kept the project blocked, and the next tab reported "already open in another tab" instead of showing the start screen. The Playwright page snapshot of the failing run confirmed this state. The lock is now released on `pagehide`, and the acquisition retries for up to 1.8 s before it reports another open tab.
  - The automatic focus after loading could take the focus away from a control that was chosen in the meantime, so a keyboard confirmation never reached its button and the dialog stayed closed. The focus is now only moved when it did not change since the effect was scheduled.
- `npm run verify` passes with **151 unit tests** across 12 files. `npm run test:e2e` passes with **139 browser tests plus 2 planned PDF skips** across Chromium, Firefox and WebKit.
- CI on `stage` at `8dfaed9`: three consecutive green runs (the push plus two reruns). The workflow now uploads the Playwright artifacts, including the page snapshot and trace, on failure; that evidence produced the lock diagnosis.
- Worker: `interviewdesigner-stage`; domain: `https://stage.talkcreator.haak3.de`. Active version: **`39bc7cb3-dacc-47c1-ac4c-ef830a6ecdd3`**, created `2026-12-09T10:49:26.740Z`. Immediate compatible Stage rollback: **`55ec90cc-4975-4345-b479-360a18ac04aa`**. Rollback was recorded, not performed.
- Live check after the deployment: all eight routes (`/`, `/plan`, `/hilfe`, `/unterstuetzung`, `/kontakt`, `/agb`, `/datenschutz`, `/ueber`) return HTTP 200 with the expected Content Security Policy. A direct WebKit session confirmed the contact page with `apps@haak3.de` and the three profile links (`target="_blank"`, `rel="noopener noreferrer"`), both feedback form links on the support page, the start screen with `aria-busy="false"`, the German help page and **no console or CSP error**.

## Production deployment

- Code commit: `46993af6784daf168fb8efed5718277ce46c1da8` on `main`, fast-forwarded from the verified Stage state. The Cloudflare Git build "Push on main" succeeded, and the GitHub CI run on `main` at the same commit passed.
- Worker: `talkcreator`; domain: `https://talkcreator.haak3.de`. Release version: **`caa0f2a1-4584-4f25-a632-386f8a4c6708`**, created `2026-12-09T11:01:10.735Z`, confirmed at **100% traffic**. Immediate compatible rollback: **`f346eac9-795e-41cb-9e0b-f085be044329`**. Rollback was recorded, not performed. A later documentation commit on `main` rebuilds the identical bundle as a new version, without changing the served asset.
- Live check after the build: all eight routes (`/`, `/plan`, `/hilfe`, `/unterstuetzung`, `/kontakt`, `/agb`, `/datenschutz`, `/ueber`) return HTTP 200 with the expected Content Security Policy and `X-Frame-Options: DENY`. The served bundle `/assets/index-ByNY0EFJ.js` is the tested local artifact. A direct WebKit session confirmed the contact page with `apps@haak3.de` and the three profile links (`target="_blank"`, `rel="noopener noreferrer"`), both feedback form links on the support page, the start screen with `aria-busy="false"`, the German help page and **no console or CSP error**.
- The operator approvals for the German legal texts and the AI translations, and the manual device, screen reader, 200% zoom and physical printer checks, remain open.

## Header alignment with the sibling apps

- Code commit: `76e742c` (`feat(header): groesseres Logo, kompaktere Sprachauswahl, Menue nur als Symbol`), requested as browser comments on the live production page.
- The brand logo is shown at 164 by 72 CSS pixels, the same size as on `fbg.haak3.de`, and the header bar measures 89 CSS pixels there as well. The menu trigger shows only its icon and keeps its accessible name, and the language selection is 56 by 44 pixels with tighter inner padding instead of 68 by 44. Its font size is 1.1 rem (17.6 pixels), the field width stays at 56 pixels.
- Local gate: `npm run verify` passes with 151 unit tests, `npm run test:e2e` passes with 139 browser tests plus 2 planned PDF skips, and the CI run on `main` at `76e742c` passed.
- Stage: Worker `interviewdesigner-stage`, version **`59beab69-2e4c-40e5-82ee-49118fec8aa7`**; the preceding compatible Stage version is `ec6dce1d-2959-4c60-8f35-7c74a0bcb105`. Production: the Cloudflare build "Push on main" succeeded, and `https://talkcreator.haak3.de` serves the identical CSS artifact `index-O7Kq4rw8.css`; the preceding compatible production version is `3bf3bf79-f27b-41bc-b320-587e52af3bea`. Rollback was recorded, not performed.
- Live measurement at 1611 CSS pixels: header 89, logo 164 by 72, language select 56 by 44, menu trigger 45 by 44 without visible text. At 320 and 360 CSS pixels the header is 64 pixels high, the touch targets stay at 44 pixels and no horizontal overflow appears. No page error was observed.

## Header measurements and project action bar (2026-12-09)

- Request: the header measurements did not match the shared standard, and the action bar still needed to be adapted.
- Standard sources: `25_Development/standards/haak3-webapps` version `1.2.0-draft`, section "Header", "Header information menu", "Language selection", and "Project action bar", plus the shared shell reference `reference/creator/src/creator.css` and `reference/creator/src/CreatorShell.tsx`.
- Header: the bar now uses 8 by 64 CSS pixel padding without the previous 1200-pixel inner container, the brand logo stays at 164 by 72 CSS pixels, the language selector measures 58 by 44 pixels and keeps its label for screen readers only, and the menu trigger measures exactly 44 by 44 pixels. WebKit ignores `min-height` on a native select, so the selector height is fixed; measured in Chromium, Firefox, and WebKit.
- Project action bar: a centered card below the header, hidden in print, with a project disclosure (load, save, a divider, and the confirmed reset), icon-only undo and redo with a truthful disabled state, and a primary export disclosure that bundles the markdown export and the print output. Menus close on Escape with the focus on the trigger, on an outside pointer press, and when the focus leaves. Undo and redo restore structural changes of the plan and answer to Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z; text edits keep the browser's own undo.
- Local gate: `npm run verify` passes with 153 unit tests; `npm run test:e2e` passes with 157 browser tests plus 2 planned PDF skips across Chromium, Firefox, and WebKit, including the new `tests/e2e/action-bar.spec.ts`.

### Stage and production deployment of the shell alignment

- Stage: Worker `interviewdesigner-stage`, version `3477ab13-6cf3-473d-8c86-c187f5549650` (code commit `bea12ec`); the preceding compatible Stage version is `59beab69-2e4c-40e5-82ee-49118fec8aa7`. The GitHub CI run on `stage` at `bea12ec` passed with 157 browser tests and 2 planned PDF skips.
- Production: the Cloudflare build "Push on main" succeeded and serves the asset `assets/index-DXNLBbTj.css`, identical to the Stage artifact. Production version `fa5b4ae3-927b-43b2-b8df-7fd55454e97c` carries 100 % of the traffic; the preceding compatible production version is `bd0c021e-f695-4fb8-9ed9-e87fd567531a`. The rollback was recorded, not performed.
- Live measurement at 1611 CSS pixels on `https://talkcreator.haak3.de`: header padding `8px 64px`, header height 89, logo 164 by 72 at x = 64, language select 58 by 44, menu trigger 44 by 44. The project action bar carries the accessible name "Projektaktionen"; its controls measure 44 CSS pixels in height (Projekt 103 by 44, Rückgängig 44 by 44, Wiederholen 44 by 44, Exportieren 137 by 44) and undo and redo report themselves as disabled while the plan is unchanged. The project menu shows Laden, Speichern, and Podcastbeispiel wiederherstellen.
- At 320 and 360 CSS pixels the header is 61 pixels high, every action bar control collapses to a 44 by 44 icon target, and no horizontal overflow appears. The Content Security Policy and `X-Frame-Options: DENY` are unchanged, and no console or page error was observed on either deployment.


## Acceptance review of header and action bar (2026-12-10)

Requested review of the header and the action bar for smartphone use, screen reader use, and 200 percent zoom, followed by a documented acceptance.

### Smartphone (emulated iPhone 13, 390 by 664 CSS pixels, device pixel ratio 3, touch enabled)

Measured on the production deployment:

- Header: 61 CSS pixels high with 8 by 12 CSS pixel padding, logo 100 by 44, language selector 58 by 44, menu trigger 44 by 44. No horizontal overflow; the scroll width equals the viewport width.
- Action bar: 366 by 58 CSS pixels, accessible name „Projektaktionen“. All four controls collapse to icon buttons of 44 by 44 CSS pixels (Projekt, Rückgängig, Wiederholen, Exportieren), so the touch targets remain at 44 pixels.
- The project menu opens inside the viewport (panel 192 CSS pixels wide, left edge 19, right edge 211) and its three rows measure 44, 44, and 64 CSS pixels in height. Escape closes the menu and returns the focus to the trigger.
- No page or console error was observed.

### Screen reader (Chromium accessibility tree via the DevTools protocol, plus an automated WCAG scan)

- The header banner exposes the brand link, the privacy note, and the language selector as a combobox named „Sprache auswählen“. Every option carries its language attribute and its full language name as accessible name (Deutsch, English, Français, Español, Nederlands).
- The header menu trigger is exposed as a disclosure triangle named „Menü“ with the expanded state reported as false and as true when the panel is open; the open panel contains the navigation landmark „Hauptnavigation“ with all nine routes.
- The action bar is exposed as a region named „Projektaktionen“. The project and export triggers report expanded=false when closed and expanded=true with the panel id in the controls property when open. Undo and redo are exposed as disabled buttons with their names („Rückgängig“, „Wiederholen“) and their shortcut tooltips.
- Escape closes an open menu, the panel leaves the DOM, and the focus returns to the trigger.
- The visible focus ring measures 3 pixels solid on the language selector and on the menu trigger, so the keyboard focus stays visible.
- A WCAG 2.0/2.1 A and AA scan of the editor on the smartphone viewport reports no violations.
- Correction found during this review: the language label was rendered as screen-reader-only text inside the label element, so the label was announced twice, once as plain text and once as the name of the select. The label text now carries aria-hidden=„true“; the accessible name of the combobox is unchanged, and the tree now announces the language exactly once. A unit test pins this behavior.

### 200 percent zoom

A 200 percent zoom halves the CSS viewport of the physical screen. Measured on a 1280 by 800 and a 1440 by 900 screen at device pixel ratio 2, giving CSS viewports of 640 by 400 and 720 by 450:

- The header stays at 89 CSS pixels with a 164 by 72 logo, a 58 by 44 language selector, and a 44 by 44 menu trigger. No horizontal overflow.
- The action bar stays at 58 CSS pixels high with all controls at 44 CSS pixels; at the narrower viewport the button labels collapse to icons. No horizontal overflow.
- No page error was observed.

### Result

The automated part of the review is passed and now covered by the test suite: the verification gate passes with 154 unit tests, the browser suite passes with 163 tests plus 2 planned PDF skips across Chromium, Firefox, and WebKit. The new checks live in `tests/e2e/action-bar.spec.ts` (200 percent zoom, smartphone, and the WCAG scan on the smartphone viewport) and `src/components/layout/Header.test.tsx`.

Still open for the operator: reading the header and the action bar with a real screen reader (VoiceOver or NVDA) on a physical smartphone, and the print output on a physical printer. Both are manual checks and are not covered by the automated evidence above.

### Deployment of the acceptance review

- Code commit: `fce524e` (`fix(a11y): Sprachlabel einmal vorlesen und Abnahme von Header und Actionbar dokumentieren`).
- Stage: Worker `interviewdesigner-stage`, version `6cb96fef-a992-4922-9635-32b8d78528e2`; the preceding compatible Stage version is `3477ab13-6cf3-473d-8c86-c187f5549650`. The GitHub CI run on `stage` passed with 163 browser tests and 2 planned PDF skips.
- Production: the Cloudflare build for the push to `main` succeeded and serves the asset `assets/index-Bcb_MPxH.js`, identical to the Stage artifact. Production version `eab4125d-68d3-40a4-b091-d72a918660a5` carries 100 % of the traffic; the preceding compatible production version is `fa5b4ae3-927b-43b2-b8df-7fd55454e97c`. The rollback was recorded, not performed.
- Live check on `https://talkcreator.haak3.de`: the language label is announced exactly once (no extra text nodes, combobox named „Sprache auswählen“), the header menu is exposed as the disclosure triangle „Menü“, and the action bar is exposed as the region „Projektaktionen“ with the export trigger reporting `expanded=true` while the panel is open. Escape closes the panel and returns the focus to the trigger. At the smartphone viewport of 390 by 664 CSS pixels the header is 61 pixels high, all four action bar controls measure 44 by 44, and no horizontal overflow appears. No console or page error was observed.
