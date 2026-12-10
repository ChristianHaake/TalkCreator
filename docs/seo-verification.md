# SEO implementation verification

Scope: the port of `codex/seo-indexable-pages` onto the current `main` structure, the stage worker `interviewdesigner-stage` and the production worker `talkcreator`.

## Implemented

- The editor stays at `/` and `/plan`. The public content pages are rendered statically at build time by `scripts/generate-static-pages.mjs`: Help, Examples, About and Support in five languages (`/hilfe`, `/en/hilfe`, ...), plus the four German planning guides `/interview-planen`, `/podcast-planen`, `/debatte-vorbereiten` and `/unterrichtsgespraech-planen`.
- Every static page has exactly one H1, a page title, a description, a canonical production URL, reciprocal `hreflang` links for the translated topics and a language navigation. External links open in a new tab with `rel="noopener noreferrer"`.
- The examples page describes four worked scenarios and links to the four guides; each guide contains a workflow, an example and a link into the editor.
- `dist/sitemap.xml` lists the editor, the guides and the public translated content on the production host. The legal drafts are excluded.
- `robots.txt` allows crawling and names the production sitemap. The Worker replaces it on stage with a sitemap-free version, because stage must not be indexed.
- The Worker `worker/index.ts` sends the app shell to the client routes (`/plan`, `/kontakt`, `/agb`, `/datenschutz`, `/impressum`), lets every other path reach the static assets and answers unknown paths with `404.html` and HTTP 404. Stage answers every request with `X-Robots-Tag: noindex, nofollow`, production marks the legal routes with `X-Robots-Tag: noindex, follow`.
- The legal drafts stay client routes. They carry the client-side `robots` meta tag and are not part of the sitemap.
- The service worker keeps the app shell for the editor, but no longer replaces the public pages with it (`navigateFallbackDenylist`).
- The build writes the static pages after the app build: `npm run build` runs `scripts/generate-static-pages.mjs` last.

## Deviations from the branch

- The legal drafts are no longer rendered statically. They remain client routes so that the AI-translation notice and the link to the authoritative German version keep working.
- The editor and the contact page are served by the Worker as app shell, because Cloudflare would otherwise answer them with the 404 page once `not_found_handling` is `404-page`.
- The static pages link to the editor without a language parameter, because `?lang=` is reserved in the app for the German version of a legal page.
- The static pages use their own small stylesheet `public/seo.css` and their own minimal layout; the editor keeps its own design.

## Automated evidence

- `npm run verify` passes: typecheck, lint, 159 unit tests and the build, including the generation of 24 static content pages and the sitemap.
- `npm run test:e2e` passes: 175 tests in Chromium, Firefox and WebKit, 5 skipped (2 PDF print cases and the live-origin SEO check in the three browser projects).
- `tests/e2e/seo.spec.ts` checks the static pages without JavaScript (status, language, one H1, canonical URL, description, no app shell), the reciprocal `hreflang` links, the client routes, the robots file, the sitemap and the 404 page.
- The end-to-end tests run against the built artifact: `scripts/serve-dist.mjs` mirrors the asset handling of the Workers (page by name, client routes get the shell, unknown paths get the 404 page).

## Live evidence

Stage worker `interviewdesigner-stage`, version `294d3840-4140-4eab-b406-9afdfbea74c6`:

- `/`, `/plan`, `/plan/`, `/kontakt` and `/agb` answer 200 with the app shell.
- `/hilfe`, `/en/hilfe` and `/interview-planen` answer 200 with the static page, the page title and the canonical URL of the production host.
- An unknown path answers 404 with the 404 page.
- `/robots.txt` answers 200 with `Allow: /` and without a sitemap entry, `/sitemap.xml` answers 200 as XML.
- Every response carries `X-Robots-Tag: noindex, nofollow`.
- `SEO_LIVE_ORIGIN=https://stage.talkcreator.haak3.de npx playwright test tests/e2e/seo.spec.ts` passes 12 tests in Chromium, Firefox and WebKit against the deployed stage.
- Browser check on stage: the editor starts and works, the in-app content route renders the page in the app, a direct request for `/hilfe` returns the static page, and after the service worker took control the public page still comes from the server.

Deviation: a browser with the installed service worker still receives the app shell for unknown paths, so the editor stays usable offline. Crawlers and first-time visitors receive the 404 page.

Production worker `talkcreator`, version `e706f3c2-65ce-430d-823b-d21f000bd520`, asset `assets/index-zLwKJmp9.js`:

- `/`, `/plan` and `/kontakt` answer 200 with the app shell and without a robots header, so the production pages stay indexable.
- `/hilfe`, `/en/hilfe`, `/fr/beispiele`, `/interview-planen` and `/unterrichtsgespraech-planen` answer 200 with the static page, its title and the canonical URL of the production host.
- `/agb` answers 200 with the app shell and `X-Robots-Tag: noindex, follow`.
- An unknown path answers 404 with the 404 page.
- `robots.txt` answers 200 with `Allow: /` and the production sitemap, `sitemap.xml` answers 200 as XML, `seo.css` answers 200.
- The Content-Security-Policy of the production host is unchanged.
- `SEO_LIVE_ORIGIN=https://talkcreator.haak3.de npx playwright test tests/e2e/seo.spec.ts` passes 12 tests in Chromium, Firefox and WebKit against production.
- Browser check on production: the editor starts and works, the in-app content route renders the page in the app, a direct request for `/hilfe` returns the static page, and after the service worker took control the public page still comes from the server.

## Still open

- The German legal drafts still require operator approval (issues 21 to 24).
- The other-language legal translations still require human editorial review.
- Search Console acceptance of the sitemap and the indexing of the public pages can only be checked after the production release.
