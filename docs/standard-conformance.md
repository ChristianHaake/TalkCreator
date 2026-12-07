# haak3 Standard Conformance

Standard:
https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps

Standard version: `1.1.0-draft`

The current adoption uses the Agent-Memory copy of the standard.

Last reviewed: `2026-12-07`

## Exceptions

Rule: Required content pages should be available in the selected language.

Reason: The operator selected German as the authoritative language for all legal pages. Non-German legal pages exist as AI-assisted translations and must not appear authoritative or legally reviewed.

Scope: `/agb`, `/datenschutz`, and `/impressum` for EN, FR, ES, and NL render the translated text with a localized notice stating the translation was produced with AI assistance, that the German version is authoritative, and that the text is not yet approved. Each notice links directly to the German version of the same page (`?lang=de`).

Temporary or permanent: Product language policy until the operator explicitly changes it.
Review date: 2026-12-06.

Open release content:

- Help, Examples, About, and Support are available in DE, EN, FR, ES, and NL.
- All three legal routes work in each interface language, with translated text and a localized AI-translation notice outside the German locale.
- The German terms, privacy notice, and imprint are editorial drafts pending operator review. Stage may display these drafts; production release remains blocked until approval.
- A change to the German original requires the translations and their review status to be checked again.

Use this format for every exception:

```text
Rule:
Reason:
Scope:
Temporary or permanent:
Review date:
```

## Exceptions

Rule: The footer should link examples, terms, privacy, imprint, help, contact, about, and internal support.

Reason: The app routes contact through the support page instead of a separate contact route. The support page carries the public directory link, the mail address `apps@haak3.de`, and the error and feature reporting instructions.

Scope: The footer links help, examples, about, terms, privacy, imprint, support, the repository, and the haak3 attribution. There is no separate `/kontakt` route.

Temporary or permanent: Until the operator decides that a separate contact route is needed.
Review date: 2026-12-07.

Rule: Help and support should use the assigned error and feature forms where available.

Reason: No separate web form is configured for this app. Both pages use the mail address `apps@haak3.de`, with a prefilled subject for error reports. The mail links contain no project content.

Scope: `content/hilfe.md` and `content/unterstuetzung.md`, including the localized variants.

Temporary or permanent: Until a form service is assigned.
Review date: 2026-12-07.

## App-specific decisions

- Editable project files use `.json` with `schemaVersion: 1`.
- Autosave uses IndexedDB and is treated as recovery, not as a replacement for explicit export.
- Markdown export is one-way and intended for handout/print workflows.
- The direct document editor remains the source of truth. Mobile preview is read-only and uses the same in-memory project state.
- The Content Security Policy allows one static nonce for the style elements injected by the drag-and-drop library and one hash per inline style attribute of its screen-reader helpers. Inline styles stay blocked otherwise; no `unsafe-inline` is used.
- The policy allows `connect-src 'self'` and `worker-src 'self'`. The service worker needs both to precache the app's own files; requests to foreign hosts stay blocked and the application itself makes no network requests.
- The end-to-end tests run against the built artifact with the production header rules, so the policy and the service worker are covered by the test run.
- Dependencies and the build output are not versioned. The build command installs the missing dependencies itself, so a clean checkout builds on the hosting provider's Linux container.
- Every link in the footer has a target of at least 44 × 44 CSS pixels. External links, including the attribution link to `haak3.de`, open in a new tab with `rel="noopener noreferrer"` and announce it for screen readers.
- The pre-redesign compatible rollback source is `ddaa6b40fdc952406386cdafff46f6d39f95c80b` on `stage`; it uses the same IndexedDB key and schema-v1 JSON project format.
- The original brand images stay outside the deployment and outside the repository root. They live in the gitignored `brand-local/` folder; the deployed logo is `public/brand/talkcreator-logo-wide.png`.
- The package name is `talkcreator` and the declared license is `GPL-3.0-only`, matching the `LICENSE` file and the README.
