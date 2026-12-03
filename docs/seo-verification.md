# SEO implementation verification

Date: 2026-12-03/04. Scope: `codex/seo-indexable-pages` and `https://stage.talkcreator.haak3.de`. Production was not changed.

## Implemented

- The editor remains at `/` and provides a useful H1, introduction, and links in raw HTML before JavaScript runs.
- Build-time rendering writes 27 public HTML content pages: four translated content topics in five languages, four German planning guides, and three German legal drafts. Each has one H1, page-specific title and description, a canonical production URL, and visible content without JavaScript.
- Translated content URLs use `/en/...`, `/fr/...`, `/es/...`, and `/nl/...`, with reciprocal `hreflang`. German URLs remain unprefixed. Legal and guide pages do not claim untranslated variants.
- The four planning guides contain a workflow, a worked example, and an editor link. The German examples page contains four scenarios and links to the guides.
- `dist/sitemap.xml` contains the root, guides, and public translated content, all on the production host. Legal drafts are excluded and marked `noindex`.
- `robots.txt` allows production crawling and points to the sitemap. Stage also allows crawling, but adds `X-Robots-Tag: noindex, nofollow` to every response so crawlers can observe the indexing rule. The Stage robots file has no sitemap entry.
- Unmatched paths return HTTP 404 via `dist/404.html` and the Worker `404-page` asset setting.
- The PWA service worker uses the editor shell only for `/`; public URLs and missing paths retain their server responses after the service worker takes control.

## Automated evidence

- After integration with the shared Creator shell (`codex/creator-shared-source`), `npm run verify` passed: typecheck, lint, 100 unit/component tests, and build. `npm run test:e2e` passed 76 tests in Chromium, Firefox, and WebKit; five were skipped (two existing PDF cases and the live-origin service-worker case in all three browser projects). Browser tests cover JavaScript-disabled page content, metadata, reciprocal language links, Stage indexing restrictions, sitemap, true 404, editor persistence, Creator footer, and automated accessibility checks.
- Local Stage Worker: `/`, `/hilfe`, `/en/hilfe`, and `/interview-planen` returned 200; `/robots.txt` returned text and `Allow: /` with `X-Robots-Tag: noindex, nofollow`; `/sitemap.xml` returned XML; an unknown path returned 404.
- Local production Worker: `/robots.txt` returned `Allow: /` and the production sitemap URL; `/hilfe` returned 200; an unknown path returned 404. No Stage `X-Robots-Tag` was present.
- Stage deployment: Worker `interviewdesigner-stage` version `36fd1597-b8a9-45a7-a2e7-1d860e3ce522` contains SEO pages and the shared Creator shell. The prior scoped Service Worker CSP version `38bd1783-f7f3-4e33-87a0-da9a3283f512` is a rollback reference but lacks the integrated Creator shell.
- Live Stage checks: `/`, `/hilfe`, `/en/hilfe`, `/interview-planen`, and `/beispiele` returned HTML 200 with `X-Robots-Tag: noindex, nofollow`; `/robots.txt` returned text and the same header; `/sitemap.xml` returned XML; an unknown path returned HTTP 404. Chromium loaded the editor and followed its internal Help link to `/en/hilfe` with `Help | TalkCreator` and the correct production canonical.
- The live-origin Chromium Service Worker test passed after the CSP update: the worker installed, a direct `/hilfe` navigation used the server HTML rather than the cached editor shell, and a missing path returned HTTP 404. The `/sw.js` response permits `connect-src 'self'`; ordinary pages keep `connect-src 'none'`.
- On the integrated Stage version, `/`, `/hilfe`, `/en/hilfe`, and `/interview-planen` returned 200; `/robots.txt` returned text, `/sitemap.xml` XML, and an unknown route HTTP 404. All carried `X-Robots-Tag: noindex, nofollow`. Five live Chromium SEO/Creator tests passed, including service-worker routing and the footer app directory in every supported language at 320px.

## External acceptance still required

- The `https://talkcreator.haak3.de/` Search Console URL property is present in the operator account. On 2026-12-03, the Performance report showed 0 clicks, 0 impressions, 0% CTR, and no query data. The Page indexing report (last update 2026-11-30) showed 0 indexed pages and 1 page under “Crawled - currently not indexed.” No sitemap had been submitted. This is the pre-release baseline; check sitemap acceptance and page indexing after production deployment.
- Production deployment, live production-domain status codes, canonical-host redirects, and post-release index entries require a separate release check after Stage acceptance.
- German legal drafts still require operator approval. Other-language content should receive human editorial review before treating those languages as fully accepted.
- The private shared standard and its current review checklist were not accessible from this checkout; the local checklist was reviewed, but full shared-standard conformance needs access to that source.
